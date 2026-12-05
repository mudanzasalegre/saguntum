"""Check the exact display mesh footprints against the served city and territory parts.

Run from repository root with GDAL/OGR and Node:
  python research/geospatial/audit_crist_rei_links.py
"""
import json
import subprocess
from pathlib import Path
from osgeo import ogr, osr

ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "dist/assets"
ogr.UseExceptions()


def polygon(rings):
    poly = ogr.Geometry(ogr.wkbPolygon)
    for points in rings:
        ring = ogr.Geometry(ogr.wkbLinearRing)
        for x, y, *_ in points:
            ring.AddPoint_2D(x, y)
        ring.CloseRings()
        poly.AddGeometry(ring)
    return poly


def near_links(poly):
    a, b, c, d = poly.GetEnvelope()
    return a < 732755 and b > 732650 and c < 4395806 and d > 4395710


def building_parts():
    wgs = osr.SpatialReference()
    wgs.ImportFromEPSG(4326)
    wgs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    utm = osr.SpatialReference()
    utm.ImportFromEPSG(25830)
    convert = osr.CoordinateTransformation(wgs, utm)
    for rec in json.loads((ASSETS / "data/cartography.json").read_text())["buildings"]:
        if not any(-.288 < x < -.285 and 39.6795 < y < 39.681
                   for x, y, *_ in rec["coordinates"]):
            continue
        poly = polygon(convert.TransformPoints(r) for r in [rec["coordinates"], *rec.get("holes", [])])
        if near_links(poly):
            yield "atlas", rec["id"], poly
    for rec in json.loads((ASSETS / "territory/b/5_-2.json").read_text())["buildings"]:
        poly = polygon([(730000 + x, 4395000 - z) for x, z in r] for r in rec["rings"])
        if near_links(poly):
            yield "sim", rec["id"], poly


def main():
    raw = subprocess.check_output(["node", "--input-type=module", "-e", """
      import {CRIST_REI_LINKS,cristReiLinkSurface} from './dist/js/sagunto-pedres-blaves.js';
      import {project} from './dist/js/territory-coordinates.js';
      console.log(JSON.stringify(CRIST_REI_LINKS.map(link =>
        [link.id,cristReiLinkSurface({link,project,heightAt:()=>0})])));
    """], cwd=ROOT, text=True)
    parts = [(vis, id_, poly if poly.IsValid() else poly.MakeValid())
             for vis, id_, poly in building_parts()]
    results = []
    for axis, mesh in json.loads(raw):
        rows = mesh["rows"]
        ring = [r[0] for r in rows] + [r[-1] for r in reversed(rows)]
        p = polygon([[(730000 + x, 4395000 - z) for x, _, z in ring]])
        assert p.IsValid(), axis
        hits = [(vis, id_) for vis, id_, part in parts if p.Intersects(part)]
        results.append({"axis": axis, "length_m": round(mesh["length"], 2),
                        "area_m2": round(p.GetArea(), 2), "intersections": hits})
    print(json.dumps(results, indent=2))
    if any(r["intersections"] for r in results):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
