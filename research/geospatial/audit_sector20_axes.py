"""Measure geometric agreement of ICV and served roads; not passability.

Run from repository root with the sector-20 ICV Callejero.Calles GeoPackage or GeoJSON,
reprojected to EPSG:25830. Inexact matches need a visual and source check.
"""
import csv
import json
import sys
from pathlib import Path
from osgeo import ogr

ogr.UseExceptions()
ROOT = Path(__file__).resolve().parents[2]
SECTOR = (732500, 4395500, 733000, 4396000)
zone = ogr.CreateGeometryFromWkt(
    "POLYGON((732500 4395500,733000 4395500,733000 4396000,"
    "732500 4396000,732500 4395500))"
)


def line(points):
    out = ogr.Geometry(ogr.wkbLineString)
    for x, y in points:
        out.AddPoint_2D(730000+x, 4395000-y)
    return out


def overlaps(a, b):
    return min(a[1], b[1]) >= max(a[0], b[0]) and min(a[3], b[3]) >= max(a[2], b[2])


def context(network, pad=20):
    index = json.loads((network / "index.json").read_text())
    l, s, r, n = SECTOR
    window = (l-pad, r+pad, s-pad, n+pad)
    for rec in index["tiles"]:
        x0, z0, x1, z1 = rec["bounds"]
        if not overlaps(window, (730000+x0, 730000+x1, 4395000-z1, 4395000-z0)):
            continue
        data = json.loads((network / rec["url"]).read_text())
        for record in data["roads"]:
            geom = line(record["points"])
            if overlaps(window, geom.GetEnvelope()):
                yield record, geom


def main():
    source = ogr.Open(sys.argv[1])
    layer = source.GetLayer()
    if not layer.GetSpatialRef() or layer.GetSpatialRef().GetAuthorityCode(None) != "25830":
        raise SystemExit("Required: EPSG:25830")
    roads = [(r, g, g.Buffer(4.0, 8)) for r, g in context(ROOT / "dist/assets/network")]
    output = csv.writer(sys.stdout, delimiter="\t", lineterminator="\n")
    output.writerow(("id_icv", "calle", "modo_icv", "m_en_sector", "m_a_4m",
                     "m_a_4m_mismo_modo", "mejor_id_osm", "mejor_fraccion",
                     "e_medio", "n_medio"))
    for f in layer:
        g = f.GetGeometryRef().Intersection(zone)
        length = g.Length()
        if length <= .02:
            continue
        exterior = f["tipovehiculo_cas"]
        pedestrian = exterior == "Peatón"
        covered = matched = best = None
        best_len = -1
        for record, _, buffer in roads:
            if not overlaps(g.GetEnvelope(), buffer.GetEnvelope()):
                continue
            piece = g.Intersection(buffer)
            lin = piece.Length()
            if lin <= 0:
                continue
            if lin > best_len:
                best, best_len = record, lin
            covered = buffer if covered is None else covered.Union(buffer)
            if (record.get("foot") if pedestrian else record.get("car")):
                matched = buffer if matched is None else matched.Union(buffer)
        centroid = g.Centroid()
        covered_m = g.Intersection(covered).Length() if covered else 0
        matched_m = g.Intersection(matched).Length() if matched else 0
        if not (0 <= matched_m <= covered_m + .001 <= length + .002):
            raise ValueError(f"{f['id']}: covered length cannot exceed source axis")
        output.writerow((f["id"], f["nombre"], exterior, f"{length:.2f}",
                         f"{covered_m:.2f}", f"{matched_m:.2f}",
                         best["id"] if best else "", f"{max(best_len,0)/length:.4f}",
                         f"{centroid.GetX():.2f}", f"{centroid.GetY():.2f}"))


if __name__ == "__main__":
    main()
