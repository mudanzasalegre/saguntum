"""Copy only the four authored surfaces from the Santa María editable.
Run with --disable-autoexec. No photos, plans or orthophotos are extracted.
"""
import json
import sys
import hashlib
from pathlib import Path
import bpy

folder = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
assert not folder.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
folder.mkdir(exist_ok=True, parents=True)
names = [f'{s}-{c}.png' for s in ('santa-ashlar','roof-ceramic') for c in ('albedo','normal')]
for key in names + ['santa-interior-ashlar-v10.png','santa-alabastro-ambar.png']:
    image = bpy.data.images[key]
    assert list(image.size) in ([1024, 1024],[384, 1536]) and image.packed_file
    data = bytes(image.packed_file.data)
    assert data.startswith(b'\x89PNG\r\n\x1a\n')
    (folder / key).write_bytes(data)
    print(key, len(data), hashlib.sha256(data).hexdigest())
for mat in bpy.data.materials:
    if 'Alabastro translúcido' in mat.name:
        print(mat.name, [(n.type,n.name) for n in mat.node_tree.nodes])
        for node in mat.node_tree.nodes:
            if node.type == 'BSDF_PRINCIPLED':
                print('Emission', node.inputs['Emission Strength'].default_value)
