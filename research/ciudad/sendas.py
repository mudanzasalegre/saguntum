"""Mouth of the Palancia. Audit visible widths on existing OSM tracks.
Visual geometry only. Keep the centreline graph and all access tags intact.
"""
from desembocadura import *
from ajuste import split
from functools import lru_cache
from PIL import Image
import subprocess
R=QA/'restinga';R.mkdir(exist_ok=True,parents=True)
WMS='https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&SRS=EPSG%3A25830&BBOX=739150%2C4394554%2C739834%2C4395124&WIDTH=3800&HEIGHT=3167&LAYERS=2025PVAL0015_RGB&STYLES=&FORMAT=image%2Fjpeg'
SHA='95244c1a964d21fe85350a95a4838f8347fe9dbae07e86d644e1f04a54aa28db'
TARGET=[78388833,78388835,446825458,*range(438965249,438965258)]
@lru_cache(maxsize=1)
def tracks():
    roads=load(DATA/'palancia-cartography.json.gz')['roads']
    return {int(r['osmId']):LineString(np.column_stack(local(*np.array(r['coordinates']).T))) for r in roads if r.get('kind')=='track' and int(r['osmId']) in TARGET}
@lru_cache(maxsize=1)
def orthophoto():
    path=QA/'tmp/icv/palancia-caminos.jpg'
    if not path.is_file():
        path.parent.mkdir(exist_ok=True,parents=True)
        subprocess.run(['curl','--http1.1','-L','-sS','--max-time','55','--fail',WMS,'-o',str(path)],check=True)
    assert digest(path)==SHA,'Check the ICV acquisition before rebuilding.'
    with Image.open(path) as im: a=np.array(im,dtype=np.float32)
    assert a.shape==(3167,3800,3)
    return a
def radiance(coords):
    a=orthophoto()
    q=(coords-[9150,-124])/[684,570]*[a.shape[1],a.shape[0]]-.5
    return np.stack([ndi.map_coordinates(channel,np.moveaxis(q[...,::-1],-1,0),order=1,mode='nearest') for channel in np.moveaxis(a,-1,0)],axis=-1)
def traverse(line,sep=3.,margin=1.3):
    s=np.linspace(margin,line.length-margin,max(2,math.ceil((line.length-2*margin)/sep)+1))
    xy=shapely.get_coordinates(shapely.line_interpolate_point(line,s))
    a=shapely.get_coordinates(shapely.line_interpolate_point(line,s-margin))
    b=shapely.get_coordinates(shapely.line_interpolate_point(line,s+margin))
    tangent=(b-a)/np.linalg.norm(b-a,axis=1)[:,None]
    normal=tangent[:,::-1]*[-1.,1.]
    return s,xy,tangent,normal
def scans(line,sep=3.):
    s,xy,tangent,normal=traverse(line,sep)
    dist=np.arange(-6.,6.05,.15)
    pts=xy[:,None,:]+dist[None,:,None]*normal[:,None,:]
    rgb=[]
    for offset in (-.81,-.54,-.27,0,.27,.54,.81):
        rgb.append(radiance(pts+offset*tangent[:,None,:]))
    return s,xy,np.median(rgb,axis=0),dist,tangent,normal
def peaks(rgb,dist):
    # Seek the pale, bare and compact transverse band in a narrow envelope.
    lum=ndi.gaussian_filter1d(rgb.mean(axis=-1),1.2,axis=1)
    chromatic=ndi.gaussian_filter1d(rgb[...,0]-rgb[...,1],1.1,axis=1)
    spread=np.maximum(108.,np.percentile(lum,22,axis=1))
    threshold=np.maximum(125,spread+19)
    active=(lum>threshold[:,None])&(chromatic>4.5)
    active=ndi.binary_closing(active,structure=np.ones((1,3)))
    out=[]
    for j,row in enumerate(active):
        starts=np.flatnonzero(np.diff(np.r_[False,row,False].astype(int)))
        best=None
        for a,b in starts.reshape((-1,2)):
            w=(b-a)*.15;u=.5*(dist[a]+dist[b-1])
            if not (.54<w<4.83 and a>=4 and b<=len(dist)-4 and abs(u)<4.5):continue
            local=lum[j,a:b]
            left=lum[j,max(0,a-8):a];right=lum[j,b:b+8]
            contrast=np.mean(local)-np.maximum(np.mean(left),np.mean(right))
            if contrast<11:continue
            score=contrast+np.mean(chromatic[j,a:b])*.7-abs(u)*6-abs(w-2.)*4.
            if best is None or score>best[0]:best=[score,u,w,contrast,np.mean(local)]
        out.append(best or [-1000,0.,0.,0.,0.])
    return np.array(out)
@lru_cache(maxsize=1)
def control():
    q=select((9150,-124,9834,446),(2,3,4,5))
    xy=np.column_stack((q['x'],q['z']))*.001
    b=q['rgbn'].astype(float);ndvi=(b[:,3]-b[:,0])/np.maximum(1,b[:,3]+b[:,0])
    return cKDTree(xy),q,ndvi,split(*xy.T)
def survey_track(line,sep=3.):
    s,xy,rgb,dist,t,n=scans(line,sep)
    score,offset,width,contrast,lum=peaks(rgb,dist).T
    p=xy+offset[:,None]*n
    shape=(score>-3)
    tree,pts,v,labels=control()
    distances,ids=tree.query(p,k=32,distance_upper_bound=1.28,workers=2)
    valid=np.isfinite(distances)
    ids=np.where(valid,ids,0)
    def pulse(ok):
        ok&=valid
        count=ok.sum(axis=1)
        bare=ok&(pts['c'][ids]==2)
        ground=bare.sum(axis=1)/np.maximum(count,1)
        ndvi=(v[ids]*bare).sum(axis=1)/np.maximum(bare.sum(axis=1),1)
        return count,ground,ndvi
    observed,fraction,index=pulse(labels[ids]!=2)
    test,check,calibration=pulse(labels[ids]==2)
    admitted=shape&(observed>=5)&(fraction>.76)&(index<.2)
    return dict(s=s,xy=xy,directions=t,normal=n,shape=shape,admitted=admitted,width=width,
                offset=offset,peaks=p,contrast=contrast,lum=lum,observed=observed,fraction=fraction,
                ndvi=index,holdout=test,check=check,calibration=calibration)
def report():
    for osm,line in tracks().items():
        q=survey_track(line)
        s,typ=q['shape'],q['admitted']
        stats=[]
        for key in ('width','offset','fraction','ndvi','check'):
            v=q[key][typ]
            stats.append(np.round(np.percentile(v,[15,50,85]),2).tolist() if len(v) else '-')
        print(osm,len(s),int(s.sum()),int(typ.sum()),*stats)


def fragments(osm,line):
    records=[]
    for row in (-1,0):
        for road in load(TERRITORY.parent/'network'/f'9_{row}.json')['roads']:
            if road['osm']!=osm:continue
            assert road['kind']=='track' and road.get('surface')=='gravel'
            assert not road['car'] and not road['foot'] and not road.get('tunnel') and not road.get('deck')
            xyz=road['points']
            frag=LineString(xyz)
            err=max(Point(v).distance(line)for v in xyz)
            a,b=(line.project(Point(v))for v in [xyz[0],xyz[-1]])
            assert err<.08 and abs(frag.length-(b-a))<.24
            records.append([int(road['id'].split(':')[1]),round(a*10),round(b*10)])
    records.sort()
    assert [a[0]for a in records]==list(range(len(records)))
    assert all(v[2]==w[1] for v,w in zip(records,records[1:]))
    return [0]+[r[2] for r in records]
def observed_profile(osm,line):
    knots=fragments(osm,line)
    q=survey_track(line,1.9)
    approved=q['admitted']&(abs(q['offset'])<1.6)&(q['width']>=.83)&(q['width']<4.4)
    d=q['s'];s=np.arange(0.,line.length,5.)
    reference=np.arange(len(d))%5==2
    train=approved&~reference
    ok=np.zeros(len(s),dtype=bool)
    shifts=np.zeros(len(s));width=np.full(len(s),3.2)
    for i,station in enumerate(s):
        if station<6.4 or station>line.length-6.4:continue
        support=(abs(d-station)<6.4)&train
        if np.count_nonzero(support)<3:continue
        ok[i]=True
        width[i]=np.clip(np.median(q['width'][support]),1.2,3.8)
        shifts[i]=np.clip(np.median(q['offset'][support]),-min(.62,.26*width[i]),min(.62,.26*width[i]))
    # Keep unsupported spans on the original centreline and width. A modest
    # transition prevents a widening or lateral step at the support limit.
    for i in range(3):
        width=np.clip(width,ndi.maximum_filter1d(width,3)-.87,ndi.minimum_filter1d(width,3)+.87)
        shifts=np.clip(shifts,ndi.maximum_filter1d(shifts,3)-.335,ndi.minimum_filter1d(shifts,3)+.335)
        width[~ok]=3.2;shifts[~ok]=0.
    # Preserve the shared axis node at every branch, including OSM splits.
    dist=np.min(np.abs(s[:,None]-.1*np.array(knots)),axis=1)
    shifts*=np.clip((dist-2.5)/4,0.,1.)
    width=3.2+(width-3.2)*np.clip((dist-2.5)/4,0.,1.)
    width=np.rint(width*20).astype(int);shift=np.rint(shifts*20).astype(int)
    use=(shift!=0)|(width!=64)
    extension=np.flatnonzero(ndi.maximum_filter1d(use,3))
    records=[]
    for i in extension:records.extend([int(s[i]),int(width[i]),int(shift[i])])
    assert records[1:3]==[64,0] and records[-2:]==[64,0]
    stations=d[approved]
    estimates=np.interp(stations,s,width)*.05
    offsets=np.interp(stations,s,shift)*.05
    effective=(abs(estimates-3.2)+abs(offsets))>.001
    used=np.flatnonzero(approved)[effective]
    def errors(values):
        return {k:[round(float(np.mean(abs(v))),3),round(float(np.median(abs(v))),3)] for k,v in values.items()}
    w=q['width'][used]
    sh=q['offset'][used]
    withheld=used[reference[used]]
    base=q['width'][withheld]
    sample=np.interp(d[withheld],s,width)*.05
    centre=np.interp(d[withheld],s,shift)*.05
    # These intervals include the short transition to unchanged stations.
    # They are measured on the profile, before resampling the final mesh.
    intervals=int(np.sum((use[1:]|use[:-1])*np.diff(s)))
    result=dict(osm=osm,length=round(line.length,2),pieces=len(knots)-1,seen=len(d),accepted=len(stations),
                reserved=int(reference.sum()),checkpoints=len(np.flatnonzero(reference&approved)),
                stations=int(use.sum()),profile_m=intervals,confirmed=len(used),
                crossWidth=errors({'before':3.2-w,'after':estimates[effective]-w}),
                centre=errors({'before':sh,'after':offsets[effective]-sh}),
                widths={'test':len(base),'sumOld':float(np.sum(abs(base-3.2))),'sumNew':float(np.sum(abs(base-sample)))},
                offsets={'sumOld':float(np.sum(abs(q['offset'][withheld]))),'sumNew':float(np.sum(abs(q['offset'][withheld]-centre)))},
                control=int((q['holdout'][used]>=2).sum()),soil=int(((q['holdout'][used]>=2)&(q['check'][used]>=.5)).sum()))
    test=np.flatnonzero(reference&approved)
    test_rows=np.column_stack((q['xy'][test],q['normal'][test],q['width'][test],
                               q['offset'][test],np.isin(test,withheld).astype(int)))
    return dict(knots=knots,points=records),result,test_rows.round(7).tolist()
def build():
    index={};results=[];controls={}
    for osm in (438965249,438965250,438965252,438965253):
        line=tracks()[osm]
        index[str(osm)],stats,controls[str(osm)]=observed_profile(osm,line)
        results.append(stats);print(stats)
    save(R/'trazas.json',index)
    save(R/'trazas-control.json',results,2)
    save(R/'trazas-reserva.json',controls)
    print('bytes',len(json.dumps(index,separators=(',',':'))))
    count=sum(q['widths']['test'] for q in results)
    print('control',count,[[sum(r[k][v]for r in results)/count for v in ('sumOld','sumNew')]for k in ('widths','offsets')])


def join_vectors(osm):
    roads={}
    for j in (-1,0):
        for r in load(TERRITORY.parent/'network'/f'9_{j}.json')['roads']:
            if r['osm']==osm:roads[int(r['id'].split(':')[1])]=np.asarray(r['points'])
    joints=[]
    for i in range(len(roads)-1):
        a,b=roads[i],roads[i+1]
        assert np.allclose(a[-1],b[0])
        da=a[-1]-a[-2];db=b[1]-b[0]
        u=da/np.linalg.norm(da);v=db/np.linalg.norm(db)
        normal=(u+v)[::-1]*[-1,1]/max(1.11,1+np.dot(u,v))
        joints.append(normal.round(6).tolist())
    return joints
def write_profiles():
    doc=load(R/'trazas.json')
    for key,v in doc.items():v['joins']=join_vectors(int(key))
    return json.dumps(doc,separators=(',',':'),ensure_ascii=False)



if __name__=='__main__':
    build()
    rendered=write_profiles()
    trial=ROOT/'dist/js/ciudad-sendas.js'
    if trial.exists():
        assert 'const lines='+rendered+';' in trial.read_text('utf-8-sig')
        print('Coinciden los perfiles de la distribución.')
