"""Approximate plant communities from two dated cover observations."""
from relieve_delta import *
from PIL import Image
import subprocess
PHOTO='https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739000%2C4394460%2C739850%2C4395320&WIDTH=2429&HEIGHT=2457&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg'
SECTORS=['tamarisk','reed','shrub','grass']
LIMITS=[155,615,1210,1310]
@lru_cache(maxsize=1)
def raster_photo():
    photo=QA/'tmp/icv/palancia-terreno.jpg'
    if not photo.is_file():
        photo.parent.mkdir(parents=True,exist_ok=True)
        subprocess.run(['curl','--http1.1','-L','-sS','--max-time','55','--fail',PHOTO,'-o',str(photo)],check=True)
    assert digest(photo)=='667055ac1e17eac0fea26590252eb51ba72795579f9e53dd74df175d848c63a4', 'Check the ICV acquisition before rebuilding.'
    with Image.open(photo) as im:
        assert im.size==(2429,2457)
        a=np.asarray(im,dtype=np.float32)
    return a,digest(photo)
def sample_ortho(xy):
    im,digest=raster_photo()
    uv=np.floor((xy-[X0,Z0])/[X1-X0,Z1-Z0]*[im.shape[1],im.shape[0]]).astype(int)
    return im[np.clip(uv[:,1],0,im.shape[0]-1),np.clip(uv[:,0],0,im.shape[1]-1)]
def estimates():
    """Nearest reliable terrain with local support. Keep the primary canopy return."""
    vals=select((X0-4,Z0-4,X1+4,Z1+4),(2,3,4,5))
    high=vals[(vals['c']>2)&(vals['echo']%16==1)]
    xz=np.column_stack((high['x'],high['z']))*.001
    inside=shapely.contains_xy(masks()['domain'],*xz.T)
    high=high[inside];xz=xz[inside]
    ground=vals[vals['c']==2]
    base=np.column_stack((ground['x'],ground['z']))*.001
    tree=cKDTree(base)
    dist,idx=tree.query(xz,k=8,workers=2)
    height=(high['y']-np.median(ground['y'][idx],axis=1))*.001
    rgb=high['rgbn'].astype(float);red=rgb[:,0];nir=rgb[:,3]
    ndvi=(nir-red)/np.maximum(1.,nir+red)
    mask=(dist[:,5]<4.25)&(height>.17)&(height<14.2)
    optical=sample_ortho(xz)
    confidence=(optical[:,1]>optical[:,0]*.85)&(optical.mean(axis=1)<158.)
    evidence=(ndvi>.062)|((high['echo']//16>1)&(nir+red>0)&(ndvi>.018))
    candidate=confidence&evidence
    return xz[mask],height[mask],split(*xz[mask].T),candidate[mask],ndvi[mask]
def community(coords,heights):
    def inside(name):
        return shapely.contains_xy(landscape()[name],*coords.T)
    rush=inside('carrizal-norte')|inside('carrizal-sur')|inside('carrizal-oeste')
    tree=(heights>3.1)&inside('tarayal-interior')|(heights>4.5)&~rush
    groups=np.where(tree,0,np.where(rush&(heights>.72),1,np.where(heights>.74,2,3)))
    return groups
def grid_nodes(xz,height,confidence,green,cell=3.0):
    width=math.ceil((X1-X0)/cell)
    i,j=np.floor((xz-[X0,Z0])/cell).astype(int).T
    ids=j*width+i
    seq=np.lexsort((height,ids))
    code,first,n=np.unique(ids[seq],return_index=True,return_counts=True)
    top=height[seq[first+np.floor((n-1)*.84).astype(int)]]
    score_weight=np.bincount(ids,weights=confidence)[code]/n
    score_veg=np.bincount(ids,weights=green)[code]/n
    select=(n>=5)&(score_weight>.395)&(score_veg>.069)
    x,z=[np.bincount(ids,weights=values)[code]/n for values in xz.T]
    xy=np.rint(np.column_stack((x,z))*4)*.25
    return xy[select],top[select],n[select],score_weight[select],score_veg[select]
def nearest(xy,h,targets,range_=2.25,k=32):
    tree=cKDTree(xy)
    dist,idx=tree.query(targets,k=k,workers=2,distance_upper_bound=range_)
    inside=np.isfinite(dist)
    vals=h[np.where(inside,idx,0)]
    vals[~inside]=1000
    n=inside.sum(axis=1)
    peak=np.sort(vals,axis=1)[np.arange(len(targets)),np.floor(np.maximum(n-1,0)*.84).astype(int)]
    return n,peak
def known_trees():
    # Keep distinct from the ordinary canopy inventory in the Simulator.
    index=load(TERRITORY/'canopy/index.json')
    raw=np.fromfile(TERRITORY/'canopy/crowns.bin',dtype=[('x','<u2'),('z','<u2'),('h','u1'),('w','u1'),('g','u1')])
    radii=np.fromfile(TERRITORY/'canopy/clearance.bin',dtype='u1')
    start=0
    points=[]
    for i,j,count in index['tiles']:
        if SCOPE.intersects(box(i*500,j*500,i*500+500,j*500+500)):
            q=raw[start:start+count][radii[start:start+count]>0]
            points.append(np.column_stack((q['x'],q['z']))*.25+[500*i,500*j])
        start+=count
    points.append(np.asarray(load(ASSET/'arbolado.bin')['rows'])[:,:2]*.1)
    return cKDTree(np.concatenate(points))

def choose(xy,h,labels,conf,idx):
    a=labels==0;b=labels==1
    pts,top,n,w,veg=grid_nodes(xy[a],h[a],conf[a],idx[a])
    m,repeat=nearest(xy[b],h[b],pts)
    groups=community(pts,top)
    # Low returns near a branch or an isolated class label do not suffice.
    allowed=(m>=2)&(np.abs(repeat-top)<np.maximum(.35,.47*top))
    allowed&=(groups!=1)|(top<3.86)
    canopy=known_trees().query(pts,k=1)[0]
    allowed&=canopy>=np.choose(groups,[3.,1.95,2.1,1.3])
    allowed&=top<11.95
    allowed&=(groups!=2)|(top<4.2)
    for k,r in enumerate([3.2,1.85,1.75,1.15]):
        sel=groups==k
        allowed[sel]&=shapely.contains_xy(usable(r),*pts[sel].T)
    # Distribute a limited number of groups across occupied patches rather
    # than rendering all positive returns at the densest point of the grove.
    score=(w*.35+np.minimum(n/15,1)*.25+np.minimum(veg*2.7,1)*.25+
           np.minimum(m/8,1)*.15)*(1.0+.12*np.log1p(top))
    weights=np.where(allowed,score,0)
    out=[];taken={};remaining=LIMITS.copy()
    radii=[5.7,2.85,3.7,3.]
    rng=np.random.default_rng(72683)
    for k in range(4):
        accepted=np.flatnonzero(allowed&(groups==k))
        q=pts[accepted]
        if not len(q):continue
        tile=np.floor((q-[X0,Z0])/18).astype(int)
        code=tile[:,1]*100+tile[:,0]
        order=np.argsort(weights[accepted],kind='stable')[::-1]
        numbers=Counter();rank=np.zeros(len(q),dtype=int)
        for i in order:
            rank[i]=numbers[code[i]];numbers[code[i]]+=1
        for i in accepted[np.argsort(-weights[accepted]+rank*.335,kind='stable')]:
            if remaining[k]<=0:break
            x,z=pts[i];u=math.floor(x/6);v=math.floor(z/6)
            rr=radii[k]
            if any((x-a)**2+(z-b)**2<(.5*(rr+r))**2 for m in range(u-1,u+2) for l in range(v-1,v+2)
                    for a,b,r in taken.get((m,l),())):continue
            y=round(top[i]*20)*.05
            azimuth=int(rng.integers(0,32))
            radius=min(2.62,max(1.44,.445*y)) if k==0 else min(1.66,max(.91,.67*y)) if k==1 else min(1.58,max(.92,.67*y)) if k==2 else .77
            out.append([int(round((x-X0)*4)),int(round((z-Z0)*4)),k,int(round(y*20)),int(round(radius*20)),azimuth])
            taken.setdefault((u,v),[]).append((x,z,rr));remaining[k]-=1
    return sorted(out)
def heldout(xy,h,labels,rows):
    c=labels==2
    pts=np.asarray(rows)
    centres=pts[:,:2]*.25+[X0,Z0]
    n,peak=nearest(xy[c],h[c],centres)
    summary={}
    for k,name in enumerate(SECTORS):
        all_=pts[:,2]==k
        mask=all_&(n>=2)
        err=peak[mask]-pts[mask,3]*.05
        summary[name]=dict(selected=int(all_.sum()),control=int(mask.sum()),heights=rounded(np.percentile(pts[all_,3]*.05,[5,50,95])),
                           median=round(float(np.median(abs(err))),3),p90=round(float(np.percentile(abs(err),90)),3))
    return summary
def envelopes(xy,h,labels,conf,idx,rows):
    """Canopy footprint from the neighbourhood of training echoes.
    Covariance supplies an axis, while robust projected quantiles give
    the two extents. Clip against the previous mask near roads and water.
    """
    a=labels==0
    pts,top,energy,wet=xy[a],h[a],idx[a],conf[a]
    tree=cKDTree(pts)
    pp=np.asarray(rows)
    centres=pp[:,:2]*.25+[X0,Z0]
    forbidden=usable(0).boundary
    limit=shapely.distance(forbidden,shapely.points(centres))-.16
    limit=np.minimum(limit,known_trees().query(centres,k=1)[0]-.24)
    shapes=[];qa=[]
    for i,((x,z,k,hh,rr,seed),c) in enumerate(zip(rows,centres)):
        height=.05*hh
        search=[5.,3.2,3.95,1.55][k]
        ids=np.asarray(tree.query_ball_point(c,search))
        valid=(top[ids]>.28*height)&(top[ids]<height*1.52+.16)&(energy[ids]>.03)&wet[ids]
        dist=pts[ids[valid]]-c
        major=rr*.05;minor=major;orientation=seed
        if len(dist)>7:
            weight=np.exp(-np.sum(dist**2,axis=1)/(.67*search)**2)
            covariance=(dist.T*weight)@dist/weight.sum()
            eig,vec=np.linalg.eigh(covariance)
            u=vec[:,-1];v=vec[:,0]
            orient=-math.atan2(u[1],u[0])*16/math.pi
            orientation=(int(round(orient))%16)+16*(seed%2)
            spans=np.percentile(abs(dist@np.stack([u,v],axis=1)),85,axis=0)
            major=min(limit[i],np.clip(spans[0]*1.075,major*.72,[4.34,2.10,3.28,1.19][k]))
            minor=min(limit[i],np.clip(spans[1]*1.075,minor*.72,[3.19,1.86,2.82,1.01][k]))
        tone=np.median(energy[ids[valid]]) if valid.any() else np.median(energy[ids])
        palette=int(np.clip(np.floor((tone-.09)*12),0,3))
        shapes.append([x,z,k,hh,int(round(major*20)),int(round(minor*20)),orientation+32*palette])
        qa.append([k,height,rr*.05,major,minor,orientation,tone,palette,len(dist),limit[i]])
    return shapes,np.asarray(qa)

def generate():
    data=estimates();rows=choose(*data);result=heldout(*data[:3],rows)
    rows,qa=envelopes(*data,rows)
    save(DELTA/'plantas.json',dict(ortho=PHOTO,sha256=raster_photo()[1],summary=result,rows=rows,measurements=qa.round(3).tolist()))
    payload={'v':2,'records':[value for q in rows for value in q]}
    raw=gzip.compress(json.dumps(payload,separators=(',',':'),allow_nan=False).encode(),compresslevel=9,mtime=0)
    (DELTA/'palancia.bin').write_bytes(raw)
    print(len(rows),len(raw),result)
if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--dist',action='store_true',help='Escribir también los dos binarios en la distribución')
    args=cli.parse_args()
    build()
    generate()
    if args.dist:
        for name in ('palancia.bin','lonja.bin'):
            (ASSET/name).write_bytes((DELTA/name).read_bytes())
