"""Editable private scene for a single Atlas visit. Use Blender 4.3.2 in background."""
import hashlib
import json
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

root = Path(__file__).resolve().parents[2]
source, target = [Path(arg).resolve() for arg in sys.argv[sys.argv.index('--') + 1:][:2]]
if target.suffix != '.blend' or target.is_relative_to(root / 'dist') or target.exists():
    raise ValueError('Choose a new private .blend outside dist.')
target.parent.mkdir(parents=True, exist_ok=True)
meta = json.loads((source / 'native.json').read_text('utf8'))
assert meta['crs'] == 'EPSG:25830'
binary = np.memmap(source / 'mesh.bin', dtype=np.uint8, mode='r')
assert len(binary) == meta['bytes']
dtype = {'Float32Array': '<f4', 'Uint32Array': '<u4', 'Uint16Array': '<u2', 'Uint8Array': 'u1'}


def array(info):
    a = binary[info['offset']:info['offset'] + info['bytes']].view(dtype[info['type']])
    return a.reshape(-1, info['itemSize']) if 'itemSize' in info else a


def three_matrix(numbers):
    return np.array(numbers, dtype=np.float64).reshape(4, 4).T


bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.name = f"{meta['number']:02d} · {meta['title']}"[:55]
sc.unit_settings.system = 'METRIC'
sc.unit_settings.scale_length = 1
sc['crs'] = 'ETRS89 / UTM 30N EPSG:25830 · X este, Y norte, Z arriba'
sc['origin_easting'], sc['origin_northing'], sc['origin_height_m'] = meta['origin']
sc['visit_id'], sc['native_model'] = meta['id'], meta['key']
sc['atlas_commit'] = meta['revision']
sc['native_triangles'] = meta['triangles']
sc['credit'] = meta['reference']['credit']
sc['status'] = 'Base de trabajo de las mallas del Atlas. Escena actual y fases históricas separadas. Medidas e interpretaciones según las fuentes de cada visita.'
sc['frame'] = json.dumps(meta['atlas'])
sc.render.engine = 'CYCLES'
sc.render.resolution_x = 1920
sc.render.resolution_y = 1200
sc.render.resolution_percentage = 100
sc.cycles.samples = 96
sc.cycles.use_denoising = True
sc.cycles.max_bounces = 6
sc.cycles.diffuse_bounces = 3
sc.view_settings.view_transform = 'AgX'
sc.view_settings.look = 'AgX - Medium High Contrast'
sc.world = bpy.data.worlds.new('Cielo de estudio · luz ambiente')
sc.world.use_nodes = True
sc.world.node_tree.nodes.get('Background').inputs[0].default_value = (.58, .73, .95, 1)
sc.world.node_tree.nodes.get('Background').inputs[1].default_value = .73
mid = np.array(meta['center'])
local = np.array([[1., 0, 0, -mid[0]], [0, 0, -1, mid[2]], [0, 1, 0, -mid[1]], [0, 0, 0, 1]])
groups = {}


def collection(name, visible=True):
    if name not in groups:
        c = bpy.data.collections.new(name)
        c.hide_render = c.hide_viewport = not visible
        sc.collection.children.link(c)
        groups[name] = c
    return groups[name]


images = {}
materials = {}


def packed(path, color=True):
    key = (str(path), color)
    if key not in images:
        img = bpy.data.images.load(str(path), check_existing=False)
        if not color:
            img.colorspace_settings.name = 'Non-Color'
        img.pack()
        img.filepath = '//textures/' + path.name
        images[key] = img
    return images[key]


def shader(index):
    if index in materials:
        return materials[index]
    r = meta['materials'][index]
    m = bpy.data.materials.new(f"M{index:04} · {r['name'] or r['type']}")
    m.use_nodes = True
    m['atlas_material_index'] = index
    n = m.node_tree.nodes
    link = m.node_tree.links.new
    bsdf = n.get('Principled BSDF')
    m.diffuse_color = (*r.get('base', [1., 1., 1.]), r.get('opacity', 1.))
    bsdf.inputs['Base Color'].default_value = m.diffuse_color
    bsdf.inputs['Roughness'].default_value = r.get('roughness', .85)
    bsdf.inputs['Metallic'].default_value = r.get('metalness', 0.)
    if r.get('transparent'):
        bsdf.inputs['Alpha'].default_value = r['opacity']

    def texture(info, y, color):
        tex = n.new('ShaderNodeTexImage')
        tex.location = (-810, y)
        tex.image = packed(source / meta['images'][info['image']]['file'], color)
        if info['wrap'] == [1001, 1001]:
            tex.extension = 'EXTEND'
        a = info['matrix']
        if a != [1, 0, 0, 0, 1, 0, 0, 0, 1] or not info['flipY']:
            uv = n.new('ShaderNodeTexCoord')
            uv.location = (-1320, y)
            mapping = n.new('ShaderNodeMapping')
            mapping.location = (-1100, y)
            mapping.inputs['Scale'].default_value = (math.hypot(a[0], a[1]), math.copysign(math.hypot(a[3], a[4]), a[4]) * (1 if info['flipY'] else -1), 1)
            mapping.inputs['Location'].default_value = (a[6], a[7] if info['flipY'] else 1-a[7], 0)
            mapping.inputs['Rotation'].default_value[2] = math.atan2(a[1], a[0])
            link(uv.outputs['UV'], mapping.inputs['Vector'])
            link(mapping.outputs[0], tex.inputs['Vector'])
        return tex

    previous = None

    def multiply(socket, y):
        nonlocal previous
        mix = n.new('ShaderNodeMixRGB')
        mix.blend_type = 'MULTIPLY'
        mix.location = (-530 if not previous else -305, y)
        mix.inputs[0].default_value = 1
        if previous:
            link(previous, mix.inputs[1])
        else:
            mix.inputs[1].default_value = m.diffuse_color
        link(socket, mix.inputs[2])
        previous = mix.outputs[0]

    if r.get('vertexColors'):
        col = n.new('ShaderNodeVertexColor')
        col.layer_name = 'COLOR_0'
        col.location = (-805, 450)
        multiply(col.outputs[0], 455)
    if r.get('map'):
        tex = texture(r['map'], 50, r['map']['colorSpace'] == 'srgb')
        multiply(tex.outputs[0], 195)
        if r.get('alphaTest', 0) > 0 or r.get('transparent'):
            alpha = n.new('ShaderNodeMath')
            alpha.location = (-300, -45)
            alpha.operation = 'GREATER_THAN' if r.get('alphaTest') else 'MULTIPLY'
            alpha.inputs[1].default_value = r.get('alphaTest') or r['opacity']
            link(tex.outputs['Alpha'], alpha.inputs[0])
            link(alpha.outputs[0], bsdf.inputs['Alpha'])
    if previous:
        link(previous, bsdf.inputs['Base Color'])
    if r.get('normalMap'):
        tex = texture(r['normalMap'], -370, False)
        normal = n.new('ShaderNodeNormalMap')
        normal.location = (-330, -330)
        normal.inputs['Strength'].default_value = abs(r.get('normalScale', [1.])[0])
        link(tex.outputs[0], normal.inputs['Color'])
        link(normal.outputs[0], bsdf.inputs['Normal'])
    elif r.get('bumpMap') and r.get('bumpScale', 0):
        bump = n.new('ShaderNodeBump')
        bump.location = (-330, -330)
        bump.inputs['Distance'].default_value = abs(r['bumpScale'])
        bump.invert = r['bumpScale'] < 0
        link(texture(r['bumpMap'], -370, False).outputs[0], bump.inputs['Height'])
        link(bump.outputs[0], bsdf.inputs['Normal'])
    if r.get('roughnessMap'):
        link(texture(r['roughnessMap'], -775, False).outputs[0], bsdf.inputs['Roughness'])
    if any(r.get('emissive', [])):
        bsdf.inputs['Emission Color'].default_value = (*r['emissive'], 1.)
        bsdf.inputs['Emission Strength'].default_value = r.get('emission', 1.)
    materials[index] = m
    return m


def triangle_mesh(name, positions, indices, uv=None, colors=None):
    assert np.isfinite(positions).all() and len(indices) % 3 == 0
    data = bpy.data.meshes.new(name)
    data.vertices.add(len(positions))
    data.vertices.foreach_set('co', np.ascontiguousarray(positions, dtype=np.float32).reshape(-1))
    data.loops.add(len(indices))
    data.loops.foreach_set('vertex_index', np.ascontiguousarray(indices, dtype=np.int32))
    data.polygons.add(len(indices)//3)
    data.polygons.foreach_set('loop_start', np.arange(0, len(indices), 3, dtype=np.int32))
    data.update(calc_edges=True)
    if uv is not None:
        layer = data.uv_layers.new(name='UVMap', do_init=False)
        layer.data.foreach_set('uv', np.ascontiguousarray(uv[indices, :2], dtype=np.float32).reshape(-1))
    if colors is not None:
        layer = data.color_attributes.new(name='COLOR_0', type='FLOAT_COLOR', domain='POINT')
        if colors.shape[1] == 3:
            colors = np.column_stack((colors, np.ones(len(colors), dtype=np.float32)))
        layer.data.foreach_set('color', np.ascontiguousarray(colors, dtype=np.float32).reshape(-1))
    return data


def build_native(index, desc):
    row = meta['geometries'][desc['geometry']]
    attributes = {k: array(v) for k, v in row['attributes'].items()}
    vertices = attributes['position']
    if not len(vertices) or not row['triangles']:
        return
    indices = array(row['index']).astype(np.int32) if 'index' in row else np.arange(len(vertices), dtype=np.int32)
    if desc['phase'] == 2:
        group = collection('06 · Lectura histórica separada', False)
    elif desc['context']:
        group = collection('03 · Contexto nativo')
    elif desc.get('owner') and desc['owner'] != meta['id']:
        group = collection('02 · Conjunto compartido · ' + desc['owner'])
    else:
        group = collection('01 · Visita actual')
    transform = local @ three_matrix(desc['matrix'])
    instanced = 'instances' in desc
    # Bake the complete affine matrix on non-instanced objects. Decomposing
    # the Atlas registration as TRS in Blender would lose its small shear.
    if not instanced:
        vertices = vertices @ transform[:3, :3].T + transform[:3, 3]
        if np.linalg.det(transform[:3, :3]) < 0:
            indices = indices.reshape(-1, 3)[:, [0, 2, 1]].reshape(-1)
    name = f"{index:04d} · {desc['name']}"
    me = triangle_mesh(name, vertices, indices, attributes.get('uv'), attributes.get('color'))
    me['native_geometry_index'] = desc['geometry']
    for m in desc['materials']:
        me.materials.append(shader(m))
    if len(desc['materials']) > 1:
        mi = np.zeros(len(indices)//3, np.int32)
        for g in row['groups']:
            start = g['start']//3
            mi[start:start+g['count']//3] = g.get('materialIndex', 0)
        me.polygons.foreach_set('material_index', mi)
    if 'normal' in attributes:
        normals = attributes['normal'].astype(float)
        if not instanced:
            normals = normals @ np.linalg.inv(transform[:3, :3])
        normals /= np.maximum(np.linalg.norm(normals, axis=1, keepdims=True), 1e-8)
        me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=np.bool_))
        me.normals_split_custom_set_from_vertices(normals.tolist())
    instances = array(desc['instances']).reshape(-1, 16) if instanced else [None]
    instance_colors = array(desc['colors']).reshape(-1, 3) if 'colors' in desc else None
    for j, matrix in enumerate(instances):
        ob = bpy.data.objects.new(name, me)
        group.objects.link(ob)
        if instanced:
            ob.matrix_world = Matrix((transform @ three_matrix(matrix)).tolist())
            ob['source_instance'] = j
            if instance_colors is not None:
                ob.color = (*instance_colors[j], 1)
        ob['source_native_index'] = index
        ob['source_geometry_id'] = desc['geometry']
        ob['source_mesh'] = desc['name']
        ob['source_triangles'] = row['triangles']
        ob['saguntum_owner'] = desc.get('owner') or ('context' if desc['context'] else meta['key'])
        ob['native_phase'] = desc['phase']
        for k in ['period', 'component', 'readingLayer', 'materialKind']:
            if isinstance(desc.get(k), str):
                ob[k] = desc[k]


for i, item in enumerate(meta['objects']):
    build_native(i, item)
    if i % 100 == 99:
        print('Native', i+1, '/', len(meta['objects']), flush=True)


def terrain(tile):
    span = meta['reference']['span']
    gx, gz = map(int, tile['key'].split('_'))
    w, h = tile['width'], tile['height']
    xx, zz = np.meshgrid(np.linspace(tile['left'], tile['right'], w), np.linspace(tile['top'], tile['bottom'], h))
    x, z = xx.ravel(), zz.ravel()
    p = np.column_stack((x-mid[0], mid[2]-z, array(tile['heights'])-mid[1]))
    idx = np.arange(w*h, dtype=np.int32).reshape(h, w)[:-1, :-1].ravel()
    triangles = np.column_stack((idx, idx+w, idx+1, idx+1, idx+w, idx+w+1)).reshape(-1)
    uv = np.column_stack((x/span-gx, 1+gz-z/span))
    name = 'Relieve · ' + tile['key']
    me = triangle_mesh(name, p, triangles, uv)
    me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), dtype=np.bool_))
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value = 1
    bsdf.inputs['Base Color'].default_value = (.31, .29, .22, 1)
    if tile.get('image'):
        photo = root / 'dist' / tile['image']
        assert hashlib.sha256(photo.read_bytes()).hexdigest() == meta['inputs'][tile['image']]
        tex = m.node_tree.nodes.new('ShaderNodeTexImage')
        tex.image = packed(photo)
        tex.extension = 'EXTEND'
        tex.location = (-520, 200)
        m.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    me.materials.append(m)
    ob = bpy.data.objects.new(name, me)
    ob['reference_only'] = True
    ob['credit'] = meta['reference']['credit']
    collection('04 · Relieve de referencia · PNOA').objects.link(ob)
    ob.hide_select = True


for tile in meta['reference']['regions']:
    terrain(tile)

for item in meta['lights']:
    light = bpy.data.lights.new(item['name'] or 'Luz local', 'POINT')
    light.energy = item['intensity']
    light.color = item['color']
    ob = bpy.data.objects.new(light.name, light)
    ob.matrix_world = Matrix((local @ three_matrix(item['matrix'])).tolist())
    collection('07 · Alumbrado contextual', False).objects.link(ob)

presentation = collection('90 · Cámara y sol de presentación')
sun = bpy.data.lights.new('Sol de estudio', 'SUN')
sun.energy = 3.6
sun.angle = math.radians(1.45)
sun.color = (1, .887, .749)
sun_ob = bpy.data.objects.new(sun.name, sun)
sun_ob.rotation_euler = Vector((.45, .68, -.76)).to_track_quat('-Z', 'Y').to_euler()
sun_ob.location = (-36, -52, 61)
presentation.objects.link(sun_ob)
data = bpy.data.cameras.new('Vista de trabajo')
data.clip_end = 12000
data.lens = 54
sc.camera = camera = bpy.data.objects.new(data.name, data)
presentation.objects.link(camera)
distance = 74 if meta['number'] <= 15 else 150 if meta['number'] < 31 else 340
camera.location = (.63*distance, -distance, .74*distance)
camera.rotation_euler = (Vector((0, 0, 6))-camera.location).to_track_quat('-Z', 'Y').to_euler()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == 'VIEW_3D':
            area.spaces.active.region_3d.view_distance = distance
            area.spaces.active.clip_end = 12000
            area.spaces.active.shading.color_type = 'MATERIAL'
record = bpy.data.texts.new('SAGUNTUM · Fuentes y sistema de coordenadas')
record.write(sc['status'] + '\n' + sc['crs'] + '\n' + sc['credit'] + '\n')
record.write('El terreno se usa para evaluar apoyos. La ortofoto está en su propia malla. La iluminación es de presentación.\n')
record.write(json.dumps({k: meta[k] for k in ('id', 'key', 'title', 'revision', 'origin', 'atlas', 'inputs')}, indent=2, ensure_ascii=False))
bpy.context.view_layer.update()
actual = sum(len(o.data.polygons) for o in sc.objects if o.type == 'MESH' and o.get('native_phase', 0) & 1)
assert actual == meta['triangles'], (actual, meta['triangles'])
assert all(im.packed_file for im in images.values())
print('Native check', len(sc.objects), actual, 'triangles,', len(images), 'packed images', flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(target), compress=True, relative_remap=False)
