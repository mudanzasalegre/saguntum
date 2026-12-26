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
from geometry import Geometry, Native, Snapshot

base, source, out, *reviews = [Path(p).resolve() for p in sys.argv[1:]]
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
    recorded={r['source_native_index']:r for r in audit['replaced']}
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
rows={r['native_index']:r for r in scene.objects if r['native_index'] is not None}
new={r['name']:r for r in scene.objects if r.get('target_index') is not None}
assert set(new)==set(additions), (set(new)-set(additions),set(additions)-set(new))
def register(target,ob,row,added):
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
    patch.include(scene,ob,target,scope,add=added,authored_tint=False)
for target,row in sorted(actions.items()):
    register(target,rows[target],row,False)
for name,row in sorted(additions.items()):
    register(row['target_native_index'],new[name],row,True)
entry=patch.save(out/'public')
entry['revision']=native.doc['title']+' V'+version
entry['textures']={}
assert entry['nodes']==len(actions)+len(additions)
assert entry['triangles']==sum(o['triangles'] for o in [*actions.values(),*additions.values()])
(out/(visit+'.json')).write_text(json.dumps(entry,indent=2,ensure_ascii=False)+'\n','utf8')
print(key,visit,entry['revision'],len(actions),'replacements',len(additions),'additions')
print(entry)
