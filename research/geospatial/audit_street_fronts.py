"""Cross-check a WFS street block with Atlas footprints in 25830, without editing geometry.

Input: central cartography.json (WGS84); ICV Callejero.Portales GeoJSON already
exported in EPSG:25830. Run with GDAL Python bindings and pyproj installed.
"""
import argparse
import json
from pathlib import Path
from osgeo import ogr
from pyproj import Transformer

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("cartography", type=Path)
parser.add_argument("portals", type=Path)
parser.add_argument("--extra-portals", action="append", type=Path, default=[])
parser.add_argument("--street", action="append", required=True, help="ICV nombre field")
parser.add_argument("--bbox", nargs=4, type=float, required=True, metavar=("E1", "N1", "E2", "N2"))
parser.add_argument("--check-way", help="Compare one OSM building footprint against the cadastral union")
args = parser.parse_args()
e1, n1, e2, n2 = args.bbox
selection = ogr.CreateGeometryFromWkt(f"POLYGON(({e1} {n1},{e2} {n1},{e2} {n2},{e1} {n2},{e1} {n1}))")
to_utm = Transformer.from_crs(4326, 25830, always_xy=True).transform
to_wgs = Transformer.from_crs(25830, 4326, always_xy=True).transform
west, south = to_wgs(e1 - 150, n1 - 150)
east, north = to_wgs(e2 + 150, n2 + 150)
buildings = {}
for b in json.loads(args.cartography.read_text())["buildings"]:
    if not any(west <= x <= east and south <= y <= north for x, y in b["coordinates"]):
        continue
    polygon = ogr.Geometry(ogr.wkbPolygon)
    for outline in [b["coordinates"], *b.get("holes", [])]:
        ring = ogr.Geometry(ogr.wkbLinearRing)
        for xy in outline:
            ring.AddPoint_2D(*to_utm(*xy))
        ring.CloseRings()
        polygon.AddGeometry(ring)
    if not polygon.IsValid():
        polygon = polygon.MakeValid()
    if polygon.Intersects(selection):
        buildings[str(b["id"])] = polygon
portals = []
seen = set()
for file in [args.portals, *args.extra_portals]:
    for f in json.loads(file.read_text())["features"]:
        p = f["properties"]
        if p["nombre"] not in args.street:
            continue
        geom = f["geometry"]
        coords = [geom["coordinates"]] if geom["type"] == "Point" else geom["coordinates"] if geom["type"] == "MultiPoint" else []
        for x, y, *_ in coords:
            key = (p.get("id"), p["nombre"], p["portal_label"], round(x, 2), round(y, 2))
            if key in seen or not (e1 <= x <= e2 and n1 <= y <= n2):
                continue
            seen.add(key)
            g = ogr.Geometry(ogr.wkbPoint)
            g.AddPoint_2D(x, y)
            candidates = sorted((b.Distance(g), id) for id, b in buildings.items() if id.startswith("cat-"))[:2]
            portals.append({"street": p["nombre"], "label": p["portal_label"],
                            "e": round(x, 2), "n": round(y, 2),
                            "nearest": [[id, round(d, 2)] for d, id in candidates]})
info = {"bbox": args.bbox, "portals": sorted(portals, key=lambda p:(p["street"],p["n"],p["e"]))}
if args.check_way:
    way = buildings[args.check_way]
    multi = ogr.Geometry(ogr.wkbGeometryCollection)
    overlap = []
    for id, part in buildings.items():
        if not id.startswith("cat-") or not way.Intersects(part):
            continue
        inter = way.Intersection(part)
        area = inter.GetArea()
        if area <= .005:
            continue
        multi.AddGeometry(inter)
        overlap.append((id, round(area, 2)))
    # Have GEOS dissolve overlaps before computing coverage, not sum gross parts.
    united = None
    for part in multi:
        united = part.Clone() if united is None else united.Union(part)
    area = united.GetArea() if united else 0
    info["way"] = {"id": args.check_way, "area_m2": round(way.GetArea(), 2),
                   "overlap_with_union_m2": round(area, 2),
                   "outside_union_m2": round(way.GetArea()-area, 2),
                   "parts": sorted(overlap,key=lambda a:-a[1])}
print(json.dumps(info, ensure_ascii=False, indent=2))
