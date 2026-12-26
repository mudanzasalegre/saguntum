"""Study 01, V35. Chapel light and lit brackets seen in two interior views.

blender --background --factory-startup --disable-autoexec SOURCE_V34.blend
 --python-exit-code 1 --python santa-interior-v35.py -- RAW_NATIVE OUT.blend REPORT.json [--test]
All positions are metres in the church's local source axes before the urban
registration. Geometry of every V34 object stays intact, including reveals.
"""
import bpy
import sys
import json
from pathlib import Path
import numpy as np
from math import sin, cos, pi
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent / 'visitas'))
import taller as qa

params = sys.argv[sys.argv.index('--')+1:]
raw, output, report = (Path(s).resolve() for s in params[:3])
dry = '--test' in params
src = Path(bpy.data.filepath).resolve()
source_sha = qa.digest(src)
assert source_sha == '13e7bc837e7924910d8cd7871c28fff09ba582ce1e4921272d441c3461fcb66a'
assert output != src and output.suffix == '.blend' and (not output.exists() or dry)
assert not output.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
data = json.loads((raw / 'native.json').read_text('utf8'))
sc = bpy.data.scenes[2]
assert sc.name.startswith('03') and sc.render.engine == 'CYCLES'
bpy.context.window.scene = sc
bpy.context.view_layer.update()
before = qa.snapshot()
matrix = np.asarray(data['objects'][300]['matrix']).reshape(4,4).T
assert data['objects'][300]['name'] == qa.source(sc,0)['source_mesh']
matrix[:3,3] -= [sc['origin_easting']-730000,sc['origin_height_m'],4395000-sc['origin_northing']]
matrix = matrix[[0,2,1,3]]
matrix[1] *= -1
inverse = np.linalg.inv(matrix)
def local(o):
    a = inverse @ np.array(o.matrix_world)
    return qa.coords(o.data) @ a[:3,:3].T + a[:3,3]

def placement(a):
    return matrix[:3,:3] @ np.asarray(a) + matrix[:3,3]

group=bpy.data.collections.new('15 · Santa María · luz del Evangelio')
sc.collection.children.link(group)
changed, new, checks = [], [], {}
stone=qa.source(sc,34).data.materials[1]
alabaster=qa.source(sc,28).data.materials[1]
assert 'sillería gris' in stone.name and 'Alabastro' in alabaster.name

# Apply the nave masonry only to the inner planes. The jambs are deliberately
# continuous with these planes. The opposite faces keep V34's original finish.
for i,external,inner in [(4,19.845,18.995),(5,-21.975,-21.125)]:
    o=qa.source(sc,i)
    m=o.data
    assert len(m.materials)==2
    if m.users>1:
        o.data=m=m.copy()
    p=local(o)
    assert np.abs(np.abs(p[:,0]-(external+inner)*.5)-.425).max()<.001
    m.materials.append(stone)
    loops=qa.array(m.loops,'vertex_index',dtype=np.int32)
    uv=qa.array(m.uv_layers.active.data,'uv',2)
    kept=0
    for polygon in m.polygons:
        if np.max(np.abs(p[list(polygon.vertices),0]-external))<.001:
            kept+=1
            continue
        polygon.material_index=2
        ids=list(polygon.loop_indices)
        pts=p[loops[ids]]
        # Register continuous courses with the nave. The original veneer UVs
        # on soffits turn to follow their horizontal projection.
        xyz=qa.coords(m)[loops[ids]]
        n=np.cross(xyz[1]-xyz[0],xyz[2]-xyz[0])
        main=np.argmax(np.abs(n))
        axes=[1,2] if main==0 else [0,2] if main==1 else [0,1]
        uv[ids]=xyz[:,axes]/4
    m.uv_layers.active.data.foreach_set('uv',np.ascontiguousarray(uv,np.float32).reshape(-1))
    m.update()
    assert 0<kept<len(m.polygons)
    changed.append(o.name)
    checks[str(i)]=dict(exteriorPreserved=kept,interiorAndReveal=len(m.polygons)-kept)

# Share the V10 hand-authored alabaster map at full resolution. The lancet is
# a single sheet with a solid head in the native scene, not the paired type.
pane=qa.source(sc,19)
if pane.data.users>1:
    pane.data=pane.data.copy()
mesh=pane.data
assert len(mesh.materials)==1
p=local(pane)
assert np.allclose(p.min(0),[19.861,4.49,5.13],atol=.001) and np.allclose(p.max(0),[19.879,11.51,5.97],atol=.001)
mesh.materials.append(alabaster)
loops=qa.array(mesh.loops,'vertex_index',dtype=np.int32)
uv=np.column_stack(((5.97-p[loops,2])/.84,(p[loops,1]-4.49)/7.02))
mesh.uv_layers.active.data.foreach_set('uv',np.ascontiguousarray(.015+.97*uv,np.float32).reshape(-1))
for f in mesh.polygons:
    f.material_index=1
mesh.update()
changed.append(pane.name)
checks['pane']=dict(aperture=[.84,7.02],uvLimits=[uv.min(0).tolist(),uv.max(0).tolist()])
# MeshMaker works in a Cartesian basis. Apply the sub-millimetre translation
# independently, to keep exactly the same origin as the registered V31.
def install(maker,name,index):
    ob=maker.install(group,'V35 · '+name,'santa-maria','interior')
    ob.location=matrix[:3,3]
    ob['study_target_native_index']=index
    ob['study_mode']='inside'
    new.append(ob.name)
    return ob

def box(maker,base,axes,diameters,slot=0):
    a=np.asarray(axes)
    for k in range(3):
        v=a[(k+1)%3]*diameters[(k+1)%3]*.5
        w=a[(k+2)%3]*diameters[(k+2)%3]*.5
        for sign in (-1,1):
            n=a[k]*sign
            c=np.asarray(base)+n*diameters[k]*.5
            maker.face([c-v-w,c+v-w,c+v+w,c-v+w],n,slot)

# Joint levels are the levels of the transverse bars of the outside face.
# The shallow openwork sits against the inside of the sheet, within the reveal.
dark=qa.solid('V35 · travesaños oscuros',(.047,.036,.027),.72)
edge=qa.solid('V35 · perfil de piedra a contraluz',(.134,.116,.095),.96)
trace=qa.MeshMaker(matrix[:3,:3],[dark,edge])
light_top=7.1-1.42*.92
ys=[4.53+(light_top-.08)*k*.2 for k in range(1,5)]
for y in ys:
    box(trace,[19.8485,y,5.55],np.eye(3),[.023,.031,.835])
# Four-lobed opening above a slightly raised head. Use the same dimensions
# and alignment as the outside stone loop already present in native mesh 318.
cy=4.45+7.1-.84*.92
radius=.92*.225
def frame(a,x,inner):
    r=.92*(.149+.036*cos(4*a)) if inner else radius
    return np.array([x,cy+r*sin(a),5.55-r*cos(a)])
for k in range(64):
    a,b=2*pi*k/64,2*pi*(k+1)/64
    for x,dx in [(19.821,-1),(19.859,1)]:
        trace.face([frame(a,x,True),frame(a,x,False),frame(b,x,False),frame(b,x,True)],[dx,0,0],1)
    for inner,sign in [(True,-1),(False,1)]:
        trace.face([frame(a,19.821,inner),frame(b,19.821,inner),frame(b,19.859,inner),frame(a,19.859,inner)],
                   np.array([0,sin((a+b)*.5),-cos((a+b)*.5)])*sign,1)
a=install(trace,'Evangelio · juntas y cuadrifolio hacia la capilla',319)
a['source_view']='capilla-lateral.webp'
checks['joints']=ys

# A lit point at either end of the two open frames visible from the nave.
# The photograph supports location and number on these two faces only.
# Keep the wiring, unseen faces, details of the socket and power unspecified.
socket=qa.solid('V35 · casquillo oscuro',(.071,.058,.043),.52)
lamp=qa.solid('V35 · difusor opalino',(.94,.92,.82),.54)
shader=lamp.node_tree.nodes.get('Principled BSDF')
shader.inputs['Emission Color'].default_value=(1.,.945,.84,1.)
shader.inputs['Emission Strength'].default_value=4.0
lights=qa.MeshMaker(matrix[:3,:3],[socket,lamp])
angle=pi+pi/8
normal=np.array([sin(angle),0,cos(angle)])
tangent=np.array([cos(angle),0,-sin(angle)])
up=np.array([0,1,0])
apothem=(.96+(.89-.96)*2.9/15.8)*cos(pi/8)
centres=[]
def point(theta,phi):
    return cos(phi)*(sin(theta)*normal+cos(theta)*tangent)*.048+sin(phi)*up*.064
for z in (-3.45,8.8):
    for side in (-1,1):
        centre=np.array([5.8,2.9,z])+normal*(apothem+.112)+tangent*side*.29
        box(lights,centre+up*.105,[tangent,up,normal],[.056,.057,.058])
        centre=centre+up*.181
        centres.append(centre.tolist())
        for i in range(12):
            for j in range(8):
                uu=2*pi*i/12
                vv=pi*j/8-pi/2
                outline=[point(uu+s*pi/6,vv+t*pi/8) for s,t in [(0,0),(1,0),(1,1),(0,1)]]
                lights.face([centre+p for p in outline],np.mean(outline,0),1)
a=install(lights,'Evangelio · puntos de luz sobre los dos herrajes documentados',337)
a['source_view']='naves-altar.webp'
checks['centres']=centres
bpy.context.view_layer.update()
for index in [4,5,19]:
    o=qa.source(sc,index)
    assert np.max(np.abs(local(o)-local(qa.source(bpy.data.scenes[0],index))))<.001
ray=qa.Cast([pane,bpy.data.objects[new[0]]])
for y in [4.67,*ys,cy,cy+.19]:
    hit,name=ray.first(placement([18.2,y,5.55]),matrix[:3,0],3)
    expected=pane.name if y in [4.67,cy] else new[0]
    assert name==expected,(y,name,expected)
checks['rays']=7
audit=qa.compare(before,changed,new)
note=bpy.data.texts.new('LEER · V35 · luz interior')
note.write('Estudio fotográfico de la lanceta de la capilla del Evangelio y los dos herrajes de la nave. '
           'Se conservan los huecos originales. Los espesores, remates e intensidad de los difusores son interpretativos. '
           'Vistas de consulta del Atlas, capilla-lateral y naves-altar. No se incorporan los píxeles de esas fotografías.')
result=dict(version=35,engine=bpy.app.version_string,sourceSHA256=source_sha,checks=checks,audit=audit)
if not dry:
    bpy.context.window.scene=bpy.data.scenes[1]
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True,check_existing=True)
    result['sha256']=qa.digest(output)
    report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n','utf8')
print(json.dumps(result['checks'],ensure_ascii=False))
