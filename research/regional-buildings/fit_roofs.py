"""Fit simple planes to the ICV 2015 building-height raster. Never replace a measured peak."""
import argparse
from collections import Counter
import json
import math
from pathlib import Path
import numpy as np
from pyproj import Transformer
import rasterio
from rasterio.windows import from_bounds
import shapely
from shapely.geometry import Polygon
from sources import HERE, TIF, REGIONS, source, simulator, adjacent, atlas


def windows(cache):
    # Work in the same east/south axes as the municipal viewer. Sheets overlap,
    # but NoData on one side of a seam is not a building with zero height.
    rasters = []
    for sheet in ("0668.tif", "0669.tif", "0696.tif"):
        with rasterio.open(source(cache, sheet, TIF + sheet)) as src:
            assert src.crs.to_epsg() == 25830 and src.res == (1, 1) and src.nodata == -9999
            win = from_bounds(max(730000, src.bounds.left), max(4386000, src.bounds.bottom),
                              min(744500, src.bounds.right), min(4405500, src.bounds.top), src.transform)
            tx = src.window_transform(win)
            rasters.append((int(tx.c - 730000), int(4395000 - tx.f), src.read(1, window=win)))
    return rasters


def fit(poly, height, rasters):
    if height < 3.5 or not poly.is_valid or poly.area < 46 or poly.area > 48000:
        return
    l, t, r, b = poly.bounds
    ix, iz = math.floor(l), math.floor(t)
    w, h = math.ceil(r) - ix, math.ceil(b) - iz
    if w > 620 or h > 620:
        return
    pixels = None
    for x, z, grid in rasters:
        u, v = ix - x, iz - z
        if u < 0 or v < 0 or u+w > grid.shape[1] or v+h > grid.shape[0]:
            continue
        data = grid[v:v+h, u:u+w]
        if np.max(data) <= 0:
            continue
        pixels = data if pixels is None else np.maximum(data, pixels)
    if pixels is None:
        return
    # Stay clear of parapets, adjacent eaves and internal courtyards.
    x, z = np.arange(w)+ix+.5, np.arange(h)[:, None]+iz+.5
    mask = shapely.contains_xy(poly.buffer(-.85), x, z)
    ok = mask & (pixels > 1.8) & (pixels < 95)
    size = int(ok.sum())
    if size < 24 or size < mask.sum() * .91:
        return
    y = pixels[ok].astype(float)
    if abs(np.median(y) - height) > min(2.5, max(1.25, height * .21)):
        return
    baseline = np.median(abs(y - np.median(y)))
    if baseline < .245:
        return
    origin = np.array([(l+r)*.5, (t+b)*.5])
    q = np.array(poly.exterior.coords[:-1]) - origin
    delta = np.roll(q, -1, axis=0) - q
    axis = delta[np.argmax((delta**2).sum(axis=1))]
    axis = axis / np.linalg.norm(axis)
    rows, cols = ok.nonzero()
    xy = np.column_stack((x[cols], z[rows, 0])) - origin
    if size > 1000:
        ids = np.linspace(0, size-1, 1000, dtype=int)
        xy, y = xy[ids], y[ids]
    best = None
    for normal in (axis, np.array([-axis[1], axis[0]])):
        s = xy @ normal
        boundary = q @ normal
        lo, hi = boundary.min(), boundary.max()
        if hi-lo < 3:
            continue
        for fraction in (None, .50, .42, .58, .33, .67):
            crest = lo + fraction*(hi-lo) if fraction is not None else None
            if crest is not None and min(sum(s < crest), sum(s > crest)) < len(s)*.22:
                continue
            a = s if crest is None else -abs(s-crest)
            slope, offset = np.polyfit(a, y, 1)
            keep = abs(y-(a*slope+offset)) < .58
            if keep.sum() < len(a)*.87:
                continue
            slope, offset = np.polyfit(a[keep], y[keep], 1)
            if not .066 <= abs(slope) <= .55 or crest is not None and slope < 0:
                continue
            rise = abs(slope)*(hi-lo if crest is None else max(hi-crest, crest-lo))
            if not .82 < rise < min(6, height*.42):
                continue
            residual = abs(y - (a*slope + offset))
            mad = np.median(residual)
            if mad > min(.265, baseline*.43) or np.quantile(residual, .9) > .58:
                continue
            # Reject an apparent ridge if one side is effectively horizontal.
            if crest is not None and any(abs(np.polyfit(a[side], y[side], 1)[0]-slope) > abs(slope)*.46
                                         for side in ((s < crest) & keep, (s > crest) & keep)):
                continue
            score = mad + (.022 if crest is not None else 0)
            if best is None or score < best[0]:
                profile = [round(float(c), 5) for c in normal] + [
                    None if crest is None else round(float(crest), 3), round(float(slope), 4)]
                best = (score, profile, size, round(float(mad), 3))
    return list(best[1:]) if best else None


def main(cache):
    rasters = windows(cache)
    out = {}
    seen = set()
    stats = Counter()
    ledger = HERE / "icv-profiles.json"
    prior = json.loads(ledger.read_bytes()) if ledger.exists() else {}
    core = {b["id"] for b in atlas("")["buildings"]}
    def candidate(key, year, height, rings, owner):
        if not year or year > 2015 or not height or key in core or key in seen:
            return
        seen.add(key)
        x, z = rings[0][0]
        if x < 5650 and z < 3200:  # Keep the manually registered town and surrounding hills intact.
            return
        result = fit(Polygon(rings[0], rings[1:]), height, rasters)
        if result:
            out[key] = result
            stats[owner] += 1
    for sector, building, row in simulator():
        if building.get("heightSource") != "lidar" or row[3] and row[0] not in prior:
            continue
        candidate(row[0], row[4] if len(row)>4 else 0, building["height"], building["rings"], "municipio")
    attrs = adjacent(cache)
    tf = Transformer.from_crs(4326, 25830, always_xy=True)
    def xy(lon, lat):
        east, north = tf.transform(lon, lat)
        return east-730000, 4395000-north
    for prefix in REGIONS.values():
        for b in atlas(prefix)["buildings"]:
            lookup = (b.get("municipality"), b.get("parentId"))
            if lookup not in attrs or not b.get("surfaceHeightEstimate"):
                continue
            rings = [[xy(*p) for p in ring] for ring in [b["coordinates"], *b.get("holes", [])]]
            candidate(b["id"], attrs[lookup][0], b["surfaceHeightEstimate"], rings, lookup[0])
    ledger.write_text("{\n" + ",\n".join(f'  "{k}": {json.dumps(out[k])}' for k in sorted(out)) + "\n}\n",
                      encoding="utf-8", newline="\n")
    print("New slopes", len(out), stats, "ridge", sum(r[0][2] is not None for r in out.values()))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("cache", type=Path)
    main(parser.parse_args().cache)
