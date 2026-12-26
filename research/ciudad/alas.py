"""Detect a secondary low annex only at cadastral recesses supported by class 6."""
from naves import *

def plane(q,y):
    # For long, thin loading canopies only accept a constrained planar deck.
    centre=q.mean(axis=0)
    design=np.column_stack((np.ones(len(y)),q-centre))
    p=robust_fit(design,y,steps=6)
    if p is None or np.hypot(*p[1:])>=.21:return
    top=p[0]-p[1:]@centre
    return [round(float(top)*100),round(float(p[1])*10000),round(float(p[2])*10000)]

def reverse(spec):
    theta,limit,top,gx,gz=spec
    axis=np.array([math.cos(theta*.00001),math.sin(theta*.00001)])
    return axis,limit*.01,top*.01,np.array([gx,gz])*.0001

def side(spec,points):
    axis,limit,top,d=reverse(spec)
    return points@axis>=limit

def predict_wings(wings,q,primary):
    out=primary.copy()
    for spec in reversed(wings):
        axis,limit,top,d=reverse(spec)
        mask=q@axis>=limit
        out[mask]=top+q[mask]@d
    return out

def recesses(ring):
    candidates=[]
    # Restrict breakpoints to levels on a measured, sufficiently long edge.
    lines=np.roll(ring,-1,axis=0)-ring
    for i in np.argsort(-np.linalg.norm(lines,axis=1)):
        dx,dz=lines[i]
        length=math.hypot(dx,dz)
        if length<4:continue
        axis=np.array([dz,-dx])/length
        t=axis@ring[i]
        spread=ring@axis
        lo,hi=min(spread),max(spread)
        if t<.5*(lo+hi):axis=-axis;t=-t;lo,hi=-hi,-lo
        room=hi-t
        if room<1.8 or room>min(35,.28*(hi-lo)):continue
        if any(np.linalg.norm(axis-b)<.035 and abs(t-cut)<.23 for b,cut,_ in candidates):continue
        candidates.append((axis,t,length))
    return candidates

def estimate(ring,xy,y,ids):
    if len(y)<300:return []
    train=ids==0
    q=xy[train];z=y[train]
    median=np.median(z)
    if np.max(np.abs(z-median))<1.4:return []
    matches=[]
    for axis,limit,base in recesses(ring):
        theta=round(math.atan2(axis[1],axis[0])*100000);x0=round(float(limit)*100)
        direction=np.array([math.cos(theta*.00001),math.sin(theta*.00001)])
        # A centimetre-rounding error can put the continuous main eave on
        # the annex side of the cut. Keep that edge on the principal deck.
        along=ring@direction-x0*.01
        same=along[np.abs(along)<.085]
        if len(same):x0+=int(np.ceil(max(0,float(same.max()))*100))+3
        t=q@direction-x0*.01
        inside=(t>=.07)
        if inside.sum()<23 or inside.mean()>.26:continue
        lift=np.median(z[inside])-median
        if abs(lift)<1.70:continue
        # A step should be visible locally. A smooth pitched roof becomes
        # another candidate only if the two adjacent bands actually jump.
        transverse=q@np.array([-direction[1],direction[0]])
        c=transverse[inside]
        primary=(t>=-2.8)&(t<=-.05)&(transverse>min(c)-.8)&(transverse<max(c)+.8)
        border=inside&(t<2.8)
        if min(primary.sum(),border.sum())<5:continue
        delta=np.median(z[border])-np.median(z[primary])
        if abs(delta)<1.60 or delta*lift<0:continue
        fit=plane(q[inside],z[inside])
        if not fit:continue
        spec=[theta,x0,*fit]
        _,_,top,d=reverse(spec);pred=top+q[inside]@d
        err=np.abs(pred-z[inside])
        if np.median(err)>.18 or np.mean(err<.34)<.70:continue
        matches.append((np.count_nonzero(err<.34),base,spec))
    accepted=[];used=np.zeros(len(y),dtype=bool)
    for count,base,spec in sorted(matches,reverse=True):
        axis,limit,top,d=reverse(spec)
        hit=(xy@axis>=limit)&~used
        fit=hit&train;gate=hit&(ids==1)
        if fit.sum()<22 or gate.sum()<8:continue
        e=np.abs(xy[gate]@d+top-y[gate])
        if np.median(e)>.21 or np.mean(e<.46)<.69:continue
        if any(abs(axis@reverse(w)[0])>.985 for w in accepted):continue
        accepted.append(spec);used|=hit
        if len(accepted)>=2:break
    return accepted

def survey(meta,b,stock,foot):
    if b['usage']!='industrial' or foot.area<200:return []
    obs=data_for(foot)
    if obs is None:return []
    q,y,ids,inner,data=obs
    origin=np.asarray(meta['xy'])
    ring=np.asarray(b['rings'][0])-origin
    return estimate(ring,q-origin,y,ids)

def sector_data(sector):
    found={}
    for meta,b,stock,foot in cases(sector):
        specs=survey(meta,b,stock,foot)
        if specs:found[b['id']]=specs
    return found

if __name__=='__main__':
    sectors=sorted(q.stem for q in OUT.glob('*.json'))
    with ProcessPoolExecutor(max_workers=3) as pool:
        found={uid:v for sect in pool.map(sector_data,sectors,chunksize=2) for uid,v in sect.items()}
    save(WARE/'alas.json',found,2);print(len(found),'edificios',sum(len(q) for q in found.values()),'cambios')
    print(list(found.items())[:8])
