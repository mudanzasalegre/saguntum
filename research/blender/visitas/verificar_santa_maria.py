"""Reopen the completed file and compare directly against the unmodified V31.
blender -b --factory-startup --disable-autoexec SOURCE_V31.blend --python-exit-code 1
-P verificar_santa_maria.py -- WORKING_DIRECTORY DESTINATION_V34.blend
"""
import json
import sys
import bpy
import numpy as np
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa
from mathutils.bvhtree import BVHTree

params = sys.argv[sys.argv.index('--')+1:]
D, OUT = Path(params[0]).resolve(), Path(params[1]).resolve()
source=Path(bpy.data.filepath)
records=[json.loads((D/f'sm{n}-qa.json').read_text(encoding='utf8')) for n in (32,33,34)]
assert qa.digest(source)==records[0]['sourceSHA256']
for earlier,later in zip(records,records[1:]):
    assert earlier['sha256']==later['sourceSHA256']
assert qa.digest(OUT)==records[-1]['sha256']
data=records[0]['reference']
observations=np.load(D/'sm32-points.npz')
new=set()
changed=set()
for r in records:
    new.update(item['name'] for item in r['objects']['added'])
    changed.update(item['name'] for item in r['objects']['replaced'] if item['name'] not in new)
def originals():
    return {o.name:(o.get('source_geometry_id'),o.get('source_mesh'),o.get('source_triangles'))
            for o in bpy.data.objects if o.type=='MESH'}
def names():
    return {sc.name:sorted(o.name for o in sc.objects) for sc in bpy.data.scenes}
def contacts(scene):
    protected=[qa.source(scene,i)for i in [153,154,155,159,162,163,164,166,170,171,172]]
    target=qa.Cast(protected)
    result={}
    for edit in records[0]['contextEdits'].values():
        o=qa.source(scene,edit['id'])
        triangles=[j for a,b in edit['trianglesInclusive'] for j in range(a,b+1)]
        xyz=qa.coords(o.data)
        ids=qa.array(o.data.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
        surface=BVHTree.FromPolygons(xyz.tolist(),ids[triangles].tolist(),all_triangles=True,epsilon=0.)
        overlap=surface.overlap(target.tree)
        result[o.name]=dict(testedFaces=len(triangles),contacts=len(overlap),
                            objects=sorted(set(target.names[target.owner[j]]for _,j in overlap)))
    return result
one=names()
before=qa.snapshot()
ids=originals()
ref=qa.Cast(qa.scene_meshes(bpy.data.scenes[1]))
contactBefore=contacts(bpy.data.scenes[1])
bpy.ops.wm.open_mainfile(filepath=str(OUT),load_ui=False,use_scripts=False)
two=names()
for i,scene in enumerate(bpy.data.scenes):
    expect=set(one[scene.name])|(new if i==1 else set())
    assert expect==set(two[scene.name])
    if i!=1:assert not changed.intersection(expect)
current=originals()
assert all(current[k]==v for k,v in ids.items())
result=dict(version=34,source=source.name,sourceSHA256=qa.digest(source),file=OUT.name,
            sha256=qa.digest(OUT),engine=bpy.app.version_string,origin=data['origin'],
            citation=data['citation'],objects=qa.compare(before,changed,new),rays={},
            originalProvenancePreserved=len(ids),scenes=list(two))
scene=bpy.data.scenes[1]
after=qa.Cast(qa.scene_meshes(scene))
result['contextWindowsBefore']=contactBefore
result['contextWindowsAfter']=contacts(scene)
print('contacts',result['contextWindowsAfter'])
pts=observations['temple']
z,owners=after.heights(pts)
result['largestResiduals']=[dict(xyzLocalM=pts[i].tolist(),surfaceM=float(z[i]),object=owners[i])
    for i in np.argsort(np.abs(z-pts[:,2]))[-5:][::-1]]
print('maximum',result['largestResiduals'][0])
for key in observations:
    q=observations[key]
    r=qa.measure(ref,after,q)
    if key in data['fits']:
        r['holdout']=qa.measure(ref,after,q,data['fits'][key]['testIndices'])
    if key in ('temple','context','temple_no_inset','south_deck'):
        print(key,r)
    assert not r['lost']
    result['rays'][key]=r
outside=observations['context']
outside=outside[~np.isin(outside.view('V24').reshape(-1),np.vstack([observations[k] for k in data['context']]).view('V24').reshape(-1))]
result['unaffectedContext']=qa.measure(ref,after,outside)
assert result['unaffectedContext']['changed']==0
result['trianglesInAddedObjects']=sum(i['triangles']for i in result['objects']['added'])
result['controls']=records[1]['controls']
result['window']=records[2]['window']
result['course']=records[2]['course']
print('checked',result['objects']['preservedMeshes'],len(changed),len(new))
(D/'sm31-34-qa.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf8')
