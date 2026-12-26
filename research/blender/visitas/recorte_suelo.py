"""Clip a georeferenced, triangulated reference terrain in memory.

All source faces clear of the mask keep their coordinates, vertex indices,
material and per-loop UV. Edge vertices are barycentric interpolations.
The original file remains the control. Reference meshes never export.
"""
import numpy as np
import bpy
import taller as qa

def area(p):
    u,v=p[:,:2].T
    return .5*(u@np.roll(v,-1)-v@np.roll(u,-1))

def half(poly,a,b):
    # Positive distances point to the interior of a CCW ring.
    d=b-a
    f=(poly[:,:2]-a)@np.array([-d[1],d[0]])
    if f.min()>=-1.e-10:return poly,None
    if f.max()<=1.e-10:return None,poly
    yes=[]
    no=[]
    for i,p in enumerate(poly):
        u,v=f[i-1],f[i]
        if u*v<0:
            q=poly[i-1]+u/(u-v)*(p-poly[i-1])
            yes.append(q)
            no.append(q)
        if v>=0:yes.append(p)
        if v<=0:no.append(p)
    return np.array(yes),np.array(no)

def difference(poly,ring):
    for i,b in enumerate(ring):
        poly,out=half(poly,ring[i-1],b)
        if out is not None and len(out)>=3 and abs(area(out))>1.e-10:
            yield out
        if poly is None:return

def clipped(ob,rings):
    old=ob.data
    assert old.users==1 and ob.matrix_world.is_identity
    assert len(old.materials)==1 and len(old.uv_layers)==1 and not old.color_attributes
    assert len(old.loops)==len(old.polygons)*3
    coords=qa.coords(old).astype(float)
    idx=qa.array(old.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
    uv=qa.array(old.uv_layers.active.data,'uv',2).reshape(-1,3,2)
    xy=coords[idx,:2]
    all_xy=np.vstack(rings)
    lo,hi=all_xy.min(0),all_xy.max(0)
    valid=np.flatnonzero(((xy.max(1)>lo)&(xy.min(1)<hi)).all(axis=1))
    if not len(valid):return None
    to_remove=[]
    patches=[]
    removed=0.
    for j in valid:
        start=np.column_stack([coords[idx[j]],uv[j]])
        pieces=[start]
        bottom=xy[j].min(0)
        top=xy[j].max(0)
        for ring in rings:
            if (top<=ring.min(0)).any() or (bottom>=ring.max(0)).any():continue
            pieces=[s for p in pieces for s in difference(p,ring)]
            if not pieces:break
        diff=abs(area(start))-sum(abs(area(q))for q in pieces)
        if diff<1.e-9:continue
        removed+=diff
        to_remove.append(j)
        for q in pieces:
            for n in range(1,len(q)-1):
                tri=q[[0,n,n+1]]
                if abs(area(tri.astype(np.float32).astype(float)))>1.e-9:
                    patches.append(tri)
    if not to_remove:return None
    keep=np.ones(len(idx),bool)
    keep[to_remove]=False
    patches=np.asarray(patches).reshape(-1,3,5)
    patch_ids=np.arange(len(coords),len(coords)+3*len(patches)).reshape(-1,3)
    new_idx=np.concatenate([idx[keep],patch_ids]).astype(np.int32)
    new_v=np.concatenate([coords,patches[:,:,:3].reshape(-1,3)]).astype(np.float32)
    new_uv=np.concatenate([uv[keep],patches[:,:,3:5]]).astype(np.float32)
    m=bpy.data.meshes.new(old.name+' · recorte')
    m.vertices.add(len(new_v))
    m.vertices.foreach_set('co',new_v.reshape(-1))
    m.loops.add(3*len(new_idx))
    m.loops.foreach_set('vertex_index',new_idx.reshape(-1))
    m.polygons.add(len(new_idx))
    m.polygons.foreach_set('loop_start',np.arange(0,len(new_idx)*3,3,dtype=np.int32))
    m.update(calc_edges=True)
    m.materials.append(old.materials[0])
    layer=m.uv_layers.new(name=old.uv_layers.active.name)
    layer.data.foreach_set('uv',new_uv.reshape(-1))
    smooth=qa.array(old.polygons,'use_smooth',dtype=bool)
    m.polygons.foreach_set('use_smooth',np.r_[smooth[keep],np.full(len(patches),smooth.all())])
    for key,value in old.items():m[key]=value
    m.update()
    assert not m.validate(verbose=True,clean_customdata=False)
    assert np.array_equal(qa.coords(m)[:len(coords)],coords)
    count=int(keep.sum())
    assert np.array_equal(qa.array(m.uv_layers.active.data,'uv',2)[:3*count],uv[keep].reshape(-1,2))
    entry=dict(previous=len(idx),unclipped=count,cutFaces=len(to_remove),
               newFaces=len(patches),areaM2=float(removed),uv=layer.name,export=False)
    name=old.name
    ob.data=m
    bpy.data.meshes.remove(old)
    m.name=name
    return entry

def apply(study):
    mask=study.reference['terrainMask']
    rings=[np.array(p,dtype=float)for p in mask['convexPieces']]
    rings=[p if area(p)>0 else p[::-1]for p in rings]
    changed={}
    for ob in study.scene.objects:
        if ob.type!='MESH' or not ob.get('reference_only') or ob.hide_render:continue
        if not ob.name.startswith('Relieve ·'):continue
        entry=clipped(ob,rings)
        if entry:
            ob['saguntum_owner']=study.owner
            ob['saguntum_group']='referencia'
            ob['study_export']=False
            study.changed.append(ob.name)
            changed[ob.name]=entry
    assert abs(sum(v['areaM2']for v in changed.values())-mask['areaM2'])<.0001,changed
    study.report['referenceChanges']=changed
