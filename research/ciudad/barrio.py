"""Blender 4.3.2 editable districts and repeatable Cycles checks.

Run after: node research/ciudad/barrio.mjs puerto
blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python research/ciudad/barrio.py -- puerto
"""
from pathlib import Path
import math,sys,json,argparse
from collections import Counter
import bpy
import numpy as np
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[2]
QA=ROOT/'research/qa-integracion/ciudad'
PRIVATE=Path.home()/'Documents/Saguntum-Blender/Ciudad'
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument('area')
cli.add_argument('--guardar',action='store_true')
cli.add_argument('--revision',type=int,default=1)
cli.add_argument('--webp',action='store_true')
cli.add_argument('--anterior',action='store_true')
cli.add_argument('--gpu',action='store_true')
cli.add_argument('--res',type=int,default=1280)
cli.add_argument('--muestras',type=int,default=16)
cli.add_argument('--vista',choices=('general','oblicua','detalle','calle','paso'),default='general')
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
assert bpy.app.version[:2]==(4,3)
base=(QA/'escenas'/args.area).resolve()
assert base.parent==(QA/'escenas').resolve()
meta=json.loads((base/'ciudad.json').read_text('utf-8'))
assert meta['crs']=='EPSG:25830'
stream=np.memmap(base/'ciudad.bin',dtype='<f4',mode='r')
assert stream.nbytes==meta['bytes']
lonja=meta['name']=='lonja'
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.name=meta['title']
sc.unit_settings.system='METRIC'
sc.unit_settings.scale_length=1
sc['Sistema']='ETRS89 / UTM 30N · EPSG 25830 · X este, Y norte, Z arriba'
sc['Este'],sc['Norte'],sc['Cota']=meta['origin']
sc['Atlas']='SAGUNTUM · Sagunto y Puerto de Sagunto'
sc['Procedencia']='LiDAR-PNOA-cob3 2023 / SCNE · Ortofoto PNOA MA © IGN · DGC · © OpenStreetMap contributors'
sc['Alcance']='Los métodos de cubierta se registran por parte. Huecos y acabados son del lenguaje gráfico del Atlas. Ejes viales OSM en capa de control.'
if meta.get('surveyedLandscape'):
    sc['Procedencia']='LiDAR-PNOA-cob3 2023 / SCNE · Ortofoto PNOA MA © IGN · ICV 2025 © Generalitat Valenciana · © OpenStreetMap contributors'
    sc['Alcance']='Terreno del Simulador con paso de 4 m y vegetación del Palancia. Formas de las plantas ilustrativas. Sin agua ni edificios en este corte de comprobación.'
sc.render.engine='CYCLES'
sc.render.resolution_x=args.res
sc.render.resolution_y=round(args.res*.625)
sc.render.resolution_percentage=100
sc.cycles.samples=args.muestras
sc.cycles.use_denoising=True
sc.cycles.max_bounces=5
sc.cycles.diffuse_bounces=3
sc.cycles.glossy_bounces=2
sc.cycles.use_adaptive_sampling=True
sc.cycles.adaptive_threshold=.035
sc.render.threads_mode='FIXED'
sc.render.threads=4
sc.view_settings.view_transform='AgX'
sc.view_settings.look='AgX - Medium High Contrast'
sc.view_settings.exposure=-.08
if args.gpu:
    pref=bpy.context.preferences.addons['cycles'].preferences
    for backend in ('OPTIX','CUDA'):
        try:
            pref.compute_device_type=backend
            pref.get_devices()
            found=False
            for d in pref.devices:
                d.use=d.type==backend
                if d.use:found=True
            if found:
                sc.cycles.device='GPU';break
        except TypeError:pass

def collection(name,parent=None):
    c=bpy.data.collections.new(name)
    (parent or sc.collection).children.link(c);return c
groups={
 'entorno':collection('01 · Volúmenes de contexto'),
 'LiDAR':collection('02 · Ajustes de 2023'),
 'relieve':collection('03 · Elementos de fachada'),
 'vegetación':collection('04 · Cubierta vegetal'),
 'base':collection('05 · Terreno registrado'),
 'anterior':collection('06 · Comparación previa'),
 'vias':collection('07 · Ejes viarios OSM'),
 'estudio':collection('08 · Cámaras y luz'),
 'pavimento':collection('09 · Pavimento de proximidad')
}
groups['anterior'].hide_render=True;groups['anterior'].hide_viewport=True
groups['vias'].hide_render=True;groups['vias'].hide_viewport=True
photo=bpy.data.images.load(str(ROOT/'dist'/meta['photo']))
joinery=None if lonja or meta.get('surveyedLandscape') else bpy.data.images.load(str(ROOT/'dist/assets/materials/architecture/joinery.webp'))
assert photo.size[0]>500 and (joinery is None or joinery.size[0]>100)
for img in (photo,joinery):
    if img:img.pack()

def finish(name,kind):
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    nd=mat.node_tree.nodes;link=mat.node_tree.links.new
    p=nd.get('Principled BSDF');p.inputs['Roughness'].default_value=.83
    def node(typ,x,y):
        n=nd.new('ShaderNode'+typ);n.location=(x,y);return n
    base=node('VertexColor',-720,300);base.layer_name='Color'
    if kind in ('cubierta','hueco','terreno'):
        tex=node('TexImage',-750,0)
        tex.image=joinery if kind=='hueco' else photo
        tex.extension='EXTEND';tex.interpolation='Linear'
        if kind=='terreno':signal=tex.outputs['Color']
        else:
            mix=node('MixRGB',-350,220)
            if kind=='hueco':link(tex.outputs['Alpha'],mix.inputs[0])
            else:mix.inputs[0].default_value=.62
            link(base.outputs['Color'],mix.inputs[1]);link(tex.outputs['Color'],mix.inputs[2])
            signal=mix.outputs[0]
    else:signal=base.outputs['Color']
    link(signal,p.inputs['Base Color'])
    if kind in ('cubierta','terreno','muro','hueco'):
        uv=node('TexCoord',-750,-460)
        noise=node('TexNoise',-510,-440)
        noise.inputs['Scale'].default_value=3.5 if kind=='terreno' else 12
        noise.inputs['Detail'].default_value=4.5
        noise.inputs['Roughness'].default_value=.68
        link(uv.outputs['Object'],noise.inputs['Vector'])
        bump=node('Bump',-260,-340)
        bump.inputs['Strength'].default_value=.32 if kind=='terreno' else .23
        bump.inputs['Distance'].default_value=.062 if kind=='terreno' else .025
        link(noise.outputs['Fac'],bump.inputs['Height']);link(bump.outputs['Normal'],p.inputs['Normal'])
    return mat
materials=[finish(a,b) for a,b in [('Cubierta · fotografía y tono','cubierta'),('Fábrica y medianeras','muro'),
    ('Huecos por crujía','hueco'),('Accesorios','detalle'),('Vegetación baja','verde')]]
ground=finish('Terreno · PNOA MA y relieve','terreno')
if meta.get("surveyedLandscape"):
    nd=ground.node_tree.nodes;link=ground.node_tree.links.new
    def node(typ,x,y):
        item=nd.new('ShaderNode'+typ)
        item.location=(x,y)
        return item
    # The central 132 m cut lies on dry-soil class 218 in the distribution.
    # Match the 4 m red-channel sample of the live near-ground material.
    uv=node('TexCoord',-1420,-520)
    scale=node('VectorMath',-1200,-520)
    scale.operation='SCALE';scale.inputs['Scale'].default_value=.25
    link(uv.outputs['Object'],scale.inputs[0])
    def red(file,y):
        texture=node('TexImage',-970,y)
        image=bpy.data.images.load(str(ROOT/'dist/assets/territory/surface-photo'/file))
        image.colorspace_settings.name='Non-Color'
        image.pack()
        texture.image=image;texture.extension='REPEAT'
        link(scale.outputs[0],texture.inputs['Vector'])
        channels=node('SeparateColor',-720,y)
        link(texture.outputs['Color'],channels.inputs[0])
        return channels.outputs[0]
    h=red('grains.png',-780);tone=red('grain-tone.png',-1060)
    def mul_add(source,factor,constant,x,y):
        op=node('Math',x,y);op.operation='MULTIPLY_ADD'
        link(source,op.inputs[0]);op.inputs[1].default_value=factor
        if isinstance(constant,float):op.inputs[2].default_value=constant
        else:link(constant,op.inputs[2])
        return op.outputs[0]
    signal=mul_add(h,.17,mul_add(tone,.66,.585,-510,-1050),-295,-850)
    light=node('MixRGB',0,-470);light.blend_type='MULTIPLY'
    light.inputs[0].default_value=1
    shader=nd.get('Principled BSDF')
    link(shader.inputs['Base Color'].links[0].from_socket,light.inputs[1])
    link(signal,light.inputs[2]);link(light.outputs[0],shader.inputs['Base Color'])
    normal=node('Bump',0,-850)
    link(shader.inputs['Normal'].links[0].from_socket,normal.inputs['Normal'])
    normal.inputs['Strength'].default_value=.76;normal.inputs['Distance'].default_value=.022
    link(h,normal.inputs['Height']);link(normal.outputs['Normal'],shader.inputs['Normal'])

def block(r):
    return stream[r['start']:r['start']+r['count']]
if meta.get('leaf'):
    leaf=meta['leaf']
    mat=finish('Palancia · silueta de las hojas','verde')
    nd=mat.node_tree.nodes;link=mat.node_tree.links.new
    shader=nd.get('Principled BSDF')
    tex=nd.new('ShaderNodeTexImage');tex.location=(-780,0)
    atlas=bpy.data.images.new('Palancia · grupos de hojas',width=leaf['width'],height=leaf['height'],alpha=True,float_buffer=True)
    atlas.colorspace_settings.name='Non-Color'
    atlas.alpha_mode='CHANNEL_PACKED'
    atlas.pixels.foreach_set(np.ascontiguousarray(block(leaf),dtype=np.float32));atlas.update();atlas.pack()
    tex.image=atlas;tex.extension='EXTEND'
    base=next(q for q in nd if q.type=='VERTEX_COLOR')
    mix=nd.new('ShaderNodeMixRGB');mix.location=(-420,250);mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=1
    link(base.outputs['Color'],mix.inputs[1]);link(tex.outputs['Color'],mix.inputs[2])
    link(mix.outputs[0],shader.inputs['Base Color'])
    cut=nd.new('ShaderNodeMath');cut.location=(-390,-50);cut.operation='GREATER_THAN'
    link(tex.outputs['Alpha'],cut.inputs[0]);cut.inputs[1].default_value=leaf['alpha']
    link(cut.outputs[0],shader.inputs['Alpha'])
    shader.inputs['Roughness'].default_value=.985
    link(mix.outputs[0],shader.inputs['Emission Color'])
    shader.inputs['Emission Strength'].default_value=.19
    if leaf.get('leafNormals'):
        # A two-sided cluster uses one outward normal in the atlas. Cycles
        # also needs light transmission to model the back of a thin leaf.
        shader.inputs['Emission Strength'].default_value=.42
        factor=nd.new('ShaderNodeMath');factor.location=(-90,-440)
        factor.operation='MULTIPLY';factor.inputs[1].default_value=.43
        link(cut.outputs[0],factor.inputs[0])
        translucent=nd.new('ShaderNodeBsdfTranslucent');translucent.location=(-160,-575)
        link(mix.outputs[0],translucent.inputs['Color'])
        two=nd.new('ShaderNodeMixShader');two.location=(210,140)
        link(factor.outputs[0],two.inputs[0]);link(shader.outputs[0],two.inputs[1])
        link(translucent.outputs[0],two.inputs[2])
        output=next(q for q in nd if q.type=='OUTPUT_MATERIAL')
        output.location=(480,140);link(two.outputs[0],output.inputs['Surface'])
    sc.cycles.transparent_max_bounces=40
    materials.append(mat)
for record in meta.get('textures',[]):
    kind=record['kind']
    mat=finish('Pavimento · '+kind,'pavimento')
    nd=mat.node_tree.nodes;link=mat.node_tree.links.new
    shader=nd.get('Principled BSDF')
    tex=nd.new('ShaderNodeTexImage');tex.location=(-780,0)
    n=record['side']
    atlas=bpy.data.images.new('Relieve · '+kind,width=n,height=n,alpha=False,float_buffer=True)
    atlas.colorspace_settings.name='Non-Color'
    atlas.pixels.foreach_set(np.ascontiguousarray(block(record),dtype=np.float32));atlas.update();atlas.pack()
    tex.image=atlas;tex.extension='REPEAT'
    base=next(q for q in nd if q.type=='VERTEX_COLOR')
    mix=nd.new('ShaderNodeMixRGB');mix.location=(-420,250);mix.blend_type='MULTIPLY'
    mix.inputs[0].default_value=1
    link(base.outputs['Color'],mix.inputs[1]);link(tex.outputs['Color'],mix.inputs[2])
    link(mix.outputs[0],shader.inputs['Base Color'])
    bump=nd.new('ShaderNodeBump');bump.location=(-260,-250)
    bump.inputs['Strength'].default_value=.67
    bump.inputs['Distance'].default_value=.0028 if kind=='asphalt' else .018 if kind=='gravel' and meta.get('surveyedLandscape') else .009
    link(tex.outputs['Color'],bump.inputs['Height']);link(bump.outputs['Normal'],shader.inputs['Normal'])
    shader.inputs['Roughness'].default_value=.914 if kind=='asphalt' else .954
    materials.append(mat)
def mesh_object(name,group,xyz,faces,uv,colors=None,types=None):
    n,w=faces.shape
    mesh=bpy.data.meshes.new(name)
    mesh.vertices.add(len(xyz));mesh.vertices.foreach_set('co',np.ascontiguousarray(xyz,np.float32).reshape(-1))
    mesh.loops.add(n*w);mesh.loops.foreach_set('vertex_index',np.ascontiguousarray(faces,np.int32).reshape(-1))
    mesh.polygons.add(n)
    mesh.polygons.foreach_set('loop_start',np.arange(0,n*w,w,dtype=np.int32))
    layer=mesh.uv_layers.new(name='Foto')
    layer.data.foreach_set('uv',np.ascontiguousarray(uv,np.float32).reshape(-1))
    if colors is not None:
        layer=mesh.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='CORNER')
        rgba=np.ones((len(colors),4),dtype=np.float32);rgba[:,:3]=colors
        layer.data.foreach_set('color',rgba.reshape(-1))
        for m in materials:mesh.materials.append(m)
        mesh.polygons.foreach_set('material_index',np.ascontiguousarray(types,dtype=np.int32))
    else:
        mesh.materials.append(ground)
        mesh.polygons.foreach_set('use_smooth',np.ones(n,dtype=np.bool_))
    mesh.update(calc_edges=True)
    obj=bpy.data.objects.new(name,mesh);groups[group].objects.link(obj)
    return obj

for row in meta['terrain']:
    n=row['rows'];step=row['step'];r=meta['radius']
    a=np.arange(n)*step-r
    x,y=np.meshgrid(a,-a)
    xyz=np.column_stack((x.ravel(),y.ravel(),block(row)))
    i=np.arange(n*n,dtype=np.int32).reshape(n,n)[:-1,:-1].ravel()
    if row.get('triangles'):
        f=np.vstack((np.column_stack((i,i+n,i+1)),np.column_stack((i+1,i+n,i+n+1))))
    else:f=np.column_stack((i,i+n,i+n+1,i+1))
    u=(meta['cx']+xyz[:,0])/512-meta['tx']
    v=1-(meta['cz']-xyz[:,1])/512+meta['tz']
    uv=np.column_stack((u,v))[f.ravel()]
    obj=mesh_object('Rasante · '+row['label'],row['label'],xyz,f,uv)
    obj['Paso en m']=step
    obj['Crédito']='Ortofoto PNOA MA © IGN'
for row in meta['objects']:
    values=block(row).reshape(-1,9)
    xyz,idx,inv=np.unique(np.round(values[:,:3],5),axis=0,return_index=True,return_inverse=True)
    faces=inv.reshape(-1,3)
    obj=mesh_object(row['name'],row['kind'],values[idx,:3],faces,values[:,6:8],values[:,3:6],values[::3,8])
    if row.get('normals'):
        normals=block(row['normals']).reshape(-1,3)
        assert len(normals)==len(obj.data.loops) and np.all(np.isfinite(normals))
        obj.data.polygons.foreach_set('use_smooth',np.ones(len(obj.data.polygons),dtype=bool))
        obj.data.normals_split_custom_set(normals.tolist())
        obj.data.update()
    obj['Origen']=row['name']
    for key in ('roof','floor','eaves','cover','method','instances'):
        if row.get(key) is not None:obj[key]=row[key]
for row in meta['streets']:
    if len(row['points'])<2:continue
    data=bpy.data.curves.new(row['name'],'CURVE');data.dimensions='3D'
    stripe=data.splines.new(type='POLY');stripe.points.add(len(row['points'])-1)
    for p,r in zip(stripe.points,row['points']):p.co=(*r,1)
    obj=bpy.data.objects.new(row['name'],data);groups['vias'].objects.link(obj)
    obj['OSM']=row['id'];obj['Ancho de referencia']=row['width'];obj['Clase']=row['kind']

if meta.get('trees'):
    sys.path.insert(0,str(ROOT/'research/ciudad'))
    from arboles import canopy
    canopy(ROOT,meta['trees'],groups['vegetación'])
    sc.cycles.transparent_max_bounces=36

def orient(obj,goal):
    obj.rotation_euler=(Vector(goal)-obj.location).to_track_quat('-Z','Y').to_euler()
sc.world=bpy.data.worlds.new('Mediterráneo · atmósfera de control');sc.world.use_nodes=True
sky=sc.world.node_tree.nodes.get('Background')
sky.inputs['Color'].default_value=(.51,.68,.94,1)
sky.inputs['Strength'].default_value=.71
if meta.get('leaf',{}).get('leafNormals'):
    # Give the horizon a clear-sky gradient, keeping the illumination fixed.
    nd=sc.world.node_tree.nodes;link=sc.world.node_tree.links.new
    coord=nd.new('ShaderNodeTexCoord');coord.location=(-1050,100)
    split=nd.new('ShaderNodeSeparateXYZ');split.location=(-850,100)
    link(coord.outputs['Normal'],split.inputs[0])
    fade=nd.new('ShaderNodeMapRange');fade.location=(-655,100)
    fade.inputs['From Max'].default_value=-.42
    link(split.outputs['Z'],fade.inputs[0])
    mix=nd.new('ShaderNodeMixRGB');mix.location=(-420,120)
    mix.inputs[1].default_value=(1.74,2.25,2.75,1)
    mix.inputs[2].default_value=(.33,.75,1.58,1)
    link(fade.outputs[0],mix.inputs[0])
    camera=nd.new('ShaderNodeLightPath');camera.location=(-410,420)
    blend=nd.new('ShaderNodeMixRGB');blend.location=(-162,150)
    blend.inputs[1].default_value=sky.inputs['Color'].default_value
    link(camera.outputs['Is Camera Ray'],blend.inputs[0])
    link(mix.outputs[0],blend.inputs[2]);link(blend.outputs[0],sky.inputs[0])
light=bpy.data.lights.new('Sol','SUN')
light.energy=3.45;light.angle=math.radians(3.2)
sun=bpy.data.objects.new('Sol · rasante de lectura',light)
groups['estudio'].objects.link(sun)
sun.location=(64,-104,81) if not lonja else (-11,-85,31)
orient(sun,(0,0,0))
views={'general':((60,-107,115),(0,0,4),min(meta['radius']*1.17,183)),
       'oblicua':((49,-93,57),(0,4,7),111),
       'detalle':((32,-37,32),(0,0,7),60)}
if lonja:views={'general':((0,-122,85),(0,0,1.15),117),
               'oblicua':((42,-37,11),(0,2,1.05),56),
               'detalle':((21,-18,6),(-3,4,1.45),33)}
if args.area=='laminacion':
    views={'general':((193,-177,158),(15,-6,11),250),
           'oblicua':((132,-224,84),(-65,-42,15),224),
           'detalle':((111,112,68),(70,74,19),132)}
if args.area=='muelles':
    views={'general':((-61,-200,156),(26,-31,10),294),
           'oblicua':((-183,-132,77),(-53,-109,6),217),
           'detalle':((105,-170,50),(124,-117,9),80)}
if 'views' in meta:views=meta['views']
if 'streetCamera' in meta:views['calle']=(*meta['streetCamera'],0)
if 'crossingCamera' in meta:views['paso']=(*meta['crossingCamera'],0)
for key,(eye,target,scale) in views.items():
    cam=bpy.data.cameras.new(key);cam.type='ORTHO';cam.ortho_scale=scale
    if key in ('calle','paso'):
        cam.type='PERSP';cam.lens=25;cam.clip_start=.06
    cam.clip_end=1600
    obj=bpy.data.objects.new(key,cam);groups['estudio'].objects.link(obj)
    obj.location=eye;orient(obj,target)
    if key==args.vista:sc.camera=obj
if args.guardar:
    PRIVATE.mkdir(exist_ok=True,parents=True)
    assert 1<=args.revision<=999
    dest=PRIVATE/('Saguntum-'+args.area+f'-v{args.revision:02d}.blend')
    if dest.exists():raise FileExistsError('Usa un nombre de revisión nuevo '+str(dest))
    bpy.ops.wm.save_as_mainfile(filepath=str(dest),compress=True)
if args.anterior:
    for name in ('LiDAR','relieve','vegetación','pavimento'):groups[name].hide_render=True
    groups['anterior'].hide_render=False
sc.render.image_settings.file_format='WEBP' if args.webp else 'PNG'
sc.render.image_settings.quality=93
out=QA/'renders';out.mkdir(exist_ok=True,parents=True)
label=args.area+'-'+args.vista+('-antes' if args.anterior else '')
sc.render.filepath=str(out/(label+('.webp' if args.webp else '.png')))
bpy.ops.render.render(write_still=True)
result={'title':sc.name,'render':label,'collections':{c.name:len(c.objects) for c in groups.values()},
        'mesh_objects':len(bpy.data.meshes),'triangles':sum(len(m.loop_triangles) for m in bpy.data.meshes),
        'blade':bpy.app.version_string,'bounces':sc.cycles.max_bounces,'samples':sc.cycles.samples,
        'device':sc.cycles.device,'sectors':len(set(o.name for o in groups['vias'].objects))}
(out/(label+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(result,ensure_ascii=False))
