"""Materialise the same linked MDSnV tree model used by the Simulator.
Blender's local coordinates are X east, Y north, Z up.
"""
import json
import bpy
import numpy as np

def canopy(root,rows,group):
    if not rows:return
    directory=root/'dist/assets/materials/streets'
    model=json.loads((directory/'tree-shape.json').read_text('utf-8'))
    wood=model['wood']
    points=np.array(wood['position'],float).reshape(-1,3)*.001
    faces=np.array(wood['index'],int).reshape(-1,3)
    rgb=np.array(wood['color'],float).reshape(-1,3)/255
    rgb=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
    trunk=bpy.data.meshes.new('Tronco · detalle de proximidad')
    trunk.from_pydata((points[:,[0,2,1]]*[1,-1,1]).tolist(),[],faces.tolist())
    colors=trunk.color_attributes.new(name='Corteza',type='FLOAT_COLOR',domain='POINT')
    data=np.ones((len(points),4),dtype=np.float32);data[:,:3]=rgb
    colors.data.foreach_set('color',data.ravel())
    mat=bpy.data.materials.new('Tronco · textura de origen')
    mat.use_nodes=True;nodes=mat.node_tree.nodes
    variable=nodes.new('ShaderNodeVertexColor');variable.layer_name='Corteza'
    shader=nodes.get('Principled BSDF')
    mat.node_tree.links.new(variable.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value=.98
    trunk.materials.append(mat);trunk.update()

    points=[];uv=[];sheets=[]
    nx,ny=model['grid']
    for k,(x,y,z,size) in enumerate(model['clusters']):
        for axis in range(3):
            slot=k*3+axis
            start=len(points)
            for u,v in [(0,0),(1,0),(1,1),(0,1)]:
                a=(u-.5)*size;b=(v-.5)*size
                p=(x+a,-z,y+b) if axis==0 else (x,-z+a,y+b) if axis==1 else (x+a,-z+b,y)
                points.append(p);uv.append(((slot%nx+u)/nx,1-(slot//nx+1-v)/ny))
            sheets.append((start,start+1,start+2,start+3))
    crown=bpy.data.meshes.new('Follaje · grupos en tres planos')
    crown.from_pydata(points,[],sheets)
    layer=crown.uv_layers.new(name='Copa')
    layer.data.foreach_set('uv',np.asarray(uv,dtype=np.float32).ravel())
    leaves=bpy.data.materials.new('Copa · recorte de origen')
    leaves.use_nodes=True;nodes=leaves.node_tree.nodes;link=leaves.node_tree.links.new
    image=bpy.data.images.load(str(directory/'tree-crown.webp'));image.pack()
    tex=nodes.new('ShaderNodeTexImage');tex.image=image;tex.location=(-790,185)
    pigment=nodes.get('Principled BSDF');pigment.location=(-330,120)
    link(tex.outputs['Color'],pigment.inputs['Base Color'])
    pigment.inputs['Roughness'].default_value=.96
    threshold=nodes.new('ShaderNodeMath');threshold.operation='GREATER_THAN'
    link(tex.outputs['Alpha'],threshold.inputs[0]);threshold.inputs[1].default_value=.26
    threshold.location=(-520,340)
    gap=nodes.new('ShaderNodeBsdfTransparent');gap.location=(-230,500)
    mix=nodes.new('ShaderNodeMixShader')
    link(threshold.outputs[0],mix.inputs[0])
    link(gap.outputs[0],mix.inputs[1]);link(pigment.outputs[0],mix.inputs[2])
    link(mix.outputs[0],nodes.get('Material Output').inputs['Surface'])
    crown.materials.append(leaves);crown.update()
    for k,x,y,z,r,h,angle in rows:
        for label,mesh in [('Fuste',trunk),('Copa',crown)]:
            source='PNOA-LiDAR 2023' if k>=1000000 else 'MDSnV'
            item=k-1000000 if k>=1000000 else k
            obj=bpy.data.objects.new(f'{label} {source} {item}',mesh);group.objects.link(obj)
            obj.location=(x,y,z);obj.rotation_euler.z=angle
            obj.scale=(r/2.55,r/2.55,h/4.55)
            obj['Fuente']=source;obj['Índice']=item;obj['Altura']=h;obj['Radio libre']=r
