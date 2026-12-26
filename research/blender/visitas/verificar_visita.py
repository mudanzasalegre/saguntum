"""Reopen one private revision and verify the original .blend independently.

blender -b --factory-startup --disable-autoexec SOURCE.blend --python-exit-code 1
-P verificar_visita.py -- WORKING_DIRECTORY DESTINATION.blend TAG
"""
from pathlib import Path
import json
import sys
import hashlib
import bpy
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa

params=sys.argv[sys.argv.index('--')+1:]
D,OUT,tag=Path(params[0]).resolve(),Path(params[1]).resolve(),params[2]
r=json.loads((D/(tag+'-qa.json')).read_text(encoding='utf8'))
obs=np.load(D/(tag+'-points.npz'))
src=Path(bpy.data.filepath)
assert src!=OUT and qa.digest(src)==r['sourceSHA256'] and qa.digest(OUT)==r['sha256']
data=r['reference']
def provenance():
    fields=('source_geometry_id','source_native_index','source_mesh','source_triangles',
            'source_instance','native_phase','reference_only')
    return {o.name:tuple(o.get(k)for k in fields)for o in bpy.data.objects if o.type=='MESH'}
def lighting(skip=None):
    scenes={}
    for sc in bpy.data.scenes:
        lights={o.name:dict(kind=o.data.type,location=list(o.location),
                             rotation=list(o.rotation_euler),energy=float(o.data.energy),
                             color=list(o.data.color),hidden=o.hide_render)
                for o in sc.objects if o.type=='LIGHT' and o.name!=skip}
        scenes[sc.name]=dict(engine=sc.render.engine,view=sc.view_settings.view_transform,
                             world=sc.world.name if sc.world else None,
                             exposure=sc.view_settings.exposure,lights=lights)
    return scenes
def identity():
    sc=bpy.context.scene
    assert sc['visit_id']==r['nativeVisit']
    origin=[sc[k]for k in ('origin_easting','origin_northing','origin_height_m')]
    assert np.allclose(origin,data['origin'],rtol=0,atol=.00001)
    return origin
def texture_inventory():
    return {p.name:hashlib.sha256(p.packed_file.data).hexdigest()
            for p in bpy.data.images if p.packed_file}
def mat_info(name):
    m=bpy.data.materials[name]
    return dict(pbr=bool(m.use_nodes and any(n.type=='BSDF_PRINCIPLED' for n in m.node_tree.nodes)),
                images=[n.image.name for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image]
                if m.use_nodes else [])
bpy.context.view_layer.update()
base=qa.snapshot()
ids=provenance()
light=lighting()
origin=identity()
packed=texture_inventory()
before=qa.Cast(qa.scene_meshes(bpy.context.scene))
new={i['name']for i in r['objects']['added']}
changes={i['name']for i in r['objects']['replaced']}
bpy.ops.wm.open_mainfile(filepath=str(OUT),load_ui=False,use_scripts=False)
bpy.context.view_layer.update()
rig=r.get('interiorRig',{})
assert origin==identity() and light==lighting(rig.get('light'))
if rig:
    scene=bpy.context.scene
    lamp=scene.objects[rig['light']]
    cam=scene.objects[rig['camera']]
    for obj in [lamp,cam]:
        assert obj['study_interior_rig'] and not obj['study_export']
        assert obj.users_collection[0].name==rig['collection']
    assert lamp.data.type==rig['lightType'] and abs(lamp.data.energy-rig['energyW'])<.0001
    assert abs(lamp.data.size-rig['diameterM'])<.0001
    assert list(lamp.location)==rig['lampPosition'] and list(lamp.rotation_euler)==rig['lampAngles']
    assert cam.data.clip_start==rig['nearM'] and cam.data.lens==rig['lensMm']
    assert list(cam.location)==rig['eye'] and list(cam.rotation_euler)==rig['cameraAngles']
    assert (scene.camera.name if scene.camera else None)==rig['originalCamera']
now=provenance()
assert all(now[k]==v for k,v in ids.items())
assert qa.compare(base,changes,new)==r['objects']
packed2=texture_inventory()
assert all(packed2.get(k)==v for k,v in packed.items())
by_idx={o['source_native_index']:o for o in bpy.context.scene.objects
        if 'source_native_index' in o and 'source_instance' not in o}
references=set(r.get('referenceChanges',{}))
assert all(bpy.data.objects[k].get('reference_only') and not bpy.data.objects[k].get('study_export',True)
           for k in references)
assert {by_idx[int(k)].name for k in r['actions']}|references==changes
assert set(r['targets'])==new
materials=set()
groups={}
for name in sorted(changes|new):
    o=bpy.data.objects[name]
    assert o['saguntum_owner']==r['nativeVisit']
    if name in new:
        k=r['targets'][name]
        assert o['study_target_native_index']==k and o['native_phase']==by_idx[k].get('native_phase',3)
    groups.setdefault(o['saguntum_group'],{}).setdefault(str(o.get('native_phase',3)),[]).append(name)
    materials.update(m.name for m in o.data.materials)
    assert np.isfinite(qa.coords(o.data)).all() and len(o.data.polygons)>0
    assert o.data.uv_layers and np.isfinite(qa.array(o.data.uv_layers.active.data,'uv',2)).all()
    assert not o.data.validate(verbose=True,clean_customdata=False)
after=qa.Cast(qa.scene_meshes(bpy.context.scene))
result=dict(version=r['version'],source=src.name,sourceSHA256=r['sourceSHA256'],file=OUT.name,
            sha256=r['sha256'],engine=bpy.app.version_string,nativeVisit=r['nativeVisit'],
            origin=origin,preservedProvenance=len(ids),preservedMeshes=r['objects']['preservedMeshes'],
            replaced=len(changes),added=len(new),groups=groups,lighting=light,packedImages=packed2,
            materialNodes={k:mat_info(k)for k in sorted(materials)},rays={},largestResiduals={})
if rig:result['interiorRig']=rig
for key,prior in r['rays'].items():
    q=obs[key]
    v=qa.measure(before,after,q)
    if key in data['fits']:
        v['holdout']=qa.measure(before,after,q,data['fits'][key]['testIndices'])
    assert v==prior,(key,v,prior)
    result['rays'][key]=v
    if key in data['fits'] or key.endswith('_all'):continue
    z,names=after.heights(q)
    valid=np.flatnonzero(np.isfinite(z))
    top=valid[np.argsort(np.abs(z[valid]-q[valid,2]))[-3:][::-1]]
    result['largestResiduals'][key]=[dict(point=q[i].tolist(),surface=float(z[i]),object=names[i])for i in top]
print('checked',r['nativeVisit'],len(ids),len(new),len(changes),len(result['rays']),len(packed2))
(D/(tag+'-reopen.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
