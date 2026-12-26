"""Independent warehouse evidence pass. Fit and check continuous transverse folds."""
from naves import *
from collections import defaultdict
from alas import estimate,reverse,side,predict_wings
from scipy.stats import binned_statistic
from scipy.ndimage import gaussian_filter1d
from scipy.linalg import solve_banded
EPS=1e-8

def frame(u):
    v=np.array([-u[1],u[0]])
    return np.column_stack((u,v))

def values(x,knots,heights):
    idx=np.clip(np.searchsorted(knots,x,side='right')-1,0,len(knots)-2)
    a=knots[idx];b=knots[idx+1]
    t=(x-a)/(b-a)
    return heights[idx]+t*(heights[idx+1]-heights[idx])

def curve(x,y,knots,init=None,rounds=5):
    """IRLS on a continuous piecewise-linear curve, using its banded Gram form."""
    n=len(knots)
    idx=np.clip(np.searchsorted(knots,x,side='right')-1,0,n-2)
    a=knots[idx];b=knots[idx+1]
    t=(x-a)/(b-a);s=1.-t
    def sums(arr):return np.bincount(idx,weights=arr,minlength=n-1)
    def both(arr1,arr2):
        total=np.zeros(n)
        total[:-1]+=sums(arr1);total[1:]+=sums(arr2)
        return total
    g=np.zeros((3,n))
    if init is None:init=np.full(n,np.median(y))
    out=init.copy()
    for _ in range(rounds):
        errors=np.abs(out[idx]*s+out[idx+1]*t-y)
        scale=min(.64,max(.096,2.50*np.median(errors)))
        w=1/(1+(errors/scale)**2)**1.5
        g[1]=both(w*s*s,w*t*t)
        g[0,1:]=g[2,:-1]=sums(w*s*t)
        if g[1].min()<.024:return None
        try:new=solve_banded((1,1),g,both(w*y*s,w*y*t),check_finite=False)
        except np.linalg.LinAlgError:return None
        change=np.max(np.abs(new-out));out=new
        if change<.0005:break
    return out

def occupied(x,y,lo,hi):
    length=hi-lo
    n=min(600,max(16,round(length/.54)))
    bins=np.linspace(lo,hi,n+1)
    i=np.clip(np.searchsorted(bins,x,side='right')-1,0,n-1)
    count=np.bincount(i,minlength=n)
    ok=count>=max(2,min(5,.12*len(i)/n))
    if ok.sum()<.70*n:return
    q=binned_statistic(x,y,statistic='median',bins=bins)[0]
    loc=np.bincount(i,weights=x,minlength=n)/np.maximum(count,1)
    return loc[ok],q[ok],count[ok]

def robust_score(e):
    e=np.abs(e)
    return float(.50*np.median(e)+.45*np.mean(np.minimum(e,.84))+.05*np.quantile(np.minimum(e,1.35),.86))

def polyline(x,v,y,lo,hi):
    """Initial folds from independent training bins; no control points here."""
    bins=occupied(x,y,lo,hi)
    if bins is None:return
    loc,raw,count=bins
    width=hi-lo
    smoothed=gaussian_filter1d(raw,.70,mode='nearest')
    noise=raw-smoothed
    threshold=max(.085,min(.24,np.median(np.abs(noise))*3.9))
    sep=max(1.45,min(2.6,.044*width))
    # Seed with a low-complexity line and add only resolvable breaks.
    nodes=[0,len(loc)-1]
    quality=np.minimum(1,.55+.45*count/np.median(count))
    for _ in range(min(25,round(width/3.3))):
        diff=np.abs(np.interp(loc,loc[nodes],smoothed[nodes])-smoothed)*quality
        for i in nodes:diff[abs(loc-loc[i])<sep]=0.
        p=int(diff.argmax())
        if diff[p]<threshold:break
        nodes.append(p);nodes.sort()
    t=loc[nodes].copy();t[0]=lo;t[-1]=hi
    start=smoothed[nodes].copy()
    # Joint linear span and a small pitch along the course are independent.
    # Estimate the course gradient after removing the transverse folds.
    cross=0.
    model=curve(x,y,t,start)
    if model is None:return
    delta=y-values(x,t,model)
    med=np.median(delta);du=v-v.mean();score=robust_score(delta)
    for _ in range(2):
        w=1/(1+((delta-med)/max(.26,np.median(np.abs(delta))*3.2))**2)**1.1
        slope=np.sum(du*w*(delta-med))/max(1,np.sum(w*du*du))
        if abs(slope)<.00034 or abs(slope+cross)>.048:break
        q=cross+slope
        trial=curve(x,y-q*v,t,model)
        if trial is None:break
        err=y-q*v-values(x,t,trial);cost=robust_score(err)
        if cost>score-.0045:break
        score=cost;cross=q;model=trial;delta=err
    # Merge redundant breaks. The retained spans have identifiable inclinations.
    while len(t)>2:
        mount=np.diff(model)/np.diff(t)
        kink=np.abs(np.diff(mount))*np.minimum(np.diff(t)[1:],np.diff(t)[:-1])
        q=np.argmin(kink)
        if kink[q]>.132:break
        draft=np.delete(t,q+1)
        result=curve(x,y-cross*v,draft,np.delete(model,q+1),rounds=3)
        if result is None:break
        t=draft;model=result
    if np.max(np.abs(np.diff(model)/np.diff(t)))>.65:return
    if np.min(np.diff(t))<1.10:return
    return t,model,cross

def fit_profile(ring,q,y):
    # Shape is in the cadastral frame. Preserve its orientation and centre.
    best=None;cost=math.inf
    for u in directions(ring):
        angle=round(math.atan2(u[1],u[0])*100000)
        basis=frame(np.array([math.cos(angle*.00001),math.sin(angle*.00001)]))
        uv=q@basis
        edge=ring@basis
        lo,hi=edge[:,0].min(),edge[:,0].max()
        spec=polyline(uv[:,0],uv[:,1],y,float(lo),float(hi))
        if spec is None:continue
        pos,h,cross=spec
        row=[angle,round(cross*100000),*np.rint(np.column_stack((pos,h)).reshape(-1)*100).astype(int).tolist()]
        diff=y-predict_profile(row,q)
        error=robust_score(diff)+.008*(len(h)-2)
        if error<cost:cost=error;best=row
    return best

def decode(row):
    angle=row[0]*.00001
    basis=frame(np.array([math.cos(angle),math.sin(angle)]))
    profile=np.asarray(row[2:]).reshape((-1,2))*.01
    return basis,profile[:,0],profile[:,1],row[1]*.00001

def predict_profile(row,q):
    basis,pos,h,cross=decode(row)
    uv=q@basis
    return values(uv[:,0],pos,h)+uv[:,1]*cross

def perimeter(row,ring):
    basis,pos,h,cross=decode(row)
    uv=ring@basis
    out=[]
    for a,b in zip(uv,np.roll(uv,-1,axis=0)):
        out.append(a)
        for t in pos[1:-1]:
            if (a[0]-t)*(b[0]-t)<0:out.append(a+(b-a)*((t-a[0])/(b[0]-a[0])))
    x,v=np.asarray(out).T
    return values(x,pos,h)+v*cross

def assess(meta,b,stock,foot):
    if stock['style']!=3 or b['usage']!='industrial':return 'otro'
    obs=data_for(foot)
    if obs is None:return 'sin_muestras'
    q,y,ids,inner,data=obs
    a=ids==0;gate=ids==1;test=ids==2
    if a.sum()<100 or gate.sum()<25 or test.sum()<20:return 'escasa'
    if a.sum()<inner.area*1.12:return 'densidad'
    origin=np.asarray(meta['xy'])
    ring=np.asarray(b['rings'][0])-origin
    hull=shapely.convex_hull(shapely.multipoints(q[a]))
    if hull.area<.87*inner.convex_hull.area:return 'cobertura'
    xy=q-origin
    # Require consistent coverage along every visible border of a large shed.
    frame0=frame(directions(ring)[0])
    ratio=np.ptp(xy[a]@frame0,axis=0)/np.ptp(ring@frame0,axis=0)
    if min(ratio)<.76:return 'borde'
    wings=estimate(ring,xy,y,ids) if foot.area>=200 else []
    primary=np.ones(len(xy),dtype=bool)
    for spec in wings:primary&=~side(spec,xy)
    row=fit_profile(ring,xy[a&primary],y[a&primary])
    if not row:return 'compleja'
    est=predict_wings(wings,xy,predict_profile(row,xy))
    err=est-y
    e=np.abs(err[a]);f=np.abs(err[gate])
    if np.median(e)>.154 or np.mean(e<.35)<.76:return 'heterogenea'
    if np.median(f)>.16 or np.mean(f<.35)<.77:return 'dispersa'
    z=perimeter(row,ring)
    for spec in wings:
        _,_,top,d=reverse(spec)
        vertices=ring[side(spec,ring)]
        z=np.concatenate((z,top+vertices@d))
    low=z.min();high=z.max()
    if low-stock['high']<1.40 or high-stock['floor']>44:return 'terreno'
    jump=abs(high-stock['roof'])
    if jump>23:return 'desnivel'
    if jump>6:
        if b.get('heightSource')!='floors' or b.get('levels')!=1 or foot.area<620:return 'uso'
        if a.sum()<inner.area*1.43 or min(ratio)<.91 or hull.area<.939*inner.convex_hull.area:return 'salto'
        if np.mean(e<.355)<.842 or np.mean(f<.355)<.842:return 'doble'
    old=baseline(stock['top'],q)
    if not np.all(np.isfinite(old)):return 'base'
    was=old-y
    if robust_score(was[gate])-robust_score(err[gate])<.093:return 'ajustada'
    if np.mean(err[gate]**2)>np.mean(was[gate]**2)*.82:return 'rms'
    basis,pos,h,cross=decode(row)
    # Check every folded facet against training AND gate data. An unsupported
    # lip cannot be inferred just because the centre of a roof was measured.
    tx=xy@basis[:,0]
    for lo,hi in zip(pos,pos[1:]):
        within=(tx>=lo)&(tx<=hi)&primary
        if (within&a).sum()<5 or (within&gate).sum()<2:return 'faldon'
        if np.median(np.abs(err[within&gate]))>.30:return 'faldon_check'
        if np.mean(np.abs(err[within&a])<.45)<.6:return 'faldon_mix'
    span=np.rint(np.ptp(ring,axis=0)*10).astype(int).tolist()
    cx,cz=np.rint(origin*100).astype(int).tolist()
    return dict(**meta,model=[cx,cz,*span,round(stock['roof']*100),*row[:2],row[2:],wings],n=len(y),folds=len(pos)-2,
        low=round(float(low),3),peak=round(float(high),3),fit=residuals(err[a]),check=residuals(err[gate]),
        original=residuals(was[test]),final=residuals(err[test]),lines=sorted(map(int,np.unique(data['s']))))

def analyse(sector):
    rows=[];skipped=defaultdict(list)
    for meta,b,stock,foot in cases(sector):
        candidate=assess(meta,b,stock,foot)
        if isinstance(candidate,str):skipped[candidate].append(meta['id'])
        else:rows.append(candidate)
    return rows,skipped

def run(workers=3):
    attempts=[];refused=defaultdict(list)
    sectors=sorted(q.stem for q in OUT.glob('*.json'))
    with ProcessPoolExecutor(max_workers=workers) as pool:
        for rows,skipped in pool.map(analyse,sectors,chunksize=2):
            attempts.extend(rows)
            for k,ls in skipped.items():refused[k].extend(ls)
    save(WARE/'pliegues.json',dict(accepted=attempts,other=refused))
    print(len(attempts),round(sum(q['area'] for q in attempts)),dict(Counter(q['folds'] for q in attempts)),flush=True)
    print({k:len(v) for k,v in refused.items()})
    for tag in ('original','final'):
        err=np.array([q[tag] for q in attempts])
        print(tag,int(err[:,0].sum()),round(float(np.sqrt(err[:,1].sum()/err[:,0].sum())),3),round(float(err[:,2].sum()/err[:,0].sum()),3))
if __name__=='__main__':run()
