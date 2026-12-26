"""Calvari V8, direct returns and the separate high- and low-roof populations.

System Python with NumPy, scipy, shapely >=2.1, pyproj, laspy/lazrs.
Reuse an exact, private research/blender/snapshot.py capture of Arthur's V7.
"""
import sys
sys.dont_write_bytecode=True
import numpy as np
from scipy.optimize import least_squares
from scipy.spatial import cKDTree
import shapely
from shapely.geometry import Polygon
from medidas import Survey,options,read,stats,laspy,TMP

SHA="d9e0739df8528742c2c4e160eb2dfeda72ddf1bc44bd43420d7e86c0f4d0c007"
cfg=options()
work=cfg.destination
snap=work/'ca04-v07'
if not snap.is_dir():snap=TMP/'cal7'
E=read(snap/'Calvari'/'scene.json')
I=read(snap/'Soledad'/'scene.json')
assert E['sha256']==I['sha256']==SHA and len(I['objects'])==93 and len(E['objects'])==379
def mesh(k,scene='Calvari'):return np.load(snap/scene/f'{k:04d}.npz')
def v(k):return mesh(k)['v'].astype(float)

O=np.asarray(E['origin'])
C=(v(9)[0]+v(9)[8])/2
C[2]=0
d=v(290)[0]-v(290)[1]
d[2]=0
d/=np.linalg.norm(d)
B=np.array([[d[1],-d[0],0.],d,[0.,0.,1.]]).T
def local(p):return (p-C)@B
def world(p):return np.array(p)@B.T+C
def l(k):return local(v(k))

s=Survey(O,'El Calvari · Soledad 2022 en la envolvente registrada V7',['733-4396'],
         cfg.tiles,[-105.,105.,-105.,105.])
s.index['frames']['ermita']=dict(origin=C.tolist(),basis=B.tolist(),
    convention='Puerta interior, X hacia el lado occidental, Y hacia el presbiterio, Z hacia arriba')
P=local(s.points)
x,y,z=P.T
zone=(x>-8)&(x<7)&(y>-2.5)&(y<13.)
ridge=zone&(z>7.06)&(z<9.3)
high=ridge&(y>1.15)
pts=P[high]
def high_profile(a,p):
    u,v,h,left,right,rear,rise=a
    dx=p[:,0]-u
    dy=p[:,1]-v
    return h+rise*np.minimum(dy,0)-np.hypot(dx*np.where(dx<0,left,right),np.maximum(dy,0)*rear)
seed=4118
test=np.zeros(len(pts),bool)
test[np.random.default_rng(seed).permutation(len(pts))[:int(.22*len(pts))]]=True
a=least_squares(lambda a:high_profile(a,pts[~test])-pts[~test,2],
                [.05,7.4,8.94,.39,.39,.38,0],loss='soft_l1',f_scale=.046)
assert a.success
err=high_profile(a.x,pts)-pts[:,2]
s.index['fits']['nave_abside']=dict(frame='ermita',seed=seed,
    axes=['x0','y0','z0','pendiente x negativo','pendiente x positivo','pendiente y posterior','alza longitudinal'],
    coefficients=a.x.tolist(),train=stats(err[~test]),holdout=stats(err[test]),all=stats(err),
    excludedTraining=0,testIndices=np.flatnonzero(test).tolist(),loss='soft_l1 0.046 m',
    cluster=[-8.,7.,1.15,13.,7.06,9.3])
s.data['nave_abside']=s.points[high]
s.data['cabecera']=s.points[ridge&(y>7.23)]
s.data['frente_altas']=s.points[ridge&(y<=1.15)]
s.data['fachada_y_cubiertas']=s.points[zone&(abs(x)<6.15)&(y>-.5)&(y<11.1)&(z>4.1)&(z<11.55)]
s.data['conjunto_inclusivo']=s.points[zone]
s.data['ala_trasera']=s.points[zone&(x>2.)&(y>7.3)&(z>4.1)&(z<5.4)]
s.data['contrafuertes_principales']=s.points[zone&(abs(x)>3.3)&(abs(x)<5.65)&(y>.4)&(y<8.2)&(z>5.47)&(z<7.05)]
s.band('ala_oeste','ermita',[2.,6.,.4,11.1,4.1,5.4],4119)
s.band('ala_este','ermita',[-6.,-3.3,.4,7.8,4.1,5.4],4120)
s.data['reservados']=np.vstack([s.data[key][fit['testIndices']] for key,fit in s.index['fits'].items()])
assert len(np.unique(s.data['reservados'],axis=0))==len(s.data['reservados'])

# Recover all 218 original marker centres, including the 184 high ones, and
# independently check their registration against unrounded CNIG coordinates.
marks=v(280).reshape(-1,6,3).mean(1)
distance,index=cKDTree(s.points).query(marks)
assert distance.max()<.00001 and len(np.unique(index))==218
old=np.zeros(len(P),bool)
old[index]=True
assert (old&high).sum()==184
s.index['v7Markers']=dict(n=len(marks),high=184,maxTransferM=float(distance.max()))
s.data['v7_184']=s.points[old&high]
s.data['v7_218']=s.points[old]
s.data['altas_fuera_de_la_seleccion_v7']=s.points[high&~old]
v7=shapely.union_all([Polygon(l(i)[:,:2]).buffer(0.) for i in [290,291,292]])
outside=ridge&~shapely.contains_xy(v7.buffer(.12),x,y)
assert outside.sum()==35
s.data['altas_fuera_de_planta_v7']=s.points[outside]
s.data['testigos_fuera_ermita']=s.points[(abs(x)<64)&(y>-78)&(y<45)&~zone]

# A different pulse population. Multiple echoes locate transitions from the
# upper roof to the buttresses and from the buttresses to the low roofs.
# Never count later echoes against a vertical first-visible-surface cast.
las=laspy.read(cfg.tiles/s.index['tiles'][0]['name'])
m=(las.number_of_returns>1)&(las.classification==6)&(las.synthetic==0)&(las.withheld==0)&(las.overlap==0)
xyz=np.column_stack([np.asarray(getattr(las,k))[m] for k in 'xyz'])-O
n=np.asarray(las.return_number)[m]
del las
raw=local(xyz)
a,b,c=raw.T
s.index['supports']={}
for name,sign in [('este',-1),('oeste',1)]:
    for j,(lo,hi) in enumerate([(.4,1.3),(3.54,4.59),(6.65,8.1)]):
        ok=(a*sign>3.32)&(a*sign<5.6)&(b>lo)&(b<hi)&(c>5.47)&(c<7.05)
        slope,intercept=np.polyfit(a[ok],c[ok],1)
        assert ok.sum()>=3 and -.52<slope*sign<-.20
        residual=slope*a[ok]+intercept-c[ok]
        s.index['supports'][name+str(j)]=dict(
            slope=float(slope),intercept=float(intercept),fit=stats(residual),
            xRange=[float(min(a[ok])),float(max(a[ok]))],yRange=[float(min(b[ok])),float(max(b[ok]))],
            localSamples=np.column_stack((raw[ok],n[ok])).round(5).tolist())
        s.data['multiples_'+name+str(j)]=xyz[ok&(n==1)]
edge=(abs(a)<4.4)&(b>7.23)&(b<12)&(c>7.22)&(c<9.3)&(n==1)
s.data['multiples_borde_alto']=xyz[edge]
s.index['edgeEchoes']=dict(
    note='El pulso cruza el borde. El primer eco puede quedar desplazado fuera del alero.',
    distributionM=np.quantile(np.hypot(a[edge],b[edge]-7.4),[0,.25,.5,.75,1]).tolist(),
    firstEchoes=len(xyz[edge]))

# Original side-wall reveal outlines in the V7 intrados planes. Keep each
# real irregular profile and its elevation. Only the supporting wall moves.
s.index['openings']={}
for name,sign,ys in [('este',-1,[1.6,2.7,4.04,5.62]),('oeste',1,[1.22,2.74,3.10,6.15])]:
    p=l(0)
    p=p[(p[:,0]*sign>(5.8 if sign<0 else 4.45))&(p[:,2]>1.8)&(p[:,2]<4.22)]
    cuts=(np.array(ys[:-1])+ys[1:])*.5
    rings=[]
    for number in range(4):
        q=np.unique(p[np.searchsorted(cuts,p[:,1])==number,1:],axis=0)
        assert len(q)==5
        t=q-q.mean(0)
        rings.append(q[np.argsort(np.arctan2(t[:,1],t[:,0]))].tolist())
    s.index['openings'][name]=rings
    wall=Polygon([(.94,-1.7),(7.73 if sign<0 else 10.77,-1.7),
                  (7.73 if sign<0 else 10.77,4.40),(.94,4.40)],rings)
    assert wall.is_valid
    triangles=shapely.constrained_delaunay_triangles(wall)
    assert abs(sum(t.area for t in triangles.geoms)-wall.area)<1e-8
    s.index['openings'][name+'_wall']=[np.asarray(t.exterior.coords)[:3].tolist() for t in triangles.geoms]

# Difference against the *inside* of the fabric. The original, uncut terrain
# remains available as a hidden control. Barycentric interpolation leaves
# every surface outside the envelope at exactly its former plane and UV.
t=np.linspace(0,np.pi,49)
ring=[(-3.26,.45),(3.26,.45),(3.26,.89),(4.34,.89),(4.34,6.47),(3.26,6.47)]
ring.extend(np.c_[3.26*np.cos(t),7.235+3.26*np.sin(t)].tolist())
ring.extend([(-3.26,6.47),(-4.34,6.47),(-4.34,.89),(-3.26,.89)])
plan=world(np.c_[ring,np.zeros(len(ring))])[:,:2]
poly=Polygon(plan)
assert poly.is_valid
terrain=mesh(378)
p=terrain['v'][terrain['f']].astype(float)
uv=terrain['uv']
lo,hi=plan.min(0),plan.max(0)
ids=np.flatnonzero(((p[:,:,:2].max(1)>lo)&(p[:,:,:2].min(1)<hi)).all(axis=1))
deleted=[]
patch=[]
uvpatch=[]
slots=[]
area=0
for k in ids:
    q=p[k,:,:2]
    base=Polygon(q)
    if not base.intersects(poly):continue
    deleted.append(k)
    rem=base.difference(poly)
    area+=base.area-rem.area
    H=np.c_[q,np.ones(3)]
    for triangle in shapely.constrained_delaunay_triangles(rem).geoms:
        xy=np.asarray(triangle.exterior.coords)[:3]
        w=np.c_[xy,np.ones(3)]@np.linalg.inv(H)
        if np.linalg.det(w)<0:w=w[::-1]
        patch.append(w@p[k])
        uvpatch.append(w@uv[k])
        slots.append(terrain['m'][k])
assert abs(poly.area-area)<.00001
np.savez_compressed(work/'ca04-mask.npz',deleted=deleted,patch=patch,uv=uvpatch,slots=slots)
s.index['terrainMask']=dict(localXY=ring,worldXY=plan.tolist(),epsg25830XY=(plan+O[:2]).tolist(),
    areaM2=poly.area,removedTriangles=len(deleted),reclippedTriangles=len(patch),
    description='Sólo bajo el interior. El plano pedestre de acceso, muros y contactos exteriores permanecen intactos.')
s.save(work,'ca04')
