"""Survey rooftop furnishings from the PNOA cloud and metric ICV imagery.
The source is read as calibrated observations only. No raster is distributed.
"""
from plegar import *
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from dataclasses import dataclass
from urllib.request import Request,urlopen
import urllib.parse
ORTHO=QA/'tmp/icv'
GARNISH=QA/'equipos'
SITES={
    '5343803':('logistica-oeste',4584,660,300,255),
    '5343804':('logistica-este',4854,695,224,250),
    '5743201':('fachada-logistica',5500,752,152,180),
}
def icv_url(site):
    name,x,z,w,d=SITES[site]
    params=dict(SERVICE='WMS',VERSION='1.1.1',REQUEST='GetMap',SRS='EPSG:25830',
        BBOX=','.join(str(v) for v in (730000+x,4395000-z-d,730000+x+w,4395000-z)),
        WIDTH=round(w/.15),HEIGHT=round(d/.15),LAYERS='2025PVAL0015_RGB',STYLES='',FORMAT='image/jpeg')
    return 'https://terramapas.icv.gva.es/0202_2025PVAL0015?'+urllib.parse.urlencode(params)

def load_image(site):
    name,x,z,w,d=SITES[site]
    file=ORTHO/(name+'.jpg')
    if not file.exists():
        ORTHO.mkdir(parents=True,exist_ok=True)
        with urlopen(Request(icv_url(site),headers={'User-Agent':'Saguntum/1.0'}),timeout=30) as resp:
            assert resp.headers.get_content_type()=='image/jpeg'
            file.write_bytes(resp.read())
    with Image.open(file) as im:
        assert im.size==(round(w/.15),round(d/.15)),im.size
        pixels=np.asarray(im,dtype=np.uint8)
    return pixels,digest(file)
@dataclass
class Study:
    site:str
    def __post_init__(self):
        self.ref=next(r for r in load(WARE/'pliegues.json')['accepted'] if self.site in r['id'])
        self.m=m=self.ref['model']
        self.centre=np.array(self.ref['xy'])
        self.axes=frame(np.array([math.cos(m[5]*1e-5),math.sin(m[5]*1e-5)]))
        meta,b,stock,self.foot=next(r for r in cases(self.ref['sector']) if r[0]['id']==self.ref['id'])
        q,y,self.part,inner,self.data=data_for(self.foot)
        q-=self.centre
        self.delta=y-predict_wings(m[8],q,predict_profile([*m[5:7],*m[7]],q))
        self.uv=q@self.axes
        self.foot_local=Polygon(self.local(b['rings'][0]),
                            [self.local(p) for p in b['rings'][1:]])
        self.im,self.sha256=load_image(self.site)
        name,x,z,w,d=SITES[self.site];h,l=self.im.shape[:2]
        self.step=np.array([w/l,d/h])
        self.pixel0=np.array([x,z])+.5*self.step
    def local(self,points):return (np.asarray(points)-self.centre)@self.axes
    def global_xy(self,uv):return np.asarray(uv)@self.axes.T+self.centre
    def sample(self,uv):
        pixel=np.rint((self.global_xy(uv)-self.pixel0)/self.step).astype(int)
        x,y=np.moveaxis(pixel,-1,0)
        return self.im[np.clip(y,0,self.im.shape[0]-1),np.clip(x,0,self.im.shape[1]-1)]
    def roof(self,uv):
        q=np.asarray(uv)@self.axes.T
        return predict_wings(self.m[8],q,predict_profile([*self.m[5:7],*self.m[7]],q))
    def high(self,group=0):
        return self.uv[(self.part==group)&(self.delta>.165)&(self.delta<.65)]

# UV offsets of the 2025 orthophoto on these tall buildings. Compare the left
# and right gradients of all raised class-6 groups before setting the offsets.
# The shorter widths are deliberately inset from the aperture's darker frame.
INITIAL={
    '5343803':(.82,-.79,2.80,2.10),
    '5343804':(.76,-.77,2.80,2.10),
    '5743201':(-.56,-.88,2.75,3.35)
}
def clumps(t,group=0):
    uv=t.high(group)
    k=cKDTree(uv)
    n,l=connected_components(k.sparse_distance_matrix(k,1.05,output_type='coo_matrix'),directed=False)
    groups=[uv[l==i] for i,c in enumerate(np.bincount(l)) if c>=6]
    pos=np.array([(np.max(q,axis=0)+np.min(q,axis=0))*.5 for q in groups])
    span=np.array([np.ptp(q,axis=0) for q in groups])
    small=(span[:,0]<4.5)&(span[:,1]<3.8)&(span[:,0]>1)&(span[:,1]>.6)
    return pos[small],span[small]
def screen(t):
    pos,span=clumps(t)
    off=np.array(INITIAL[t.site][:2])
    w,d=INITIAL[t.site][2:]
    # Require the date-independent planar outline plus an elevated 3D return.
    # This rejects objects moved in the two years between the two data sets.
    a,b=np.meshgrid(np.linspace(-w*.39,w*.39,9),np.linspace(-d*.39,d*.39,9))
    inner=np.stack((a,b),axis=-1)[:,:,None]
    obs=t.sample(inner+pos+off).mean(-1)
    shade=(obs>143)&(obs<204)
    bright=t.sample(inner+pos+off).max(-1)
    sat=(bright>209).mean((0,1))
    score=shade.mean((0,1))
    return [(v,score[i],w,d) for i,v in enumerate(pos) if score[i]>.54 and sat[i]<.50]
def panel(x,z,w,d):
    return np.array([[x-w*.5,z-d*.5],[x+w*.5,z-d*.5],[x+w*.5,z+d*.5],[x-w*.5,z+d*.5]])
def register(t):
    tree=cKDTree(t.uv)
    result=[]
    interior=t.foot_local.buffer(-.85)
    for pos,score,w,d in screen(t):
        pos=np.rint(pos*20)/20
        c=panel(*pos,w,d)
        if not interior.contains(Polygon(c)):continue
        if any(np.max(side(q,c@t.axes.T)) for q in t.m[8]):continue
        # Slight ridges at a roof crest are permissible only if the raised
        # element can rest on both facets with no detached corner.
        roof=t.roof(c)
        edge=t.roof((c+np.roll(c,-1,axis=0))*.5)
        if np.max(np.abs(edge-(roof+np.roll(roof,-1))*.5))>.027:continue
        nearby=np.array(tree.query_ball_point(pos,3.8),dtype=int)
        dz=t.delta[nearby];part=t.part[nearby]
        scaled=np.abs((t.uv[nearby]-pos)/[w*.5,d*.5]).max(axis=1)
        core=scaled<=.92
        A=(part==0)&core
        B=(part==1)&core
        C=(part==2)&core
        if A.sum()<5 or B.sum()<1:continue
        dh=np.round(np.median(dz[A]),2)
        if dh<.15 or dh>.61:continue
        if np.mean(np.abs(dz[A]-dh)<.16)<.68:continue
        if np.median(np.abs(dz[B]-dh))>.195 or np.median(dz[B])<.115:continue
        # Multiple support points on the main deck must surround each box.
        edge=(scaled>1.3)&(scaled<1.6)&(part==0)
        if edge.sum()<5 or np.median(np.abs(dz[edge]))>.13:continue
        result.append(dict(
            geometry=[int(round(q*100)) for q in (*pos,w,d,dh)],score=round(float(score),3),
            pre=residuals(dz[C]) if C.sum() else [],post=residuals(dz[C]-dh) if C.sum() else [],
            n=[int(a.sum()) for a in (A,B,C)]))
    kept=[]
    for r in sorted(result,key=lambda r:(-sum(r['n'][:2]),r['geometry'])):
        a=np.array(r['geometry'][:4])*.01
        poly=Polygon(panel(*a))
        if any(p.distance(poly)<.18 for p,_ in kept):continue
        kept.append((poly,r))
    return [r for p,r in sorted(kept,key=lambda e:e[1]['geometry'])]
def metrics(items):
    samples=np.sum([r['n'] for r in items],axis=0).tolist()
    a,b=(sum(r[k][2] for r in items if r[k]) for k in ('pre','post'))
    q=[r['geometry'][-1] for r in items]
    return dict(n=len(items),samples=samples,mae=[round(v/samples[2],4) for v in (a,b)],
                control=sum(1 for r in items if r['post']),height_cm=np.percentile(q,[5,50,95]).tolist())


def solar(t,openings):
    """Trace contiguous groups of modules. Individual cells remain unresolved."""
    if t.site not in ('5343803','5343804'):return []
    offset=np.array(INITIAL[t.site][:2])
    step=.115
    bounds=t.foot_local.bounds
    U=np.arange(bounds[0],bounds[2],step)
    V=np.arange(bounds[1],bounds[3],step)
    grid=np.stack(np.meshgrid(U,V),axis=-1)
    xy=grid@t.axes.T
    valid=shapely.contains_xy(t.foot_local.buffer(-2),grid[...,0],grid[...,1])
    for spec in t.m[8]:
        axis,limit,top,g=reverse(spec)
        valid&=xy@axis<=limit-1.
    lum=t.sample(grid+offset).max(axis=2)
    threshold=150 if t.site=='5343804' else 142
    mask=ndi.binary_closing((lum<threshold)&valid,structure=np.ones((3,1)))
    mask=ndi.binary_opening(mask,structure=np.ones((4,4)))
    objects,n=ndi.label(mask)
    exclusions=shapely.union_all([Polygon(panel(*(np.array(row['geometry'][:4])*.01))) for row in openings]).buffer(.09)
    inner=t.foot_local.buffer(-1.92)
    parts=[]
    for j,(b,a) in enumerate(ndi.find_objects(objects)):
        w=(a.stop-a.start)*step
        d=(b.stop-b.start)*step
        if w<1.6 or w>2.8 or d<.78:continue
        fraction=np.mean(objects[b,a]==j+1)
        if fraction<(.72 if t.site=='5343804' else .82):continue
        x=U[a.start]+(w-step)*.5
        z=V[b.start]+(d-step)*.5
        raw=[int(round(v*20)) for v in (x,z,min(w-.18,1.98),d-.14)]
        corners=panel(*(np.array(raw)*.05))
        footprint=Polygon(corners)
        if not inner.contains(footprint) or exclusions.intersects(footprint):continue
        if any(np.max(side(q,corners@t.axes.T)) for q in t.m[8]):continue
        u,v=np.meshgrid(np.linspace(-w*.36,w*.36,6),np.linspace(-d*.36,d*.36,max(5,round(d*2))))
        sample=t.sample(np.stack((u,v),axis=-1)+[x,z]+offset).max(-1)
        if (sample<157).mean()<.79:continue
        parts.append([raw,footprint])
    if not parts:return []
    ls=shapely.STRtree([p[1] for p in parts])
    pairs=ls.query([p[1] for p in parts],predicate='intersects')
    overlap=set(j for i,j in pairs.T if i<j)
    return sorted([p[0] for i,p in enumerate(parts) if i not in overlap])
def assemble(site):
    t=Study(site)
    rows=register(t)
    pv=solar(t,rows)
    uid=t.ref['id']
    data=[[q['geometry'][0]//5,q['geometry'][1]//5,q['geometry'][4]] for q in rows]
    dimensions=rows[0]['geometry'][2:4]
    flat=lambda values:[v for record in values for v in record]
    result=dict(id=uid,site=site,source=icv_url(site),sha256=t.sha256,observations=rows,
              optical=INITIAL[site],metrics=metrics(rows),strips=len(pv),
              stripArea=round(sum(p[2]*p[3]*.05**2 for p in pv),2),
              packed=[*dimensions,flat(data),flat(pv)])
    print(site,result['metrics'],len(pv),result['stripArea'],flush=True)
    return result
def gather():
    GARNISH.mkdir(exist_ok=True,parents=True)
    rows=[assemble(site) for site in INITIAL]
    save(GARNISH/'observaciones.json',rows)
    save(GARNISH/'equipos.json',{r['id']:r['packed'] for r in rows})

if __name__=='__main__':gather()
