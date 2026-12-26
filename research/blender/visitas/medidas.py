"""Numerical helpers for visits using the original PNOA third-coverage tiles.
System Python. No extraction requires direct Blender access.
"""
from pathlib import Path
import json
import hashlib
import sys
import argparse
import numpy as np
import shapely
from pyproj import Transformer
from shapely.geometry import Polygon

ROOT=Path(__file__).resolve().parents[3]
TMP=ROOT/'research'/'qa-integracion'
DATA=ROOT/'dist'/'assets'/'data'
sys.path.append(str(TMP/'libs'))
import laspy

def read(path):
    return json.loads(Path(path).read_text(encoding='utf-8-sig'))

def options():
    p=argparse.ArgumentParser()
    p.add_argument('--tiles',type=Path,default=Path.home()/'Downloads')
    p.add_argument('--destination',type=Path,default=TMP/'taller')
    return p.parse_args()

def stats(values):
    q=np.asarray(values,dtype=float)
    return dict(n=len(q),rms=float(np.sqrt(np.mean(q*q))),median=float(np.median(q)),
                p95abs=float(np.quantile(np.abs(q),.95)),maxabs=float(np.max(np.abs(q))))

def fit(points,axes,seed,minimum=.067,fraction=.22):
    """Fixed split before fitting, with robust rejection on training data only."""
    n=len(points)
    assert n>=8 and n>=len(axes)+6,n
    design=np.column_stack([points[:,axes],np.ones(n)])
    test=np.zeros(n,dtype=bool)
    test[np.random.default_rng(seed).permutation(n)[:max(3,round(fraction*n))]]=True
    mask=~test
    for _ in range(6):
        a=np.linalg.lstsq(design[mask],points[mask,2],rcond=None)[0]
        errors=design@a-points[:,2]
        limit=max(minimum,4.4*np.median(np.abs(errors[mask])))
        ok=(~test)&(np.abs(errors)<limit)
        assert ok.sum()>=len(axes)+2
        if np.array_equal(ok,mask):break
        mask=ok
    a=np.linalg.lstsq(design[mask],points[mask,2],rcond=None)[0]
    errors=design@a-points[:,2]
    return dict(axes=list(axes),coefficients=a.tolist(),seed=seed,
                train=stats(errors[mask]),holdout=stats(errors[test]),all=stats(errors),
                excludedTraining=int((~mask&~test).sum()),testIndices=np.flatnonzero(test).tolist())

class Survey:
    def __init__(self,origin,description,tiles,folder,crop,classes=(6,)):
        catalog=read(ROOT/'research/blender/lidar-cnig.json')
        self.origin=np.array(origin,dtype=float)
        self.proj=Transformer.from_crs(4326,25830,always_xy=True)
        self.index=dict(origin=self.origin.tolist(),description=description,citation=catalog['source'],
                        crs=catalog['crs'],tiles=[],classes=list(classes),xyCrop=list(crop),
                        frames={},fits={},samples={})
        clouds=[]
        self.data={}
        for tile in tiles:
            ref=next(r for r in catalog['tiles'] if r['tile']==tile)
            source=folder/ref['name']
            assert hashlib.sha256(source.read_bytes()).hexdigest()==ref['sha256']
            self.index['tiles'].append(ref)
            las=laspy.read(source)
            mask=(las.number_of_returns==1)&(las.return_number==1)&np.isin(np.asarray(las.classification),classes)
            mask&=(las.synthetic==0)&(las.overlap==0)&(las.withheld==0)
            x,y,z=[np.asarray(getattr(las,j))-v for j,v in zip('xyz',self.origin)]
            mask&=(x>crop[0])&(x<crop[1])&(y>crop[2])&(y<crop[3])
            cls=np.asarray(las.classification)[mask]
            clouds.append(np.column_stack([x[mask],y[mask],z[mask],cls]))
            del las,x,y,z,cls
        self.all=np.unique(np.vstack(clouds),axis=0)
        self.points=self.all[self.all[:,3]==classes[0],:3]

    def project(self,coordinates):
        return np.stack(self.proj.transform(*np.array(coordinates).T),axis=1)-self.origin[:2]

    def shape(self,item):
        return Polygon(self.project(item['coordinates']),[self.project(r)for r in item.get('holes',[])])

    def subset(self,polygon,margin=0,cloud=None):
        p=self.points if cloud is None else cloud
        return p[shapely.contains_xy(polygon.buffer(-margin),p[:,0],p[:,1])]

    def frame(self,name,p1,p2,sign=1):
        a,b=np.asarray(p1)[:2],np.asarray(p2)[:2]
        e=(b-a)/np.linalg.norm(b-a)
        B=np.array([[e[0],e[1],0],[sign*e[1],-sign*e[0],0],[0,0,1.]]).T
        C=np.r_[(a+b)*.5,0.]
        self.index['frames'][name]=dict(origin=C.tolist(),basis=B.tolist(),width=float(np.linalg.norm(b-a)))
        return (self.points-C)@B

    def band(self,key,frame,limits,seed,axes=(0,1),minimum=.067,parcel_margin=None):
        f=self.index['frames'][frame]
        local=(self.points-np.asarray(f['origin']))@np.asarray(f['basis'])
        x,y,h=local.T
        a,b,c,d,lo,hi=limits
        area=(x>a)&(x<b)&(y>c)&(y<d)
        cluster=area&(h>lo)&(h<hi)
        if parcel_margin is not None:
            polygon=Polygon(f['footprint']).buffer(-parcel_margin)
            cluster&=shapely.contains_xy(polygon,self.points[:,0],self.points[:,1])
        self.data[key]=self.points[cluster]
        self.data[key+'_all']=self.points[area]
        model=fit(local[cluster],axes,seed,minimum)
        model.update(frame=frame,cluster=list(limits))
        if parcel_margin is not None:model.update(parcelMarginM=parcel_margin)
        self.index['fits'][key]=model
        return model

    def save(self,path,tag):
        path.mkdir(parents=True,exist_ok=True)
        self.index['samples']={k:len(v)for k,v in self.data.items()}
        for name,f in self.index['fits'].items():
            print(name,f['all']['n'],'fit',round(f['train']['rms'],4),
                  'holdout',round(f['holdout']['rms'],4),'excluded',f['excludedTraining'])
        (path/(tag+'-input.json')).write_text(json.dumps(self.index,indent=2,ensure_ascii=False),encoding='utf8')
        np.savez_compressed(path/(tag+'-points.npz'),**self.data)
