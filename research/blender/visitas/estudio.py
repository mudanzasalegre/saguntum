"""Tools for editing individual native meshes without changing the registered visit.

A frame consists of an origin and orthogonal basis. Custom normals and metric UVs
are preserved on unedited parts. Values are metres in Blender, X east, Y north.
"""
import json
from pathlib import Path
import sys
import math
import bpy
import numpy as np
import taller as qa

class Frame:
    def __init__(self,origin=(0,0,0),basis=np.eye(3)):
        self.origin=np.array(origin,dtype=float)
        self.basis=np.array(basis,dtype=float)
        assert np.allclose(self.basis.T@self.basis,np.eye(3),atol=1e-8)
    def world(self,v):
        return np.asarray(v)@self.basis.T+self.origin
    def local(self,v):
        return (np.asarray(v)-self.origin)@self.basis
    def direction(self,v):
        return np.asarray(v)@self.basis.T
    def frame(self,origin,basis):
        return Frame(self.world(origin),self.basis@basis)
    def surface(self,*materials):
        return Surface(self,list(materials))

class Surface(qa.MeshMaker):
    def __init__(self,frame,materials):
        super().__init__(frame.basis,materials)
        self.frame=frame
        self.norms={}
        self.smooth={}
        self.force_color=False

    def face(self,points,out,slot=0,color=(1,1,1,1)):
        start=len(self.xyz)
        super().face(points,out,slot,color)
        if len(self.xyz)>start:
            self.xyz[start:]=(np.asarray(self.xyz[start:])+self.frame.origin).tolist()

    def mesh(self,name):
        m=super().mesh(name)
        if m.uv_layers:
            m.uv_layers[0].name='UVMap'
        if self.force_color and not m.color_attributes:
            col=m.color_attributes.new(name='COLOR_0',type='FLOAT_COLOR',domain='POINT')
            col.data.foreach_set('color',np.asarray(self.colors,np.float32).reshape(-1))
        if self.norms:
            smooth=np.zeros(len(m.polygons),dtype=bool)
            keys=np.fromiter(self.norms.keys(),dtype=int)
            smooth[keys]=[self.smooth[i]for i in keys]
            m.polygons.foreach_set('use_smooth',smooth)
            m.update()
            normals=qa.array(m.corner_normals,'vector',3).reshape(-1,3,3)
            normals[keys]=[self.norms[i]for i in keys]
            m.normals_split_custom_set(normals.reshape(-1,3).tolist())
        m.update()
        return m

    def box(self,lo,hi,slot=0,color=(1,1,1,1)):
        x0,y0,z0=lo
        x1,y1,z1=hi
        assert min(x1-x0,y1-y0,z1-z0)>1e-6,(lo,hi)
        self.prism([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],z0,z1,slot,color)

    def bar(self,center,dims,slot=0,color=(1,1,1,1)):
        c=np.array(center)
        r=np.array(dims)*.5
        self.box(c-r,c+r,slot,color)

    def prism(self,xy,lo,hi,slot=0,color=(1,1,1,1)):
        base=[(x,y,lo(x,y) if callable(lo) else lo)for x,y in xy]
        cap=[(x,y,hi(x,y) if callable(hi) else hi)for x,y in xy]
        assert all(p[2]<q[2]for p,q in zip(base,cap))
        self.face(base,(0,0,-1),slot,color)
        self.face(cap,(0,0,1),slot,color)
        center=np.mean(xy,axis=0)
        for i in range(len(xy)):
            j=(i+1)%len(xy)
            n=(np.array(xy[i])+xy[j])*.5-center
            self.face([base[i],base[j],cap[j],cap[i]],(*n,0),slot,color)

    def cylinder(self,start,end,radius,slot=0,steps=8,tip=None,color=(1,1,1,1)):
        a,b=np.array(start),np.array(end)
        axis=(b-a)/np.linalg.norm(b-a)
        n=np.eye(3)[np.argmin(np.abs(axis))]
        n-=np.dot(n,axis)*axis
        n/=np.linalg.norm(n)
        t=np.cross(axis,n)
        vec=[n*math.cos(r)+t*math.sin(r) for r in np.arange(steps)*math.tau/steps]
        p=[a+radius*v for v in vec]
        q=[b+(radius if tip is None else tip)*v for v in vec]
        self.face(p,-axis,slot,color)
        self.face(q,axis,slot,color)
        for i in range(steps):
            j=(i+1)%steps
            self.face([p[i],p[j],q[j],q[i]],vec[i]+vec[j],slot,color)

    def raw(self,xyz,uv,color,slot=0,normals=None,smooth=None):
        """Append triangles already in world space preserving winding."""
        if len(xyz)==0:return
        base=len(self.faces)
        ids=np.asarray(slot)
        active=np.arange(len(xyz))
        if ids.ndim==0:ids=np.full(len(xyz),int(slot))
        self.faces.extend(np.arange(len(self.xyz),len(self.xyz)+3*len(xyz)).reshape(-1,3).tolist())
        self.xyz.extend(np.asarray(xyz).reshape(-1,3).tolist())
        self.ids.extend(ids.tolist())
        self.uv.extend(np.asarray(uv).reshape(-1,2).tolist())
        self.colors.extend(map(tuple,np.asarray(color).reshape(-1,4).tolist()))
        if normals is not None:
            self.norms.update({int(base+i):normals[i]for i in active})
            self.smooth.update({int(base+i):bool(smooth[i])for i in active})

    def retain(self,ob,keep,slot=None):
        m=ob.data
        k=np.arange(len(m.polygons))[keep]
        q=triangle_data(ob)
        self.force_color=bool(m.color_attributes)
        self.raw(q['p'][k],q['uv'][k],q['color'][k],q['slot'][k] if slot is None else slot,q['n'][k],q['smooth'][k])
        return self

def triangle_data(ob):
    m=ob.data
    assert len(m.loops)==3*len(m.polygons) and ob.matrix_world.is_identity,ob.name
    ids=qa.array(m.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
    p=qa.coords(m)[ids]
    uv=qa.array(m.uv_layers.active.data,'uv',2).reshape(-1,3,2) if m.uv_layers.active else np.zeros((*ids.shape,2))
    col=np.ones((*ids.shape,4))
    if m.color_attributes:
        layer=m.color_attributes.get('COLOR_0') or m.color_attributes[0]
        values=qa.array(layer.data,'color',4)
        col=values[ids] if layer.domain=='POINT' else values.reshape(-1,3,4)
    return dict(p=p,uv=uv,color=col,n=qa.array(m.corner_normals,'vector',3).reshape(-1,3,3),
                smooth=qa.array(m.polygons,'use_smooth',dtype=bool),
                slot=qa.array(m.polygons,'material_index',dtype=np.int32))

def cut(tris,axis,threshold):
    """Split triangle batches with interpolated attributes, one coordinate per cut."""
    a=tris[:,:,axis]
    negative=tris[a.max(1)<=threshold]
    positive=tris[(a.min(1)>=threshold)&(a.max(1)>threshold)]
    mixed=tris[(a.min(1)<threshold)&(a.max(1)>threshold)]
    pieces=[[],[]]
    for tri in mixed:
        for i in range(2):
            poly=[]
            for j in range(3):
                p,q=tri[j-1],tri[j]
                u,v=p[axis]-threshold,q[axis]-threshold
                if u*v<0:poly.append(p+(q-p)*(-u/(v-u)))
                if (v<=0 if i==0 else v>=0):poly.append(q)
            for k in range(1,len(poly)-1):
                t=np.asarray([poly[0],poly[k],poly[k+1]])
                if np.linalg.norm(np.cross(t[1,:3]-t[0,:3],t[2,:3]-t[0,:3]))>1.e-8:
                    pieces[i].append(t)
    return tuple(np.concatenate((rows,np.asarray(extra)),axis=0) if extra else rows
                 for rows,extra in zip([negative,positive],pieces))

def triangles_in_frame(ob,frame):
    q=triangle_data(ob)
    return np.concatenate([frame.local(q['p']),q['uv'],q['color']],axis=2)

def emit_triangles(mm,tri):
    p=mm.frame.world(tri[:,:,:3])
    q=p.astype(np.float32).astype(float)
    ok=np.linalg.norm(np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]),axis=1)>1.e-8
    mm.raw(p[ok],tri[ok,:,3:5],tri[ok,:,5:9],0)

class Study:
    """Compare one native scene to an independently saved revision."""
    def __init__(self,tag,visit,source_hash,group,version=1):
        params=sys.argv[sys.argv.index('--')+1:]
        self.folder=Path(params[0]).resolve()
        self.out=Path(params[1]).resolve()
        self.dry='--test' in params
        self.src=Path(bpy.data.filepath).resolve()
        assert self.out!=self.src and self.out.suffix.lower()=='.blend' and (not self.out.exists() or self.dry)
        assert not self.out.is_relative_to(Path(__file__).resolve().parents[3])
        sha=qa.digest(self.src)
        assert sha==source_hash,(self.src.name,sha)
        self.scene=bpy.context.scene
        assert self.scene['visit_id']==visit and self.scene.render.engine=='CYCLES'
        self.reference=json.loads((self.folder/(tag+'-input.json')).read_text(encoding='utf8'))
        self.points=np.load(self.folder/(tag+'-points.npz'))
        orig=[self.scene[k]for k in ('origin_easting','origin_northing','origin_height_m')]
        assert np.allclose(orig,self.reference['origin'],atol=.00001,rtol=0.)
        self.tag,self.owner,self.version=tag,visit,version
        self.frames={k:Frame(f['origin'],f['basis'])for k,f in self.reference['frames'].items()}
        self.fits=self.reference['fits']
        bpy.context.view_layer.update()
        self.before=qa.snapshot()
        self.original=qa.Cast(qa.scene_meshes(self.scene))
        self.native={o['source_native_index']:o for o in self.scene.objects
                     if 'source_native_index' in o and 'source_instance' not in o}
        self.provenance={k:(o.name,o.get('source_mesh'),o.get('source_geometry_id'),o.get('source_triangles'))for k,o in self.native.items()}
        self.changed=[]
        self.new=[]
        self.group=bpy.data.collections.new(group)
        self.scene.collection.children.link(self.group)
        self.report=dict(source=self.src.name,sourceSHA256=sha,engine=bpy.app.version_string,
                         nativeVisit=visit,reference=self.reference,version=version,rays={},actions={},targets={})

    def ob(self,k):
        return self.native[k]

    def native_layer(self,frame,k,keep=None):
        ob=self.ob(k)
        mm=frame.surface(*list(ob.data.materials))
        mm.force_color=bool(ob.data.color_attributes)
        if keep is not None:mm.retain(ob,keep)
        return mm

    def replace(self,k,mm,action,group='exterior'):
        ob=self.ob(k)
        assert ob.name not in self.changed and len(mm.faces)>0
        assert not ob.hide_render and not ob.get('reference_only')
        assert max(mm.ids)<len(mm.materials)
        native_meta=dict(ob.data.items())
        obj=mm.replace(ob,self.owner,group)
        for field,value in native_meta.items():
            obj.data[field]=value
        obj['study_change']=action
        self.changed.append(obj.name)
        self.report['actions'][str(k)]=action
        return obj

    def add(self,mm,name,target,group='exterior'):
        assert len(mm.faces)>0 and max(mm.ids)<len(mm.materials)
        ob=mm.install(self.group,name,self.owner,group)
        ob['native_phase']=self.native[target].get('native_phase',3)
        ob['study_target_native_index']=target
        self.new.append(ob.name)
        self.report['targets'][ob.name]=target
        return ob

    def plane(self,key):
        row=self.fits[key]
        a=row['coefficients']
        if row['axes']==[0,1]:
            return lambda x,y:a[0]*x+a[1]*y+a[2]
        return lambda x,y:sum(np.multiply((x,y)[j],v)for j,v in zip(row['axes'],a))+a[-1]

    def verify(self,selected=None):
        bpy.context.view_layer.update()
        self.after=qa.Cast(qa.scene_meshes(self.scene))
        self.report['objects']=qa.compare(self.before,self.changed,self.new)
        assert all(self.provenance[k]==(o.name,o.get('source_mesh'),o.get('source_geometry_id'),o.get('source_triangles'))
                   for k,o in self.native.items())
        for key in selected if selected is not None else self.points.files:
            q=self.points[key]
            if len(q)==0:continue
            r=qa.measure(self.original,self.after,q)
            if key in self.fits:
                r['holdout']=qa.measure(self.original,self.after,q,self.fits[key]['testIndices'])
            print(key,r['samples'],r['changed'],r['lost'],r['gained'],
                  round(r['before'].get('rms',0),5),round(r['after'].get('rms',0),5))
            self.report['rays'][key]=r
        return self.report['rays']

    def save(self,note,exclusions,improved=(),unchanged=()):
        rep=self.report
        rep.update(change=note,exclusions=exclusions)
        if not self.dry:
            for k in improved:
                r=rep['rays'][k]
                assert not r['lost'] and r['after']['rms']<r['before']['rms'],(k,r)
            for k in unchanged:
                r=rep['rays'][k]
                assert not r['lost'] and not r['changed'] and not r['gained'],(k,r)
            self.scene['study_note']=note
            self.scene['study_version']=self.version
            txt=bpy.data.texts.new('LEER · '+self.scene.name)
            txt.write('SAGUNTUM · Atlas vivo\n'+self.scene.name+'\n'+note+'\n'+self.reference['citation']+
                      '\nFuera del ajuste\n'+'\n'.join(exclusions)+'\n')
            bpy.context.preferences.filepaths.save_version=0
            self.out.parent.mkdir(exist_ok=True,parents=True)
            bpy.ops.wm.save_as_mainfile(filepath=str(self.out),compress=True,check_existing=True,relative_remap=False)
            rep.update(sha256=qa.digest(self.out),file=self.out.name,bytes=self.out.stat().st_size)
        name=self.tag+('-qa-test.json' if self.dry else '-qa.json')
        (self.folder/name).write_text(json.dumps(rep,ensure_ascii=False,indent=2),encoding='utf8')
