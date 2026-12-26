"""Conservative 5 m regional corrections inside the Palancia mouth.
Reference frame, bin centres and quantisation match the actual shipped DTM.
All dry paths, nearby buildings, the ford and the seasonal water remain masked.
"""
from desembocadura import *
from ajuste import split
from functools import lru_cache
X0,Z0,X1,Z1=9000,-320,9850,540
STEP=5
NX=(X1-X0)//STEP+1;NZ=(Z1-Z0)//STEP+1
YX=np.stack(np.meshgrid(np.arange(X0,X1+1,STEP),np.arange(Z0,Z1+1,STEP)),axis=-1).astype(float)
SCOPE=box(X0,Z0,X1,Z1)
FORD={121237228,1340572969,1149181246,1149181244}
def union(all_):
    clean=[shapely.make_valid(p) for p in all_ if not p.is_empty]
    return shapely.union_all(clean)
@lru_cache(maxsize=1)
def masks():
    areas=landscape()
    domain=union([p for k,p in areas.items() if not k.startswith('palancia-laguna')]).intersection(SCOPE)
    wet=[areas['palancia-laguna-sur']]
    for p in load(TERRITORY/'world.json')['water']:
        g=Polygon(p['outer'])
        if g.intersects(SCOPE):wet.append(g)
    for p in load(ROOT/'dist/assets/data/palancia-water.json')['surfaces']:
        g=poly(p['outer'])
        if g.intersects(SCOPE):wet.append(g)
    ford=[];roads=[];buildings=[]
    for i in [8,9]:
        for j in [-1,0]:
            f=TERRITORY.parent/'network'/f'{i}_{j}.json'
            if not f.is_file():continue
            for q in load(f)['roads']:
                line=LineString(q['points'])
                if not SCOPE.intersects(line):continue
                crossing=q['osm'] in FORD
                w=max(q.get('width',0)*.5,4.76 if crossing else 2.45 if q.get('foot') else 3.2)
                roads.append(line.buffer(w,quad_segs=3))
                if crossing:ford.append(line.buffer(4.80,quad_segs=4))
    atlas=load(ROOT/'dist/assets/data/palancia-cartography.json.gz')
    for q in atlas['roads']:
        line=LineString(np.column_stack(local(*np.asarray(q['coordinates']).T)))
        if not SCOPE.intersects(line):continue
        crossing=int(q.get('osmId') or 0) in FORD
        width=4.8 if crossing else 2.3 if q['kind'] in ('footway','path','cycleway','pedestrian','steps') else 3.4 if q['kind']=='track' else 6
        roads.append(line.buffer(width,quad_segs=3))
    for i in range(17,21):
        for j in range(-2,3):
            f=TERRITORY/'b'/f'{i}_{j}.json'
            if not f.is_file():continue
            for b in load(f)['buildings']:
                g=Polygon(b['rings'][0])
                if SCOPE.intersects(g):buildings.append(g)
    return dict(domain=domain,roads=union(roads),ford=union(ford),water=union(wet),buildings=union(buildings))
def usable(dist=0):
    m=masks()
    active=m['domain'].buffer(-dist,quad_segs=4)
    for k,width in (('water',2.4),('buildings',4.),('roads',.07),('ford',1.3)):
        active=active.difference(m[k].buffer(dist+width,quad_segs=4))
    return active
def raster(region):
    index=next(q for q in load(TERRITORY/'atlas-relief/index.json') if q['region']==region)
    assert index['unit']==.1 and index['spacing']==STEP
    raw=gzip.decompress((TERRITORY/index['file']).read_bytes())
    all_=np.frombuffer(raw,dtype='<i2').reshape((index['height'],index['width'])).cumsum(axis=1).astype('<i2')
    x,z=index['bounds'][:2]
    dx=(X0-x)//STEP;dz=(Z0-z)//STEP
    assert x+STEP*dx==X0 and z+STEP*dz==Z0
    return all_[dz:dz+NZ,dx:dx+NX].astype(float)*.1
def shape_value(height,points):
    idx=(points-[X0,Z0])/STEP
    a,b=np.floor(idx).astype(int).T
    a=np.clip(a,0,NX-2);b=np.clip(b,0,NZ-2)
    u=idx[:,0]-a;v=idx[:,1]-b
    return np.where(u+v<=1,height[b,a]*(1-u-v)+height[b,a+1]*u+height[b+1,a]*v,
                         height[b+1,a+1]*(u+v-1)+height[b+1,a]*(1-u)+height[b,a+1]*(1-v))
def rounded(arr):return np.round(arr,4).tolist()
def sampled_ground():
    pts=select((X0,Z0,X1,Z1),(2,))
    x,z,y=pts['x']*.001,pts['z']*.001,pts['y']*.001
    inside=shapely.contains_xy(masks()['domain'],x,z)
    return np.column_stack((x[inside],z[inside])),y[inside],split(x[inside],z[inside])
def local_median(src,values,points,n):
    distance,index=cKDTree(src).query(points,k=n,distance_upper_bound=4.4,workers=2)
    valid=np.isfinite(distance)
    v=values[np.where(valid,index,0)]
    def quantile(weights):
        order=np.argsort(v,axis=1)
        w=np.take_along_axis(weights,order,axis=1)
        col=np.argmax(np.cumsum(w,axis=1)>=w.sum(axis=1)[:,None]*.5,axis=1)
        row=np.arange(len(v))
        return v[row,order[row,col]]
    weight=np.exp(-.5*(distance/2.1)**2)
    pred=quantile(weight)
    error=np.abs(v-pred[:,None])
    weights=weight/np.maximum(1.,error/.245)**2
    refined=np.sum(weights*v,axis=1)/np.maximum(.001,weights.sum(axis=1))
    reliable=((np.abs(v-refined[:,None])<.31)*weight).sum(axis=1)/np.maximum(.001,weight.sum(axis=1))
    return refined,valid.sum(axis=1),reliable
def observations():
    base=raster('puerto')
    assert np.max(abs(raster('palancia')-base))<.001
    xy,y,labels=sampled_ground()
    residual=y-shape_value(base,xy)
    awake=shapely.contains_xy(usable(6.7),*np.moveaxis(YX,-1,0))
    pick=YX[awake]
    prior=labels==0;gate=labels==1
    fa,na,ra=local_median(xy[prior],residual[prior],pick,56)
    fb,nb,rb=local_median(xy[gate],residual[gate],pick,22)
    valid=(na>=8)&(nb>=3)&(ra>.63)&(rb>.45)&(abs(fa-fb)<.32)&(abs(fa)<1.70)
    valid&=(abs(fa)<.08)|((fa*fb>0)&(abs(fa-fb)<np.maximum(.18,.95*abs(fb))))
    d=np.zeros((NZ,NX));ok=np.zeros_like(d)
    d[awake]=np.where(valid,fa,0);ok[awake]=valid
    # Dampen isolated changes on the edge of reference coverage. The median
    # remains unchanged at nodes with no support on the acceptance partition.
    weight=ndi.gaussian_filter(ok,.55)
    smoothed=ndi.gaussian_filter(d,.55)/np.maximum(weight,.45)
    d=np.where((ok>0)&(weight>.52),smoothed,0)
    d=np.clip(d,-1.15,1.15)
    for _ in range(3):
        d=np.clip(d,ndi.maximum_filter(d,size=3)-.68,ndi.minimum_filter(d,size=3)+.68)
        d[ok==0]=0
    return base,xy,y,labels,d
def chosen(d,dist):
    mask=usable(dist)
    support=shapely.contains_xy(mask,*np.moveaxis(YX,-1,0))
    ford=masks()['ford'].buffer(18.9)
    support&=~shapely.contains_xy(ford,*np.moveaxis(YX,-1,0))
    v=d*support
    for _ in range(2):
        v=np.clip(v,ndi.maximum_filter(v,size=3)-.65,ndi.minimum_filter(v,size=3)+.65)
        v[(d==0)|~support]=0
    out=np.rint(v*10).astype(np.int8)
    return out
def metric(diff):
    return dict(n=len(diff),mae=round(float(np.mean(abs(diff))),4),median=round(float(np.median(abs(diff))),4),
                p90=round(float(np.percentile(abs(diff),90)),4),rms=round(float(np.sqrt(np.mean(diff**2))),4))
def verify(base,xy,y,out,source=None):
    correction=shape_value(out.astype(float)*.1,xy)
    active=abs(correction)>.0005
    prev=shape_value(base,xy) if source is None else source(xy)
    before=prev-y;after=before+correction
    return dict(nodes=int(np.count_nonzero(out)),inside=[metric(d[active]) for d in (before,after)],
                total=[metric(d) for d in (before,after)],cm=np.round(np.percentile(out[out!=0],[0,2,50,98,100])*10).astype(int).tolist())
def stage(out,base,folder):
    active=np.flatnonzero(out)
    step=np.diff(active,prepend=-1)
    records=np.stack((step,out.ravel()[active]),axis=1).reshape(-1).tolist()
    raster=base.ravel()[active]
    datum=int(np.sum(np.rint(raster*10).astype(np.int64)*(active%19+1)))
    data=dict(v=1,nx=NX,nz=NZ,step=STEP,origin=[X0,Z0],dm=records,datum=datum)
    save(folder/'relieve.json',data)
    return data

def build(folder=DELTA):
    for tile in ('739-4395','739-4396'):
        assert scan(tile) is not None, 'Prepare first with cnig.py '+tile
    base,xy,y,labels,d=observations()
    # Protect the 7.5 m atlas faces as well as the 5 m source grid.
    # (7.5+5)*sqrt(2) is the worst-case reach of the two triangular kernels.
    out=chosen(d,17.8)
    data=stage(out,base,folder)
    sample=labels==2;test=xy[sample];v=y[sample]
    result=verify(base,test,v,out)
    result['counts']=np.bincount(labels).tolist()
    # All triangles incident at each changed node remain inside the target.
    moved=YX[out!=0]
    apron=shapely.union_all(shapely.box(moved[:,0]-5,moved[:,1]-5,moved[:,0]+5,moved[:,1]+5))
    result['apron_m2']=round(apron.area)
    result['clearance_m']={k:round(p.distance(apron),3) for k,p in masks().items() if k!='domain'}
    assert masks()['domain'].contains(apron)
    assert min(result['clearance_m'].values())>10.62
    print(result)
    save(folder/'estadisticas.json',result,2)
    save(folder/'control.json',np.column_stack((test,v)).round(3).tolist())
    lonja=load(ASSET/'lonja.bin')
    lonja['field']=data
    raw=gzip.compress(json.dumps(lonja,separators=(',',':'),allow_nan=False).encode(),compresslevel=9,mtime=0)
    (folder/'lonja.bin').write_bytes(raw)
    print('lonja',len(raw),'added',len(raw)-(ASSET/'lonja.bin').stat().st_size)

if __name__=='__main__':build()
