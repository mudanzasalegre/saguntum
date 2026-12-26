"""Paired Cycles captures of the original standalone chapel and its revision.

Run with render_comparacion.py's arguments. ca04-qa.json sits in the temporary
frame directory. The sole extra scene exists in memory and is never saved.
"""
import bpy
import sys
import json
import runpy
from pathlib import Path
from mathutils import Matrix

sys.dont_write_bytecode=True
idx=sys.argv.index('--')+1
source=Path(sys.argv[idx])
tmp=Path(sys.argv[idx+1])
tag=sys.argv[idx+2]
tmp.mkdir(parents=True,exist_ok=True)
qa=json.loads((tmp/'ca04-qa.json').read_text(encoding='utf8'))
setups=json.loads(source.read_text(encoding='utf-8-sig'))
exterior=bpy.data.scenes['Calvari · Exterior georreferenciado']
standalone=bpy.data.scenes['Soledad · Interior documentado 2022']
registered=bpy.data.scenes.new('QA · Comparación de interiores')
registered.world=bpy.data.worlds.new('QA · Luz ambiente neutra')
registered.world.use_nodes=True
bg=registered.world.node_tree.nodes.get('Background')
bg.inputs['Color'].default_value=(.73,.80,.93,1.)
bg.inputs['Strength'].default_value=.12
registered.view_settings.view_transform=exterior.view_settings.view_transform
registered.view_settings.look=exterior.view_settings.look
names=qa['interior']['objects']
if all(k in exterior.objects for k in names):
    for k in names:
        registered.collection.objects.link(exterior.objects[k])
else:
    # V7 is in separate coordinates and has no corresponding interior on site.
    placement=Matrix(qa['interior']['worldTransform'])
    for original in standalone.objects:
        if original.type!='MESH':continue
        copy=original.copy()
        registered.collection.objects.link(copy)
        copy.matrix_world=placement@original.matrix_world
    assert len(registered.objects)==qa['interior']['originalCount']
for c in setups:
    # 'registro' stays in the full exterior for both versions.
    c['scene']=registered.name if c.get('inside') else exterior.name
    if c.get('inside'):
        c.pop('sun',None)
path=tmp/(tag+'-registered.json')
path.write_text(json.dumps(setups,ensure_ascii=False,indent=2),encoding='utf8')
sys.argv[idx]=str(path)
runpy.run_path(str(Path(__file__).with_name('render_comparacion.py')))
