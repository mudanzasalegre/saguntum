"""Transcode original Cycles PNG renders to WebP without labels or scaling.
blender -b --factory-startup --disable-autoexec --python-exit-code 1
-P codificar_renders.py -- CAMERAS.json WORKING_DIRECTORY DOCS_DIRECTORY tag_before tag_after
"""
import bpy
import json
from pathlib import Path
import sys

params=sys.argv[sys.argv.index('--')+1:]
cameras,src,dest=map(Path,params[:3])
dest.mkdir(exist_ok=True,parents=True)
scene=bpy.context.scene
scene.view_settings.view_transform='Standard'
scene.view_settings.look='None'
scene.view_settings.exposure=0
scene.view_settings.gamma=1
scene.display_settings.display_device='sRGB'
scene.render.dither_intensity=0
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.quality=91
for cam in json.loads(cameras.read_text(encoding='utf-8-sig')):
    for tag in params[3:]:
        name=tag+'-'+cam['name']
        image=bpy.data.images.load(str((src/(name+'.png')).resolve()),check_existing=False)
        assert list(image.size)==cam.get('pixels',[1280,800])
        out=(dest/(name+'.webp')).resolve()
        image.save_render(filepath=str(out),scene=scene)
        bpy.data.images.remove(image)
        assert out.exists() and out.read_bytes()[8:12]==b'WEBP'
        print(name,out.stat().st_size)
