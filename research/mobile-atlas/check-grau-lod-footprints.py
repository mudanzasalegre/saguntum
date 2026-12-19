"""CPU cross-check of existing Grau Vell source outlines against streamed cadastral rows.
Requires GDAL Python bindings. This does not propose a new shape or change files in dist.
"""
import json
from pathlib import Path
import sys
from osgeo import ogr, osr
osr.UseExceptions(); ogr.UseExceptions()
root = Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
def read(name):
    return json.loads((root / name).read_text())
def crs(code):
    r=osr.SpatialReference(); r.ImportFromEPSG(code)
    r.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    return r
projection=osr.CoordinateTransformation(crs(4326),crs(25830))
def project(ll):
    x,y,_=projection.TransformPoint(*ll); return x-730000,4395000-y
def poly(vertices, holes=()):
    p=ogr.Geometry(ogr.wkbPolygon)
    for rs in [vertices,*holes]:
        r=ogr.Geometry(ogr.wkbLinearRing)
        for x,z in rs:r.AddPoint_2D(x,z)
        r.CloseRings();p.AddGeometry(r)
    assert p.IsValid()
    return p
areas=lambda p:[round(v,3) for v in p.GetEnvelope()]
record=read('assets/data/coast-grau.json')['sites'][0]
assert record['id']=='grau-vell'
parts={p['id']:p for p in record['structures']}
sector=read('assets/territory/b/13_8.json')['buildings']
ids={r['id']:r for r in sector}
checks=[]
for src,kind in [('6910216YJ3961S_part5','tower'),('6910216YJ3961S_part2','warehouse'),
                 ('6910216YJ3961S_part1','courtyard-wing'),('6910203YJ3961S_part1','reception')]:
    part=parts[src]; assert part['role']==kind
    shape=poly(list(map(project,part['polygon']))); found=ids['cat-'+src+'-0']; a=poly(found['rings'][0],found['rings'][1:])
    i=a.Intersection(shape).GetArea(); match=i/a.GetArea()
    others=[]
    for id,row in ids.items():
        if id==found['id']:continue
        rr=row['rings'];x=poly(rr[0],rr[1:]);ia=shape.Intersection(x).GetArea() if shape.Intersects(x) else 0
        if ia>.10:others.append({'id':id,'area':round(ia,3),'fractionOfOther':round(ia/x.GetArea(),5)})
    assert match>.985,(src,round(match,5))
    assert not any(n['fractionOfOther']>.025 for n in others)
    checks.append({'part':src,'kind':kind,'id':found['id'],'shapeM2':round(shape.GetArea(),3),'genericM2':round(a.GetArea(),3),
        'sameAreaM2':round(i,3),'fractionOfGeneric':round(match,5),'outsideGenericM2':round(shape.Difference(a).GetArea(),3),
        'geometryBoundsLocal':areas(shape), 'otherTouch':others})
noClaim={}
for label in ['battery','moat','courtyard','northCourt','well']:
    shape=poly(list(map(project,record['footprints'][label])));
    noClaim[label]={'areaM2':round(shape.GetArea(),3), 'bbox':areas(shape)}
assert set(ids)&{'cat-6910216YJ3961S_part3-0','cat-6910216YJ3961S_part4-0'} == {'cat-6910216YJ3961S_part3-0','cat-6910216YJ3961S_part4-0'}
print(json.dumps({'region':'Costa', 'landmark':'grau-vell','sector':'13_8','overlap':checks,'noClaim':noClaim,
 'retain':['cat-6910216YJ3961S_part3-0','cat-6910216YJ3961S_part4-0'],'projectedFrom':'EPSG:4326','footprintCRS':'EPSG:25830 then Atlas offsets'},indent=2,ensure_ascii=False))
