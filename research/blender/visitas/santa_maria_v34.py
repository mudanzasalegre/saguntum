"""Santa María V33 → V34. Southern chapel terrace and its parapets.

blender -b --factory-startup --disable-autoexec SOURCE_V33.blend --python-exit-code 1
-P santa_maria_v34.py -- WORKING_DIRECTORY DESTINATION.blend [--test].
"""
import json
import sys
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
source=json.loads((D/'sm33-qa.json').read_text(encoding='utf8'))
assert source['sha256']==qa.digest(SRC)
assert OUT!=SRC and OUT.suffix.lower()=='.blend' and (not OUT.exists() or DRY)
data=json.loads((D/'sm32-input.json').read_text(encoding='utf8'))
points=np.load(D/'sm32-points.npz')
basis=np.array(data['basis'])
scene=bpy.data.scenes[1]
assert scene.name.startswith('02 · Exterior') and len(bpy.data.scenes)==3 and scene.render.engine=='CYCLES'
bpy.context.window.scene=scene
bpy.context.view_layer.update()
before=qa.snapshot()
original=qa.Cast(qa.scene_meshes(scene))
wall=qa.source(scene,5)
cornice=qa.source(scene,32)
roof=scene.objects['Cubierta y terrazas medidas sobre huella de origen']
ashlar=wall.data.materials[1]
cap=bpy.data.materials['V32 · remate de caliza gris cálida']
group=bpy.data.collections.new('14 · Santa María · terraza del Mediodía')
scene.collection.children.link(group)
new=[]
changed=[wall.name,cornice.name,roof.name]
result=dict(sourceSHA256=source['sha256'],version=34,engine=bpy.app.version_string,
            measurements={k:data['fits'][k] for k in ('south_deck','edge-S1','edge-S2')},
            citation=data['citation'],faces={})

def retrofit(ob,role,mm):
    """Keep the original corners outside the insert and interpolate only the cut edges."""
    old=ob.data
    assert ob.matrix_world.is_identity and old.users==1 and not old.shape_keys
    assert len(old.loops)==3*len(old.polygons)
    V=qa.coords(old)
    F=qa.array(old.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
    T=V[F]@basis
    if role=='deck':
        remove=np.array([1303,1304,1382,1383])
        assert len(F)==1743 and np.ptp(T[remove,:,1])<12.251
    else:
        remove=np.where((T[:,:,0].max(axis=1)<-20.9)&(T[:,:,0].min(axis=1)>-22.11)&
                        (T[:,:,1].max(axis=1)<=8.8001)&(T[:,:,1].min(axis=1)>=-3.4501)&
                        (T[:,:,2].max(axis=1)>8.79))[0]
        assert len(remove)==(50 if role=='wall' else 16)
    keep=np.setdiff1d(np.arange(len(F)),remove)
    used,inv=np.unique(F[keep].reshape(-1),return_inverse=True)
    xyz=V[used].tolist()
    faces=inv.reshape(-1,3).tolist()
    uv={l.name:qa.array(l.data,'uv',2).reshape(-1,3,2)for l in old.uv_layers}
    normals=qa.array(old.corner_normals,'vector',3).reshape(-1,3,3)
    smooth=qa.array(old.polygons,'use_smooth',dtype=np.bool_)
    indices=qa.array(old.polygons,'material_index',dtype=np.int32)
    color=qa.array(old.color_attributes[0].data,'color',4) if old.color_attributes else None
    newuv={k:t[keep].reshape(-1,2).tolist() for k,t in uv.items()}
    newcolor=color[used].tolist() if color is not None else []
    newnorm=normals[keep].reshape(-1,3).tolist()
    newids=indices[keep].tolist()
    newsmooth=smooth[keep].tolist()
    testColor=np.median(color[F[remove].reshape(-1)],axis=0).tolist() if color is not None else None
    def append(world,uvs,colors,normal,slot,smoothing):
        faces.append(list(range(len(xyz),len(xyz)+3)))
        xyz.extend(world.tolist())
        for k in uvs:
            newuv[k].extend(uvs[k].tolist())
        if color is not None:
            newcolor.extend(colors.tolist())
        newnorm.extend(normal.tolist())
        newids.append(int(slot))
        newsmooth.append(bool(smoothing))
    clipped=0
    if role=='wall':
        for i in remove:
            # The crown of the native chapel window is below 8.57 m.
            weights=[]
            for j in range(3):
                a,b=(j-1)%3,j
                pa,pb=T[i,a,2],T[i,b,2]
                wa,wb=np.eye(3)[[a,b]]
                if (pa<8.79)!=(pb<8.79):
                    weights.append(wa+(wb-wa)*((8.79-pa)/(pb-pa)))
                if pb<8.79: weights.append(wb)
            for j in range(1,len(weights)-1):
                w=np.array([weights[0],weights[j],weights[j+1]])
                append(w@V[F[i]],{k:w@u[i] for k,u in uv.items()},w@color[F[i]],
                       w@normals[i],indices[i],smooth[i])
                clipped+=1
    for i,face in enumerate(mm.faces):
        p=np.asarray(mm.xyz)[list(face)]
        st=np.asarray(mm.uv)[list(face)]
        n=np.cross(p[1]-p[0],p[2]-p[0])
        assert np.linalg.norm(n)>1e-8
        n=n/np.linalg.norm(n)
        append(p,{k:st for k in uv},np.array([testColor]*3),np.array([n]*3),mm.ids[i],False)
    mesh=bpy.data.meshes.new(old.name+' · terraza')
    mesh.from_pydata(xyz,[],faces)
    for mat in old.materials:
        mesh.materials.append(mat)
    for key,rows in newuv.items():
        layer=mesh.uv_layers.new(name=key)
        layer.data.foreach_set('uv',np.asarray(rows,np.float32).reshape(-1))
    if color is not None:
        layer=mesh.color_attributes.new(name=old.color_attributes[0].name,type='FLOAT_COLOR',domain='POINT')
        layer.data.foreach_set('color',np.asarray(newcolor,np.float32).reshape(-1))
    mesh.uv_layers.active_index=old.uv_layers.active_index
    for layer in old.uv_layers:
        if layer.active_render:mesh.uv_layers[layer.name].active_render=True
    mesh.polygons.foreach_set('use_smooth',np.asarray(newsmooth,dtype=bool))
    mesh.polygons.foreach_set('material_index',np.asarray(newids,np.int32))
    mesh.update()
    if old.has_custom_normals:mesh.normals_split_custom_set(newnorm)
    assert not mesh.validate(verbose=True,clean_customdata=False)
    n=len(keep)
    idx=qa.array(mesh.loops,'vertex_index',dtype=np.int32).reshape(-1,3)[:n]
    assert np.array_equal(qa.coords(mesh)[idx],V[F[keep]])
    for key,rows in uv.items():
        assert np.array_equal(qa.array(mesh.uv_layers[key].data,'uv',2).reshape(-1,3,2)[:n],rows[keep])
    if color is not None:
        assert np.array_equal(qa.array(mesh.color_attributes[0].data,'color',4)[idx],color[F[keep]])
    assert np.array_equal(qa.array(mesh.polygons,'material_index',dtype=np.int32)[:n],indices[keep])
    assert np.array_equal(qa.array(mesh.polygons,'use_smooth',dtype=bool)[:n],smooth[keep])
    delta=np.linalg.norm(qa.array(mesh.corner_normals,'vector',3).reshape(-1,3,3)[:n]-normals[keep],axis=2)
    result['faces'][ob.name]=dict(preserved=int(n),refitted=remove.tolist(),clipped=clipped,
        newFaces=len(mm.faces),cornerNormalMaxDelta=float(delta.max()),existingCornersPositionColorUVSlotExact=True)
    name=old.name
    ob.data=mesh
    bpy.data.meshes.remove(old)
    mesh.name=name
    ob['saguntum_owner']='santa-maria'
    ob['saguntum_group']='exterior'
    ob['deck_v34']='Terraza sur. Se conserva el acceso y la luz de la capilla.'
    print(ob.name,n,'clipped',clipped,'added',len(mm.faces),'normalDelta',delta.max())

mwall,mcorn,mroof=[qa.MeshMaker(basis,ob.data.materials)for ob in (wall,cornice,roof)]
side=qa.MeshMaker(basis,[ashlar,cap])
a,b=-3.45,8.80
stations=[a,-3.22,7.16,7.92,b]
u,v,w=data['fits']['south_deck']['coefficients']
def deck(x,t):
    return float(np.interp(t,stations,[9.63697,u*x+v*stations[1]+w,u*x+v*stations[2]+w,10.69697,10.69697]))
def walltop(t):
    return float(np.interp(t,stations,[9.43573,9.425,9.413,10.49551,10.49551]))
def ledge(t):
    return (float(np.interp(t,stations,[9.36407,9.353,9.341,10.4111,10.4111])),
            float(np.interp(t,stations,[9.54322,9.522,9.494,10.62212,10.62212])))
def native(t):
    return 9.63697+(10.69697-9.63697)*(t-a)/(b-a)
pwall,qwall=-21.93646,-21.08791
pcorn,qcorn=-22.09116,-20.93321
proof,qroof=-21.86159,-16.47103
for l,r in zip(stations,stations[1:]):
    for x,sign in ((pwall,-1),(qwall,1)):
        mwall.face([(x,l,8.79),(x,r,8.79),(x,r,walltop(r)),(x,l,walltop(l))],(sign,0,0),1)
    mwall.face([(x,t,walltop(t)) for x,t in ((pwall,l),(pwall,r),(qwall,r),(qwall,l))],(0,0,1),1)
    for x,sign in ((pcorn,-1),(qcorn,1)):
        mcorn.face([(x,l,ledge(l)[0]),(x,r,ledge(r)[0]),(x,r,ledge(r)[1]),(x,l,ledge(l)[1])],(sign,0,0))
    for k,sign in ((0,-1),(1,1)):
        mcorn.face([(x,t,ledge(t)[k]) for x,t in ((pcorn,l),(pcorn,r),(qcorn,r),(qcorn,l))],(0,0,sign))
    mroof.face([(x,t,deck(x,t)) for x,t in ((proof,l),(proof,r),(qroof,r),(qroof,l))],(0,0,1),1)
    # Concealed joint immediately below the existing measured junction wall.
    side.face([(-16.47,l,native(l)),(-16.47,r,native(r)),
               (-16.47,r,min(native(r),deck(qroof,r))-.027),
               (-16.47,l,min(native(l),deck(qroof,l))-.027)],(-1,0,0))
    side.face([(-16.47,l,deck(qroof,l)+.038),(-16.47,r,deck(qroof,r)+.038),
               (-16.54,r,deck(-16.54,r)-.004),(-16.54,l,deck(-16.54,l)-.004)],(-1,0,1))
for ob,role,mm in ((wall,'wall',mwall),(cornice,'cornice',mcorn),(roof,'deck',mroof)):
    retrofit(ob,role,mm)
# Sparse western parapet. Use a robust training median and retain the three controls.
f=data['fits']['edge-S1']
ctrl=np.ones(len(points['edge-S1']),dtype=bool)
ctrl[f['testIndices']]=False
western=float(np.median(points['edge-S1'][ctrl,2]))
result['westConstantM']=western
for key in ('edge-S1','edge-S2'):
    _,_,t0,t1=data['fits'][key]['limits']
    m,n=data['fits'][key]['coefficients']
    top=lambda t: western if key=='edge-S1' else m*t+n
    def ring(t):
        h=top(t)
        return [(-21.975,t,9.48),(-22.017,t,h-.151),(-22.043,t,h-.128),(-22.043,t,h-.023),
                (-22.022,t,h),(-21.585,t,h),(-21.565,t,h-.021),(-21.565,t,h-.13),
                (-21.595,t,h-.15),(-21.595,t,9.48)]
    p,q=ring(t0),ring(t1)
    for i,normal in enumerate([(-1,0,0),(-1,0,-1),(-1,0,0),(-1,0,1),(0,0,1),
                               (1,0,1),(1,0,0),(1,0,-1),(1,0,0)]):
        side.face([p[i],q[i],q[i+1],p[i+1]],normal,0 if i in (0,8) else 1)
    for path,s in [(p,-1),(q,1)]:
        for i in range(4):
            side.face([path[i],path[i+1],path[-2-i],path[-1-i]],(0,s,0))
ob=side.install(group,'V34 · Pretiles de las capillas del Mediodía y entrega','santa-maria','exterior')
new.append(ob.name)
ob['study_basis']='PNOA 2023. Cierres en sombra interpretativos. Pretil de poniente con solo nueve muestras.'
assert wall.get('source_geometry_id')==5 and cornice.get('source_geometry_id')==32
bpy.context.view_layer.update()
after=qa.Cast(qa.scene_meshes(scene))
result['objects']=qa.compare(before,changed,new)
result['rays']={}
for key in ('temple','temple_no_inset','context','south_deck','edge-S1','edge-S2','spur-S1','spur-S2','spur-S3'):
    r=qa.measure(original,after,points[key])
    if key in data['fits']:
        r['holdout']=qa.measure(original,after,points[key],data['fits'][key]['testIndices'])
    if key+'_all' in points:
        r['withoutVerticalFilter']=qa.measure(original,after,points[key+'_all'])
    print(key,r['samples'],r['changed'],r['lost'],r['gained'],r['before'].get('rms'),r['after'].get('rms'))
    result['rays'][key]=r
r=result['rays']['context']
assert r['changed']==r['lost']==r['gained']==0
# Probe across the modified band and through the existing chapel opening.
for label,span,levels in [('window',(4.20,6.70),(6.1,8.72)),('course',(-3.41,8.72),(8.81,10.18))]:
    rays=vacant=diff=0
    for t in np.linspace(*span,119):
        for h in np.linspace(*levels,47):
            start=basis@np.array([-22.22,t,h])
            direction=basis@np.array([1.,0.,0.])
            pa,_=original.first(start,direction,1.52)
            pb,_=after.first(start,direction,1.52)
            rays+=1
            if (pa is None)!=(pb is None) or (pa is not None and pb is not None and (pa-pb).length>.0001):
                diff+=1
            if pb is None:vacant+=1
    print(label,rays,diff,vacant)
    result[label]=dict(rays=rays,changed=diff,vacant=vacant)
    if label=='window': assert diff==0
result['provenance']='PNOA 2023. Refit to 189 unique returns. Inclinations of the two short transitions beneath the existing buttresses are interpretations.'
result['exclusions']=['Western deck surface','Gothic chapel opening','Access, thresholds and interior','Terrace east of the final southern buttress','Context and paving']
if not DRY:
    for key in ('temple','temple_no_inset','south_deck','edge-S1','edge-S2'):
        r=result['rays'][key]
        assert not r['lost'] and r['after']['rms']<r['before']['rms'],(key,r)
    scene['v34']='Terraza de las capillas del Mediodía a partir de 189 retornos. Acuerdos bajo estribos y molduras interpretados.'
    txt=bpy.data.texts.new('LEER · V34 · Santa María')
    txt.write('SAGUNTUM · Atlas vivo\nVisita 01 · Santa María de Sagunt\n'+scene['v34']+'\n'+data['citation']+
              '\nSin variación en los estudios 01 y 03 ni en accesos o entorno respecto de V33. El pretil oeste tiene solo nueve muestras.\n')
    bpy.context.preferences.filepaths.save_version=0
    OUT.parent.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True,check_existing=True)
    result['sha256']=qa.digest(OUT)
    result['bytes']=OUT.stat().st_size
    result['file']=OUT.name
(D/('sm34-qa-test.json' if DRY else 'sm34-qa.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
