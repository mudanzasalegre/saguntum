"""Blender 4.3.2, --disable-autoexec. Only authored textures from Calvari V8."""
import hashlib
from pathlib import Path
import sys
import bpy

folder=Path(sys.argv[sys.argv.index('--')+1]).resolve()
assert not folder.is_relative_to(Path(__file__).resolve().parents[2]/'dist')
folder.mkdir(exist_ok=True,parents=True)
for name,width in [('native-0.png',512),('calvari-lime-normal.png',512),('ca04-terrazo.png',1024)]:
    image=bpy.data.images[name]
    assert list(image.size)==[width,width] and image.packed_file
    content=bytes(image.packed_file.data)
    assert content.startswith(b'\x89PNG\r\n\x1a\n')
    (folder/name).write_bytes(content)
    print(name,len(content),hashlib.sha256(content).hexdigest())
