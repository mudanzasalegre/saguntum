"""Plan experimental sector 21 review batches; never approve or edit geometry."""
import argparse
import csv
import json
import math
from collections import Counter
from pathlib import Path
from urllib.parse import urlencode

from osgeo import ogr, osr

ROOT = Path(__file__).resolve().parents[2]
ICV = "https://terramapas.icv.gva.es/0202_2025PVAL0015"
PNOA = "https://www.ign.es/wms/pnoa-historico"
ZONES = {
    "norte": "Borde norte y conexión 21/22",
    "oeste": "Sant Ramon, Calvari y n’Amàlia Danés",
    "centro-este": "Carrer Major, En Jou y Camí Reial",
    "sur": "l’Escola y borde sur",
}


def zone(cell):
    if len(cell) != 2 or cell[0] not in "ABCDE" or cell[1] not in "12345":
        raise ValueError(f"Unknown sector 21 cell: {cell!r}")
    if cell[1] in "12":
        return "norte"
    if cell[1] == "5":
        return "sur"
    return "oeste" if cell[0] in "ABC" else "centro-este"


def read_tsv(path):
    with path.open(encoding="utf-8", newline="") as stream:
        return list(csv.DictReader(stream, delimiter="\t"))


def geometry_transform():
    src, dst = osr.SpatialReference(), osr.SpatialReference()
    src.ImportFromEPSG(4326)
    src.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    dst.ImportFromEPSG(25830)
    return osr.CoordinateTransformation(src, dst)


def polygon(row, transform):
    shape = ogr.Geometry(ogr.wkbPolygon)
    for outline in [row["coordinates"], *(row.get("holes") or [])]:
        ring = ogr.Geometry(ogr.wkbLinearRing)
        for lon, lat in outline:
            e, n, _ = transform.TransformPoint(lon, lat)
            ring.AddPoint_2D(e, n)
        ring.CloseRings()
        shape.AddGeometry(ring)
    return shape


def overlaps_box(a, b):
    return a[0] < b[1] and b[0] < a[1] and a[2] < b[3] and b[2] < a[3]


def osm_overlaps(shape, catalog):
    result = []
    a = shape.GetEnvelope()
    for ident, (bounds, other) in catalog.items():
        if not overlaps_box(a, bounds):
            continue
        overlap = shape.Intersection(other)
        if not overlap or overlap.GetDimension() < 2:
            continue
        area = overlap.Area()
        ratio = area / shape.Area()
        if ratio >= .65:
            result.append({
                "osm": ident,
                "pct_of_candidate": round(100 * ratio, 3),
                "pct_of_osm": round(100 * area / other.Area(), 3),
            })
    return sorted(result, key=lambda row: (-row["pct_of_candidate"], row["osm"]))


def wms_urls(box):
    left, bottom, right, top = box
    pixel = max(.15, (right-left)/1600, (top-bottom)/1600)
    args = {
        "SERVICE": "WMS", "VERSION": "1.1.1", "REQUEST": "GetMap",
        "SRS": "EPSG:25830", "BBOX": ",".join(map(str, box)),
        "WIDTH": min(1600, math.ceil((right-left)/pixel)),
        "HEIGHT": min(1600, math.ceil((top-bottom)/pixel)),
    }
    urls = {
        "icv_2025": ICV + "?" + urlencode({
            **args, "LAYERS": "2025PVAL0015_RGB", "STYLES": "", "FORMAT": "image/jpeg",
        })
    }
    for year in (2021, 2024):
        urls[f"pnoa_{year}"] = PNOA + "?" + urlencode({
            **args, "LAYERS": f"PNOA{year}", "STYLES": "default",
            "FORMAT": "image/png", "TRANSPARENT": "TRUE",
        })
    return urls


def priority(overlaps, atlas_height, sim_height, relief, contact):
    if overlaps:
        return "trace_render_identity", ["OSM covers at least 65% of this part; compare active geometry before adding"]
    reasons = []
    if atlas_height is None or sim_height is None:
        reasons.append("lack of an independently attributed height in one viewer")
    elif abs(atlas_height - sim_height) > 1:
        reasons.append("Atlas and Simulador source heights differ by more than 1 m")
    if not relief or int(relief["valid_cells"]) < 8:
        reasons.append("fewer than eight valid full interior cells in the historical relief")
    else:
        if int(relief["zero_cells"]) > 0:
            reasons.append("historical zero cells: check patio, shadow and roof edge")
        if atlas_height is not None and abs(atlas_height - float(relief["median_m"])) > 1.3:
            reasons.append("Atlas input differs by more than 1.3 m from historical median")
    if contact >= .5:
        reasons.append("screened mask overlap is at least 0.5%; examine exact neighbor geometry")
    return ("needs_extra_evidence", reasons) if reasons else ("compare_first", [])


def prepare(repo, relief_path):
    queue = read_tsv(repo / "docs/sagunto-miniatura/sector21-exclusiones-cribado.tsv")
    relief = {row["part"]: row for row in read_tsv(relief_path)}
    atlas = {
        str(row["id"]): row for row in json.loads(
            (repo/"dist/assets/data/cartography.json").read_text(encoding="utf-8")
        )["buildings"]
    }
    sim_path = repo / "dist/assets/territory/b"
    sim = {
        cell: {str(row["id"]): row for row in json.loads(
            (sim_path/f"{cell}.json").read_text(encoding="utf-8")
        )["buildings"]}
        for cell in {row["tile_simulador_en_datos"] for row in queue}
    }
    transform = geometry_transform()
    catalog = {}
    sector = (732985, 733520, 4395480, 4396020)
    for ident, row in atlas.items():
        if not ident.isdigit():
            continue
        shape = polygon(row, transform)
        bounds = shape.GetEnvelope()
        if overlaps_box(sector, bounds) and shape.IsValid() and shape.Area() > 0:
            catalog[ident] = (bounds, shape)
    groups = {key: [] for key in ZONES}
    for row in queue:
        if row["estado"] != "candidato":
            continue
        ident = row["pieza"]
        body = atlas[ident]
        shape = polygon(body, transform)
        if not shape.IsValid() or shape.Area() <= 0:
            raise ValueError(f"Invalid source footprint: {ident}")
        duplicates = osm_overlaps(shape, catalog)
        atlas_h = body.get("height") or body.get("surfaceHeightEstimate")
        sim_h = sim[row["tile_simulador_en_datos"]].get(ident, {}).get("height")
        h = relief.get(ident)
        contact = float(row["pct_interseccion_union"])
        bucket, reasons = priority(duplicates, atlas_h, sim_h, h, contact)
        groups[zone(row["celda"])].append({
            "cell": row["celda"], "part": ident, "priority": bucket,
            "bounds": shape.GetEnvelope(),
            "centroid_utm_from_queue": [float(row["E_aprox_centro"]), float(row["N_aprox_centro"])],
            "atlas_source_height_m": atlas_h, "sim_source_height_m": sim_h,
            "historical_relief": h, "exact_masks": row["mascaras_cartografia"].split(","),
            "screened_overlap_percent": contact, "osm_overlaps": duplicates,
            "holds": reasons, "status": "needs_evidence_review",
        })
    batches = []
    rank = {"compare_first": 0, "needs_extra_evidence": 1, "trace_render_identity": 2}
    for key, items in groups.items():
        if not items:
            continue
        items.sort(key=lambda i: (rank[i["priority"]], i["cell"], i["part"]))
        extents = [i.pop("bounds") for i in items]
        box = [
            math.floor(min(e[0] for e in extents))-10,
            math.floor(min(e[2] for e in extents))-10,
            math.ceil(max(e[1] for e in extents))+10,
            math.ceil(max(e[3] for e in extents))+10,
        ]
        batches.append(dict(
            id=key, label=ZONES[key], cells=sorted({i["cell"] for i in items}),
            bbox_epsg_25830=box, imagery=wms_urls(box), parts=items,
        ))
    totals = Counter(row["estado"] for row in queue)
    distribution = Counter(i["priority"] for g in batches for i in g["parts"])
    assert sum(distribution.values()) == totals["candidato"]
    return dict(
        scope="sector 21, candidate queue only, does not measure sector completion",
        instructions="Use the images, compare exact masks and inspect both renderers before any restoration.",
        totals=dict(totals), priority_counts=dict(distribution), batches=batches,
    )


if __name__ == "__main__":
    osr.UseExceptions()
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--repo", type=Path, default=ROOT)
    p.add_argument("--relief", type=Path, required=True, help="TSV from audit_roof_heights.py")
    p.add_argument("--output", type=Path, required=True)
    args = p.parse_args()
    args.output.write_text(json.dumps(prepare(args.repo, args.relief), ensure_ascii=False, indent=2)+"\n",
                           encoding="utf-8")
