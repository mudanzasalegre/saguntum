"""Read the six documented north controls against the present digital track and pavement in plan.

Run with Python 3 + pyproj from the repository root:
    python3 research/validation-v22/check_horno_north_rail.py .
No downloads; no model/build/route output.
"""
import hashlib
import json
import math
import sys
from pathlib import Path

from pyproj import Transformer


def read(path):
    data = path.read_bytes()
    hashes[path.name] = hashlib.sha256(data).hexdigest()
    return json.loads(data)


def distances(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    u = max(0, min(1, t))
    return math.dist(p, (a[0] + dx * u, a[1] + dy * u)), t


def in_triangle(p, a, b, c):
    det = [
        (u[0] - q[0]) * (p[1] - q[1]) - (u[1] - q[1]) * (p[0] - q[0])
        for q, u in ((a, b), (b, c), (c, a))
    ]
    return min(det) > 1e-8 or max(det) < -1e-8


def bearing(dx, dn):
    return round(math.degrees(math.atan2(dx, dn)) % 360, 1)


def world(p):
    lon, lat = to_geo.transform(*p)
    return (lon + .278) * 111320 * math.cos(math.radians(39.679)), (39.679 - lat) * 111320


def terrain(p):
    x, z = world(p)
    bounds = dem["bounds"]
    x, z = (x - bounds["minX"]) / 5, (z - bounds["minZ"]) / 5
    i, j = int(x), int(z)
    w, g = dem["width"], dem["elevations"]
    q, r = x - i, z - j
    return round(sum(g[(j + dz) * w + i + dx] * f * h
                     for dx, f in ((0, 1 - q), (1, q))
                     for dz, h in ((0, 1 - r), (1, r))), 3)


if __name__ == "__main__":
    root = Path(sys.argv[1])
    hashes = {}
    assets = root / "dist/assets/data"
    ctx = read(assets / "horno-context.json")
    dem = read(assets / "port-elevation.json")
    document = read(root / "research/validation-v22/horno-perimeter-rail-controls.json")
    to_grid = Transformer.from_crs(4326, 25830, always_xy=True)
    to_geo = Transformer.from_crs(25830, 4326, always_xy=True)
    track = next(row for row in ctx["railAlignments"] if row["id"] == "horno-perimeter-track")
    vertices = [to_grid.transform(*p) for p in track["coordinates"]]
    paving = ctx["pavementMesh"]
    indices = next(g["indices"] for g in paving["groups"] if g["component"] == "horno-sidewalk")
    tris = [tuple(paving["vertices"][k] for k in indices[i:i+3]) for i in range(0, len(indices), 3)]
    north = [p for p in document["stations"] if p["sector"] == "norte"]
    offsets = [-1.25, -.834, -.5, 0, .5, .834, 1.25]
    result = []
    for j, row in enumerate(north):
        p = row["meanUtm"]
        a, b = [north[k]["meanUtm"] for k in (max(0, j-1), min(len(north)-1, j+1))]
        dx, dn = b[0] - a[0], b[1] - a[1]
        l = math.hypot(dx, dn)
        (distance, t), i = min((distances(p, a, b), i)
                                for i, (a, b) in enumerate(zip(vertices, vertices[1:])))
        samples = [world((p[0] - dn * u/l, p[1] + dx * u/l)) for u in offsets]
        hits = [u for u, s in zip(offsets, samples) if any(in_triangle(s, *tri) for tri in tris)]
        result.append(dict(id=row["id"], nearestSegment=i, t=round(t, 2), distanceM=round(distance, 2),
                           toFirstAndLastM=[round(math.dist(p, v), 2) for v in (vertices[0], vertices[-1])],
                           bearingGridNorthDeg=bearing(-dx, -dn), sidewalkOffsetsM=hits,
                           contextMdt05M=terrain(p)))
    a, b = vertices[:2]
    print(json.dumps(dict(inputsSha256=hashes, crs="EPSG:25830",
                          digitalDepartureBearingDeg=bearing(a[0]-b[0], a[1]-b[1]),
                          sampleOffsetsM=offsets, controls=result), indent=2))
