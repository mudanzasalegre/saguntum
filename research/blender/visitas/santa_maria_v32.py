"""V31 to V32. Run in Blender 4.3.2 after medir_santa_maria.py.

blender -b --factory-startup --disable-autoexec SOURCE.blend --python-exit-code 1
-P santa_maria_v32.py -- WORKING_DIRECTORY DESTINATION.blend [--test]
A model is saved only after checking the original hash and all regressions.
"""
from pathlib import Path
import sys
import json
import bpy
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa

params = sys.argv[sys.argv.index('--')+1:]
D, OUT = Path(params[0]).resolve(), Path(params[1]).resolve()
DRY = '--test' in params
SRC = Path(bpy.data.filepath).resolve()
expected = 'bf6dae62b7444f57c1cf7dbdbff0b6e74e5cdaa619ab4f41734ca7d627ae4208'
assert qa.digest(SRC)==expected
assert OUT!=SRC and OUT.suffix.lower()=='.blend'
assert not OUT.exists() or DRY
data=json.loads((D/'sm32-input.json').read_text(encoding='utf8'))
points=np.load(D/'sm32-points.npz')
fits=data['fits']
basis=np.asarray(data['basis'])
scene=bpy.data.scenes[1]
assert scene.name.startswith('02 · Exterior') and len(bpy.data.scenes)==3
assert np.max(np.abs(np.array([scene[k]for k in ('origin_easting','origin_northing','origin_height_m')])-np.array(data['origin'])))<1e-8
assert scene.render.engine=='CYCLES'
bpy.context.window.scene=scene
bpy.context.view_layer.update()
before=qa.snapshot()
originalObjects=qa.scene_meshes(scene)
original=qa.Cast(originalObjects)
ashlar=qa.source(scene,42).data.materials[1]
group=bpy.data.collections.new('12 · Santa María · alzados de las terrazas')
scene.collection.children.link(group)
new=[]
changed=[]
detail={}
result=dict(sourceSHA256=expected, version=32, reference=data, engine=bpy.app.version_string)

def plane(name,xyz):
    f=fits[name]
    return np.dot(xyz[...,f['axes']],f['coefficients'][:-1])+float(f['coefficients'][-1])

def move_roof(gid,ranges,name,role,limit=0,level=None):
    """Update an exclusive group of native triangles, preserving UVs, colors and provenance."""
    ob=qa.source(scene,gid)
    assert ob.data.users==1 and ob.name not in changed
    m=ob.data
    originalHash=qa.signature(ob,omit=('z','normal'))
    xyz=qa.coords(m);edited=xyz.copy()
    inds=np.array([i for k,l in ranges for i in range(k,l+1)],dtype=int)
    verts=np.concatenate([np.asarray(m.polygons[int(i)].vertices)for i in inds])
    assert len(verts)==len(np.unique(verts)) and len(m.loops)==len(xyz)
    verts=verts[xyz[verts,2]>limit]
    assert len(verts)>0
    z=plane(name,xyz[verts])
    if role=='cornice':
        z+=xyz[verts,2]-level
    edited[verts,2]=z
    qa.positions(m,edited)
    assert qa.signature(ob,omit=('z','normal'))==originalHash
    protected=np.setdiff1d(np.arange(len(xyz)),verts)
    assert np.array_equal(xyz[protected],qa.coords(m)[protected])
    ob['saguntum_owner']='santa-maria-context'
    ob['saguntum_group']='context'
    ob['roof_v32']=name
    changed.append(ob.name)
    detail[ob.name]=dict(id=gid, body=name, role=role, trianglesInclusive=ranges,
                         threshold=limit, moved=int(len(verts)),preserved=int(len(protected)),
                         maxShift=float(np.max(np.abs(edited[:,2]-xyz[:,2]))),
                         xyFacesUvColorMaterialExact=True)

small,large=data['context']
small_level=float(qa.coords(qa.source(scene,151).data)[1180*3,2])
large_level=float(qa.coords(qa.source(scene,169).data)[:135*3,2].min())
move_roof(151,[(1172,1181)],small,'roof and walls',7.9)
move_roof(152,[(2048,2059),(2062,2073),(2076,2087)],small,'cornice',7.7,small_level)
move_roof(167,[(36,55)],large,'walls',6.9)
move_roof(168,[(30,41),(44,55),(58,69),(72,83)],large,'cornice',6.7,large_level)
move_roof(169,[(0,134)],large,'roof',7.0)

def masonry(m,rect,top,bottom,slot,topslot=0):
    x0,x1,z0,z1=rect
    corners=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
    a=[(x,z,bottom(x,z))for x,z in corners]
    b=[(x,z,top(x,z))for x,z in corners]
    assert min(B[2]-A[2]for A,B in zip(a,b))>0.
    m.face(b,(0,0,1),topslot)
    m.face(a,(0,0,-1),slot)
    for i,n in enumerate([(0,-1,0),(1,0,0),(0,1,0),(-1,0,0)]):
        j=(i+1)%4
        m.face([a[i],a[j],b[j],b[i]],n,slot)

def projected(m,name):
    f=fits[name]
    rect=f['limits']
    upper=lambda x,z:float(plane(name,np.array([x,z,0.])))
    spur=name.startswith('spur')
    edge=name.startswith('edge')
    assert spur or edge or name.startswith('wall')
    # Lower parts of the projections are concealed in the existing terrace.
    # No opening or step in a visit is added by the closure.
    low=8.91 if spur or edge else 15.26
    if name=='spur-N1':low=6.7
    if name=='spur-S1':low=9.18
    x0,x1,z0,z1=rect
    lip=.035 if not spur else .026
    cornice=lambda x,z:upper(x,z)-.135
    masonry(m,rect,cornice,lambda x,z:low,0)
    # A beveled cap is constructed as one profile to avoid coplanar sheets.
    pts=[(x0,z0),(x1,z0),(x1,z1),(x0,z1)]
    def ring(d,h):
        return [(x+dx*d,z+dz*d,upper(x+dx*d,z+dz*d)+h)
                for (x,z),(dx,dz) in zip(pts,[(-1,-1),(1,-1),(1,1),(-1,1)])]
    bands=[ring(0,-.135),ring(lip,-.117),ring(lip,-.017),ring(lip-.017,0)]
    for a,b in zip(bands,bands[1:]):
        for i,n in enumerate([(0,-1,0),(1,0,0),(0,1,0),(-1,0,0)]):
            j=(i+1)%4
            m.face([a[i],a[j],b[j],b[i]],n,1)
    m.face(bands[-1],(0,0,1),1)

cap=qa.solid('V32 · remate de caliza gris cálida',(.445,.376,.283),.86)
features={
    'V32 · Mediodía · tres estribos sobre las capillas':['spur-S1','spur-S2','spur-S3'],
    'V32 · Evangelio · dos estribos sobre las capillas':['spur-N1','spur-N2'],
    'V32 · Pretiles de las naves laterales':['wall-N1','wall-N2','wall-S1','wall-S2'],
    'V32 · Evangelio · pretiles de capillas':['edge-N1','edge-N2']
}
for label,names in features.items():
    part=qa.MeshMaker(basis,[ashlar,cap])
    for name in names:
        projected(part,name)
    ob=part.install(group,label,'santa-maria','exterior')
    ob['study_bands']=','.join(names)
    ob['study_basis']='PNOA 2023, clase 6. Cierre inferior y perfiles interpretativos.'
    new.append(ob.name)

bpy.context.view_layer.update()
after=qa.Cast(qa.scene_meshes(scene))
result['objects']=qa.compare(before,changed,new)
result['contextEdits']=detail
result['rays']={}
for k in ['temple','temple_no_inset','context',small,large]+[item for names in features.values() for item in names]:
    q=points[k]
    r=qa.measure(original,after,q)
    if k in fits:
        r['holdout']=qa.measure(original,after,q,fits[k]['testIndices'])
    if k+'_all' in points:
        r['withoutVerticalFilter']=qa.measure(original,after,points[k+'_all'])
    result['rays'][k]=r
    print(k,r['samples'],r['changed'],r['lost'],r['gained'],r['before'].get('rms'),r['after'].get('rms'))
all_context=points['context']
outside=all_context[~np.isin(all_context.view('V24').reshape(-1),np.vstack([points[small],points[large]]).view('V24').reshape(-1))]
result['unaffectedContext']=qa.measure(original,after,outside)
assert result['unaffectedContext']['changed']==0
assert not any(result['unaffectedContext'][k] for k in ['lost','gained'])
print('outside',result['unaffectedContext'])
result['provenance']='Exterior scene only. Unmeasured extents of the spurs and parapet profiles are interpretative. No interior, street, access or camera edits.'
result['exclusions']=['Unfitted lower terrace at the Epistle','Clerestory profiles and upper terrace to be reviewed separately','Building bodies outside the two identified roof scopes','Berenguer annex retains the post-demolition state']
if not DRY:
    for name in ['temple','context',small,large]+[i for names in features.values()for i in names]:
        r=result['rays'][name]
        assert not r['lost'] and r['after']['rms']<r['before']['rms'],(name,r)
    scene['v32']='Cinco estribos y seis tramos de pretil · alturas de LiDAR 2023, límites y molduración interpretativos. Dos cubiertas del entorno.'
    text=bpy.data.texts.new('LEER · V32 · Santa María')
    text.write('SAGUNTUM · Atlas vivo\nVisita 01 · Santa María de Sagunt\n'+scene['v32']+'\n'+data['citation']+
               '\nLas escenas 01 y 03 conservan la geometría de V31. Esta prueba exterior no determina cotas de bóvedas, accesibilidad ni fecha de obras.\n')
    bpy.context.preferences.filepaths.save_version=0
    OUT.parent.mkdir(exist_ok=True,parents=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT),compress=True,check_existing=True)
    result['sha256']=qa.digest(OUT)
    result['bytes']=OUT.stat().st_size
    result['file']=OUT.name
(D/('sm32-qa-test.json' if DRY else 'sm32-qa.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
