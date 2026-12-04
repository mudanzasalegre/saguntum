"""Match public general FXCC labels to scene building parts; no unit details."""
import json
from pathlib import Path
import sys
from osgeo import ogr
ogr.UseExceptions()

root = Path(__file__).resolve().parents[2] / 'dist/assets/territory'
file = ogr.Open(sys.argv[1])
if not file:
    raise SystemExit("Pass the general FXCC DXF, not the ZIP.")
outlines = ogr.Geometry(ogr.wkbMultiLineString)
labels = []
for feat in file.GetLayer():
    layer, geo = feat.GetField('Layer'), feat.GetGeometryRef()
    if layer in ('PG-LI','PG-LP') and geo.GetGeometryName() == 'LINESTRING':
        outlines.AddGeometry(geo)
    elif layer == 'PG-AA' and geo.GetGeometryName() == 'POINT':
        labels.append((feat.GetField('Text'),geo.Clone()))
faces = []
for geo in outlines.Polygonize():
    matches = [label for label,point in labels if geo.Contains(point)]
    if len(matches) == 1:
        faces.append((matches[0],geo.Clone()))
print('caras_etiquetadas',len(faces))
wanted = {f'cat-3160210YJ3936A_part{i}-0' for i in [1,19,22,25,35,36]}
for tile in ('5_-2','6_-2'):
    for part in json.loads((root / f'b/{tile}.json').read_text())['buildings']:
        if part['id'] not in wanted:
            continue
        coords = [[[730000+x,4395000-z] for x,z in ring+[ring[0]]] for ring in part['rings']]
        geo = ogr.CreateGeometryFromJson(json.dumps({'type':'Polygon','coordinates':coords}))
        scored = [(geo.Intersection(p).GetArea()/geo.Union(p).GetArea(),label,p.GetArea())
                  for label,p in faces if geo.Intersects(p)]
        score, label, area = max(scored)
        print(part['id'],label,round(area,1),round(score,4),part['levels'],part['height'],sep='\t')
