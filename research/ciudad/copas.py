"""Recover narrower urban tree crowns from independently checked CNIG returns.
Coordinates are in metres with +Z south, height above local class 2 ground.
A record denotes a canopy group. It cannot certify a species or exact trunk.
"""
from pavimentos import *
from scipy.spatial import cKDTree
from scipy.ndimage import maximum_filter,gaussian_filter,distance_transform_edt
from shapely import contains_xy

CROWNS=QA/'copas'
STEP=.5
PAD=14.
ZONE=500
def cell(i,j):
    x=i*ZONE;z=j*ZONE
    return (x,z,x+ZONE,z+ZONE)

def ground_estimate(points,x0,z0,width,X,Z):
    """Use mean ground elevation in 2 m bins and limit extrapolation to 8 m."""
    step=2.
    n=int(math.ceil(width/step))
    gx=np.clip(((points['x']*.001-x0)/step).astype(int),0,n-1)
    gz=np.clip(((points['z']*.001-z0)/step).astype(int),0,n-1)
    ids=gz*n+gx
    count=np.bincount(ids,minlength=n*n).reshape(n,n)
    values=np.bincount(ids,weights=points['y']*.001,minlength=n*n).reshape(n,n)
    values/=np.maximum(1,count)
    missing=count<2
    distance,indices=distance_transform_edt(missing,return_indices=True)
    values=values[tuple(indices)]
    smooth=gaussian_filter(values,.69)
    ix=np.clip(((X-x0)/step).astype(int),0,n-1)
    iz=np.clip(((Z-z0)/step).astype(int),0,n-1)
    return smooth[iz,ix],distance[iz,ix]*step

def cloud(bounds):
    points=select(bounds,(2,5))
    high=points[points['c']==5]
    if len(high)<50:return None
    x,z=high['x']*.001,high['z']*.001
    g=points[points['c']==2]
    if len(g)<20:return None
    surface,uncertainty=ground_estimate(g,bounds[0],bounds[1],bounds[2]-bounds[0],x,z)
    height=high['y']*.001-surface
    valid=(height>2.05)&(height<31.)&(uncertainty<=8)&(high['echo']%16==1)
    if valid.sum()<40:return None
    x=x[valid];z=z[valid];height=height[valid];high=high[valid]
    color=high['rgbn'].astype(float)
    ir=color[:,3];red=color[:,0]
    ndvi=np.where(ir+red>=20,(ir-red)/np.maximum(1,ir+red),np.nan)
    echoes=high['echo']//16
    q=np.column_stack((x,z))
    return q,height,ndvi,echoes,split(x,z),color

def seeds(q,y,part,x0,z0,width):
    """Maxima in a smoothed canopy model built only from the training cells."""
    n=round(width/STEP)
    m=part==0;xy=q[m];v=y[m]
    ix=np.clip(((xy[:,0]-x0)/STEP).astype(int),0,n-1)
    iz=np.clip(((xy[:,1]-z0)/STEP).astype(int),0,n-1)
    bins=iz*n+ix
    top=np.zeros(n*n,dtype=np.float32)
    np.maximum.at(top,bins,v)
    h=gaussian_filter(top.reshape(n,n),1.82)
    peaks=(h==maximum_filter(h,size=11,mode='nearest'))&(h>1.0)
    z,x=np.nonzero(peaks)
    return np.column_stack((x0+(x+.5)*STEP,z0+(z+.5)*STEP))

def quantile(v,u):
    n=len(v)
    i=min(n-1,int((n-1)*u+.5))
    return float(np.partition(v,i)[i])

def vegetation(ndvi,echo):
    signal=ndvi[np.isfinite(ndvi)]
    return [int(len(signal)),round(quantile(signal,.5),3) if len(signal) else None,
            round(quantile(signal,.76),3) if len(signal) else None,round(float(np.mean(echo>=2)),3)]

def forest(i,j):
    xmin,zmin,xmax,zmax=cell(i,j)
    x0,z0=xmin-PAD,zmin-PAD;width=ZONE+2*PAD
    a=cloud((x0,z0,x0+width,z0+width))
    if not a:return []
    q,y,ndvi,echo,part,color=a
    train=part==0
    proposed=seeds(q,y,part,x0,z0,width)
    if len(proposed)==0:return []
    nearby=cKDTree(q)
    outputs=[]
    for p in proposed:
        if p[0]<xmin-4 or p[0]>xmax+4 or p[1]<zmin-4 or p[1]>zmax+4:continue
        hit=np.asarray(nearby.query_ball_point(p,2.1),dtype=int)
        local=hit[train[hit]]
        if len(local)<9:continue
        initial=quantile(y[local],.88)
        if initial<3.12:continue
        radius=min(4.5,max(1.95,initial*.205+1.23))
        neighbors=np.asarray(nearby.query_ball_point(p,1.52*radius),dtype=int)
        src=neighbors[train[neighbors]]
        for k in range(2):
            distance=np.linalg.norm(q[src]-p,axis=1)
            use=(distance<radius)&(y[src]>max(2.4,initial*.42))
            idx=src[use]
            if len(idx)<10:break
            w=(np.minimum(initial,y[idx])/initial)**2*np.maximum(.04,1-(distance[use]/radius)**2)
            p=np.average(q[idx],axis=0,weights=w)
        if len(idx)<10 or not (xmin<=p[0]<xmax and zmin<=p[1]<zmax):continue
        v=y[idx];q95=quantile(v,.95);q10=quantile(v,.10)
        if q95<3.3 or q95-q10<.86:continue
        signal=vegetation(ndvi[idx],echo[idx])
        size,median,green,scatter=signal
        if size<6 or green<.185 or scatter<.28 or (median<.075 and green<.295):continue
        diff=q[idx]-p
        d=np.linalg.norm(diff,axis=1)
        radius90=quantile(d,.90)
        if radius90<.99:continue
        cov=np.cov(diff,rowvar=False)
        eig=np.linalg.eigvalsh(cov)
        if eig[0]<.16 or eig[0]<eig[1]*.135:continue
        if len(set((diff[:,0]>0).astype(int)*2+(diff[:,1]>0).astype(int)))<4:continue
        dist=np.linalg.norm(q[neighbors]-p,axis=1)
        gate=neighbors[(part[neighbors]==1)&(dist<radius)&(y[neighbors]>.32*q95)]
        if len(gate)<4:continue
        valid=vegetation(ndvi[gate],echo[gate])
        if valid[3]<.19 or valid[0]<2 or valid[2]<.095:continue
        qb=quantile(y[gate],.90)
        if abs(qb-q95)>max(1.55,.29*q95):continue
        test=neighbors[(part[neighbors]==2)&(dist<radius)]
        qtest=quantile(y[test],.90) if len(test)>=4 else None
        rgb=color[idx]
        colors=rgb[(rgb[:,0]+rgb[:,3])>=20]
        tone=np.median(colors[:,:3],axis=0)
        outputs.append({'x':round(float(p[0]),2),'z':round(float(p[1]),2),'h':round(q95,2),
           'r':round(min(radius90*1.14,.48*q95+.34),2),'a':len(idx),'b':len(gate),'c':len(test),
           'echo':signal[3],'ndvi':signal[:3],'rgb':np.rint(tone).astype(int).tolist(),
           'bh':round(qb,2),'ch':round(qtest,2) if qtest is not None else None})
    return outputs


def index(task):
    i,j,refresh=task
    path=CROWNS/'candidatas'/f'{i}_{j}.json'
    if refresh or not path.is_file():
        save(path,forest(i,j))
    return load(path)

def baseline(region):
    points=[(p,r) for p,k,r,height in crowns(region)]
    # Retain exact locations of existing avenue trees and shrubs, even where
    # these were planted between the canopy model and the LiDAR acquisition.
    plan=load(TERRITORY/'streets'/(region+'.bin'))
    radius={'plane':3.3,'palm':2.7,'pine':3.3,'phoenix':2.9,'small':1.9,'islandTree':2.3,
            'parasolTree':2.6,'hedge':1,'roundBush':1.1,'low':1.1,'myrtle':1.3,'yucca':1.25}
    for key,(_,items,*_) in plan['tiles'].items():
        x,z=np.array(list(map(int,key.split('_'))))*plan['step']
        for k,dx,dz,*_ in items:
            r=radius.get(plan['items'][k])
            if r:points.append((Point(x+.01*dx,z+.01*dz),r))
    if region=='sagunto':
        points.extend((Point(x,z),2.8) for x,z in [(3113.75,-983.75),(3154,-981.25),(3439.17,-781.56),(3445.78,-778.34)])
    if region=='puerto':points.append((Point(8295.75,1300.75),3.7))
    return points

def pavement(region):
    primary=load(TERRITORY/'streets'/(region+'.bin'))
    # Read the base sidewalk pass. Re-cutting a diagonal hole changes the
    # centimetre-snapped ring, which can move a clearance across the threshold.
    # Output with the new tree openings always goes to a different directory.
    survey=load(OUT/('calles-'+region+'.bin'))
    blocked=[];walk=[]
    for base,d in [(True,primary),(False,survey)]:
        for key,data in d['tiles'].items():
            offset=np.array(list(map(int,key.split('_'))))*d['step']
            for slot,angle,*rings in data[0] if base else data:
                tag=d['layers'][slot]
                if tag in ('garden','shingle','dust') or (base and tag=='earth'):continue
                vertices=[np.asarray(r).reshape((-1,2))*.01+offset for r in rings]
                g=Polygon(vertices[0],vertices[1:])
                if not g.is_valid:g=g.buffer(0)
                if not base and tag in ('slab','cream','apricot','earth'):walk.append(g)
                else:blocked.append(g)
    # Include existing square tree pits in the supporting sidewalk envelope.
    return Store(blocked),Store(pieces(union(walk)))

def keep(region,candidates):
    roads,objects,others,rails=mapped(region)
    lines=[];widths=[];paths=[]
    for r in {**roads,**others}.values():
        line=LineString(r['points'])
        if r['car'] and not r['bridge']:
            lines.append(line);widths.append(max(1.62,r['width']*.45))
        elif r.get('foot') or r['kind']=='cycleway':paths.append(line)
    axes=STRtree(lines)
    route=Store(paths)
    railroad=Store(rails)
    walls=Store(buildings(region))
    locked=Store(reserves(region))
    old=baseline(region)
    canopy=STRtree([p for p,r in old])
    blocked,walks=pavement(region)
    area=box(*BOUNDS[region])
    histogram=Counter()
    chosen=[];bins=defaultdict(list)
    def near(store,p):
        idx=store.tree.nearest(p)
        return p.distance(store.tree.geometries[idx]) if idx is not None else math.inf
    def select_record(row):
        h=row['h'];r=row['r']
        if row['a']<15 or row['b']<5 or row['echo']<.38:return 'weak'
        x=round(row['x'],1);z=round(row['z'],1);p=Point(x,z)
        if not area.contains(p):return 'outside'
        envelope=near(locked,p)
        if envelope<5:return 'reserved'
        f=near(walls,p)
        if f<1.96:return 'building'
        # Cropped leaf quads can reach 3.294 m horizontally on the 2.55 m
        # reference model. Leave enough clearance for the full rotating crown
        # and a small movement allowance, even before testing texture alpha.
        r=min(r,f-.65,(f-.10)/1.31,(envelope-.10)/1.31)
        road=axes.nearest(p)
        d=p.distance(axes.geometries[road]);half=widths[road]
        if d>24 or (d>15.5 and f>24):return 'remote'
        if d<half+.54:return 'road'
        # Keep low foliage outside the traffic envelope. A tall crown may
        # overhang the shoulder, but never assign a stem to a traffic lane.
        r=min(r,d-half+(.50 if h>8.5 else .05))
        if r<1.27 or r<h*.11:return 'narrow'
        if near(blocked,p)<.48 or near(route,p)<.75 or near(railroad,p)<3:return 'paved'
        for idx in canopy.query(p.buffer(10.,quad_segs=2)):
            o,existing=old[idx]
            if p.distance(o)<max(3.2,.89*(row['r']+existing)+.28):return 'existing'
        a,b=math.floor(x/10),math.floor(z/10)
        for i in range(a-1,a+2):
            for j in range(b-1,b+2):
                for other in bins[i,j]:
                    # Check duplicate peaks against the observed radii before
                    # clipping foliage to lane and facade clearances.
                    if math.hypot(x-other['x'],z-other['z'])<max(3.4,.93*(row['r']+other['observedRadius'])+.28):return 'close'
        hits=walks.hit(p)
        on_walk=bool(len(hits))
        if on_walk and max(p.distance(g.boundary) for g in hits)<.65:return 'pit'
        if not on_walk and near(walks,p)<.22:return 'edge'
        datum={**row,'x':x,'z':z,'observedRadius':row['r'],'r':math.floor(r*10)/10,'h':round(h,1),
               'footway':on_walk,'wall':round(f,2),'road':round(d,2),'region':region}
        bins[a,b].append(datum)
        chosen.append(datum)
        return 'accepted'
    def score(p):return p['h']*(.66+.3*p['echo'])*min(1.2,p['a']/35)
    for row in sorted(candidates,key=score,reverse=True):
        histogram[select_record(row)]+=1
    chosen=sorted(chosen,key=lambda r:(round(r['x']//500),round(r['z']//500),r['x'],r['z']))
    save(CROWNS/(region+'.json'),chosen)
    tested=[p for p in chosen if p['ch'] is not None]
    errors=np.asarray([abs(p['ch']-p['h']) for p in tested])
    print(region,dict(histogram),'walking',sum(q['footway'] for q in chosen),'controls',len(tested),
          'height median/90',np.round(np.quantile(errors,[.5,.9]),2) if len(errors) else [],flush=True)
    return chosen

def pack(dist=False):
    rows=[];report={}
    for region in BOUNDS:
        path=CROWNS/(region+'.json')
        if not path.exists():continue
        obs=load(path)
        report[region]={'n':len(obs),'pits':sum(r['footway'] for r in obs)}
        for p in obs:
            # Compact coordinates in decimetres and a bounded green luminance.
            rows.append([round(p['x']*10),round(p['z']*10),round(p['h']*10),round(p['r']*10),
                         min(150,max(47,p['rgb'][1]))])
    target=CROWNS/'arbolado.bin'
    raw=json.dumps({'v':1,'q':10,'rows':rows},separators=(',',':')).encode('utf-8')
    target.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
    save(CROWNS/'informe.json',{'areas':report,'records':len(rows),'bytes':target.stat().st_size,
                               'sha256':digest(target)},2)
    print(len(rows),target.stat().st_size)
    if dist:
        assert len(report)==len(BOUNDS)
        (ASSET/target.name).write_bytes(target.read_bytes())

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('region',nargs='*')
    cli.add_argument('--processes',type=int,default=3)
    cli.add_argument('--rebuild',action='store_true')
    cli.add_argument('--dist',action='store_true')
    args=cli.parse_args()
    for region in args.region or BOUNDS:
        selected=[(i,j,args.rebuild) for i,j in grid(BOUNDS[region],ZONE) if grid_name(i//2,j//2) in sources()]
        print(region,len(selected),'sectors',flush=True)
        if args.processes==1:candidates=[q for t in selected for q in index(t)]
        else:
            with ProcessPoolExecutor(max_workers=args.processes) as pool:
                candidates=[q for seq in pool.map(index,selected,chunksize=2) for q in seq]
        keep(region,candidates)
    pack(args.dist)
