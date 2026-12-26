"""Dump a private numeric snapshot for mesh matching and ray checks.

blender -b --factory-startup --disable-autoexec FILE --python-exit-code 1 \
  --python research/blender/snapshot.py -- DIR [SCENE_PREFIX ...]
The original file stays read-only. Never publish this scratch directory.
"""
import json
import sys
import hashlib
from pathlib import Path

import bpy
import numpy as np

out, *prefixes = sys.argv[sys.argv.index('--') + 1:]
out = Path(out).resolve()
out.mkdir(parents=True, exist_ok=True)
assert not out.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
src = Path(bpy.data.filepath)
digest = hashlib.sha256(src.read_bytes()).hexdigest()


def read(seq, key, size=1, dtype=np.float32):
    a = np.empty(len(seq) * size, dtype=dtype)
    seq.foreach_get(key, a)
    return a.reshape(-1, size) if size > 1 else a


def describe(mat):
    record = dict(name=mat.name, color=list(mat.diffuse_color), roughness=mat.roughness, metallic=mat.metallic)
    if not mat.use_nodes:
        return record
    nodes = mat.node_tree.nodes
    links = mat.node_tree.links
    main = next((node for node in nodes if node.type == 'BSDF_PRINCIPLED'), None)
    if main:
        for key, name in [('Base Color', 'color'), ('Roughness', 'roughness'), ('Metallic', 'metallic'), ('Alpha', 'alpha'),
                          ('Emission Strength', 'emission'), ('Emission Color', 'emissionColor')]:
            if not main.inputs[key].is_linked:
                v = main.inputs[key].default_value
                record[name] = v if isinstance(v, float) else list(v)
    maps = {}
    for node in nodes:
        if node.type == 'NORMAL_MAP':
            record['normalStrength'] = node.inputs['Strength'].default_value
        if node.type == 'MAPPING':
            record['uvScale'] = list(node.inputs['Scale'].default_value)
        if node.type != 'TEX_IMAGE' or not node.image:
            continue
        image = node.image
        if not image.packed_file:
            continue
        # A map is only a candidate, publication requires the explicit allowlist.
        maps[image.name] = [list(image.size), [l.to_socket.name for l in links if l.from_node == node]]
    if maps:
        record['maps'] = maps
    return record


def snapshot(sc):
    bpy.context.window.scene = sc
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    record = {'name': sc.name, 'blend': src.name, 'sha256': digest,
              'origin': [sc.get(k) for k in ('origin_easting', 'origin_northing', 'origin_height_m')],
              'objects': [], 'materials': {}}
    folder = out / sc.name.split()[0].strip('·._-')
    folder.mkdir(exist_ok=True)
    for obj in sc.objects:
        if obj.type != 'MESH' or obj.get('reference_only') or 'source_instance' in obj:
            continue
        active = not obj.hide_render and any(not c.hide_render for c in obj.users_collection)
        evaluated = obj.evaluated_get(depsgraph)
        mesh = evaluated.data
        if not len(mesh.polygons):
            continue
        mesh.calc_loop_triangles()
        tr = mesh.loop_triangles
        vertices = read(mesh.vertices, 'co', 3)
        mat = np.array(evaluated.matrix_world, dtype=np.float64)
        pos = vertices @ mat[:3, :3].T + mat[:3, 3]
        tri = read(tr, 'vertices', 3, np.int32)
        loops = read(tr, 'loops', 3, np.int32)
        faces = read(tr, 'polygon_index', 1, np.int32)
        m = read(mesh.polygons, 'material_index', 1, np.int32)[faces]
        a = dict(v=pos.astype(np.float32), f=tri, m=m)
        if mesh.uv_layers.active:
            a['uv'] = read(mesh.uv_layers.active.data, 'uv', 2)[loops]
        col = mesh.color_attributes.get('COLOR_0') or mesh.color_attributes.active_color
        if col:
            a['c'] = read(col.data, 'color', 4)[loops if col.domain == 'CORNER' else tri, :3]
        norm = read(mesh.corner_normals, 'vector', 3) @ np.linalg.pinv(mat[:3, :3])
        norm /= np.maximum(1e-10, np.linalg.norm(norm, axis=1, keepdims=True))
        a['n'] = norm[loops].astype(np.float32)
        filename = f'{len(record["objects"]):04d}.npz'
        np.savez(folder / filename, **a)
        materials = []
        for material in mesh.materials:
            if material:
                if material.name not in record['materials']:
                    record['materials'][material.name] = describe(material)
                materials.append(material.name)
            else:
                materials.append(None)
        record['objects'].append(dict(name=obj.name, file=filename, visible=active, hidden=bool(obj.hide_render),
            groups=[c.name for c in obj.users_collection], materials=materials, vertices=len(vertices),
            triangles=len(tri), source=obj.get('source_mesh'), source_id=obj.get('source_geometry_id'),
            native_index=obj.get('source_native_index'), owner=obj.get('saguntum_owner') or obj.get('owner'),
            target_index=obj.get('study_target_native_index'), mode=obj.get('study_mode'),
            group=obj.get('saguntum_group'), operation=obj.get('study_operation'),
            limits=[pos.min(axis=0).tolist(), pos.max(axis=0).tolist()]))
    (folder / 'scene.json').write_text(json.dumps(record, ensure_ascii=False, indent=1), 'utf8')
    print(sc.name, len(record['objects']), sum(o['triangles'] for o in record['objects'] if o['visible']), 'visible triangles')


for scene in bpy.data.scenes:
    if not prefixes or any(scene.name.startswith(prefix) for prefix in prefixes):
        snapshot(scene)
