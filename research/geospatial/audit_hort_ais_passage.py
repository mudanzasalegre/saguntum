"""Report network/footprint overlap in Hort d'Ais; requires GDAL/OGR."""
import csv
import json
from pathlib import Path
import sys
from osgeo import ogr

root = Path(__file__).resolve().parents[2] / 'dist/assets'
def asset(name):
    return json.loads((root / name).read_text(encoding='utf-8'))

roads = [r for tile in ('2_-1', '3_-1')
         for r in asset(f'network/{tile}.json')['roads'] if r['osm'] == 163560116]
buildings = [b for tile in ('5_-2', '6_-2')
             for b in asset(f'territory/b/{tile}.json')['buildings']]
assert len(roads) == 2 and roads[0]['b'] == roads[1]['a']

def geom(kind, coords):
    return ogr.CreateGeometryFromJson(json.dumps(dict(type=kind, coordinates=coords)))

out = csv.writer(sys.stdout, delimiter='\t', lineterminator='\n')
out.writerow(('tramo', 'a_pie_red', 'parte', 'longitud_tramo_m', 'solape_eje_m'))
for road in roads:
    line = geom('LineString', road['points'])
    for building in buildings:
        poly = geom('Polygon', [r+[r[0]] if r[-1] != r[0] else r for r in building['rings']])
        if not poly.Intersects(line):
            continue
        length = poly.Intersection(line).Length()
        if length > .01:
            out.writerow((road['id'], road['foot'], building['id'],
                          f'{line.Length():.2f}', f'{length:.2f}'))
