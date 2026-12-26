"""Calvari V7 + V8, registered facade, nave and route, excluding guides.
Use the original V7 witness as well as the improved Cycles snapshot.
"""
import io
import json
from pathlib import Path
import sys
import numpy as np
from PIL import Image
from geometry import Geometry, Native, Snapshot, emit, faces
from interior import Interior

base,old,source,images,out,review=map(lambda p:Path(p).resolve(),sys.argv[1:7])
assert not out.is_relative_to(Path(__file__).resolve().parents[2]/'dist')
raw=Native(base)
v7=Snapshot(old)
v8=Snapshot(source)
report=json.loads(review.read_text('utf8'))
assert report['sourceSHA256']==v7.sha and report['sha256']==v8.sha
assert raw.doc['key']==report['nativeVisit']=='calvario' and report['version']==8
assert np.array_equal(v7.origin,v8.origin) and np.array_equal(v7.origin,report['reference']['origin'])
# Supplied V7 keeps the original meshes in three hidden witness collections.
previous={}
for collection in ('08','05','10','01'):
    for row in v7.objects:
        if row['groups'][0][:2]==collection:
            previous.setdefault(row['source_id'],row)
assert set(previous)==set(range(286))
current={row['source_id']:row for row in v8.objects if row['groups'][0].startswith('01') and row['visible']}
unique={row['name']:row for row in v8.objects if row['visible'] and not row['groups'][0].startswith('01')}
added=report['v7Targets']|report['targets']
assert set(unique)==set(added) and len(added)==81
retired=set(previous)-set(current)
assert retired=={17,18,19,20,21,22,24,25,26,27}
changed=set()
max_error=0
for i,row in previous.items():
    expected=raw.coordinates(i,v7.origin).reshape(-1,3)
    original=faces(v7.read(row)).reshape(-1,3)
    assert original.shape==expected.shape
    max_error=max(max_error,float(np.max(abs(original-expected))))
    if i in current:
        after=faces(v8.read(current[i])).reshape(-1,3)
        if after.shape!=original.shape or np.max(abs(after-original))>1.e-5:
            changed.add(i)
assert max_error<.001
assert changed==set(map(int,report['actions']))|{*range(17),*range(28,35),23,201,202,203,*range(213,219),225,226,227}
assert not (changed|retired|set(added.values()))&set(range(35,65))
patch=Geometry(raw,v8,'calvario-v8')
patch.sources.add(v7.sha)
room=Interior(report,v8,sys.argv[7] if len(sys.argv)>7 else None)
textures={'calvari-lime':'native-0.png','calvari-terrazzo':'ca04-terrazo.png'}
for i in sorted(retired):
    patch.attach(i,'context','hide')
for i in sorted(changed):
    row=current[i]
    assert row['materials']==['Calvari material '+str(i)] and raw.objects[i]['materials']==[i]
    patch.include(v8,row,i,'context')
interior=0
for name,target in added.items():
    obj=unique[name]
    inside=obj.get('group')=='interior'
    assert not inside or (obj['mode']=='inside' and target==3)
    interior+=inside
    patch.include(v8,obj,target,'inside' if inside else 'context',add=True,textures=textures,light_uv=room.uv(obj))
assert interior==12
public=out/'public'
entry=patch.save(public)
entry['revision']='Calvari y ermita de la Soledad V8'
entry['textures']={}
room.publish(entry,public)
for key,f in [('calvari-lime-albedo','native-0.png'),
              ('calvari-lime-normal','calvari-lime-normal.png'),
              ('calvari-terrazzo-albedo','ca04-terrazo.png')]:
    image=Image.open(images/f).convert('RGB')
    encoded=io.BytesIO()
    image.save(encoded,'WEBP',lossless=True,method=6,exact=True)
    assert np.array_equal(np.asarray(image),np.asarray(Image.open(encoded)))
    entry['textures'][key]=emit(public,key,'webp',encoded.getvalue())
(out/'calvario.json').write_text(json.dumps(entry,indent=2,ensure_ascii=False)+'\n','utf8')
print('Source agreement',len(previous),'maximum axis error',max_error)
print('Replaced',len(changed),'retired',len(retired),'new',len(added),'interior',interior)
print(entry)
