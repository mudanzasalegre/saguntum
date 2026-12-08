"""Measure support for the sector 21 review queue from aligned 0.5 m elevation rasters.

This is evidence only: it never changes the map or confuses surface minus
terrain with a classified building-only height. Output goes to stdout.
"""
import argparse
import json
import math
from pathlib import Path

import numpy as np
from osgeo import gdal, ogr, osr

from prepare_sector21_batches import geometry_transform, polygon, read_tsv

ROOT = Path(__file__).resolve().parents[2]
gdal.UseExceptions()
ogr.UseExceptions()
osr.UseExceptions()


def grid(dataset, label):
    crs = osr.SpatialReference()
    crs.ImportFromEPSG(25830)
    actual = dataset.GetSpatialRef()
    if not actual or not actual.IsSame(crs):
        raise ValueError(f"{label}: expected EPSG:25830, not a resampled geographic grid")
    gt = dataset.GetGeoTransform(can_return_null=True)
    if not gt or tuple(gt[i] for i in (1, 2, 4, 5)) != (0.5, 0.0, 0.0, -0.5):
        raise ValueError(f"{label}: expected a north-up 0.5 m source grid")
    if dataset.RasterCount != 1:
        raise ValueError(f"{label}: expected one height band")
    return gt, dataset.RasterXSize, dataset.RasterYSize


def cell(x, y, d=0.5):
    ring = ogr.Geometry(ogr.wkbLinearRing)
    for u, v in ((x, y), (x+d, y), (x+d, y-d), (x, y-d), (x, y)):
        ring.AddPoint_2D(u, v)
    p = ogr.Geometry(ogr.wkbPolygon)
    p.AddGeometry(ring)
    return p


def enclosed(shape, gt, width, height):
    """Yield only complete pixels, not points whose centers happen to be inside."""
    x0, dx, _, y0, _, dy = gt
    west, east, south, north = shape.GetEnvelope()
    if not (x0-1e-6 <= west <= east <= x0+dx*width+1e-6 and
            y0+dy*height-1e-6 <= south <= north <= y0+1e-6):
        raise ValueError("the raster crop does not contain the whole exact footprint")
    for row in range(max(0, math.floor((north-y0)/dy)), min(height, math.ceil((south-y0)/dy))):
        for col in range(max(0, math.floor((west-x0)/dx)), min(width, math.ceil((east-x0)/dx))):
            x, y = x0+col*dx, y0+row*dy
            if shape.Contains(cell(x, y, dx)):
                yield row, col, x+dx/2, y+dy/2


def values(dataset):
    band = dataset.GetRasterBand(1)
    if band.GetUnitType().strip().casefold() not in ("", "m", "meter", "metre"):
        raise ValueError("elevation band is not in metres")
    values = band.ReadAsArray().astype(np.float64)
    valid = (band.GetMaskBand().ReadAsArray() > 0) & np.isfinite(values)
    nodata = band.GetNoDataValue()
    if nodata is not None:
        valid &= values != nodata
    scale = band.GetScale()
    offset = band.GetOffset()
    values *= 1.0 if scale is None else scale
    values += 0.0 if offset is None else offset
    return values, valid & np.isfinite(values)


def distribution(vals):
    if not vals:
        return None
    return dict(zip(("min", "p10", "p50", "p90", "max"),
                    (round(float(v), 3) for v in np.percentile(vals, [0, 10, 50, 90, 100]))))


def sample(shape, reference, surface, ground):
    a, valid_a = surface
    b, valid_b = ground
    counts = dict(full_cells=0, valid_surface=0, valid_ground=0,
                  valid_pair=0, negative_pair=0, near_zero_pair=0)
    points = []
    for row, col, e, n in enclosed(shape, *reference):
        counts["full_cells"] += 1
        counts["valid_surface"] += int(valid_a[row, col])
        counts["valid_ground"] += int(valid_b[row, col])
        if not (valid_a[row, col] and valid_b[row, col]):
            continue
        sz, tz = float(a[row, col]), float(b[row, col])
        h = sz-tz
        counts["valid_pair"] += 1
        counts["negative_pair"] += int(h < 0)
        counts["near_zero_pair"] += int(abs(h) <= 0.25)
        points.append((round(e, 3), round(n, 3), round(sz, 3), round(tz, 3), round(h, 3)))
    stats = {key: distribution([row[i] for row in points])
             for key, i in (("mds_m", 2), ("mdt_m", 3), ("mds_minus_mdt_m", 4))}
    return {"counts": counts, "statistics": stats, "supported_cells": points}


def audit(repo, mds, mdt, prefixes=()):
    surface = gdal.Open(str(mds))
    ground = gdal.Open(str(mdt))
    reference = grid(surface, "MDS")
    if reference != grid(ground, "MDT"):
        raise ValueError("MDS and MDT grid/origin/extent differ; do not subtract or resample silently")
    av, bv = values(surface), values(ground)
    queue = read_tsv(repo/"docs/sagunto-miniatura/sector21-exclusiones-cribado.tsv")
    catalog = {row["id"]: row for row in json.loads(
        (repo/"dist/assets/data/cartography.json").read_text(encoding="utf-8"))["buildings"]}
    transform = geometry_transform()
    parts = []
    for row in queue:
        ident = row["pieza"]
        if row["estado"] != "candidato" or (prefixes and not ident.startswith(prefixes)):
            continue
        body = catalog[ident]
        shape = polygon(body, transform)
        if not shape.IsValid() or shape.Area() <= 0:
            raise ValueError(f"invalid original Atlas footprint: {ident}")
        try:
            stats = sample(shape, reference, av, bv)
        except ValueError as exc:
            raise ValueError(f"{ident}: {exc}") from exc
        parts.append({"cell": row["celda"], "part": ident, **stats})
    if not parts:
        raise ValueError("no open candidate matches")
    return {
        "status": "needs_evidence_review", "epsg": 25830,
        "inputs": {"surface": mds.name, "ground": mdt.name},
        "grid": {"transform": reference[0], "width": reference[1], "height": reference[2]},
        "columns": ["E", "N", "surface_m", "ground_m", "difference_m"],
        "note": "The difference may include vegetation, artifacts or interpolation. No automatic roof decisions.",
        "parts": parts,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mds", required=True, type=Path)
    parser.add_argument("--mdt", required=True, type=Path)
    parser.add_argument("--repo", type=Path, default=ROOT)
    parser.add_argument("--prefix", action="append", default=[], help="Cadastral part ID, e.g. cat-3661313")
    args = parser.parse_args()
    try:
        result = audit(args.repo, args.mds, args.mdt, tuple(args.prefix))
    except (RuntimeError, ValueError, KeyError) as exc:
        parser.exit(2, f"{exc}\n")
    print(json.dumps(result, ensure_ascii=False, indent=2, allow_nan=False))


if __name__ == "__main__":
    main()
