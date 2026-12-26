"""Transfer the measured frontage from the exterior snapshot to a new private plaza base."""
from pathlib import Path
import sys
import json
import bpy
import numpy as np

source, target = map(lambda path: Path(path).resolve(), sys.argv[sys.argv.index('--') + 1:])
root = Path(__file__).resolve().parents[2]
assert not target.is_relative_to(root / 'dist') and not target.exists() and target.suffix == '.blend'
sc = bpy.context.scene
assert sc['visit_id'] == 'plaza-mayor'
old = json.loads((source / 'scene.json').read_text('utf8'))
mapping = {int(o['source_id']): o for o in old['objects'] if o['groups'][0].startswith('09 · Plaça Major')}
datum = np.array(old['origin']) - [sc[key] for key in ('origin_easting', 'origin_northing', 'origin_height_m')]
native = {o['source_native_index']: o for o in sc.objects if 'source_native_index' in o}
assert len(mapping) == 64 and 250 not in mapping
# In V29, the obsolete gable is removed on the mono-pitch roof.
gable = native[250]
assert gable['source_mesh'] == 'Plaça Major · cubierta-7-8 · plaster' and gable['source_triangles'] == 12
gable.hide_render = gable.hide_viewport = True
gable['saguntum_from'] = 'Santa María V29'
changed = []
for k, row in mapping.items():
    obj = native[k]
    assert obj['source_mesh'] == row['source']
    mesh = obj.data
    assert len(mesh.polygons) == row['triangles'] and not obj.parent
    pos = np.empty((len(mesh.vertices), 3), np.float32)
    mesh.vertices.foreach_get('co', pos.ravel())
    indices = np.empty(len(mesh.loops), np.int32)
    mesh.loops.foreach_get('vertex_index', indices)
    with np.load(source / row['file']) as data:
        coords = data['v'][data['f']].reshape(-1, 3) + datum
        normals = data['n'].reshape(-1, 3)
    diff = np.abs(pos[indices] - coords)
    assert diff[:, :2].max() < .001, (k, diff.max(0))
    if diff[:, 2].max() < .002:
        continue
    pos[indices, 2] = coords[:, 2]
    assert np.abs(pos[indices, 2] - coords[:, 2]).max() < .00002
    mesh.vertices.foreach_set('co', pos.ravel())
    mesh.update()
    mesh.normals_split_custom_set(normals.tolist())
    obj['saguntum_from'] = 'Santa María · frentes 7–8 y 9'
    changed.append(k)
assert changed == [235,236,249,251,268,269,272,283,284,290,291,293,294,295,296,298,299], changed
sc['saguntum_plaza_transfer'] = old['sha256']
sc['saguntum_plaza_indices'] = json.dumps(changed)
sc['status'] = 'Base de la visita 02 con las alturas compartidas de los frentes 7–8 y 9. Tímpano retirado según V29. Sin alterar los huecos ni las plantas.'
bpy.context.view_layer.update()
print(len(changed), 'mallas con cota revisada. Un único tímpano retirado.', flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True, relative_remap=False)
