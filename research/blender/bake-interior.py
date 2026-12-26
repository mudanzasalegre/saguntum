"""Traverse documented interiors using the Blender study lamp as a diffuse source.
The output contains irradiance and contact occlusion, never the source photos.
"""
from pathlib import Path
import sys
import json
import numpy as np
from scipy.spatial.transform import Rotation
from bake import F, unit, faces, Snapshot, EmbreeScene, TriangleMesh, cast
from bake import direct, occlusion, generate_uv, rasterize, finish


def interior(scene,record):
    if record['nativeVisit']=='berenguer':
        section=record['interior']['section']
        indices=set(section['keepNative'])|{24,27}
        assert indices=={24,27,*range(108,114)}
        rows=[r for r in scene.objects if r['visible'] and r['group'] in ('aljibe','seccion')]
        assert {o['native_index'] for o in rows if o['native_index'] is not None}==indices
        assert all((o['native_index'] if o['native_index'] is not None else o['target_index']) in indices for o in rows)
        return rows
    return [r for r in scene.objects if r['visible'] and r['group']=='interior' and r['mode']=='inside']


def sample_sphere(rt,eye):
    i=np.arange(4096,dtype=F)
    z=1.-2.*(i+.5)/len(i)
    theta=i*2.39996323
    r=np.sqrt(1-z*z)
    ray=np.column_stack([r*np.cos(theta),r*np.sin(theta),z])
    starts=np.broadcast_to(eye,(len(ray),3)).copy()
    dist=cast(rt,starts,ray,np.full(len(ray),40.,F))
    print('camera distances',np.quantile(dist,[0,.2,.6,.95,1]),'open',np.sum(dist>30),flush=True)
    return dict(count=len(ray),nearestM=float(dist.min()),open=int(np.sum(dist>30)))


def setup(source,review):
    scene=Snapshot(source)
    record=json.loads(review.read_text('utf8'))
    assert scene.sha==record['sha256']
    rig=record['interiorRig']
    eye=np.array(rig['eye'],F)
    rows=interior(scene,record)
    assert rows and all(o['name'] in record['targets'] or str(o['native_index']) in record['actions'] for o in rows)
    receivers={int(Path(o['file']).stem):faces(scene.read(o)) for o in rows}
    solid=np.ascontiguousarray(np.concatenate(list(receivers.values())),F)
    rt=EmbreeScene()
    model=TriangleMesh(rt,solid)
    report=sample_sphere(rt,eye)
    return scene,record,rig,eye,rows,receivers,rt,model,report


def measure(scene,rig,eye,receivers,rt,uv,out,radius):
    pos,normal,owner=rasterize(receivers,uv,reverse=())
    mask=owner>=0
    points,normals=pos[mask],normal[mask]
    del pos,normal
    source=np.asarray(rig['lampPosition'],F)
    basis=Rotation.from_euler('xyz',rig['lampAngles']).as_matrix().T.astype(F)
    # Some of the original faces are double-sided sheets. Use their inward
    # side when it has a clear line of sight to the observer or the lamp.
    oriented=np.zeros(len(points),bool)
    for probe in (eye,source):
        d=probe-points
        dist=np.linalg.norm(d,axis=1)
        ray=unit(d)
        hit=cast(rt,np.broadcast_to(probe,points.shape).copy(),-ray,dist)
        visible=(hit>=dist-.002)&~oriented
        normals[visible&((ray*normals).sum(axis=1)<0)]*=-1
        oriented|=visible
    print('raster',mask.sum(),'directly seen',oriented.sum(),flush=True)
    ao=occlusion(rt,points,normals,72)
    # The disc is an inspection light from the actual Blender comparison
    # scene. It makes no claim to a measured lux value at the real chapel.
    samples=64
    lights=[]
    for i in range(samples):
        r=radius*np.sqrt((i+.5)/samples)
        phi=i*2.39996323
        origin=source+r*(basis[0]*np.cos(phi)+basis[1]*np.sin(phi))
        lights.append((origin,-basis[2],rig['energyW']/(samples*np.pi)))
    light=direct(rt,points,normals,lights,[])
    assert np.isfinite(light).all() and np.isfinite(ao).all()
    np.savez(out/'intensities.npz',sha=np.array(scene.sha),owner=owner,ao=ao,light=light)
    print('shadow',np.quantile(ao,[.01,.5,.95,.99]),flush=True)
    print('lamp',np.quantile(light[:,0],[.01,.5,.95,.99,.999,1]),flush=True)


def run(source,review,out):
    assert not out.resolve().is_relative_to(Path(__file__).resolve().parents[2]/'dist')
    scene,record,rig,eye,rows,receivers,rt,model,audit=setup(source,review)
    assert audit['nearestM']>rig['nearM']*4
    prefix=record['nativeVisit']
    out.mkdir(exist_ok=True,parents=True)
    file=out/'light-uv.npz'
    if not file.exists():
        uv=generate_uv(receivers,1390)
        np.savez(file,**uv,sha=np.array(scene.sha))
    uv=dict(np.load(file,allow_pickle=False))
    assert str(uv['sha'])==scene.sha
    if not (out/'intensities.npz').exists():
        measure(scene,rig,eye,receivers,rt,uv,out,rig['diameterM']*.5)
    baking=np.load(out/'intensities.npz',allow_pickle=False)
    assert str(baking['sha'])==scene.sha
    direct_light=baking['light'][:,0]
    # Match the exposure of the diffuse reading by its lit upper quartile.
    reference=float(np.quantile(direct_light[direct_light>.0001],.75))
    scale=.32/max(.06,reference)
    print('exposure',scale)
    finish(scene,out,prefix=prefix,scale=scale,sizes=(1536,768))
    audit.update(source=scene.sha,lights=64,occlusion=72,exposure=scale,
                 names=[r['name'] for r in rows],eye=rig['eye'])
    (out/'check.json').write_text(json.dumps(audit,ensure_ascii=False,indent=2)+'\n','utf8')


if __name__=='__main__':
    run(*map(Path,sys.argv[1:4]))
