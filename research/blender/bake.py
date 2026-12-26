"""Light atlas for realtime visits. The baked images contain numerical
visibility and irradiance only. No photograph is sampled. Work in metres
and in the local, Z-up Blender coordinates of the snapshot.
"""
from pathlib import Path
import numpy as np
from scipy import ndimage
import json
import xatlas
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh
from PIL import Image
from geometry import Snapshot, faces, sha
import time, sys

F=np.float32

def unit(v):
    return v / np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1.e-10)

def face_normals(p):
    return np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])

def generate_uv(receivers,size):
    atlas=xatlas.Atlas()
    pending=[]
    for i,p in receivers.items():
        valid=np.linalg.norm(face_normals(p),axis=-1)>1.e-7
        a,ib=np.unique(p[valid].reshape(-1,3),axis=0,return_inverse=True)
        a=np.ascontiguousarray(a,np.float32)
        b=np.ascontiguousarray(ib.reshape(-1,3),np.uint32)
        atlas.add_mesh(a,b)
        pending.append((i,valid,a,b))
    pack=xatlas.PackOptions()
    pack.resolution=size
    pack.padding=3
    pack.bilinear=True
    chart=xatlas.ChartOptions()
    chart.max_iterations=2
    atlas.generate(chart,pack)
    assert atlas.atlas_count==1,atlas.atlas_count
    print('atlas',atlas.width,atlas.height,atlas.chart_count,round(atlas.utilization,4),flush=True)
    assert max(atlas.width,atlas.height)<=4096
    result={}
    for n,(i,valid,a,b) in enumerate(pending):
        remap,ids,uv=atlas[n]
        assert np.array_equal(a[remap[ids]],a[b])
        tex=np.full((*receivers[i].shape[:2],2),.5,dtype=F)
        tex[valid]=uv[ids]
        result[str(i)]=tex
    result['resolution']=np.array([atlas.width,atlas.height],np.int32)
    return result

def visible(scene,o):
    return o['visible'] and not any(g.startswith(('03 · Relieve','04 · Control','05 ·')) for g in o['groups'])

def santa(scene):
    rows={int(o['source_id']):o for o in scene.objects if o['source_id']!=None and int(o['source_id'])<147
          and o['groups'][0].startswith('02 ·')}
    ids=[1,2,3,4,5,25,29,34,35,36,38,40,41,43,45,47,48,49,51,53,54,55,57,65,67,68,69,83,87,89,90,99,118,129]
    assert len(rows)==147 and all(visible(scene,rows[i])for i in ids)
    receivers={i:faces(scene.read(rows[i]))for i in ids}
    return rows,receivers

def main():
    source,out=map(Path,sys.argv[1:3])
    out.mkdir(exist_ok=True,parents=True)
    scene=Snapshot(source)
    raw,receivers=santa(scene)
    path=out/'light-uv.npz'
    if not path.exists():
        uv=generate_uv(receivers,1800)
        np.savez(path,**uv,sha=np.array(scene.sha))
    uv=dict(np.load(path,allow_pickle=False))
    assert str(uv['sha'])==scene.sha
    print('prepared',uv['resolution'],len(receivers),'objects',flush=True)
    if not (out/'intensities.npz').exists():
        calculate(scene,raw,receivers,uv,out)
    finish(scene,out)

def rasterize(receivers,uv,reverse=(83,)):
    # Centre samples and analytic barycentrics. Consolidate coincident texels
    # only along a common edge. Padding stays outside the support of a chart.
    width,height=map(int,uv['resolution'])
    coords=np.zeros((height,width,3),F)
    norms=np.zeros_like(coords)
    owner=np.full((height,width),-1,np.int32)
    for i,faceset in receivers.items():
        grid=uv[str(i)]*[width,height]-.5
        normals=unit(face_normals(faceset))
        if i in reverse:normals*=-1
        for tri,n,t in zip(faceset,normals,grid):
            d=t[1:]-t[0]
            det=d[0,0]*d[1,1]-d[0,1]*d[1,0]
            if abs(det)<.01:continue
            u0,v0=np.ceil(t.min(0)).astype(int)
            u1,v1=np.floor(t.max(0)).astype(int)
            if u0>u1 or v0>v1:continue
            gx=np.arange(u0,u1+1)[None,:]-t[0,0]
            gy=np.arange(v0,v1+1)[:,None]-t[0,1]
            a=(gx*d[1,1]-gy*d[1,0])/det
            b=(gy*d[0,0]-gx*d[0,1])/det
            y,x=np.nonzero((a>=-1.e-6)&(b>=-1.e-6)&(a+b<1+1.e-6))
            v=y+v0
            u=x+u0
            if len(v)==0:continue
            assert min(u)>=0 and min(v)>=0 and max(u)<width and max(v)<height
            coords[v,u]=tri[0]+a[y,x,None]*(tri[1]-tri[0])+b[y,x,None]*(tri[2]-tri[0])
            norms[v,u]=n
            owner[v,u]=i
    return coords,norms,owner

def distributors(scene,raw):
    solid=[]
    sun=[]
    lamps=[]
    for o in scene.objects:
        if not visible(scene,o):continue
        i=o['source_id']
        if i is not None and not o['groups'][0].startswith('02 ·'):continue
        if i is None and not o['name'].startswith(('Capilla lateral','V35 ·')):continue
        if i in (0,20,22,27,31,72):continue
        a=scene.read(o)
        p=faces(a)
        if i in (19,28,73):
            # Deterministic area quadrature per illuminated opening, weighted
            # by area. Only one face is used for the solid lower lancet.
            normals=face_normals(p)
            area=np.linalg.norm(normals,axis=1)*.5
            if i==19:area*=normals[:,1]<0
            total=area.sum()
            assert total>1
            count=max(8,int(np.ceil(total*.76)))
            cum=np.cumsum(area)
            idx=np.searchsorted(cum,(np.arange(count)+.5)*total/count)
            w=np.arange(1,count+1)
            alpha=np.sqrt((w*.7548776662)%1)
            beta=(w*.5698402910)%1
            bary=np.stack([1-alpha,alpha*(1-beta),alpha*beta],axis=1)
            points=(bary[:,:,None]*p[idx]).sum(1)
            for x,n in zip(points,unit(normals[idx])):
                sun.append((x+n*.027,n,total/count))
            continue
        if i is None and o['name'].startswith('V35 · Evangelio · puntos'):
            bulb=p[a['m']==1]
            assert len(bulb)==4*168
            lamps=np.array([v.mean((0,1)) for v in np.split(bulb,4)],F)
            solid.append(p[a['m']==0])
            continue
        solid.append(p)
    assert len(lamps)==4
    return np.ascontiguousarray(np.concatenate(solid),F),sun,lamps

def cast(scene,start,direction,maxdist):
    # Embree overwrites tFar on a hit. Protect receiver to emitter distances.
    return scene.run(np.ascontiguousarray(start,dtype=F),np.ascontiguousarray(direction,dtype=F),
                     dists=np.array(maxdist,dtype=F,copy=True,order="C"),query='DISTANCE')

def occlusion(scene,pts,norms,samples):
    # Cosine-weighted hemisphere, stratified in elevation, with a different
    # azimuthal rotation per texel so there is no directional banding.
    result=np.zeros(len(pts),F)
    for i in range(0,len(pts),1024*8):
        s=slice(i,i+1024*8)
        n=norms[s]
        u=np.zeros_like(n);u[:,0]=1
        u[np.abs(n[:,0])>.9]=[0,1,0]
        u=unit(np.cross(u,n));v=np.cross(n,u)
        origin=pts[s]+n*.012
        delta=np.random.default_rng(i+37).random(len(n),dtype=F)*np.pi*2
        for k in range(samples):
            t=(k+.5)/samples; angle=k*2.39996323+delta
            rays=n*F(np.sqrt(1-t))+F(np.sqrt(t))*(np.cos(angle)[:,None]*u+np.sin(angle)[:,None]*v)
            r=cast(scene,origin,rays,np.full(len(n),4,F))
            result[s]+=np.minimum(np.maximum(1.-r*.25,0),1.)**2
    return result/samples

def direct(scene,pts,norms,lights,lamps):
    daylight=np.zeros(len(pts),F); artificial=np.zeros(len(pts),F)
    for j in range(0,len(pts),65000):
        s=slice(j,j+65000)
        n=norms[s];p=pts[s]+n*.017
        for x,m,weight in lights:
            delta=np.asarray(x,F)-p
            rad2=(delta*delta).sum(1)
            # Importance envelope. Small distant terms are represented by
            # the unbaked environment and solar light supplied by the Atlas.
            use=np.flatnonzero((rad2<17**2)&((delta*n).sum(1)>0)&((delta*m).sum(1)<0))
            if not len(use):continue
            r=np.sqrt(rad2[use])
            ray=delta[use]/np.maximum(.001,r[:,None])
            occ=cast(scene,p[use],ray,r)
            glow=(n[use]*ray).sum(1)*np.maximum(0,-(ray*m).sum(1))*weight/(.48+r*r)
            daylight[s][use]+=(occ>=r-.004)*glow*(1-r/17)**2
        for x in lamps:
            delta=x-p
            use=np.flatnonzero(((delta*delta).sum(1)<4.8**2)&((delta*n).sum(1)>0))
            if not len(use):continue
            r=np.linalg.norm(delta[use],axis=1)
            ray=delta[use]/np.maximum(.001,r[:,None])
            occ=cast(scene,p[use],ray,r)
            falloff=(n[use]*ray).sum(1)*(1-r/4.8)**2/(.062+r*r)
            artificial[s][use]+=(occ>=r-.005)*falloff
    return np.column_stack((daylight,artificial))

def calculate(scene,raw,receivers,uv,out):
    start=time.monotonic()
    p,n,owner=rasterize(receivers,uv)
    mask=owner>=0
    points,normals=p[mask],n[mask]
    print('raster',mask.sum(),time.monotonic()-start,flush=True)
    del p,n
    solid,sun,lamps=distributors(scene,raw)
    print('emitters',len(sun),len(lamps),'occlusion triangles',len(solid),flush=True)
    rt=EmbreeScene()
    model=TriangleMesh(rt,solid)
    ao=occlusion(rt,points,normals,48)
    print('occlusion',np.quantile(ao,[.01,.5,.95,.99]),time.monotonic()-start,flush=True)
    light=direct(rt,points,normals,sun,lamps)
    assert np.isfinite(light).all() and np.isfinite(ao).all()
    np.savez(out/'intensities.npz',sha=np.array(scene.sha),owner=owner,ao=ao,light=light)
    print('light',np.quantile(light,[.01,.5,.95,.99,.999,1],axis=0),time.monotonic()-start,flush=True)

def finish(scene,out,prefix='santa',scale=None,sizes=(2048,1024)):
    bake=np.load(out/'intensities.npz',allow_pickle=False)
    assert scene.sha==str(bake['sha'])
    mask=bake['owner']>=0
    ao=bake['ao']
    daylight,lamps=bake['light'].T
    # Contact darkening is bounded. The ordinary Atlas outdoor sky and sun
    # are not baked twice. Supplemental window and lamp contributions use
    # warm and neutral spectra and a compressive curve, in linear space.
    if scale is None:
        assert 0<np.max(daylight)<10 and 0<np.max(lamps)<45
    else:
        assert np.min(daylight)>=0 and np.max(daylight)>0 and np.isfinite(daylight).all()
    shadow=np.clip(1.-(.91 if scale is None else .86)*ao,.12,1.)
    daylight=-np.expm1(-daylight*(1.1 if scale is None else scale))
    lamps=-np.expm1(-lamps*.22)
    warmth=np.array([1.,.72,.45],F)
    white=np.array([1.,.947,.83],F)
    irradiance=np.clip((.31*daylight[:,None])*warmth+lamps[:,None]*white,0,1)
    if scale is not None:
        irradiance=daylight[:,None]*white*(1.-.22*ao[:,None])
    _,near=ndimage.distance_transform_edt(~mask,return_indices=True)
    records={}
    def write(stem,values,sigma):
        layers=[]
        for channel in values.T:
            field=np.zeros(mask.shape,F)
            field[mask]=channel
            # Dilate into the packing margins before and after the filter.
            padded=field[tuple(near)]
            smoothed=ndimage.gaussian_filter(padded,sigma=sigma,truncate=2.)
            layers.append(smoothed[tuple(near)])
        field=np.stack(layers,axis=-1)
        if field.shape[-1]==1:field=field[:,:,0]
        # Render the two numerical maps in linear light from the same
        # floating-point measurements. No image inputs or image edits.
        for size,suffix in zip(sizes,('','-movil')):
            grid=(np.arange(size)+.5)/size
            y,x=np.meshgrid(grid*field.shape[0]-.5,grid*field.shape[1]-.5,indexing='ij')
            def sample(a):
                return ndimage.map_coordinates(a,[y,x],order=1,mode='nearest')
            sampled=sample(field) if field.ndim==2 else np.stack([sample(a) for a in np.moveaxis(field,2,0)],axis=-1)
            final=np.rint(np.clip(sampled,0,1)*255.).astype('uint8')
            img=Image.fromarray(final)
            path=out/(stem+suffix+'.webp')
            img.save(path,'WEBP',method=4,lossless=True,exact=True)
            assert np.array_equal(np.asarray(Image.open(path).convert(img.mode)),final)
            records[stem+suffix]=dict(size=size,bytes=path.stat().st_size,sha256=sha(path.read_bytes()))
    write(prefix+'-contactos',shadow[:,None],.83)
    write(prefix+'-luz',irradiance,1.15)
    records['samples']=int(mask.sum())
    records['source']=scene.sha
    records['receivers']=sorted(int(v) for v in np.unique(bake['owner']) if v>=0)
    print(json.dumps(records))
    (out/'lightmap.json').write_text(json.dumps(records,indent=2)+'\n','utf8')

if __name__=="__main__":
    main()
