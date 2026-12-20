"""Preserve local water masks while extending only the sea for low views.

Both the full OSM sea and the more detailed regional shorelines are already
in the repositories. All clipping is in Atlas x/z metres. The three outer
points beyond the territory follow the Simulator's offshore horizon.
"""
from pathlib import Path
import math
import gzip
import json
from pyproj import Transformer
from shapely import set_precision
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
from shapely.affinity import scale

dist = Path(__file__).resolve().parents[2] / "dist"
world = json.loads((dist / "assets/territory/world.json").read_bytes())
inv = Transformer.from_crs(25830,4326,always_xy=True).transform
def point(ll):
    return ((ll[0]+.278)*111320*math.cos(math.radians(39.679)),(39.679-ll[1])*111320)

def coords(points):
    return [point(inv(730000+x,4395000-z))for x,z in points]

def document(name):
    file=dist / ("assets/data/"+name+".json")
    return json.loads(file.read_bytes() if file.exists() else gzip.decompress(Path(str(file)+".gz").read_bytes()))

def poly(item):
    return Polygon(list(map(point,item["outer"])),[list(map(point,h))for h in item.get("holes",[])])

def edges(poly):
    def ring(r):
        return [[round(x,4),round(z,4)] for x,z in list(r.coords)[:-1]]
    return [ring(poly.exterior),*[ring(h) for h in poly.interiors]]

full=world['water'][0]
rim=coords(full['outer'])
assert full['outer'][1]==[14000,7500] and len(world['water'])==1
ocean=Polygon([rim[0],*[(x+33000,z+25000) for x,z in rim[:3]],*rim[2:]],[coords(r)for r in full['holes']])
assert ocean.is_valid
out={}
for name in ['puerto','coast','almarda','marjal','palancia']:
    if name=='puerto':
        shape=dict(cx=5350,cz=2250,rx=1700,rz=1700)
        data=(dist / 'js/puerto-mar-data.js').read_text(encoding="utf-8").split("export const seaAreas=")[1].split(";")[0]
        parts=json.loads(data)
    elif name=='coast':
        shape=dict(cx=5325,cz=4225,rx=2500,rz=1750)
        parts=document('coast-water')['polygons']
    else:
        shape=document('landscape-regions')[name]['shape']
        parts=[s for s in document(name+'-water')['surfaces'] if s['kind']=='sea']
    extent=scale(Point(shape['cx'],shape['cz']).buffer(1,quad_segs=96),shape['rx'],shape['rz'])
    wet=unary_union([poly(r) for r in parts])
    # Clip only the outside. Keep every surveyed coastal vertex inside,
    # including the different detail around the two canals and the Grau.
    sea=set_precision(wet.union(ocean.difference(extent.buffer(-.26))),.0001)
    assert sea.is_valid
    assert sea.symmetric_difference(wet).intersection(extent.buffer(-.28)).area<2
    polys=[p for p in getattr(sea,'geoms',[sea]) if p.area>.1]
    out[name]=[edges(p) for p in polys]
    for exterior,*inner in out[name]:
        assert Polygon(exterior,inner).is_valid
        print("islands",len(inner),max([Polygon(h).area for h in inner]+[0]))
    print(name,len(polys),sum(len(p.exterior.coords) for p in polys),round(sea.area))
raw=json.dumps(out,separators=(',',':')).encode()
encoded=gzip.compress(raw,compresslevel=9,mtime=0)
(dist / 'assets/territory/coastal-horizons.bin').write_bytes(encoded[:9]+bytes([255])+encoded[10:])
print(len(raw),len(encoded))
