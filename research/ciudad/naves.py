"""Survey secondary buildings, warehouse roofs and repeated pitches from class 6.
Use a disjoint spatial split for model fitting, acceptance and final error reporting.
"""
from ajuste import *
WARE=QA/'naves'
TAGS={'industrial','retail','agriculture','publicServices','office'}

def cases(sector):
    previous=load(OUT/(sector+'.json'))
    reason={uid:k for k,items in previous['rejected'].items() for uid in items}
    records={r['id']:r for r in load(QA/'inicial'/(sector+'.json.gz'))}
    for b in load(TERRITORY/'b'/(sector+'.json'))['buildings']:
        uid=b['id'];stock=records.get(uid)
        if uid not in reason or not stock or not NO_MATCH.match(uid):continue
        if reason[uid] in ('protegida','osm','anterior','sin_hoja'):continue
        if stock.get('cover')=='measured' or not stock.get('top') or uid in reservations():continue
        if not b.get('rings') or b.get('usage') not in TAGS:continue
        rings=b['rings']
        foot=Polygon(rings[0],rings[1:])
        if not foot.is_valid or foot.area<120 or foot.area>90000:continue
        x0,z0,x1,z1=foot.bounds
        origin=np.round([(x0+x1)*.5,(z0+z1)*.5],2)
        tile=grid_name(math.floor(origin[0]/1000),math.floor(origin[1]/1000))
        if tile not in sources():continue
        meta=dict(id=uid,sector=sector,rejected=reason[uid],tile=tile,area=round(foot.area,2),
                 use=b['usage'],levels=b.get('levels'),heightSource=b.get('heightSource'),base=round(stock['floor'],2),
                 before=round(stock['roof'],2),cover=stock['cover'],high=round(stock['high'],2),xy=origin.tolist(),
                 holes=len(rings)-1,style=stock['style'])
        yield meta,b,stock,foot

def describe(task):
    sector=task
    rows=[]
    for meta,b,stock,foot in cases(sector):
        obs=data_for(foot)
        if obs is None:continue
        pairs,y,part,inner,pts=obs
        train=part==0;q=pairs[train]-meta['xy'];y=y[train]
        if len(y)<65:continue
        basis=directions(np.array(b['rings'][0])-meta['xy'])[:2]
        uv=q@basis.T
        spans=np.ptp(uv,axis=0)
        ratios=spans/np.maximum(np.ptp((np.asarray(b['rings'][0])-meta['xy'])@basis.T,axis=0),.1)
        full=np.sum(train)/inner.area>1.10 and min(ratios)>.86
        summary=dict(n=len(y),density=round(float(len(y)/inner.area),2),coverage=ratios.round(2).tolist(),
                     quantiles=np.quantile(y,[.05,.25,.5,.75,.95]).round(2).tolist(),size=spans.round(1).tolist(),
                     full=bool(full),basis=basis.round(5).tolist())
        rows.append(dict(**meta,**summary))
    return rows

def sample(uid):
    rows=load(WARE/'candidatas.json')
    sm=next(q for q in rows if q['id']==uid or q['id'].startswith('cat-'+uid))
    for meta,b,stock,foot in cases(sm['sector']):
        if meta['id']!=sm['id']:continue
        q,y,s,inner,pts=data_for(foot)
        return sm,q[s==0]-sm['xy'],y[s==0],pts[s==0],b,stock,foot

def strips(uid,step=2.):
    sm,q,y,p,b,stock,foot=sample(uid)
    print(sm['id'],sm['size'],sm['basis'][0],sm['base'],sm['before'])
    for nd in sm['basis']:
        x=q@np.array(nd)
        idx=((x-x.min())/step).astype(int);n=idx.max()
        print('u',round(x.min(),1),[round(float(np.median(y[idx==j])),2) if np.any(idx==j) else None for j in range(n+1)][:160])

if __name__=='__main__':
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument('--processes',type=int,default=3)
    args.add_argument('--inspect',nargs='*')
    args.add_argument('--step',type=float,default=3.)
    opts=args.parse_args()
    if opts.inspect:
        for uid in opts.inspect:strips(uid,opts.step)
    else:
        sectors=[f.stem for f in sorted(OUT.glob('*.json'))]
        with ProcessPoolExecutor(max_workers=opts.processes) as pool:
            rows=[p for seq in pool.map(describe,sectors,chunksize=2) for p in seq]
        rows=sorted(rows,key=lambda r:-r['area'])
        save(WARE/'candidatas.json',rows)
        valid=[q for q in rows if q['full']]
        print(len(rows),len(valid),round(sum(q['area'] for q in valid)),Counter(q['rejected'] for q in valid))
