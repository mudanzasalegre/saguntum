"""Lossless geometry patches for native Atlas scenes.

The public GLBs contain only reviewed faces. Object names and signatures in
extras bind geometry to its native owner. The three axes of the file are east,
up and south, in metres relative to origin. Node extras supply inverse local
registration. Visibility and inspection controls stay in the application.
"""
import gzip
import json
import struct
import hashlib
from pathlib import Path
import numpy as np


def binary(data, kind):
    padded = data + (b' ' if kind == b'JSON' else b'\0') * (-len(data) % 4)
    return struct.pack('<I4s', len(padded), kind) + padded


def sha(data):
    return hashlib.sha256(data).hexdigest()


def emit(folder, stem, ext, data):
    name = f'{stem}-{sha(data)}.{ext}'
    folder.mkdir(exist_ok=True, parents=True)
    (folder / name).write_bytes(data)
    return dict(file=name, bytes=len(data))


class Snapshot:
    def __init__(self, path):
        self.path = Path(path)
        doc = json.loads((self.path / 'scene.json').read_text('utf8'))
        self.origin = np.asarray(doc['origin'], dtype=float)
        self.sha = doc['sha256']
        self.objects, self.materials = doc['objects'], doc['materials']

    def read(self, record):
        with np.load(self.path / record['file'], allow_pickle=False) as data:
            return {k: v for k, v in data.items()}


def y_up(p):
    return p[..., [0, 2, 1]] * np.array([1., 1., -1.])


def faces(data):
    return data['v'][data['f']]


def as_plain(x):
    return json.dumps(x, separators=(',', ':'), allow_nan=False, ensure_ascii=False)


class Native:
    def __init__(self, folder):
        folder = Path(folder)
        self.doc = json.loads((folder / 'native.json').read_text('utf8'))
        self.blob = np.memmap(folder / 'mesh.bin', dtype='u1', mode='r')
        assert len(self.blob) == self.doc['bytes']
        self.objects = self.doc['objects']
        self.materials = self.doc['materials']
        self.lookup = {}
        for i, o in enumerate(self.objects):
            self.lookup.setdefault(o['name'], []).append(i)

    def geometry(self, i):
        return self.doc['geometries'][self.objects[i]['geometry']]

    def array(self, info):
        dtype = dict(Float32Array='<f4', Uint8Array='u1', Uint16Array='<u2', Uint32Array='<u4')
        a = self.blob[info['offset']:info['offset'] + info['bytes']].view(dtype[info['type']])
        return a.reshape(-1, info['itemSize']) if 'itemSize' in info else a

    def attribute(self, i, name):
        g = self.geometry(i)
        a = self.array(g['attributes'][name])
        if 'index' in g:
            a = a[self.array(g['index'])]
        return a.reshape(-1, 3, a.shape[-1])

    def matrix(self, i, origin):
        m = np.array(self.objects[i]['matrix'], dtype=np.float64).reshape(4, 4).T
        m[:3, 3] -= y_up(origin - [730000, 4395000, 0])
        return m

    def coordinates(self, i, origin):
        m = self.matrix(i, origin)
        v = self.attribute(i, 'position') @ m[:3, :3].T + m[:3, 3]
        return v[..., [0, 2, 1]] * [1, -1, 1]

    def target(self, i, origin):
        o = self.objects[i]
        assert 'instances' not in o
        g = self.geometry(i)
        vertices = self.attribute(i, 'position').reshape(-1, 3)
        points = vertices[[0, len(vertices)//2, -1]][:, [0, 2]]
        return dict(name=o['name'], count=g['triangles'], index=i,
                    check=np.round(points.ravel().astype(float), 4).tolist(),
                    toLocal=np.linalg.inv(self.matrix(i, origin)).T.ravel().tolist())


class Geometry:
    def __init__(self, native, snapshot, stem):
        self.native, self.origin, self.stem = native, snapshot.origin, stem
        self.data = bytearray()
        self.mats = {}
        self.sources = {snapshot.sha}
        self.tally = dict(triangles=0, pieces=0)
        self.doc = dict(asset=dict(version='2.0', generator='SAGUNTUM · Atlas vivo'),
                        scenes=[dict(nodes=[])], scene=0, nodes=[], materials=[], meshes=[],
                        bufferViews=[], accessors=[], extras=dict(schema=1, key=native.doc['key'],
                        crs='EPSG:25830', origin=self.origin.tolist(), credit='LiDAR-PNOA-cob3 2022–2025 · SCNE · CC BY 4.0'))

    def accessor(self, data, position=False):
        data = np.ascontiguousarray(data)
        assert np.isfinite(data).all()
        shape = 'SCALAR' if data.ndim == 1 else {2:'VEC2', 3:'VEC3', 4:'VEC4'}[data.shape[1]]
        views = self.doc['bufferViews']
        views.append(dict(buffer=0, byteLength=data.nbytes, byteOffset=len(self.data),
                          target=34963 if shape == 'SCALAR' else 34962))
        self.data.extend(data.tobytes())
        self.data.extend(b'\0' * (-len(self.data) % 4))
        code = {'<f4':5126, '<u2':5123, '<u4':5125}[data.dtype.str]
        record = dict(bufferView=len(views)-1, componentType=code, count=len(data), type=shape)
        if position:
            record.update(min=data.min(0).tolist(), max=data.max(0).tolist())
        self.doc['accessors'].append(record)
        return len(self.doc['accessors'])-1

    def material(self, material, native=None, texture=None):
        mat = dict(name=material['name'], doubleSided=True)
        color = list(material.get('color', [1., 1., 1., 1.]))
        if texture:
            color = [1., 1., 1., 1.]
        color[3] = material.get('alpha', color[3])
        if color[3] < 1:
            mat['alphaMode'] = 'BLEND'
        mat['pbrMetallicRoughness'] = dict(baseColorFactor=np.clip(color, 0, 1).tolist(),
            metallicFactor=float(material.get('metallic', 0)), roughnessFactor=float(material.get('roughness', .9)))
        if native is not None:
            mat['extras'] = dict(native=True)
        if texture:
            mat['extras'] = dict(texture=texture, strength=material.get('normalStrength', 1))
            if material.get('emission', 0) > 0:
                mat['extras']['emission'] = material['emission']
        elif native is None and material.get('emission', 0) > 0:
            mat['emissiveFactor'] = material.get('emissionColor', [1., 1., 1.])[:3]
            mat['extras'] = dict(emission=material['emission'])
        key = as_plain(mat)
        if key not in self.mats:
            self.mats[key] = len(self.doc['materials'])
            self.doc['materials'].append(mat)
        return self.mats[key]

    def primitive(self, attr, mat):
        # Deduplicate identical corners bit for bit. Seams, tint discontinuities
        # and hard edges intentionally keep separate vertices.
        columns = np.ascontiguousarray(np.concatenate(list(attr.values()), axis=1), dtype='<f4')
        unique, order, ids = np.unique(columns.view('V'+str(4*columns.shape[1])).ravel(),
                                       return_index=True, return_inverse=True)
        reverse = np.argsort(order)
        ix = np.argsort(reverse)[ids.ravel()]
        indices = ix.astype('<u2' if len(unique) < 65535 else '<u4')
        index = self.accessor(indices)
        accessors = {}
        for k, v in attr.items():
            value = v[order[reverse]].astype('<f4')
            assert np.array_equal(value[indices], v.astype('<f4'))
            accessors[k] = self.accessor(value, k=='POSITION')
        self.tally['triangles'] += len(indices)//3
        self.tally['pieces'] += 1
        return dict(attributes=accessors, material=mat, indices=index)

    def attach(self, target, scope, op, name=None, primitives=None, **extra):
        placement = self.native.target(target, self.origin)
        node = dict(name=name or placement['name'], extras=dict(scope=scope, op=op, target=placement, **extra))
        if primitives:
            node['mesh'] = len(self.doc['meshes'])
            self.doc['meshes'].append(dict(name=node['name'], primitives=primitives))
        self.doc['scenes'][0]['nodes'].append(len(self.doc['nodes']))
        self.doc['nodes'].append(node)

    def include(self, snapshot, obj, target, scope, add=False, authored_tint=True, textures=(), light_uv=None):
        data = snapshot.read(obj)
        self.sources.add(snapshot.sha)
        pos = faces(data).astype(float) + snapshot.origin - self.origin
        norm = data['n'].astype(float)
        # Custom normals in the source can be zero on collapsed faces.
        invalid = np.linalg.norm(norm, axis=-1) < .01
        if invalid.any():
            cross = np.cross(pos[:,1] - pos[:,0], pos[:,2] - pos[:,0])
            degenerate = np.linalg.norm(cross, axis=1) < 1.e-10
            cross[degenerate] = [0,0,1]
            norm[invalid] = np.broadcast_to(cross[:,None,:], norm.shape)[invalid]
        norm /= np.linalg.norm(norm, axis=-1, keepdims=True)
        primitives = []
        current = self.native.objects[target]
        base = self.native.materials[current['materials'][0]]
        for k in np.unique(data['m']):
            mask = data['m'] == k
            slot = obj['materials'][k] if len(obj['materials']) else None
            material = snapshot.materials.get(slot, dict(name='Piedra'))
            if isinstance(textures, dict):
                texture = next((s for s, filename in textures.items() if filename in material.get('maps', {})), None)
            else:
                texture = next((s for s in textures if s+'-albedo.png' in material.get('maps', {})), None)
            native = not add and not texture and len(np.unique(data['m']))==1
            if native:
                material = dict(name=current['name'], color=[*base['base'], base['opacity']],
                                metallic=base['metalness'], roughness=base['roughness'])
            mat = self.material(material, target if native else None, texture)
            attr = dict(POSITION=y_up(pos[mask].reshape(-1, 3)), NORMAL=y_up(norm[mask].reshape(-1, 3)))
            if 'uv' in data:
                uv = data['uv'][mask].reshape(-1, 2).copy()
                uv[:,1] = 1. - uv[:,1]
                attr['TEXCOORD_0'] = uv
            if light_uv is not None:
                # The bake stores V from the top of the image, as glTF does.
                assert light_uv.shape == (*pos.shape[:2], 2)
                attr['TEXCOORD_1'] = light_uv[mask].reshape(-1, 2)
            if 'c' in data and not texture:
                col = data['c'][mask].reshape(-1, 3)
                # The supplied Santa María blend already multiplied the source
                # material and vertex tint. The native shader needs tint alone.
                if native and authored_tint:
                    col = col / np.maximum(base['base'], 1e-8)
                attr['COLOR_0'] = np.clip(col, 0, 1)
            primitives.append(self.primitive(attr, mat))
        self.attach(target, scope, 'add' if add else 'replace', obj['name'], primitives)

    def save(self, folder):
        self.doc['buffers'] = [dict(byteLength=len(self.data))]
        self.doc['extras']['sources'] = sorted(self.sources)
        body = binary(as_plain(self.doc).encode(), b'JSON') + binary(bytes(self.data), b'BIN\0')
        glb = struct.pack('<4sII', b'glTF', 2, 12 + len(body)) + body
        entry = emit(folder, self.stem, 'gz', gzip.compress(glb, compresslevel=9, mtime=0))
        (folder.parent / (self.stem+'.glb')).write_bytes(glb)
        count = len(self.doc['nodes'])
        return dict(**entry, decoded=len(glb), nodes=count, **self.tally)
