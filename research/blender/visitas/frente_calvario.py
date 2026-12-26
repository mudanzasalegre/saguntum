"""Front elevation of the Soledad sanctuary from V7 and Sagunto Turismo, 2015.

The photo supplies ratios and visible construction only. It is not a texture.
Run with system Python, shapely >=2.1, after medir_calvario.py.
"""
import sys
sys.dont_write_bytecode=True
import numpy as np
from shapely.geometry import Polygon,box
import shapely
from medidas import options
import json

D=options().destination
# Homography on the V7 outer edges, eaves and plinth. The offset of the
# rectified door axis is reported. The actual V7 entry stays in place.
image=np.array([[227,251],[599,174],[220,428],[620,418]],float)
frame=np.array([[-5.294,5.73],[4.808,5.73],[-5.294,.275],[4.808,.275]])
A=[]
for (x,y),(u,v) in zip(image,frame):
    A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]])
H=np.r_[np.linalg.solve(A,frame.ravel()),1].reshape(3,3)
def project(q):
    p=np.c_[q,np.ones(len(q))]@H.T
    return p[:,:2]/p[:,2:]
picks=[[349,105],[414,84],[359,97],[408,79],[280,184],[503,121],[296,181],[483,128],
       [320,145],[459,106],[236,241],[585,161],[349,433],[424,431],[363,433],[417,433],
       [390,321],[389,286],[384,272],[384,195],[269,380],[269,322],[529,360],[529,287],
       [383,48],[381,63],[383,38]]
record=dict(source='https://saguntoturismoblog.wordpress.com/wp-content/uploads/2015/09/3-soldedad.jpg',
    dimensionsPx=[640,480],image=image.tolist(),frame=frame.tolist(),H=H.tolist(),pixels=picks,
    projectedXZ=project(picks).round(5).tolist())

# Regularise each ogee at tangent continuity. Two different widths survive
# on either side of the door. Upper levels are tied to the V7 bell seat.
def cubic(points,count=12):
    a,b,c,d=np.asarray(points)
    return [((1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d).tolist()
            for t in np.linspace(0,1,count+1)[1:]]
def flank(sign):
    end=4.808 if sign>0 else 5.294
    xmid=3.587 if sign>0 else 3.622
    start=end-.455
    x2=xmid-.672
    t=[(end,5.63),(start,5.63)]
    t+=cubic([t[-1],(xmid+.525,5.63),(xmid,6.45),(xmid,7.48)])
    t.append((x2,7.48))
    t+=cubic([t[-1],(x2,7.95),(2.245,8.225),(1.87,8.26)])
    t+=cubic([t[-1],(1.235,8.32),(.942,8.57),(.942,9.174)])
    return [[sign*x,z]for x,z in t]
profile=flank(-1)+flank(1)[::-1]
record['profile']=profile
def arc(u,h,r,n=32):
    return [(u+r*np.cos(t),h+r*np.sin(t))for t in np.linspace(0,np.pi,n+1)]
def arch(u,sill,h,r):
    return Polygon([(u+r,sill),*arc(u,h,r),(u-r,sill)])
door=[0.,.019,2.798,.969]
panels=[[-3.453,1.51,2.735,.466],[.035,4.16,5.889,.425],[3.361,1.53,2.746,.467]]
record.update(door=door,panels=panels)
wall=Polygon([(-5.294,-1.37),*profile,(4.808,-1.37)])
openings=shapely.union_all([arch(*p) for p in panels+[door]])
front=wall.difference(openings)
def triangles(polygon):
    if polygon.is_empty:return []
    tri=shapely.constrained_delaunay_triangles(polygon)
    assert abs(polygon.area-sum(p.area for p in tri.geoms))<.00001
    return [np.asarray(p.exterior.coords)[:3].tolist()for p in tri.geoms if p.area>1e-8]
record['render']=triangles(front)
record['rear']=triangles(wall.difference(arch(*door)))
# Paint seams are a single clipped skin. They do not form projecting
# boards or extend over a recess. The plinth remains independent.
lines=[]
dz=.519
dx=1.006
for row,z in enumerate(np.arange(.277,9.25,dz)):
    lines.append(box(-5.4,z-.013,4.9,z+.013))
    for x in np.arange(-6,6)*dx+(row%2)*dx/2+.033:
        lines.append(box(x-.012,z,x+.012,z+dz))
voids=[arch(*door)]
sunbursts=[]
for u,sill,h,r in panels:
    extra=.329 if sill<3. else .312
    annulus=Polygon([*arc(u,h,r+extra),*arc(u,h,r)[::-1]])
    voids.append(annulus)
    sunbursts.append(annulus)
mask=wall.difference(shapely.union_all([openings,*voids]))
record['seams']=triangles(shapely.union_all(lines).intersection(mask))
np.savez_compressed(D/'ca04-front.npz',**{k:np.asarray(record.pop(k))for k in ('render','rear','seams')})
(D/'ca04-front.json').write_text(json.dumps(record,indent=2,ensure_ascii=False),encoding='utf8')
print('projected head top, sill section, door',project(picks)[[0,1,16,17,18,19,20,21,22,23]])
