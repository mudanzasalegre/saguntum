"""Find and independently check kerb steps along mapped road axes.

Points in classes 2 and 3 of CNIG PNOA-LiDAR are read from cnig.py's local
per-sheet index. Only actual class-2 returns may support a height transition.
The third spatial partition is reserved for reporting, never used to fit or
accept a side. Conventional appearance is assigned in the pavement compiler.
"""
from cnig import *
from ajuste import split
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from shapely import LineString,Polygon,Point,box
import shapely

BOUNDS={'puerto':(5500,-250,10000,2460),'sagunto':(1720,-2390,4980,880),'almarda':(8930,-6180,11200,-1140)}
OUT=QA/'vias'
NETWORK=TERRITORY.parent/'network'

def grid(bounds,step):
    x0,z0,x1,z1=bounds
    for i in range(math.floor(x0/step),math.floor(x1/step)+1):
        for j in range(math.floor(z0/step),math.floor(z1/step)+1):
            yield i,j

def mapped(region):
    lookup={};objects={};others={};rail=[]
    area=box(*BOUNDS[region])
    for i,j in grid(BOUNDS[region],1000):
        fn=NETWORK/f'{i}_{j}.json'
        if not fn.is_file():continue
        tile=load(fn)
        for obj in tile['objects']:
            if area.intersects(Point(obj['x'],obj['z'])):objects[obj['id']]=obj
        for railseg in tile['rail']:
            if not railseg.get('bridge'):rail.append(LineString(railseg['points']))
        for rec in tile['roads']:
            if len(rec['points'])<2:continue
            line=LineString(rec['points'])
            if not area.intersects(line) or line.length<.05:continue
            key=f"{i}_{j}_{rec['id']}"
            if rec.get('bridge') or not rec['car'] or rec.get('surface') not in ('asphalt',None) or not rec.get('name'):
                others[key]=rec
                continue
            if rec['kind'] not in ('primary','secondary','tertiary','residential','service','unclassified'):
                others[key]=rec
                continue
            lookup[key]=rec
    return lookup,objects,others,rail

def axis(road):
    return LineString(road['points']).simplify(.22)

def stations(line):
    """Continue through nearly straight OSM nodes, but never around a corner."""
    coords=np.array(line.coords)
    increments=np.linalg.norm(np.diff(coords,axis=0),axis=1)
    start=0.
    for a,b,length in zip(coords,coords[1:],increments):
        if length>=7.8:
            count=max(1,int(round(length/14.5)))
            tangent=(b-a)/length
            for i in range(count):
                d=(i+.5)*length/count
                s=start+d
                half=min(length/count*.56,d-.4,length-d-.4,
                          max(s-3,3.8),max(line.length-s-3,3.8))
                if half>=3.3:yield a+d*tangent,tangent,s,half
        start+=length

def center_plane(s,u,y,use):
    target=y[use]
    if len(target)<28:return None
    t=np.column_stack([np.ones(len(target)),s[use],u[use]])
    beta=np.linalg.lstsq(t,target,rcond=None)[0]
    for _ in range(3):
        e=target-t@beta
        w=1/(1+(e/.052)**2)
        try:beta=np.linalg.solve((t.T*w)@t,(t.T*w)@target)
        except np.linalg.LinAlgError:return None
    mad=float(np.median(np.abs(target-t@beta)))
    if mad>.044 or abs(beta[1])>.13 or abs(beta[2])>.085:return None
    return beta,mad

def transitions(r,v,s,train,lo,hi):
    """Use a 20 cm scan for impulses, then verify both sides against raw returns."""
    mask=train&(r>=lo-1.6)&(r<=hi+1.6)
    if mask.sum()<20:return []
    r=r[mask];v=v[mask];s=s[mask]
    cuts=np.arange(round(lo*5),round(hi*5)+1)/5.
    k=np.argsort(r);r=r[k];v=v[k];s=s[k]
    left=r.searchsorted(cuts-1.08);a=r.searchsorted(cuts-.12)
    b=r.searchsorted(cuts+.12);right=r.searchsorted(cuts+1.08)
    dv=np.r_[0,np.cumsum(v)]
    jump=(dv[right]-dv[b])/np.maximum(1,right-b)-(dv[a]-dv[left])/np.maximum(1,a-left)
    use=(jump>=.051)&(jump<.26)&(a-left>=7)&(right-b>=7)
    candidates=[]
    for i in np.where(use)[0]:
        q=cuts[i]
        m=(r>=q-1.4)&(r<=q+1.4)&(np.abs(r-q)>=.095)
        if m.sum()<19:continue
        rr=r[m]-q;uu=rr>=0
        # The ground camber and a small longitudinal residual are nuisance terms.
        # Neither the pavement material nor the building perimeter enters this fit.
        X=np.column_stack((np.ones(len(rr)),uu.astype(float),rr,s[m]))
        t=v[m]
        beta=np.linalg.lstsq(X,t,rcond=None)[0]
        if beta[1]<.040 or beta[1]>.285:continue
        for _ in range(2):
            wt=1/(1+((t-X@beta)/.045)**2)
            try:beta=np.linalg.solve((X.T*wt)@X,(X.T*wt)@t)
            except np.linalg.LinAlgError:break
        e=np.abs(t-X@beta)
        rise=beta[1]
        mad=np.median(e)
        if not .060<=rise<=.244 or abs(beta[2])>.082 or abs(beta[3])>.043 or mad>.046:continue
        agree=(e<.059)
        good=uu&agree
        bad=~uu&agree
        if good.sum()<8 or bad.sum()<8 or agree.mean()<.69:continue
        if min(np.ptp(s[m][good]),np.ptp(s[m][bad]))<3.6:continue
        if np.max(rr[bad])<-.49 or np.min(rr[good])>.49:continue
        score=rise-min(.04,abs(rise-.138)*.53)-2.5*mad+.025*agree.mean()-.12*abs(beta[2])
        candidates.append((float(score),float(q),float(rise),float(mad),float(beta[2]),float(beta[3]),int(m.sum())))
    return sorted(candidates,reverse=True)

def confirm(r,v,s,part,candidate):
    score,q,rise,mad,du,ds,train=candidate
    m=(part==1)&(r>q-1.25)&(r<q+1.25)&(abs(r-q)>.12)
    def evidence(m):
        a,b=m&(r<q),m&(r>q)
        if min(a.sum(),b.sum())<3:return None
        e=v-(r-q)*du-s*ds
        jump=np.median(e[b])-np.median(e[a])
        return [int(a.sum()),int(b.sum()),round(float(jump),4)]
    valid=evidence(m)
    if not valid or valid[2]<.045 or abs(valid[2]-rise)>.063:return None
    frozen=evidence((part==2)&(r>q-1.25)&(r<q+1.25)&(abs(r-q)>.12))
    return dict(r=q,h=round(rise,4),mad=round(mad,4),a=train,b=valid,c=frozen)

def section(p,t,d,half,width):
    n=np.array([-t[1],t[0]])
    lo=max(1.4,min(2.35,width*.31));hi=min(12.,max(8.8,width*.5+7))
    span=abs(t)*half+abs(n)*(hi+2.6)
    cloud=select((*p-span,*p+span),classes=(2,3))
    if len(cloud)<85:return None
    x,z=cloud['x']*.001,cloud['z']*.001
    u=(x-p[0])*n[0]+(z-p[1])*n[1]
    s=(x-p[0])*t[0]+(z-p[1])*t[1]
    keep=(abs(s)<=half)&(abs(u)<hi+2.6)
    u=u[keep];s=s[keep];x=x[keep];z=z[keep];cloud=cloud[keep]
    y=cloud['y']*.001
    part=split(x,z)
    ground=cloud['c']==2
    train=(part==0)&ground
    fit=center_plane(s,u,y,train&(abs(u)<=min(width*.30,1.95)))
    if fit is None:return None
    beta,mad=fit
    v=y-beta[0]-s*beta[1]
    record=dict(d=round(d,2),x=round(float(p[0]),2),z=round(float(p[1]),2),t=t.round(5).tolist(),span=round(half,2),
                y=round(float(beta[0]),3),grade=round(float(beta[1]),4),mad=round(mad,4))
    for sign,key in [(-1,'left'),(1,'right')]:
        r=sign*u
        cs=transitions(r,v,s,train,lo,hi)
        found=None
        for candidate in cs:
            found=confirm(r,v,s,np.where(ground,part,-1),candidate)
            if found:break
        if not found:continue
        r0=found['r']
        m=(r>r0+.18)&(r<r0+1.4)&(part!=2)
        if m.sum()>=5:
            rgbn=cloud['rgbn'][m].astype(float)
            ndvi=(rgbn[:,3]-rgbn[:,0])/np.maximum(1,rgbn[:,3]+rgbn[:,0])
            found.update(ndvi=round(float(np.median(ndvi)),3),rgb=np.rint(np.median(rgbn,axis=0)).astype(int).tolist(),
                         shrub=round(float(np.mean(~ground[m])),2))
        record[key]=found
    return record

def survey(item):
    key,road=item
    line=axis(road)
    if line.length<9:return key,[]
    return key,[sec for p,t,d,h in stations(line) if (sec:=section(p,t,d,h,road['width'])) is not None]

def analyse(region,match,processes):
    base=load(ROOT/'research/regional-buildings/avenues.json')[region]['streets']
    roads,_,_,_=mapped(region)
    selected={k:r for k,r in roads.items() if r['name'] not in base and (not match or match.casefold() in r['name'].casefold())}
    print('axes',len(selected),'streets',len({r['name'] for r in selected.values()}),flush=True)
    if processes>1:
        with ProcessPoolExecutor(max_workers=processes) as pool:
            result={k:q for k,q in pool.map(survey,list(selected.items()),chunksize=12) if q}
    else:result={k:q for k,q in map(survey,selected.items()) if q}
    post='-'+match if match else ''
    save(OUT/(region+post+'.json'),result)
    report(result,selected)

def report(results,roads):
    profiles=[s for rows in results.values() for s in rows]
    sides=[s[k] for s in profiles for k in ('left','right') if k in s]
    print('center',len(profiles),'curbs',len(sides),'2 sides',sum('left' in s and 'right' in s for s in profiles))
    print('streets',len({roads[k]['name'] for k,row in results.items() if any('left' in s or 'right' in s for s in row)}))
    if not sides:return
    frozen=[s for s in sides if s['c']]
    print('frozen',len(frozen),'median',np.median([s['c'][2] for s in frozen]),'positive',sum(s['c'][2]>.04 for s in frozen))
    print('median radii',np.quantile([s['r'] for s in sides],[.1,.25,.5,.75,.9]))
    print('median heights',np.quantile([s['h'] for s in sides],[.1,.25,.5,.75,.9]))

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('region',choices=BOUNDS)
    cli.add_argument('--match',default='')
    cli.add_argument('--processes',type=int,default=3)
    args=cli.parse_args()
    analyse(args.region,args.match,args.processes)
