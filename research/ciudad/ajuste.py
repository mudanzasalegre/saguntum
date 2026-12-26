"""Cadastral plane / gable hypotheses from direct PNOA class 6 returns.

Fits and model selection use subset A only. Subset B checks the proposed roof and
rejects weak or inconsistent corrections. C is frozen for a separate, final audit.
Only measurements from inside the building (and outside every courtyard) are used.
"""
from cnig import *
import shapely
from shapely.geometry import Polygon
from collections import Counter
import re, itertools
from concurrent.futures import ProcessPoolExecutor

FULL_ID=re.compile(r'(?<![A-Z0-9])(?:cat-)?([A-Z0-9]{14}_part\d+-\d+)')
NO_MATCH=re.compile(r'^cat-[A-Z0-9]{14}_part\d+-\d+$')
OUT=QA/'ajustes'
SPLIT='grid-065-seed49261-60-20-20-v1'

def protected():
    # Keep manually authored and monument-specific pieces under their owners.
    groups={'historical':set(load(ROOT/'research/ciudad/reservas-historicas.json')['ids'])}
    def collect(group,txt):
        groups.setdefault(group,set()).update('cat-'+s for s in FULL_ID.findall(txt))
    for f in (ROOT/'dist/js').glob('*.js'):
        if f.name.startswith('ciudad-') or f.name=='atlas-packed.js':continue
        collect('manual',f.read_text(encoding='utf-8-sig'))
    for f in [*DATA.glob('*-context.json*'),*DATA.glob('*-catalog.json'),
              *DATA.glob('*-plan.json*'),*DATA.glob('archaeology-*.json'),
              *DATA.glob('glorieta-buildings.json'),*DATA.glob('landmarks.json'),
              *[DATA/(x+'.json') for x in ('port-garden','port-industrial','port-workers','coast-grau','coast-pier')]]:
        collect('visit',json.dumps(load(f),separators=(',',':')))
    for f in (TERRITORY/'building-fabric').glob('*.bin'):
        for rows in load(f).values():
            groups.setdefault('previous',set()).update(r[0] for r in rows if r and len(r)>3 and r[3] is not None)
    all_reserved=set.union(*groups.values())
    save(QA/'reservas.json',{n:sorted(q) for n,q in groups.items()})
    return all_reserved

def split(x,z):
    # Adjacent echoes within one 65 cm tile stay on the same side of each check.
    ix=np.floor(x/.65).astype(np.int64)
    iz=np.floor(z/.65).astype(np.int64)
    h=((ix*73856093)^(iz*19349663)^49261)&0xffffffff
    h=((h^(h>>16))*2246822519)&0xffffffff
    h=(h^(h>>13))%10
    return (h>=6).astype(np.int8)+(h>=8).astype(np.int8)

def data_for(foot):
    # At 10 cm polygon sampling a 40 cm inset also avoids eave returns on
    # the cadastral divider. Use a little more distance on very large roofs.
    indent=.55 if foot.area>350 else .4
    inner=shapely.buffer(foot,-indent,quad_segs=2)
    if inner.is_empty or inner.area<6:return None
    pts=select(inner.bounds)
    if len(pts)<32:return None
    x,z=pts['x']*.001,pts['z']*.001
    inside=shapely.contains_xy(inner,x,z)&(pts['echo']%16==1)
    if inside.sum()<32:return None
    pts=pts[inside];x=x[inside];z=z[inside]
    return np.column_stack((x,z)),pts['y']*.001,split(x,z),inner,pts

def robust_fit(design,values,steps=6,initial=None):
    """IRLS on a few coefficients. Outlying chimneys must not set a ridge."""
    x=design
    beta=initial if initial is not None else np.linalg.lstsq(x,values,rcond=None)[0]
    for j in range(steps):
        e=np.abs(x@beta-values)
        scale=max(.115,min(.72,2.4*np.median(e)))
        w=1/(1+(e/scale)**2)**1.5
        a=x.T*w
        try:new=np.linalg.solve(a@x,a@values)
        except np.linalg.LinAlgError:return None
        if not np.all(np.isfinite(new)):return None
        if np.max(np.abs(new-beta))<.0002:return new
        beta=new
    return beta

def predict(model,q):
    kind,top,a,b,d=model
    if kind=='F':return np.full(len(q),top)
    v=a*q[:,0]+b*q[:,1]+d
    return top-v.__abs__() if kind=='G' else top+v

def robust_error(err):
    e=np.abs(err)
    return float(.55*np.median(e)+.45*np.mean(np.minimum(e,.65)))

def directions(ring):
    edge=np.roll(ring,-1,axis=0)-ring
    lens=np.hypot(*edge.T)
    angles=[]
    for i in np.argsort(-lens):
        if lens[i]<2:break
        v=edge[i]/lens[i]
        if all(abs(float(v@k))<.987 for k in angles):
            angles.append(v)
            w=np.array([-v[1],v[0]])
            if all(abs(float(w@k))<.987 for k in angles):angles.append(w)
        if len(angles)>=4:break
    return np.stack(angles) if angles else np.eye(2)

def gable(q,y,ring):
    # Initialise the fold from the longest footprint edges. Refine both
    # orientation and crest offset in the points' least-squares metric.
    ns=directions(ring)
    q0=q;y0=y
    if len(y)>300:
        ids=np.linspace(0,len(y)-1,300).astype(int);q0=q[ids];y0=y[ids]
    u=q0@ns.T
    lo=u.min(axis=0);hi=u.max(axis=0)
    steps=np.arange(.23,.81,.07)
    centers=lo+(hi-lo)*steps[:,None]
    t=np.abs(u[:,None,:]-centers[None,:,:]).reshape(len(u),-1)
    meds=np.median(y0);yy=np.clip(y0,meds-2,meds+2)
    means=t.mean(axis=0);dt=t-means
    k=-(dt.T@(yy-yy.mean()))/np.maximum(np.einsum('ij,ij->j',dt,dt),.01)
    k=np.clip(k,.085,.65)
    a=yy.mean()+means*k
    score=np.mean(np.minimum(.65,np.abs(a-t*k-y0[:,None])),axis=0)
    j=int(np.argmin(score));n=ns[j%len(ns)]
    p=np.array([a[j],k[j]*n[0],k[j]*n[1],-k[j]*centers.ravel()[j]])
    q1=np.column_stack((q,np.ones(len(y))))
    for _ in range(9):
        v=q1@p[1:]
        if min(np.sum(v<0),np.sum(v>=0))<max(9,.16*len(v)):return None
        m=np.empty((len(y),4))
        m[:,0]=1;m[:,1:]=q1*np.where(v<0,1.,-1.)[:,None]
        new=robust_fit(m,y,1,p)
        if new is None:return None
        delta=np.max(np.abs(new-p));p=new
        if delta<.00015:break
    slope=math.hypot(*p[1:3])
    if not .11<=slope<=.67:return None
    v=q1@p[1:]
    if min(-v.min(),v.max())<.24:return None
    if min(np.sum(v<0),np.sum(v>=0))<max(9,.16*len(v)):return None
    return ['G',*map(float,p)]

def candidate(q,y,ring):
    median=np.median(y)
    horizontal=['F',float(median),0.,0.,0.]
    e0=robust_error(median-y)
    if e0<.08:return horizontal
    plane=robust_fit(np.column_stack((np.ones(len(y)),q)),y)
    best=horizontal;loss=e0
    if plane is not None and .04<=math.hypot(*plane[1:])<=.65:
        linear=['P',*map(float,plane),0.]
        e1=robust_error(predict(linear,q)-y)+.027
        if e1<loss and np.ptp(predict(linear,ring))>.23:best=linear;loss=e1
    if loss>=.086 and len(y)>=38:
        ridge=gable(q,y,ring)
        if ridge is not None:
            e2=robust_error(predict(ridge,q)-y)+.049
            if e2<loss:best=ridge
    return best

def baseline(triangles,points):
    """Height of the unmodified worker's tessellated roof at observation XY."""
    tris=np.asarray(triangles)
    h=np.full(len(points),np.nan)
    if not len(tris):return h
    if np.ptp(tris[:,:,2])<.0001:return np.full(len(points),tris[0,0,2])
    for tri in tris:
        a,b,c=tri;u=b-a;v=c-a
        det=u[0]*v[1]-u[1]*v[0]
        if abs(det)<.00001:continue
        dx=points[:,0]-a[0];dz=points[:,1]-a[1]
        l=(dx*v[1]-dz*v[0])/det;m=(u[0]*dz-u[1]*dx)/det
        ok=(l>=-1e-5)&(m>=-1e-5)&(l+m<1.00001)
        h[ok]=a[2]+u[2]*l[ok]+v[2]*m[ok]
    return h


def quantize(model,origin):
    # cm for plan and height, 0.0001 radians for the normal, 0.0001 m/m.
    # This packing precision does not describe survey accuracy.
    kind,top,a,b,d=model
    x,z=origin
    row=[round(x*100),round(z*100),round(top*100)]
    if kind!='F':
        slope=math.hypot(a,b)
        row.extend([round(math.atan2(b,a)*10000),round(slope*10000)])
        if kind=='G':row.append(round(-d/slope*100))
    return row

def unpack(row):
    x,z,top=row[:3]
    if len(row)>3:
        theta,slope=row[3]*.0001,row[4]*.0001
        a,b=math.cos(theta)*slope,math.sin(theta)*slope
        model=['P',top*.01,a,b,0.]
        if len(row)>5:model=['G',top*.01,a,b,-.01*row[5]*slope]
    else:model=['F',top*.01,0.,0.,0.]
    return model,np.array((x*.01,z*.01))

def outline_metrics(xy):
    # A stable two-axis coverage test also applies to oblique sheds.
    centered=xy-xy.mean(axis=0)
    return np.linalg.eigvalsh((centered.T@centered)/len(xy))

def residuals(delta):
    a=np.abs(delta)
    return [len(a),round(float(a@a),6),round(float(a.sum()),6),
            round(float(np.median(a)),4),round(float(np.quantile(a,.9)),4),
            round(float(np.min(delta)),4),round(float(np.max(delta)),4)]

def solve_one(b,stock,centres):
    if not b.get('rings') or stock.get('cover')=='measured' or not stock.get('top'):return 'anterior'
    if not NO_MATCH.match(b['id']):return 'osm'
    if b['usage'] not in ('residential','industrial','agriculture','retail','office','publicServices','detached'):return 'uso'
    rings=b['rings']
    foot=Polygon(rings[0],rings[1:])
    if not foot.is_valid or foot.area<10 or foot.area>34000:return 'huella'
    x0,z0,x1,z1=foot.bounds
    origin=np.round([(x0+x1)*.5,(z0+z1)*.5],2)
    tile=grid_name(math.floor(origin[0]/1000),math.floor(origin[1]/1000))
    if tile not in centres:return 'sin_hoja'
    ring=np.asarray(rings[0],dtype=np.float64)-origin
    obs=data_for(foot)
    if obs is None:return 'sin_muestras'
    qs,ys,part,inner,pts=obs
    # Require spatially distributed building echoes in the footprint.
    train=part==0;gate=part==1;test=part==2
    if train.sum()<20 or gate.sum()<6 or test.sum()<5:return 'escasa_reserva'
    if train.sum()<1.15*inner.area:return 'densidad'
    q=qs[train]-origin;y=ys[train]
    if outline_metrics(q)[0]<.12:return 'estrecha'
    extent=inner.bounds
    if np.min(np.ptp(q,axis=0)/(np.array(extent[2:])-extent[:2]))<.68:return 'cobertura'
    # Prevent a small, well-sampled wing from prescribing the rest of an L.
    fit_hull=shapely.convex_hull(shapely.multipoints(q))
    if fit_hull.area<.54*inner.convex_hull.area:return 'dispersion'
    best=candidate(q,y,ring)
    row=quantize(best,origin);best,base=unpack(row)
    er=predict(best,q)-y
    limit=.24 if best[0]=='F' else .22
    if np.median(np.abs(er))>limit*.58 or np.mean(np.abs(er)<limit)<.77:return 'heterogenea'
    if best[0]=='G':
        v=(qs[gate]-base)@best[2:4]+best[4]
        if min(np.sum(v<0),np.sum(v>=0))<2:return 'faldon'
    vz=predict(best,ring)
    peak=best[1] if best[0]=='G' else vz.max()
    eave=vz.min()
    if eave<max(stock['high']+1.24,stock['floor']+1.95):return 'terreno'
    # Cadastral levels are a sanity check, never the driving height source.
    levels=b.get('levels') or 0
    dh=peak-stock['roof']
    if abs(dh)>min(8,max(3.9,b.get('height',4)*.43)):return 'salto'
    if (b['usage']=='residential' and levels and
        eave-stock['floor']<2.10*levels-.65 and dh<-.45):return 'plantas'
    prev=baseline(stock['top'],qs)
    if not np.all(np.isfinite(prev)):return 'triangulacion'
    # Screen on the second sample, without using any held-out elevations.
    was=prev-ys
    now=predict(best,qs-base)-ys
    oldv=was[gate];newv=now[gate]
    newabs=np.abs(newv)
    if np.mean(newabs<.29)<.74 or np.median(newabs)>.16:return 'dispersa'
    if robust_error(oldv)-robust_error(newv)<.105:return 'ya_coincide'
    if np.mean(newv**2)>.93*np.mean(oldv**2):return 'rms'
    if np.median(np.abs(was[train]))-np.median(np.abs(er))<.095:return 'sin_mejora'
    # Store only summaries for the audit. Validation C never selects a model.
    return dict(tile=tile,id=b['id'],xy=origin.tolist(),area=round(foot.area,2),
                holes=len(rings)-1,model=row,kind=best[0],heightSource=b.get('heightSource'),
                usage=b['usage'],levels=levels,n=len(ys),floor=round(stock['floor'],3),
                high=round(stock['high'],3),before=round(stock['roof'],3),
                peak=round(float(peak),3),eave=round(float(eave),3),
                lines=[int(v) for v in np.unique(pts['s'])],
                fit=residuals(er),check=residuals(newv),original=residuals(was[test]),
                final=residuals(now[test]))

def process(key):
    reserved=reservations()
    centres=set(sources())
    old=load(QA/'inicial'/(key+'.json.gz'))
    records=load(TERRITORY/'b'/(key+'.json'))['buildings']
    assert len(records)==len(old)
    by_reason={};accepted=[]
    for b,stock in zip(records,old):
        assert b['id']==stock['id']
        if b['id'] in reserved:result='protegida'
        else:result=solve_one(b,stock,centres)
        if isinstance(result,dict):accepted.append(result)
        else:by_reason.setdefault(result,[]).append(b['id'])
    save(OUT/(key+'.json'),dict(sector=key,total=len(old),split=SPLIT,rejected=by_reason,rows=accepted))
    return key,len(old),len(accepted),dict(Counter(r['kind'] for r in accepted))

@lru_cache(maxsize=1)
def reservations():
    return set.union(*(set(v) for v in load(QA/'reservas.json').values()))

def report():
    rows=[];reasons=Counter()
    for f in sorted(OUT.glob('*.json')):
        doc=load(f);rows+=doc['rows'];reasons.update({k:len(v) for k,v in doc['rejected'].items()})
    if not rows:return print('No models')
    print('Accepted',len(rows),'reasons',reasons)
    print('Per tile',Counter(r['tile'] for r in rows))
    for k in ('F','P','G','all'):
        rs=[r for r in rows if r['kind']==k or k=='all']
        if not rs:continue
        print(k,len(rs),'parts. Smaller individual test RMS on',sum(r['original'][1]>r['final'][1] for r in rs))
        for t in ('original','final'):
            v=np.array([r[t] for r in rs])
            print(t,'samples',int(v[:,0].sum()),'RMSE',round(np.sqrt(v[:,1].sum()/v[:,0].sum()),3),
                  'MAE',round(v[:,2].sum()/v[:,0].sum(),3),'median of medians',round(np.median(v[:,3]),3))

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('sectors',nargs='*')
    cli.add_argument('--processes',type=int,default=3)
    cli.add_argument('--report',action='store_true')
    args=cli.parse_args()
    if not args.report:
        reserved=protected()
        print('Protected',len(reserved))
        keys=args.sectors or [f.name.split('.')[0] for f in sorted((QA/'inicial').glob('*.json.gz'),key=lambda f:-f.stat().st_size)]
        if len(keys)==1:print(process(keys[0]))
        else:
            with ProcessPoolExecutor(max_workers=args.processes) as executor:
                for r in executor.map(process,keys):print(*r,flush=True)
    report()
