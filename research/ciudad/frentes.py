"""Fachadas de parcela observadas en líneas CV05 y perfiles LiDAR.
Los anchos y remates son recursos gráficos. Las cotas son relativas al suelo.
"""
from copas import *
from scipy.ndimage import gaussian_filter
EDGE=QA/'frentes'
INPUT=EDGE/'icv'
CODES={'CON41','CON39'}
LIMIT=84
def fetch(region):
    """Public ICV WFS. Never access a user profile or depend on a private session."""
    import subprocess
    f=INPUT/(region+'.json')
    l,t,r,b=BOUNDS[region]
    url=('https://terramapas.icv.gva.es/0101_BCV05?service=WFS&version=2.0.0&request=GetFeature'
         '&typenames=ms:ConstruccionesLinealesBCV05&outputFormat=application%2Fjson%3B%20subtype%3Dgeojson'
         '&srsName=EPSG:25830&count=6000&bbox='+','.join(map(str,(730000+l,4395000-b,730000+r,4395000-t)))+',EPSG:25830')
    if not f.exists():
        INPUT.mkdir(parents=True,exist_ok=True)
        subprocess.run(['curl','--http1.1','-L','--silent','--show-error','--fail','--max-time','60',url,'-o',str(f)],check=True)
    obj=load(f)
    assert obj['name']=='ConstruccionesLinealesBCV05' and obj['numberMatched']==len(obj['features'])
    assert obj['crs']['properties']['name'].endswith('::25830')
    return obj['features'],{'service':url,'sha256':digest(f),'features':len(obj['features'])}

def lines(source,codes=CODES):
    for record in source:
        prop=record['properties']
        if prop['ficha'] not in codes:continue
        g=record['geometry']
        assert g['type']=='LineString'
        coords=np.asarray(g['coordinates'])[:,:2]
        q=np.round((coords-[730000,4395000])*[1,-1],2)
        yield prop['id'],prop['ficha'],LineString(q)

def sections(region,source):
    area=box(*BOUNDS[region]).buffer(-.27)
    for k,code,line in lines(source):
        pts=np.asarray(line.simplify(.135,preserve_topology=True).coords)
        for a,b in zip(pts,pts[1:]):
            length=float(np.linalg.norm(b-a))
            if length<7.4:continue
            if tuple(a)>tuple(b):a,b=b,a
            n=math.ceil(length/LIMIT)
            for i in range(n):
                u=tuple(np.round(a+(b-a)*i/n,2));v=tuple(np.round(a+(b-a)*(i+1)/n,2))
                mid=(np.array(u)+v)*.5
                index=tuple(np.floor(mid/ZONE).astype(int))
                if not area.intersects(LineString([u,v])):continue
                if grid_name(index[0]//2,index[1]//2) in sources():yield index,(k,code,u,v)

def returns(i,j):
    l,t,r,b=cell(i,j);pad=LIMIT*.5+7
    bounds=(l-pad,t-pad,r+pad,b+pad)
    data=select(bounds,(2,3,4,5))
    g=data[data['c']==2]
    h=data[data['c']!=2]
    if len(g)<15 or len(h)<15:return
    q=np.column_stack((h['x'],h['z']))*.001
    y=h['y']*.001
    datum,err=ground_estimate(g,bounds[0],bounds[1],bounds[2]-bounds[0],q[:,0],q[:,1])
    y-=datum
    rgb=h['rgbn'].astype(float)
    ir=rgb[:,3];red=rgb[:,0]
    ndvi=np.where(ir+red>=20,(ir-red)/np.maximum(1,ir+red),0)
    # Reject returns dominated by photosynthetic vegetation. Under canopy a
    # last return without RGBN is admissible when the track is coherent.
    ok=(y>.39)&(y<3.6)&(err<5.85)&(ndvi<.14)&(h['i']>=55)
    q=q[ok];y=y[ok];h=h[ok]
    return q,y,h,split(q[:,0],q[:,1]),cKDTree(q)

def peak(d,h,train,offset=None):
    if np.count_nonzero(train)<6:return
    dh=.08;dd=.065;ny=43;nx=33;lo=-.5*nx*dd
    x=np.clip(np.floor((d[train]-lo)/dd).astype(int),0,nx-1)
    z=np.clip(np.floor((h[train]-.36)/dh).astype(int),0,ny-1)
    votes=np.bincount(z*nx+x,minlength=nx*ny).reshape(ny,nx)
    weight=gaussian_filter(votes.astype(float),(1.24,1.63),mode='constant')
    axis=lo+(np.arange(nx)+.5)*dd
    centre=0 if offset is None else offset
    width=.76 if offset is None else .19
    weight*=np.exp(-.5*((axis-centre)/width)**2)
    iy,ix=np.unravel_index(weight.argmax(),weight.shape)
    if weight[iy,ix]<.134:return
    bias=axis[ix];height=.36+dh*(iy+.5)
    for _ in range(2):
        hit=train&(np.abs(d-bias)<.223)&(np.abs(h-height)<.19)
        if hit.sum()<5:return
        bias=np.median(d[hit]);height=np.median(h[hit])
    return float(bias),float(height),hit

def length_parts(support,total,gap=6.1,pad=1.96):
    x=np.sort(support)
    for span in np.split(x,np.nonzero(np.diff(x)>gap)[0]+1):
        if len(span)<5:continue
        lo=max(0,float(span[0])-pad);hi=min(total,float(span[-1])+pad)
        if hi-lo>6.8:yield lo,hi

def profile(args,cloud):
    if not cloud:return []
    k,code,a,b=args
    a=np.asarray(a);b=np.asarray(b)
    length=np.linalg.norm(b-a)
    u=(b-a)/length;v=np.array([u[1],-u[0]])
    q,y,data,part,nearby=cloud
    n=np.asarray(nearby.query_ball_point((a+b)*.5,length*.5+1.5),dtype=int)
    if n.size<8:return []
    delta=q[n]-a
    s=delta@u;d=delta@v
    keep=(s>=0)&(s<=length)&(np.abs(d)<=1.03)
    if keep.sum()<9:return []
    n=n[keep];d=d[keep];s=s[keep];h=y[n];ids=part[n]
    # The split is spatial. None of the held-out elevations are allowed into
    # the peak search or into the continuity and clearance decisions.
    high=peak(d,h,ids==0)
    if not high:return []
    bias,height,fit=high
    if abs(bias)>.59 or height<.57 or height>3.32:return []
    near=(np.abs(d-bias)<.235)&(np.abs(h-height)<.213)
    gate=near&(ids==1)
    if gate.sum()<2:return []
    # Parked vehicles and foliage give a sheet of elevated returns rather
    # than a narrow ridge following the cadastral boundary.
    fringe=(np.abs(d-bias)>.265)&(np.abs(d-bias)<.825)&(np.abs(h-height)<.215)&(ids!=2)
    if fringe.sum()>max(4,.59*(fit.sum()+gate.sum())):return []
    support=fit|gate
    second=peak(d,h,(ids==0)&(h>height+.60)&(np.abs(d-bias)<.28),bias) if height<1.38 else None
    rail=None
    if second is not None:
        w,upper,mask=second
        hits=(ids==1)&(np.abs(d-w)<.23)&(np.abs(h-upper)<.235)
        if abs(w-bias)<.18 and upper<3.26 and upper>1.45 and hits.sum()>=2 and np.ptp(s[mask|hits])>=8:
            rail=round(upper,2)
    out=[]
    for lo,hi in length_parts(s[support],length):
        local=(s>=lo)&(s<=hi)
        train=fit&local;check=gate&local
        if train.sum()<5 or check.sum()<2:continue
        if abs(np.median(h[check])-height)>.15 or abs(np.median(d[check])-bias)>.16:continue
        if np.ptp(s[train])<(hi-lo)*.43:continue
        bins=np.unique(np.floor((s[train|check]-lo)/1.8))
        if len(bins)<max(3,(hi-lo)*.26):continue
        test=local&(ids==2)&(np.abs(d-bias)<.244)
        # Also report all raw returns to quantify missed or weak strips.
        valid=test&(np.abs(h-height)<.40)
        retained=h[valid]-height
        irgb=data[n[train]]['rgbn'].astype(float)
        irgb=irgb[irgb[:,0]+irgb[:,3]>=20,:3]
        color=np.rint(np.median(irgb,axis=0)).astype(int).tolist() if len(irgb)>2 else None
        start=a+lo*u+bias*v;end=a+hi*u+bias*v
        out.append(dict(id=k,code=code,start=start.round(2).tolist(),end=end.round(2).tolist(),
            h=round(height,2),top=rail,span=round(hi-lo,2),d=round(bias,3),
            a=int(train.sum()),b=int(check.sum()),c=int(test.sum()),valid=int(valid.sum()),
            residual=round(float(np.median(np.abs(retained))),3) if len(retained) else None,
            train=np.round(s[train]-lo,2).tolist(),check=np.round(s[check]-lo,2).tolist(),
            control=np.round(np.column_stack((s[test]-lo,h[test]-height)),3).tolist(),light=color))
    return out

def traces(task):
    i,j,seq=task
    cloud=returns(i,j)
    return [p for args in seq for p in profile(args,cloud)]

def calculate(region,workers=2,rebuild=False):
    recs,source=fetch(region)
    path=EDGE/(region+'-trazas.json')
    if not rebuild and path.exists():
        prev=load(path)
        if prev['source']==source:return prev['rows']
    todo=defaultdict(list)
    for key,entry in sections(region,recs):todo[key].append(entry)
    tasks=[(i,j,items) for (i,j),items in sorted(todo.items())]
    print(region,len(tasks),'celdas',sum(len(q) for q in todo.values()),'candidatas',flush=True)
    if workers<2:
        rows=[p for task in tasks for p in traces(task)]
    else:
        with ProcessPoolExecutor(max_workers=workers) as pool:
            rows=[p for batch in pool.map(traces,tasks,chunksize=2) for p in batch]
    save(path,dict(region=region,source=source,rows=rows))
    print(len(rows),'frentes medidos',sum(p['span'] for p in rows).__round__(1),flush=True)
    return rows

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('region',nargs='*')
    parser.add_argument('--processes',type=int,default=3)
    parser.add_argument('--rebuild',action='store_true')
    args=parser.parse_args()
    for region in args.region or BOUNDS:calculate(region,args.processes,args.rebuild)
