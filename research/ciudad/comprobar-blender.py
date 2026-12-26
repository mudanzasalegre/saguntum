"""Reopen the private Cycles studies read-only and verify their packed data."""
import bpy
import sys,json,math
from pathlib import Path
import numpy as np
root=Path(__file__).resolve().parents[2]
qa=root/'research/qa-integracion/ciudad'
base=Path.home()/'Documents/Saguntum-Blender/Ciudad'
assert bpy.app.version[:2]==(4,3)
for stem in sys.argv[sys.argv.index('--')+1:]:
    assert Path(stem).name==stem
    scene=base/f'Saguntum-{stem}.blend'
    bpy.ops.wm.open_mainfile(filepath=str(scene),use_scripts=False,load_ui=False)
    sc=bpy.context.scene
    assert sc.render.engine=='CYCLES' and sc.camera
    assert sc['Atlas']=='SAGUNTUM · Sagunto y Puerto de Sagunto'
    assert sc.unit_settings.system=='METRIC'
    assert len(bpy.data.collections)>=8
    for img in bpy.data.images:
        if img.name in ('Render Result','Viewer Node'):continue
        assert img.packed_file and img.size[0]>0,(img.name,img.filepath,img.size[:])
    total=0
    for m in bpy.data.meshes:
        assert len(m.vertices) and len(m.polygons),(stem,m.name)
        xyz=np.empty(3*len(m.vertices),dtype='f')
        m.vertices.foreach_get('co',xyz)
        assert np.isfinite(xyz).all() and np.abs(xyz).max()<1500,m.name
        total+=len(m.polygons)
    report={'name':sc.name,'file':scene.name,'bytes':scene.stat().st_size,
            'origin':[sc['Este'],sc['Norte'],sc['Cota']],'objects':len(sc.objects),
            'meshes':len(bpy.data.meshes),'faces':total,'cameras':len(bpy.data.cameras),
            'images':[i.name for i in bpy.data.images if i.packed_file]}
    print(stem,report['faces'],len(report['images']),flush=True)
    (qa/f'blender-{stem}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
