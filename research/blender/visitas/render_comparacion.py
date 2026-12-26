"""Render controlled pairs from existing Blender scenes with identical Cycles settings.

Use Blender -b --factory-startup --disable-autoexec source.blend --python-exit-code 1
-P render_comparacion.py -- cameras.json /path/to/temporary/frames v31 [samples].
Camera coordinates are Blender world metres. Saved models are never overwritten.
"""
import json
import pathlib
import sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
cams, destination, tag = pathlib.Path(args[0]), pathlib.Path(args[1]), args[2]
samples = int(args[3]) if len(args) > 3 else 12
destination.mkdir(exist_ok=True, parents=True)

def choose_device():
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for device_type in ('OPTIX', 'CUDA', 'HIP', 'METAL'):
        try:
            prefs.compute_device_type = device_type
            prefs.get_devices()
        except (RuntimeError, TypeError):
            continue
        if any(d.type == device_type for d in prefs.devices):
            for dev in prefs.devices:
                dev.use = dev.type == device_type
            print('render GPU', device_type)
            return 'GPU'
    return 'CPU'

device = choose_device()
for setup in json.loads(cams.read_text(encoding='utf-8-sig')):
    scene = bpy.data.scenes[setup.get('scene', 0)]
    bpy.context.window.scene = scene
    # A local, opt-in section or an isolated room. An auxiliary room study
    # can use distinct base coordinates after a measured change in location.
    if 'before' in setup and tag.startswith('base'):
        setup=dict(setup,**setup['before'])
    hidden=[]
    if 'hideNative' in setup or 'isolateNative' in setup:
        for obj in scene.objects:
            if obj.type!='MESH' or obj.hide_render:continue
            i=obj.get('source_native_index',obj.get('study_target_native_index'))
            if (i in setup.get('hideNative',[])
                or ('isolateNative' in setup and i not in setup['isolateNative'])):
                hidden.append(obj)
                obj.hide_render=True
    # Keep before and after identical. The saved inspection light is
    # temporarily replaced by the fill specified in the paired camera.
    for obj in scene.objects:
        if obj.type=='LIGHT' and obj.get('study_interior_rig'):
            obj.hide_render=True
    cam = bpy.data.objects.new('QA · cámara temporal', bpy.data.cameras.new('QA · cámara temporal'))
    scene.collection.objects.link(cam)
    cam.location = Vector(setup['eye'])
    cam.rotation_euler = (Vector(setup['target'])-cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.type = 'ORTHO' if 'ortho' in setup else 'PERSP'
    cam.data.ortho_scale = setup.get('ortho', 30)
    cam.data.lens = setup.get('lens', 47)
    cam.data.clip_start = setup.get('near', .05)
    cam.data.clip_end = setup.get('far', 1500)
    scene.camera = cam
    scene.render.engine = 'CYCLES'
    scene.cycles.device = device
    scene.cycles.samples = samples
    scene.cycles.seed = 1316
    scene.cycles.use_adaptive_sampling = False
    scene.cycles.use_denoising = True
    if device=='GPU' and bpy.context.preferences.addons['cycles'].preferences.compute_device_type=='OPTIX':
        scene.cycles.denoiser='OPTIX'
        scene.cycles.denoising_use_gpu=True
    scene.cycles.max_bounces = setup.get('bounces', 5)
    scene.cycles.transparent_max_bounces = 10
    scene.render.resolution_x, scene.render.resolution_y = setup.get('pixels', [1280, 800])
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.image_settings.color_mode = 'RGB'
    scene.render.image_settings.color_depth = '8'
    scene.render.filepath = str((destination / (tag+'-'+setup['name']+'.png')).resolve())
    scene.render.film_transparent = False
    if 'exposure' in setup:
        scene.view_settings.exposure = setup['exposure']
    if 'sun' in setup:
        sun, energy, radius = setup['sun']
        for obj in scene.objects:
            if obj.type == 'LIGHT' and obj.data.type == 'SUN':
                obj.rotation_euler = (-Vector(sun)).to_track_quat('-Z', 'Y').to_euler()
                obj.data.energy = energy
                obj.data.angle = radius
    if 'fill' in setup:
        # Optional, documented diffuse fill for paired views of deeply shaded
        # spaces. Both versions use the same planar emitter in the same place.
        pos,target,watts,width=setup['fill']
        lamp=bpy.data.lights.new('QA · relleno temporal',type='AREA')
        lamp.energy=watts
        lamp.shape='DISK'
        lamp.size=width
        bounce=bpy.data.objects.new(lamp.name,lamp)
        scene.collection.objects.link(bounce)
        bounce.location=Vector(pos)
        bounce.rotation_euler=(Vector(target)-bounce.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.render.render(write_still=True, scene=scene.name)
    if 'fill' in setup:
        bpy.data.objects.remove(bounce,do_unlink=True)
        bpy.data.lights.remove(lamp)
    bpy.data.objects.remove(cam, do_unlink=True)
    for obj in hidden:obj.hide_render=False
