"""Inventory every 100 m cell of Sagunto sector 21, without certifying visual coverage.

Run with GDAL Python: audit_sector21_coverage.py ICV-Calles.gpkg ICV-Portales.gpkg
Both inputs must be in ETRS89 / UTM zone 30N (EPSG:25830).
"""
import csv
import json
import sys
from osgeo import ogr

E, N = 733000, 4395500
ogr.UseExceptions()


def box(e, n, size):
    r, t = e + size, n + size
    return ogr.CreateGeometryFromWkt(f"POLYGON(({e} {n},{r} {n},{r} {t},{e} {t},{e} {n}))")


def records(path):
    ds = ogr.Open(path)
    layer = ds.GetLayer()
    if not layer.GetSpatialRef() or layer.GetSpatialRef().GetAuthorityCode(None) != '25830':
        raise ValueError(f"{path}: EPSG:25830 required")
    for f in layer:
        yield str(f['id']), f['nombre'], f.GetGeometryRef().Clone()


def main():
    zone = box(E, N, 500)
    axes = [(i, s, g.Intersection(zone)) for i, s, g in records(sys.argv[1])]
    axes = [(i, s, g) for i, s, g in axes if g.Length() > .02]
    portals = {}
    for i, name, g in records(sys.argv[2]):
        point = g if g.GetGeometryName() == 'POINT' else g.GetGeometryRef(0)
        if point is None or point.IsEmpty():
            continue
        x, y = point.GetX(), point.GetY()
        if E <= x < E + 500 and N <= y < N + 500:
            if i in portals:
                raise ValueError(f"duplicate portal ID {i}")
            portals[i] = (name, int((x-E)//100), 4-int((y-N)//100))
    print(json.dumps({"axes":len(axes), "named_labels":len({s for _,s,_ in axes if s}),
                      "axes_m":round(sum(g.Length() for _,_,g in axes), 2),
                      "portals":len(portals)}, ensure_ascii=False), file=sys.stderr)
    output = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
    output.writerow(('celda','ejes_icv','portales_icv','m_eje_recortado','rotulos_icv'))
    for row in range(5):
        for col in range(5):
            cell = box(E + col*100, N + (4-row)*100, 100)
            lengths = [(s, g.Intersection(cell).Length()) for _,s,g in axes if g.Intersects(cell)]
            lengths = [(s,m) for s,m in lengths if m > .02]
            count = sum((c,r) == (col,row) for _,c,r in portals.values())
            output.writerow((f'{chr(65+col)}{row+1}', len(lengths), count,
                             f'{sum(m for _,m in lengths):.2f}',
                             ' · '.join(sorted({s for s,_ in lengths if s}))))


if __name__ == '__main__':
    main()
