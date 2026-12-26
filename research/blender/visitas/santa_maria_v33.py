"""Recessed and closed clerestory in the exterior only. Blender 4.3.2, Cycles.

Use blender -b --factory-startup --disable-autoexec SOURCE_V32.blend --python-exit-code 1
-P santa_maria_v33.py -- WORKING_DIRECTORY DESTINATION.blend [--test].
The visual shapes reflect EGA26, Perales and two photographs of the south side.
Widths, window heights, frame profiles and tracery are interpretive, never surveyed.
"""
import json
import sys
import math
from pathlib import Path
import bpy
import numpy as np

sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa

params = sys.argv[sys.argv.index('--')+1:]
D, OUT = Path(params[0]).resolve(), Path(params[1]).resolve()
DRY = '--test' in params
SRC = Path(bpy.data.filepath).resolve()
source=json.loads((D/'sm32-qa.json').read_text(encoding='utf8'))
assert source['sha256']==qa.digest(SRC)
assert OUT!=SRC and OUT.suffix.lower()=='.blend' and (not OUT.exists() or DRY)
data=source['reference']
points=np.load(D/'sm32-points.npz')
basis=np.array(data['basis'])
scene=bpy.data.scenes[1]
assert scene.name.startswith('02 · Exterior') and len(bpy.data.scenes)==3 and scene.render.engine=='CYCLES'
bpy.context.window.scene=scene
bpy.context.view_layer.update()
before=qa.snapshot()
original=qa.Cast(qa.scene_meshes(scene))
gid39=qa.source(scene,39)
gid42=qa.source(scene,42)
gid44=qa.source(scene,44)
junction=scene.objects['Encuentros de terrazas · volúmenes de estudio']
spur=scene.objects['V32 · Mediodía · tres estribos sobre las capillas']
ashlar=gid42.data.materials[1]
assert len(gid39.data.polygons)==254 and len(gid42.data.polygons)==286 and len(gid44.data.polygons)==2592
assert len(junction.data.polygons)==72
cap=bpy.data.materials['V32 · remate de caliza gris cálida']
mould=qa.solid('V33 · caliza de los cercos',(.507,.409,.294))
shade=qa.solid('V33 · derrame de piedra',(.29,.215,.143))
pale=qa.solid('V33 · caliza de la tracería',(.641,.533,.384))
pane=qa.solid('V33 · cierre claro mate',(.73,.692,.558),.67)
slate=qa.solid('V33 · cierre en sombra',(.054,.045,.04),.85)
iron=qa.solid('V33 · varilla oscura',(.076,.056,.042),.58)

feet=qa.MeshMaker(basis,[ashlar])
outer=qa.MeshMaker(basis,[ashlar])
middle=qa.MeshMaker(basis,[ashlar])
trim=qa.MeshMaker(basis,[mould,shade,pale,iron])
glass=qa.MeshMaker(basis,[pane,slate])
crown=qa.MeshMaker(basis,[ashlar,cap])
new=[]
changed=[gid39.name,gid42.name,gid44.name,junction.name,spur.name]
group=bpy.data.collections.new('13 · Santa María · claristorio y aleros')
scene.collection.children.link(group)
result=dict(sourceSHA256=source['sha256'], version=33, engine=bpy.app.version_string,
            crownMeasurements={k:data['fits'][k] for k in ('crown-N','crown-S')},
            citation=data['citation'])
faces=qa.array(junction.data.polygons,'vertices',3,dtype=np.int32)
panels=qa.coords(junction.data)[faces]@basis
# Numeric offsets between the native horizontal deck and the wall at its edge.
# Fill the joint with a chamfer rather than translating either native surface.
def response(mm,x,sign,a,b,base,top,extension):
    xa=x-sign*.012
    xb=x+sign*extension
    pairs=[((xa,a),(xb,a),(0,-1,0)),((xb,a),(xb,b),(sign,0,0)),
           ((xb,b),(xa,b),(0,1,0))]
    for (x0,t0),(x1,t1),normal in pairs:
        mm.face([(x0,t0,base),(x1,t1,base),(x1,t1,top),(x0,t0,top)],normal)
    for h,v in [(top,1),(base,-1)]:
        mm.face([(xa,a,h),(xb,a,h),(xb,b,h),(xa,b,h)],(0,0,v))

def curve(q,pointed):
    if not pointed:
        return 1.-q*q
    return math.sqrt(max(0.,2.89-(abs(q)+.7)**2)/2.4)

def arch_frame(x,c,sill,peak,width,rise,pointed):
    sign=1 if x>0 else -1
    half=width*.5
    scale=min(1.,width/1.94)
    # A shallow setback followed by a splayed reveal and a narrow stone rebate.
    # No aperture opens into the separate interior study.
    stations=[(0.,0.),(.043,.047),(.043,.096),(.012,.117),(-.176,.192),
              (-.189,.216),(-.193,.245),(-.285,.251)]
    stations=[(d*(.74+.26*scale),s*scale) for d,s in stations]
    def outline(d,s):
        u=x+sign*d
        return [(u,c-half+s,sill+s)]+[
            (u,c+(half-s)*v,peak-rise+(rise-s)*curve(v,pointed))
            for v in np.linspace(-1.,1.,25)
        ]+[(u,c+half-s,sill+s)]
    rings=[outline(*p) for p in stations]
    for j,(A,B) in enumerate(zip(rings,rings[1:])):
        for i in range(len(A)):
            k=(i+1)%len(A)
            mid=(np.array(A[i])+A[k])*.5
            out=[sign if j in (1,2,4,5) else 0,c-mid[1],(peak+sill)*.5-mid[2]]
            if j==0:
                out=[sign,-out[1],-out[2]]
            trim.face([A[i],A[k],B[k],B[i]],out,1 if j in (3,6) else 0)
    # Triangulate by a central fan, with no quads across the pointed apex.
    ring=rings[-1]
    center=(ring[0][0],c,(sill+peak)*.5)
    for i,p in enumerate(ring):
        glass.face([center,p,ring[(i+1)%len(ring)]],(sign,0,0),0 if pointed else 1)
    def pt(t,h,d):
        return (center[0]+sign*d,t,h)
    def rod(path,radius,slot=2,projection=.032,full=False,segments=6):
        # A polygonal stone moulding embedded in the reveal, with a round arris.
        p=np.asarray(path)
        if full:
            vectors=np.roll(p,-1,axis=0)-np.roll(p,1,axis=0)
        else:
            vectors=np.gradient(p,axis=0)
        normal=np.stack([-vectors[:,1],vectors[:,0]],axis=1)
        normal/=np.linalg.norm(normal,axis=1)[:,None]
        sides=[]
        for (t,h),(a,b) in zip(path,normal):
            sides.append([pt(t+a*radius*math.sin(r),h+b*radius*math.sin(r),
                             projection+radius*math.cos(r))for r in np.arange(segments)*(2*math.pi/segments)])
        for k in range(len(sides) if full else len(sides)-1):
            q=(k+1)%len(sides)
            for i in range(segments):
                j=(i+1)%segments
                a,b=sides[k],sides[q]
                f=np.asarray((a[i],a[j],b[j],b[i]))
                out=f.mean(axis=0)-(np.mean(a,axis=0)+np.mean(b,axis=0))*.5
                trim.face(f,out,slot)
        if not full:
            for end,coef in ((0,-1),(-1,1)):
                trim.face(sides[end],(0,*list(vectors[end]*coef)),slot)
    d,s=stations[-1]
    width0=half-s
    bar=.060*scale
    if pointed:
        base=peak-rise-.15*scale
        lobe=width0*.63
        rod([(c,sill+s-.016),(c,base+.04)],bar*1.21)
        for side in (-1,1):
            t=c+side*width0*.5
            rod([(t+v*width0*.495,base+lobe*curve(v,True))for v in np.linspace(-1,1,15)],bar)
        # One simplified central quatrefoil. No star is carried over from the apse.
        z=base+width0*1.01
        rad=width0*.325
        rod([(c+rad*(1+.18*math.cos(4*a))*math.cos(a),z+rad*(1+.18*math.cos(4*a))*math.sin(a))
             for a in np.arange(32)*(2*math.pi/32)],bar*.8,projection=.025*scale,full=True)
        # Connect the two foils above the lights to the central mullion.
        for side in (-1,1):
            rod([(c+side*width0*.5,base+lobe-.035*scale),
                 (c+side*width0*.374,z-.03*scale)],bar*.79,projection=.025*scale)
        for h in np.linspace(sill+s,base,4)[1:3]:
            rod([(c-width0,h),(c+width0,h)],.014,slot=3,projection=.007,segments=4)
    else:
        rod([(c,sill+s-.015),(c,peak-s+.015)],bar*.88,slot=1,projection=.024)
    return rings[0],(sign,center[0])

# Panel numbers are V31 triangle indices. View from exterior. The two N bays
# are ordered as in fig. 4, with the taller light next to the bell tower.
spans={
    22:('S-extremo-oeste',-21.6,16.98,20.23,1.98,.33,False),
    40:('N-extremo-oeste',-21.6,16.98,19.89,1.90,.20,False),
    30:('S-claro-pies',-9.55,15.95,19.37,2.,.42,False),
    32:('S-claro-torre',2.675,15.95,21.53,2.,1.64,True),
    48:('N-claro-pies',-9.55,15.78,19.21,2.02,.37,False),
    50:('N-claro-torre',2.675,15.78,21.08,2.02,1.66,True),
    14:('S-lateral',2.675,10.55,14.68,1.27,1.11,True),
    66:('N-lateral-pies',-9.55,9.85,14.51,1.19,1.03,True),
    68:('N-lateral-torre',2.675,9.85,14.51,1.19,1.03,True)
}
controls={}
for start in range(0,len(panels),2):
    if start in (24,42):
        continue
    west=start in (22,40)
    rows=panels[start:start+(4 if west else 2)].reshape(-1,3)
    x=rows[:,0].mean()
    assert np.ptp(rows[:,0])<1e-4
    sign=1 if x>0 else -1
    n=(sign,0,0)
    if start not in spans and start not in (18,20,26,28,36,38,44,46):
        for tri in panels[start:start+2]:
            middle.face(tri,n)
        continue
    a,b=rows[:,1].min(),rows[:,1].max()
    knots=[a,-21.6,b] if west else [a,b]
    hs=[rows[np.abs(rows[:,1]-u)<.001,2]for u in knots]
    base=lambda t: np.interp(t,knots,[q.min() for q in hs])
    top=lambda t: np.interp(t,knots,[q.max() for q in hs])
    upper=abs(x)<12.
    mm=(feet if b< -15.64 else outer) if upper else middle
    if start in spans:
        title,c,sill,peak,width,rise,pointed=spans[start]
        ring,(sign,back)=arch_frame(x,c,sill,peak,width,rise,pointed)
        l,r=ring[0][1],ring[-1][1]
        assert a<l<r<b and max(base(u) for u in ([l,r,c]))<sill<peak<min(top(l),top(r))
        controls[title]=dict(x=float(x),t=c,sill=sill,peak=peak,width=width,rise=rise,
                             back=float(back),pointed=pointed,originalFacePair=start)
        for i,j in [(a,l),(r,b)]:
            mm.face([(x,i,base(i)),(x,j,base(j)),(x,j,top(j)),(x,i,top(i))],n)
        for i,j in ([(l,c),(c,r)] if west else [(l,r)]):
            mm.face([(x,i,base(i)),(x,j,base(j)),(x,j,sill),(x,i,sill)],n)
        for A,B in zip(ring[1:-2],ring[2:-1]):
            mm.face([A,B,(x,B[1],top(B[1])),(x,A[1],top(A[1]))],n)
    else:
        for tri in panels[start:start+2]:
            mm.face(tri,n)
    if upper:
        # Keep the original horizontal decks, without the 14 cm open joint.
        ext=x+sign*.146
        for i,j in zip(knots,knots[1:]):
            mm.face([(x,i,base(i)+.082),(x,j,base(j)+.082),
                     (ext,j,base(j)-.003),(ext,i,base(i)-.003)],(sign,0,1))
        key='crown-N' if sign>0 else 'crown-S'
        slope,offset=data['fits'][key]['coefficients']
        xi=5.195 if sign>0 else -8.005
        def corn(t):
            z=slope*t+offset
            return [(x,t,top(t)),(x,t,z-.127),(x+sign*.055,t,z-.102),
                    (x+sign*.055,t,z-.024),(x,t,z),(xi,t,z),
                    (xi-sign*.019,t,z-.019),(xi-sign*.019,t,z-.106),
                    (xi,t,z-.129),(xi,t,top(t)-.05)]
        p,q=corn(a),corn(b)
        for i,normal in enumerate([(sign,0,0),(sign,0,-1),(sign,0,0),
                                   (sign,0,1),(0,0,1),(-sign,0,1),(-sign,0,0),
                                   (-sign,0,-1),(-sign,0,0)]):
            crown.face([p[i],q[i],q[i+1],p[i+1]],normal,0 if i in (0,8) else 1)
        if a< -27:
            crown.face(p,(0,-1,0))
        if b>7:
            crown.face(q,(0,1,0))
# Narrow engaged stone on the actual axes of the six existing water arches.
for sign,centerlines,x in ((1,[-15.676,-3.752,8.237],6.),(-1,[-15.875,-4.174,7.836],-8.4)):
    for c in centerlines:
        response(crown,x,sign,c-.387,c+.387,15.34 if sign==1 else 15.51,
                 22.30+.008*c if sign==1 else 22.59+.008*c,.154)
# Correct the visible lower ends of the southern supports, bringing them back
# to the existing wall face beneath the cornice. Preserve all highest returns.
xyz=qa.coords(spur.data)@basis
low=(xyz[:,2]<9.30)&(xyz[:,0]<-21.92)
xyz[low,0]=-21.913
assert int(low.sum())>0
qa.positions(spur.data,xyz@basis.T)
result['spurLowerVerticesInset']=int(low.sum())
for mm,ob in [(feet,gid39),(outer,gid42),(trim,gid44),(middle,junction)]:
    mm.replace(ob,'santa-maria','exterior')
    ob['clerestory_v33']='Perfiles visuales, luces ciegas. Sin cambio en el estudio interior.'
for mm,name in [(glass,'V33 · Nueve luces con cierre exterior'),(crown,'V33 · Cornisas y entregas de arcos de desagüe')]:
    ob=mm.install(group,name,'santa-maria','exterior')
    new.append(ob.name)
assert gid39.get('source_geometry_id')==39 and gid42.get('source_geometry_id')==42 and gid44.get('source_geometry_id')==44
bpy.context.view_layer.update()
after=qa.Cast(qa.scene_meshes(scene))
result['objects']=qa.compare(before,changed,new)
result['controls']=controls
# Probe a dense grid in the wall and its deepest part. Exclude the trim in the
# second pass to catch a spurious backing wall in front of the closure.
panelcast=qa.Cast([junction,gid39,gid42,scene.objects[new[0]]])
for name,control in controls.items():
    x,c,sill,peak,w=(control[k] for k in ('x','t','sill','peak','width'))
    sign=1 if x>0 else -1
    direction=basis@np.array([-sign,0,0])
    samples=hits=deep_hits=miss=0
    for t in np.linspace(c-w*.59,c+w*.59,37):
        for h in np.linspace(sill-.12,peak+.12,73):
            origin=basis@np.array([x+.16*sign,t,h])
            samples+=1
            q,obj=after.first(origin,direction,.49)
            if q is None:
                miss+=1
            p,obj=panelcast.first(origin,direction,.49)
            if p is not None and obj==new[0]:
                deep_hits+=1
                hits+=int(q is not None and abs((np.array(p)@basis)[0]-control['back'])<.00005)
    control.update(samples=samples,missed=miss,closed=hits,deep=deep_hits)
    print(name,samples,miss,hits,deep_hits)
    assert deep_hits>500 and hits==deep_hits and miss==0
result['rays']={}
for key in ('temple','temple_no_inset','context','crown-N','crown-S','spur-S1','spur-S2','spur-S3'):
    r=qa.measure(original,after,points[key])
    if key in data['fits']:
        r['holdout']=qa.measure(original,after,points[key],data['fits'][key]['testIndices'])
    if key+'_all' in points:
        r['withoutVerticalFilter']=qa.measure(original,after,points[key+'_all'])
    print(key,r['samples'],r['changed'],r['lost'],r['gained'],r['before'].get('rms'),r['after'].get('rms'))
    result['rays'][key]=r
for side,limits in [('N',(5.16,5.75)),('S',(-8.57,-8.0))]:
    # Western extrapolation is tested separately, on completely different returns.
    deck=points['temple_no_inset']
    x,t,h=(deck@basis).T
    mask=(x>limits[0])&(x<limits[1])&(t>-27.25)&(t< -15.65)
    r=qa.measure(original,after,deck[mask])
    print('west-'+side,r['samples'],r['changed'],r['before'].get('rms'),r['after'].get('rms'))
    result['rays']['west-'+side]=r
r=result['rays']['context']
assert r['changed']==r['lost']==r['gained']==0
result['provenance']='EGA26 fig. 4, Perales ARSE 57 p.130, Carme Rosario Torrejón 2019 and Recorriendo Europa 2024. Window profiles, positions and material colours interpreted. PNOA 2023 for parapet elevations.'
result['exclusions']=['Original reference scene and separate interior','Window inscriptions and precise carved patterns','Apse and northern bell tower','All context, access and street surfaces']
if not DRY:
    for key in ('temple','temple_no_inset','crown-N','crown-S'):
        r=result['rays'][key]
        assert not r['lost'] and r['after']['rms']<r['before']['rms'],(key,r)
    scene['v33']='Diferenciación de los dos vanos altos y de las luces laterales en el exterior. Formas y cierres interpretativos. Cornisas según LiDAR de 2023.'
    txt=bpy.data.texts.new('LEER · V33 · Santa María')
    txt.write('SAGUNTUM · Atlas vivo\nVisita 01 · Santa María de Sagunt\n'+scene['v33']+'\n'+data['citation']+
              '\nSin variación en los estudios 01 y 03 ni en accesos o entorno respecto de V32. Sin fotografías ni láminas incluidas.\n')
    bpy.context.preferences.filepaths.save_version=0
    OUT.parent.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True,check_existing=True)
    result['sha256']=qa.digest(OUT)
    result['bytes']=OUT.stat().st_size
    result['file']=OUT.name
(D/('sm33-qa-test.json' if DRY else 'sm33-qa.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
