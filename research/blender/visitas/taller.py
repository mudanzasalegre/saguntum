"""Shared, headless Blender checks for the SAGUNTUM visit studies.

Only numerical mesh data are exported during comparison. The scratch ray
casts use the same world coordinates in both versions, excluding studies
and interiors explicitly hidden at the collection or object level.
"""
import bpy
import hashlib
import json
import numpy as np
from mathutils.bvhtree import BVHTree

def digest(path):
    with open(path, 'rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest() if hasattr(hashlib, 'file_digest') else hashlib.sha256(f.read()).hexdigest()

def array(seq, key, size=1, dtype=np.float32):
    data = np.empty(len(seq)*size, dtype=dtype)
    if len(seq):
        seq.foreach_get(key, data)
    return data.reshape(-1, size) if size>1 else data

def coords(mesh):
    return array(mesh.vertices,'co',3)

def positions(mesh, xyz):
    assert xyz.shape == (len(mesh.vertices),3) and np.isfinite(xyz).all()
    mesh.vertices.foreach_set('co',np.ascontiguousarray(xyz,dtype=np.float32).reshape(-1))
    mesh.update()

def scene_meshes(scene):
    def collect(c):
        if c.hide_render:
            return set()
        objects = {o for o in c.objects if o.type=='MESH' and not o.hide_render}
        for child in c.children:
            objects.update(collect(child))
        return objects
    return sorted(collect(scene.collection),key=lambda ob:ob.name)

def signature(ob, omit=()):
    m = ob.data
    sha=hashlib.sha256()
    sha.update(str((ob.name,tuple(mat.name for mat in m.materials), ob.hide_render, ob.hide_viewport)).encode())
    sha.update(np.asarray(ob.matrix_world, dtype='<f8').tobytes())
    for name,value in [
        ('xy', coords(m)[:,:2]), ('z',coords(m)[:,2]),
        ('faces',array(m.loops,'vertex_index',dtype=np.int32)),
        ('vertsInFace',array(m.polygons,'loop_total',dtype=np.int32)),
        ('material',array(m.polygons,'material_index',dtype=np.int32)),
        ('smooth',array(m.polygons,'use_smooth',dtype=np.bool_)),
        ('normal',array(m.vertices,'normal',3))
    ]:
        if name not in omit:
            sha.update(value.tobytes())
    for uv in m.uv_layers:
        sha.update(uv.name.encode())
        sha.update(array(uv.data,'uv',2).tobytes())
    for color in m.color_attributes:
        sha.update((color.name+color.domain+color.data_type).encode())
        sha.update(array(color.data,'color',4).tobytes())
    return sha.hexdigest()

def snapshot():
    return {o.name:signature(o)for o in bpy.data.objects if o.type=='MESH'}

def compare(before,changed,new):
    after = snapshot()
    assert sorted(set(after)-set(before)) == sorted(new)
    assert not (set(before)-set(after))
    diffs = sorted(name for name,key in before.items() if after[name]!=key)
    assert diffs == sorted(changed), (diffs, sorted(changed))
    retained = sorted(k for k in before if k not in changed)
    return {'preservedMeshes':len(retained),
            'preservedDigest':hashlib.sha256(json.dumps([(k,before[k])for k in retained]).encode()).hexdigest(),
            'replaced':[describe(bpy.data.objects[n]) for n in diffs],
            'added':[describe(bpy.data.objects[n]) for n in sorted(new)]}

def describe(o):
    return dict(name=o.name, source_geometry_id=o.get('source_geometry_id'),
                source_native_index=o.get('source_native_index'),
                target_native_index=o.get('study_target_native_index'),
                owner=o.get('saguntum_owner'),collection=o.users_collection[0].name,
                group=o.get('saguntum_group'), verts=len(o.data.vertices),
                triangles=sum(len(p.vertices)-2 for p in o.data.polygons),
                materials=[m.name for m in o.data.materials],digest=signature(o))

def source(scene, gid, prefix='02 · '):
    candidates = [o for o in scene.objects if o.get('source_geometry_id')==gid
                  and any(c.name.startswith(prefix) for c in o.users_collection)]
    assert len(candidates)==1, (gid, candidates)
    return candidates[0]

class Cast:
    def __init__(self,objects):
        vertices=[];triangles=[];names=[];owner=[]
        for o in objects:
            m=o.data
            assert not o.modifiers, o.name
            xyz=coords(m)
            mat=np.asarray(o.matrix_world)
            xyz=xyz@mat[:3,:3].T+mat[:3,3]
            m.calc_loop_triangles()
            tri=array(m.loop_triangles,'vertices',3,dtype=np.int32)
            triangles.extend((tri+len(vertices)).tolist())
            vertices.extend(xyz.tolist())
            owner.extend([len(names)]*len(tri));names.append(o.name)
        self.tree=BVHTree.FromPolygons(vertices,triangles,all_triangles=True,epsilon=0.)
        self.owner=owner
        self.names=names

    def first(self, origin, direction, distance=500):
        hit,normal,i,t=self.tree.ray_cast(origin,direction,distance)
        return (None,None) if i is None else (hit,self.names[self.owner[i]])

    def heights(self, points):
        values=np.full(len(points),np.nan)
        names=[]
        for k,(x,y,*_) in enumerate(points):
            hit,name=self.first((float(x),float(y),180.),(0,0,-1))
            names.append(name)
            if hit is not None:
                values[k]=hit.z
        return values,np.asarray(names,dtype=object)

def stats(x):
    x=x[np.isfinite(x)]
    if not len(x):
        return {'n':0}
    return {'n':int(len(x)),'rms':float(np.sqrt(np.mean(x*x))),
            'median':float(np.median(x)),'p95abs':float(np.quantile(np.abs(x),.95)),
            'maxabs':float(np.max(np.abs(x)))}

def measure(before,after,points,subset=None):
    if subset is not None:
        points = points[subset]
    a,aa = before.heights(points)
    b,bb = after.heights(points)
    ok = np.isfinite(a)&np.isfinite(b)
    return dict(samples=len(points), paired=int(ok.sum()),
                lost=int((np.isfinite(a)&~np.isfinite(b)).sum()),
                gained=int((~np.isfinite(a)&np.isfinite(b)).sum()),
                changed=int((ok & ((np.abs(a-b)>.0001)|(aa!=bb))).sum()),
                before=stats(a[ok]-points[ok,2]),after=stats(b[ok]-points[ok,2]))

class MeshMaker:
    """Triangle builder with explicit outward normals and metric UVs in (x,t,h)."""
    def __init__(self, basis, materials):
        self.basis=np.array(basis,dtype=float)
        self.materials=materials
        self.xyz=[]
        self.faces=[]
        self.uv=[]
        self.ids=[]
        self.colors=[]

    def face(self,points,out,slot=0,color=(1,1,1,1)):
        pts=np.asarray(points, dtype=float)
        for k in range(1,len(pts)-1):
            t=pts[[0,k,k+1]]
            n=np.cross(t[1]-t[0],t[2]-t[0])
            if np.linalg.norm(n)<1e-8:
                continue
            if (np.dot(n,out)<0)!=(np.linalg.det(self.basis)<0):
                t=t[[2,1,0]]
            axis=np.argmax(np.abs(n))
            if axis==2:
                uv=t[:,:2]/[3.74,3.74]
            else:
                uv=t[:,[1-axis,2]]/[3.74,3.74]
            self.faces.append((len(self.xyz),len(self.xyz)+1,len(self.xyz)+2))
            self.xyz.extend((t @ self.basis.T).tolist())
            self.uv.extend(uv.tolist())
            self.colors.extend([color]*3)
            self.ids.append(slot)

    def mesh(self,name):
        m=bpy.data.meshes.new(name)
        m.from_pydata(self.xyz, [], self.faces)
        for mat in self.materials:
            m.materials.append(mat)
        m.polygons.foreach_set('material_index',np.array(self.ids,dtype=np.int32))
        uv=m.uv_layers.new(name='AshlarMetric')
        uv.data.foreach_set('uv',np.asarray(self.uv,np.float32).reshape(-1))
        if any(c!=(1,1,1,1) for c in self.colors):
            color=m.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
            color.data.foreach_set('color',np.asarray(self.colors,np.float32).reshape(-1))
        m.update()
        assert not m.validate(verbose=True,clean_customdata=False), name
        assert np.isfinite(coords(m)).all()
        return m

    def install(self, coll, name, owner, group):
        o=bpy.data.objects.new(name, self.mesh(name))
        coll.objects.link(o)
        o['saguntum_owner']=owner
        o['saguntum_group']=group
        return o

    def replace(self, o, owner, group):
        old=o.data
        assert old.users==1 and np.allclose(np.array(o.matrix_world),np.eye(4)),o.name
        name=old.name
        o.data=self.mesh(name+' · study')
        bpy.data.meshes.remove(old)
        o.data.name=name
        o['saguntum_owner']=owner
        o['saguntum_group']=group
        return o

def solid(name, rgb, roughness=.86):
    mat=bpy.data.materials.new(name)
    mat.diffuse_color=(*rgb,1)
    mat.use_nodes=True
    shader=mat.node_tree.nodes.get('Principled BSDF')
    shader.inputs['Base Color'].default_value=mat.diffuse_color
    shader.inputs['Roughness'].default_value=roughness
    return mat
