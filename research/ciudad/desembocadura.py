"""Measured delta cover, cross-sections and seasonal shoreline observations."""
from cnig import *
import shapely
from shapely.geometry import Polygon,Point,LineString,box

from pyproj import Transformer
from collections import Counter
import scipy.ndimage as ndi
from scipy.spatial import cKDTree
DELTA=QA/'delta'
DELTA.mkdir(parents=True,exist_ok=True)
merc=Transformer.from_crs(4326,25830,always_xy=True).transform
def local(lon,lat):
    x,y=merc(lon,lat)
    return np.asarray(x)-730000,4395000-np.asarray(y)
def survey():
    return load(ROOT/'dist/assets/data/landscape-palancia.json')['sites'][0]['survey']
def poly(out):
    return Polygon(np.column_stack(local(*np.asarray(out).T)))
def landscape():
    q=survey()
    return dict(boundary=poly(q['deltaPolygon']),**{r['id']:poly(r['outer']) for k in ('vegetationPolygons','waterPolygons') for r in q[k]})
def scan_group(shape):
    pts=select(shape.bounds,(2,3,4,5,6,9,17))
    shapely.prepare(shape)
    cover=shapely.contains_xy(shape,pts['x']*.001,pts['z']*.001)
    return pts[cover]
def report():
    q=survey()
    for name in ('739-4395','739-4396'):
        header=load(files(name)[2])
        print(name,header['utc'],header['classes'].get('9',0))
    for name,p in landscape().items():
        a=scan_group(p)
        print(name,round(p.area),np.round(p.bounds,1).tolist(),dict(Counter(a['c'].tolist())),np.round(np.percentile(a['y'][a['c']==2]*.001,[2,50,98]),2).tolist())
    print('stops',[(k,np.round(local(*v),2).tolist()) for k,v in q['focusCoordinates'].items()])
if __name__=='__main__':report()
