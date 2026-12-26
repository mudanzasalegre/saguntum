"""Export just the reviewed changes of a native Blender study.

python research/blender/visit-web.py RAW_NATIVE SCENE_DIR OUTPUT QA.json [NEXT_QA.json ...]
QA records are the audit chain from visitas/estudio.py. Full scenes, guides,
photographs and private reference files are never placed under dist.
"""
import json
from pathlib import Path
import re
import sys
import numpy as np
from geometry import Geometry, Native, Snapshot, faces
from interior import Interior

params=sys.argv[1:]
light=params.pop().split('=',1)[1] if params[-1].startswith('--light=') else None
base, source, out, *reviews = [Path(p).resolve() for p in params]
assert reviews and not out.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
native=Native(base)
scene=Snapshot(source)
visit=native.doc['id']
key=native.doc['key']
assert re.fullmatch('[a-z0-9-]+',visit)
assert np.allclose(scene.origin,native.doc['origin'],rtol=0,atol=.000001)
actions={}
additions={}
previous=None
for file in reviews:
    report=json.loads(file.read_text('utf-8-sig'))
    assert report['nativeVisit']==visit and len(report['sha256'])==64
    assert previous is None or report['sourceSHA256']==previous
    previous=report['sha256']
    audit=report['objects']
    # An edited study may contain clipped reference terrain. That terrain is
    # rebuilt by each viewer at its own subdivision and must never be shipped.
    recorded={r['source_native_index']:r for r in audit['replaced'] if r['source_native_index'] is not None}
    for r in audit['replaced']:
        if r['source_native_index'] is None:
            assert r['name'].startswith('Relieve · ') and report['reference']['terrainMask']['epsg25830XY']
    assert set(recorded)==set(map(int,report['actions']))
    assert all(r['name'] in report['targets'] and report['targets'][r['name']]==r['target_native_index']
               for r in audit['added'])
    actions.update(recorded)
    additions.update({r['name']:r for r in audit['added']})
assert previous==scene.sha, 'La escena debe corresponder al último informe'
version=str(report['version']).lower().lstrip('v')
assert re.fullmatch('[a-z0-9-]+',version)
stem=f'{visit}-v{version}'
patch=Geometry(native,scene,stem)
interior=Interior(report,scene,light)
rows={r['native_index']:r for r in scene.objects if r['native_index'] is not None}
new={r['name']:r for r in scene.objects if r.get('target_index') is not None}
assert set(new)==set(additions), (set(new)-set(additions),set(additions)-set(new))
conformed=0


def chapel_roof(ob, target, scope):
    # The two engines omit different hidden windows on the adjoining streets.
    # Match the eight surveyed faces, never overwrite the rest of the block.
    guide=report['roofLot462']
    first,last=guide['adaptedNativeTriangles']
    gone=guide['removedNativeTriangles']
    changed=list(range(first,last+1))
    src=native.attribute(target,'position')
    assert changed==list(range(946,952)) and gone==[952,953] and len(src)==1720
    order=np.r_[0:first,last+3:len(src),first:last+1]
    original=native.coordinates(target,scene.origin)[order]
    update=faces(scene.read(ob))
    assert np.max(np.abs(original[:,:,:2]-update[:,:,:2]))<.00001
    assert np.max(np.abs(original[:-len(changed)]-update[:-len(changed)]))<.00001
    assert np.allclose(native.matrix(target,scene.origin)[1],[0.,1.,0.,-scene.origin[2]])
    def key(k):
        return src[k][:,[0,2,1]].astype(float).round(5).ravel().tolist()
    rows=[]
    for k,j in enumerate(changed,start=-len(changed)):
        upper=[round(float(b+scene.origin[2]),6) if abs(a-b)>.00001 else None
               for a,b in zip(original[k,:,2],update[k,:,2])]
        assert any(z is not None for z in upper)
        rows.append(key(j)+upper)
    patch.attach(target,scope,'conform',adjustments=rows,retire=list(map(key,gone)),exact=True)
    return len(update)


def register(target,ob,row,added):
    global conformed
    original=native.objects[target]
    assert 'instances' not in original and target==row['target_native_index' if added else 'source_native_index']
    assert ob['name']==row['name'] and ob['triangles']==row['triangles'] and ob['materials']==row['materials']
    # Preserve the owner's stop visibility, scene phase and native shaders.
    assert ob['visible'] and original['phase']&1, (ob['name'],original['phase'])
    scope=ob.get('mode') or ('inside' if ob.get('group')=='interior' else 'context')
    assert scope in ('inside','outside','context')
    if not added:
        assert ob['source']==original['name'], (ob['source'],original['name'])
        assert len(ob['materials'])==1 and ob['materials'][0].startswith(f"M{original['materials'][0]:04} · ")
        assert 'c' in scene.read(ob) or not native.materials[original['materials'][0]]['vertexColors']
    else:
        # New material slots must be authored solids. Any new texture needs
        # an explicit release record and rights review before being served.
        assert not any(scene.materials[s].get('maps') for s in ob['materials'])
    if not added and visit=='juderia' and target==462:
        conformed+=chapel_roof(ob,target,scope)
    else:
        patch.include(scene,ob,target,scope,add=added,authored_tint=False,light_uv=interior.uv(ob))
for target,row in sorted(actions.items()):
    register(target,rows[target],row,False)
for name,row in sorted(additions.items()):
    register(row['target_native_index'],new[name],row,True)
entry=patch.save(out/'public')
entry['revision']=native.doc['title']+' V'+version
entry['textures']={}
interior.publish(entry,out/'public')
assert entry['nodes']==len(actions)+len(additions)
assert entry['triangles']+conformed==sum(o['triangles'] for o in [*actions.values(),*additions.values()])
(out/(visit+'.json')).write_text(json.dumps(entry,indent=2,ensure_ascii=False)+'\n','utf8')
print(key,visit,entry['revision'],len(actions),'replacements',len(additions),'additions')
print(entry)
