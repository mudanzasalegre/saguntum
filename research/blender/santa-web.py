"""Prepare the first Atlas field release from the reviewed Blender scenes.

Usage: python research/blender/santa-web.py RAW_NATIVE SNAPSHOT MAPS OUTPUT LIGHT
The private output root must be outside dist. Only files under public/ may be
published to the asset server, with the manifest copied into the viewer.
"""
import json
from pathlib import Path
import sys
import io
import numpy as np
from PIL import Image
from geometry import Geometry, Native, Snapshot, faces, emit, sha

raw, snapshot, maps, out, light = [Path(p).resolve() for p in sys.argv[1:]]
assert not out.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
native = Native(raw)
original, exterior, interior = [Snapshot(snapshot / k) for k in ('01', '02', '03')]
assert np.allclose(exterior.origin, [733354.5363769531, 4395673.325500488, 59.32302856445], rtol=0, atol=.0001)
assert native.doc['key'] == 'plaza-mayor'
public = out / 'public'
textures = {'santa-ashlar':'santa-ashlar-albedo.png', 'roof-ceramic':'roof-ceramic-albedo.png',
            'santa-inside':'santa-interior-ashlar-v10.png', 'santa-alabaster':'santa-alabastro-ambar.png'}
patch = Geometry(native, exterior, 'santa-maria-v36')
uv = dict(np.load(light / 'light-uv.npz', allow_pickle=False))
assert str(uv['sha']) == interior.sha


def registry(scene):
    rows = {int(o['source_id']):o for o in scene.objects if o['source_id'] is not None
            and o['groups'][0].startswith(('01 ·', '02 ·'))}
    assert sorted(rows) == list(range(185)), len(rows)
    return rows


before, after, inside = map(registry, (original, exterior, interior))
assert [o['source'] for o in sorted(before.values(), key=lambda o: int(o['source_id']))][:147] == [
    o['name'] for o in native.objects[300:447]]
for i in range(147):
    # The church core is native in the current constructor. Even a name collision
    # or parcel rearrangement must not silently repoint a patch at another part.
    index = i + 300
    old = faces(original.read(before[i]))
    current = native.coordinates(index, exterior.origin)
    assert old.shape == current.shape and np.max(np.abs(old[:,:,:2]-current[:,:,:2])) < .0015, i
    row = after[i]
    if row['hidden']:
        patch.attach(index, 'outside', 'hide')
    elif row['visible']:
        new = faces(exterior.read(row))
        stone = any('Sillería exterior' in mat for mat in row['materials'])
        if stone or new.shape != old.shape or np.max(np.abs(new-old)) > .0001:
            patch.include(exterior, row, index, 'outside', textures=textures)


def align(a, b):
    # Assign source faces to the measured subset in order. When elevations
    # repeat at a single window, remove the old one nearest in 3D last.
    n, m = len(a), len(b)
    gap = n-m
    assert 0 <= gap < 128
    ix = np.arange(m)[:, None]+np.arange(gap+1)[None, :]
    d = a[ix]-b[:, None]
    xy = np.amax(np.abs(d[:, :, :, :2]), axis=(2,3))
    cost = np.sum(d[:, :, :, 2]**2, axis=2)
    cost[xy > .002] = np.inf
    for j in range(1, m):
        cost[j] += np.minimum.accumulate(cost[j-1])
    assert np.isfinite(cost[-1]).any()
    path = np.zeros(m, int)
    k = gap
    for j in range(m-1, -1, -1):
        k = np.argmin(cost[j, :k+1])
        path[j] = j+k
    return path


def transfer_context(i):
    row = after[i]
    index, = native.lookup[row['source']]
    old = native.coordinates(index, exterior.origin)
    new = faces(exterior.read(row))
    same = align(old, new)
    cut = np.setdiff1d(np.arange(len(old)), same)
    if len(cut):
        assert (i,len(cut)) in [(167,16),(168,70),(170,14)]
        gone = old[cut].reshape(-1,3)
        assert np.all(gone[:, :2].min(0) > [41.7, -9.8])
        assert np.all(gone[:, :2].max(0) < [50.8, -5.3])
    # Small differences by the Carrer del Sagrari crossing are later native
    # grading. Retain the crossing from the running viewer, not the old datum.
    dz = np.abs(old[same,:,2] - new[:,:,2])
    ix = np.flatnonzero(dz.max(1) > .01)
    assert len(ix) == {151:48,152:36,167:128,168:118,169:199,170:0}[i]
    # The source mesh may have different windows on the Atlas and Simulator.
    # Record the six horizontal coordinates, three original heights and the
    # reviewed upper vertices. Keep all other faces, UVs and tint client-side.
    src = native.attribute(index, 'position')
    def key(n):
        return src[n][:, [0,2,1]].astype(float).round(5).ravel().tolist()
    changes = []
    for j in ix:
        upper = [round(float(new[j,k,2] + exterior.origin[2]), 6) if dz[j,k] > .0005 else None for k in range(3)]
        changes.append(key(same[j])+upper)
    patch.attach(index, 'context', 'conform', adjustments=changes, retire=[key(k) for k in cut])

for k in (151,152,167,168,169,170):
    transfer_context(k)
for obj in exterior.objects:
    if obj['source_id'] is not None or not obj['visible']:
        continue
    group = obj['groups'][0]
    if group.startswith('06 ·') or obj['owner'] == 'santa-maria':
        patch.include(exterior, obj, 300, 'outside', add=True, textures=textures)
    elif group.startswith('08 ·'):
        patch.include(exterior, obj, 526, 'context', add=True)

# The common short side of the square has exactly one owner in both modes.
frontage = {int(o['source_id']):o for o in exterior.objects if o['groups'][0].startswith('09 ·')}
assert len(frontage)==64 and 250 not in frontage
shared = []
for k, row in frontage.items():
    assert native.objects[k]['name'] == row['source']
    diff = np.abs(faces(exterior.read(row)) - native.coordinates(k, exterior.origin))
    assert diff[:, :, :2].max() < .001
    if diff[:, :, 2].max() > .002:
        patch.include(exterior, row, k, 'context')
        shared.append(k)
assert shared == [235,236,249,251,268,269,272,283,284,290,291,293,294,295,296,298,299]
assert native.objects[250]['name'] == 'Plaça Major · cubierta-7-8 · plaster'
patch.attach(250, 'context', 'hide')

# The 41,376 untouched triangles in the two diagonals reuse the exact native
# vertex buffer. Remove only the continuous span recorded for the old profile.
for i in range(147):
    row = inside[i]
    if len(row['materials']) > 1 or str(i) in uv:
        assert i in (4,5,25,29,118,129) or len(np.unique(interior.read(row)['m'])) == 1
        patch.include(interior, row, 300+i, 'inside', textures=textures, light_uv=uv.get(str(i)))
start, end = 25632, 26784
a, b = faces(original.read(before[56])), faces(interior.read(inside[56]))
assert np.array_equal(np.concatenate([a[:start], a[end:]]), b)
patch.attach(356, 'inside', 'omit', span=[start, end])
ribs, = [o for o in interior.objects if o['name'].startswith('Capilla lateral del Evangelio · nervios moldurados')]
patch.include(interior, ribs, 356, 'inside', add=True)
fittings = [o for o in interior.objects if o['name'].startswith('V35 · ')]
assert sorted(o['target_index'] for o in fittings)==[319,337]
for row in fittings:
    assert row['visible'] and row['mode']=='inside'
    patch.include(interior, row, row['target_index'], 'inside', add=True)
entry = patch.save(public)
entry['revision'] = 'Santa María V36'
entry['textures'] = {}
entry['finishes'] = {'santa-inside': {'normal': 'santa-ashlar-normal'}}
# Account for the exact six painted maps of the supplied file. No reference
# images or archive photographs are delivered. WebP is lossless at full size.
approved = {
    'santa-ashlar-albedo':'7e926678400f09a75ce02b57af8fdbe6ecccf78cf06d385be3239af6eb854b1d',
    'santa-ashlar-normal':'ad0c3787669f523fa3a1762f0eb92ed2a64ea65cadb00f5d29b8dec51659d66f',
    'roof-ceramic-albedo':'90fe7ef322ee1aa2ecca607f7fcf80dcfe55e1822c1608d0afaf63865283f8b4',
    'roof-ceramic-normal':'9e3a431a08fd3945220ee52d16fa300de5167f638514dbeac44a492b030c91f2',
    'santa-inside-albedo':'6dbef3a43cc7a8985166dd9b57ab1da9849ce588083fe7b10f4d66273bac2a8b',
    'santa-alabaster-albedo':'f137e6aeb8e9f0c48539e3fd6888edc3c325a077ee146da4586a58b29f65500f'
}
for stem in textures:
    for channel in (('albedo','normal') if stem in ['santa-ashlar','roof-ceramic'] else ('albedo',)):
        name = f'{stem}-{channel}'
        path = maps / (textures[stem] if channel == 'albedo' else name + '.png')
        assert sha(path.read_bytes()) == approved[name]
        img = Image.open(path).convert('RGB')
        encoded = io.BytesIO()
        img.save(encoded, 'WEBP', lossless=True, method=6, exact=True)
        assert np.array_equal(np.asarray(img), np.asarray(Image.open(encoded)))
        entry['textures'][name] = emit(public, name, 'webp', encoded.getvalue())
entry['lighting']={'aoMap':'santa-contactos','lightMap':'santa-luz'}
for stem in entry['lighting'].values():
    def lightmap(suffix):
        data=(light / (stem+suffix+'.webp')).read_bytes()
        return emit(public, stem+suffix, 'webp', data)
    entry['textures'][stem] = {**lightmap(''), 'compact':lightmap('-movil')}
(out / 'santa-maria.json').write_text(json.dumps(entry, indent=2, ensure_ascii=False)+'\n', 'utf8')
print(json.dumps(entry, ensure_ascii=False, indent=1))
