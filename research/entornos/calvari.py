"""Calvari de Sagunt. Malla conformada a los muros y rasante de las terrazas.

Reproduce con scipy, shapely, pyproj y numpy. Las cotas del suelo PNOA-Cob3
se pueden volver a medir con --nube fichero.npy de research/ciudad/cnig.py.
El modo sin red usa las observaciones agregadas que acompañan al generador.
"""
from pathlib import Path
import argparse
import json
import math
import subprocess

from pyproj import Transformer
import numpy as np
import shapely
from shapely.geometry import LineString,Polygon,Point
from scipy.spatial import Delaunay, cKDTree
from scipy.sparse import coo_array,diags
from scipy.sparse.linalg import spsolve

here = Path(__file__).resolve().parent
root = here.parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--nube', type=Path)
parser.add_argument('--salida', type=Path)
parser.add_argument('--mediciones', type=Path, default=here/'calvari-medidas.json')
args=parser.parse_args()
q=json.loads(subprocess.check_output(['node',str(here/'calvari-cotas.mjs')],cwd=root))
rec=q['rec']
er=q['er']
origin=np.array(er['front'])
co,sn=math.cos(er['yaw']),math.sin(er['yaw'])
A=np.array([[co,sn],[-sn,co]])
def local(points):return (np.array(points)-origin)@A
def atlas(points):return np.array(points)@A.T+origin
def project(a,b):
    return ((a+.278)*111320*math.cos(math.radians(39.679)),(39.679-b)*111320)
def path(c):return np.array([project(*p) for p in c])

route=path(rec['path'])
walls=[path(w['coordinates']) for w in rec['retainingWalls']]
stairs=[path(s['coordinates']) for s in rec['stairs']]
join=np.array(q['last'])
gate=q['gate']
def portal(u,v):
    c=math.cos(gate['yaw'])
    s=math.sin(gate['yaw'])
    return np.array([gate['x']+u*c+v*s,gate['z']-u*s+v*c])
def join_edge(i,side):
    base=join[i]
    target=np.array([*portal(1.23*side,.44),join[6,2]])
    v=(base[0]-gate['x'])*math.sin(gate['yaw'])+(base[1]-gate['z'])*math.cos(gate['yaw'])
    limit=(v-.45)/(v-.44)
    return np.stack([base+(target-base)*t for t in [.20,.4,.6,.8,limit]])
left,right=join_edge(0,-1),join_edge(12,1)
corners=np.vstack([join,left,right])

shrines=np.array(q['rows'])
trees=np.array(q['trees'])
first=np.array([[u['x'],u['z']] for u in q['landing']['polygon']])
# Bordes oeste, sur y este leídos en la ortofoto ICV 2025, con apoyo
# de las líneas de OSM. Cierre en la primera sección del enlace nativo.
# El frente del templo se prolonga 7 cm bajo el zócalo de fachada.
ring=[
    *left[::-1,:2],*join[:,:2],*right[:,:2],
    portal(1.27,.45),portal(3.88,.33),portal(3.88,.884),portal(7.43,.884),
    (-175.20,84.6),(-175.65,89.8),(-177.4,91.74),
    (-181.52,90.13),(-182.3,90.90),(-181.79,93.26),(-183.68,96.18),
    (-186.23,97.72),(-189.91,96.85),(-190.32,97.05),
    (-190.10,98.05),(-189.33,100.96),(-186.03,105.97),
    (-182.47,111.74),(-180.59,114.64),(-179.52,119.17),(-179.49,123.43),
    (-181.39,127.43),(-183.35,128.96),(-189.77,126.04),(-202.73,116.95),
    *atlas([(6.27,1.30),(5.31,-.025),(-5.43,-.025)]),
    (-224.11,105.62),(-231.0,105.5),(-233.64,105.81),
    (-236.64,105.13),(-239.40,103.11),(-239.93,100.43),
    (-238.5,97.11),(-239.4,95.55),(-241.9,93.43),
    (-243.47,90.04),(-244.57,84.43),(-246.48,79.11),(-247.44,75.9),
    (-247.84,69.18),(-247.2,65.6),(-244.2,62.11),(-242.58,61.53),
    (-233.82,61.63),(-228.58,60.46),(-221.40,60.96),(-205.42,64.99),
    (-189.61,69.55),(-177.04,73.02),portal(-4.11,2.38),portal(-3.85,.56),
    portal(-3.88,.33),portal(-1.27,.45)
]
# Apoyo del atajo. El firme continúa bajo los peldaños de
# la ermita porque el eje de la fachada cambia con la corrección LiDAR.
outline=Polygon(ring)
assert outline.is_valid
# El paso libre del segundo tramo enlaza las dos curvas altas. Su anchura
# procede del modelo previo, su desembarco se prolonga hasta la última vuelta.
stairs[1]=np.vstack([stairs[1],[-184.399,122.778]])
def section(line):
    e=np.diff(line,axis=0)
    e/=np.linalg.norm(e,axis=1)[:,None]
    n=np.stack((-e[:,1],e[:,0]),axis=1)
    n=np.vstack([n[0], np.diff(n,axis=0)/2+n[:-1],n[-1]])
    return n/np.sum(n*n,axis=1)[:,None]
def band(line,width):
    N=section(line)*width
    return Polygon([*(line+N),*(line-N)[::-1]])
def structure(g):
    return shapely.set_precision(g,.0001)
wall_bands=[structure(LineString(m).buffer(.156,cap_style='flat',join_style='mitre')) for m in walls]
stair_pit=structure(band(stairs[1],.90))
assert shapely.distance(stair_pit,shapely.union_all(wall_bands))>.005
domain=structure(outline).difference(shapely.union_all(wall_bands+[stair_pit]))
assert domain.is_valid and domain.geom_type=='Polygon'

# Delaunay con frontera forzada. Las dos caras de cada muro son contornos
# separados. Así una arista nunca salta del nivel inferior al superior.
def tessellation(polygon):
    densified=shapely.segmentize(polygon,.68)
    bd=np.round(shapely.get_coordinates(densified),4)
    bx,bz,ex,ez=polygon.bounds
    lattice=[]
    for j,z in enumerate(np.arange(bz+.4,ez,.805)):
        for x in np.arange(bx+.35+.465*(j%2),ex,.93):
            lattice.append((x,z))
    for j,z in enumerate(np.arange(-4,.06,.22)):
        for x in np.arange(-4.05,3.3,.24):lattice.append(atlas([x,z]))
    for x,z,h in shrines:
        for xx in np.arange(-.8,.85,.39):
            for zz in np.arange(-.8,.85,.39):lattice.append((x+xx,z+zz))
    lattice=np.round(np.array(lattice),4)
    keep=shapely.contains_xy(polygon,lattice[:,0],lattice[:,1])
    lattice=lattice[keep]
    gap=cKDTree(bd).query(lattice)[0]
    lattice=lattice[gap>.25]
    take=np.ones(len(lattice),bool)
    for i,j in cKDTree(lattice).query_pairs(.18):take[min(i,j)]=False
    vertices=np.unique(np.vstack([bd,lattice[take]]),axis=0)
    faces=shapely.polygons(vertices[Delaunay(vertices).simplices])
    # Usar el perímetro densificado para reproducir los mismos redondeos.
    p=structure(densified)
    shapely.prepare(p)
    full=faces[shapely.covers(p,faces)]
    gaps=p.difference(shapely.union_all(full,grid_size=.0001))
    add=shapely.get_parts(shapely.constrained_delaunay_triangles(gaps))
    triangles=shapely.get_coordinates(np.concatenate([full,add])).reshape((-1,4,2))[:,:3,:]
    vt,ix=np.unique(triangles.reshape((-1,2)),axis=0,return_inverse=True)
    faces=ix.reshape((-1,3))
    assert abs(p.area-shapely.area(shapely.polygons(vt[faces])).sum())<1.e-4
    edges=np.vstack([faces[:,[0,1]],faces[:,[1,2]],faces[:,[2,0]]])
    edges,n=np.unique(np.sort(edges,axis=1),axis=0,return_counts=True)
    assert np.max(n)==2
    return vt,faces,edges,edges[n==1]

V,F,E,B=tessellation(domain)

def measured(points):
    cloud=np.load(args.nube,mmap_mode='r')
    good=(cloud['x']>3155000)&(cloud['x']<3310000)&(cloud['z']>-653000)&(cloud['z']<-498000)&(cloud['c']==2)
    r=cloud[good]
    sr=Transformer.from_crs(25830,4326,always_xy=True)
    geo=sr.transform(r['x']*.001+730000,4395000-r['z']*.001)
    ground=np.stack([*project(*geo),r['y']*.001],axis=1)
    tree=cKDTree(ground[:,:2])
    measurements=[]
    boundary=shapely.union_all(wall_bands)
    for p,idx in zip(points,tree.query_ball_point(points,.94)):
        a=ground[idx]
        near=np.linalg.norm(a[:,:2]-p,axis=1)<.70
        if near.sum()>=3:a=a[near]
        if len(a):
            seen=shapely.linestrings(np.stack([np.broadcast_to(p,(len(a),2)),a[:,:2]],axis=1))
            blockers=shapely.intersects(boundary,seen)
            a=a[~blockers]
        if len(a):
            median=np.median(a[:,2])
            err=np.median(abs(a[:,2]-median))
            measurements.append([round(median*1000),round(err*1000),len(a)])
        else: measurements.append([0,0,0])
    return np.array(measurements)

if args.nube:
    data=measured(V)
    args.mediciones.write_text(json.dumps(data.tolist(),separators=(',',':'))+'\n',encoding='utf8')
else:
    data=np.array(json.loads(args.mediciones.read_text(encoding='utf8')))
assert len(data)==len(V)
# Ajuste de cotas en malla irregular. La regularización sigue las aristas de
# cada terraza. Nunca aproxima la calle cruzando un muro ni salta el ojo de
# una escalera. Atenúa puntos de clase 2 dispersos de arbustos y pedregales.
y=data[:,0]/1000
weights=np.clip(data[:,2]/5,0,1)/np.clip(1+(data[:,1]/86)**2,1,25)
ix,iy=E.T
d=np.linalg.norm(V[ix]-V[iy],axis=1)
w=np.clip(.76/np.square(d),.35,300)
L=coo_array((np.hstack([w,w,-w,-w]),(np.hstack([ix,iy,ix,iy]),np.hstack([ix,iy,iy,ix]))),shape=(len(V),len(V))).tocsr()
C=.59*L+.44*(L@L)
def solve(w,h):
    return spsolve(C+diags(w),h*w)
def constrain(h,w,values,weight):
    values=np.broadcast_to(values,h.shape)
    weight=np.broadcast_to(weight,w.shape)
    h[:]=(h*w+values*weight)/np.maximum(.00001,w+weight)
    w+=weight
def fit():
    best=solve(weights,y)
    uv=local(V)
    # La revisión V7 traslada el comienzo de la misma elipse segmentada.
    native=local(first)
    adjusted=atlas(np.stack([native[:,0]*.909-1.37,native[:,1]],axis=1))
    steps=shapely.union_all([Polygon(first),Polygon(adjusted)])
    dst=shapely.distance(steps,shapely.points(V))
    for k in range(7):
        w=weights/np.maximum(1,abs(y-best)/.165)
        h=y.copy()
        # El zócalo recibe la cota original para que apoye el primer peldaño.
        # Toma la altura exacta en el contorno y se atenúa hasta el mirador.
        x,z=uv.T
        t=np.maximum(0,(np.abs(x+.62)-3.14))*.1
        wanted=q['landing']['top']-.155-.059*np.maximum(0,dst-.15)-t*.14
        near=(np.abs(x)<5.48)&(z> -4.5)
        constrain(h,w,wanted,np.where(near,18*np.exp(-np.square(dst/1.76)),0))
        for a,b,alt in shrines:
            d=np.linalg.norm(V-[a,b],axis=1)
            # Las hornacinas conservan su propia cota en la unión de Blender.
            # El alto de la basa de mampostería absorbe el desnivel restante.
            constrain(h,w,np.minimum(alt+.07,np.maximum(alt-.46,best)),
                      np.where(d<.89,6,0))
        for a,b,alt in trees[[4,5,8]]:
            d=np.linalg.norm(V-[a,b],axis=1)
            constrain(h,w,alt+.058,8*np.exp(-np.square(d/.71)))
        for a,b,alt in corners:
            d=np.linalg.norm(V-[a,b],axis=1)
            constrain(h,w,alt,np.where(d<.001,10000.,0))
        for a,b,alt in zip(stairs[1][[0,1,-1],0],stairs[1][[0,1,-1],1],[81.105,81.346,82.97]):
            d=np.linalg.norm(V-[a,b],axis=1)
            constrain(h,w,alt, np.where(d<1.12,8,0))
        best=solve(w,h)
    return best
Z=fit()

def handoffs():
    # Las secciones de desembarco se recalculan a partir de las caras reales.
    for p in (stairs[1][0],stairs[1][-1]):
        d=np.linalg.norm(V-p,axis=1)
        near=np.where(d<1.10)[0]
        print('Enlace superior',len(near),np.round([Z[near].min(),Z[near].max()],3))
    for j in [4,5,8]:
        x,z,h=trees[j]
        d=np.linalg.norm(V-[x,z],axis=1)
        print('Ciprés',201+j*3,np.round((Z[np.argsort(d)[:5]]-h),3))
handoffs()
# Posiciones a 0,1 mm y alturas a 1 mm en el marco original del Atlas. Los encuentros
# con 175 se registran con sus identificadores de la sección y los dos costados para recuperar los float
# de origen durante la construcción de cada visita.
pairs=cKDTree(V).query(corners[:,:2])
assert np.max(pairs[0])<.001
gate_idx=pairs[1]
v=np.rint((np.column_stack([V,Z])-np.array([-250.,60.,70.]))*[10000,10000,1000]).astype(int)
fn=np.sort(F,axis=1)
fn=fn[np.lexsort(fn.T[::-1])]
# Algunas bibliotecas devuelven triángulos de 10⁻¹⁴ m² al unir tres
# puntos colineales del borde. Filtrar solo los que son planos en entero.
area=shapely.area(shapely.polygons(v[fn,:2]))
assert np.max(shapely.area(shapely.polygons(V[fn[area==0]])),initial=0)<1.e-10
fn=fn[area>0]
assert np.min(shapely.area(shapely.polygons(v[fn,:2])))>2
def export(name,values,n):
    raw=values.flatten()
    lines=[",".join(str(u)for u in raw[j:j+n]) for j in range(0,len(raw),n)]
    return "export const "+name+"=[\n"+",\n".join(lines)+"\n];\n"
out="// Calvari. Muros y traza © OpenStreetMap contributors (ODbL).\n"
out+="// Obra derivada de LiDAR-PNOA-cob3 2022-2025 CC-BY 4.0 scne.es.\n"
out+="// Generador y ficha en research/entornos/calvari.py y docs/sagunto-miniatura/entornos.\n"
out+="// X + 250 y Z - 60 (0,1 mm), H - 70 (mm). Índices en base cero.\n"
out+=export('cotas04',v,24)+export('caras04',fn,27)+export('enlace04',gate_idx,13)
print('Extensión',round(domain.area,3),'m².',len(v),'nudos y',len(fn),'caras.',len(out),'caracteres.')
if args.salida:
    args.salida.write_text(out,encoding='utf-8',newline='\n')
