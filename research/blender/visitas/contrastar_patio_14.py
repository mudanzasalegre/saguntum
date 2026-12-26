"""Segunda lectura del patio del número 14. Se retienen los retornos múltiples."""
import sys
import json
import hashlib
sys.dont_write_bytecode=True
from medidas import read,options,ROOT,laspy,np
index=read(ROOT/'docs/sagunto-miniatura/blender-visitas/02-plaza-mayor/pm02-qa.json')['reference']
ref=next(t for t in index['tiles'] if t['tile']=='733-4396')
source=options().tiles/ref['name']
assert hashlib.sha256(source.read_bytes()).hexdigest()==ref['sha256']
d=laspy.read(source)
frame=index['frames']['14']
O=np.array(index['origin'])
C=np.array(frame['origin'])
B=np.array(frame['basis'])
P=np.column_stack([np.asarray(getattr(d,n))for n in 'xyz'])-O
L=(P-C)@B
x,neg,z=L.T
y=-neg
patch=(.05<x)&(x<4.55)&(21.32<y)&(y<23.33)
high=patch&(z>16.)
n,r=np.asarray(d.number_of_returns),np.asarray(d.return_number)
classification=np.asarray(d.classification)
obs={'reference':ref,'origin':O.tolist(),'frame14':frame,'count':int(patch.sum()),
     'windowM':{'localX':[.05,4.55],'depth':[21.32,23.33]},'echoes':[],'classes':{},
     'flightlines':np.unique(d.point_source_id[patch]).tolist()}
for idx in np.flatnonzero(high):
    q=np.flatnonzero(d.gps_time==d.gps_time[idx])
    assert len(q)==n[idx] and len(np.unique(r[q]))==len(q)
    obs['echoes'].append({'pulse':int(idx),'returns':[
        dict(order=int(r[i]),point=tuple(P[i]+O),local=L[i].tolist(),intensity=int(d.intensity[i]),
             classification=int(classification[i]),inside=bool(patch[i]))for i in q]})
for cls in np.unique(classification[patch]):
    subset=patch&(classification==cls)
    def count(k):return dict(all=int((subset&k).sum()),single=int((subset&k&(n==1)).sum()))
    obs['classes'][str(cls)]=dict(total=count(True),below450=count(z<4.5),
        between450and1100=count((z>=4.5)&(z<11.)),between1100and1600=count((z>=11.)&(z<16.)),
        above1600=count(z>=16.))
num=(n==1)&(classification==6)&(d.overlap==0)&(d.withheld==0)&(d.synthetic==0)
a,b,c=index['fits']['low14']['coefficients']
errors=x*a+neg*b+c-z
obs['highVsLow']=[]
for i in np.flatnonzero(high):
    delta=np.linalg.norm(L[:,:2]-L[i,:2],axis=1)
    neighbours=patch&num&(z<4.5)
    k=np.flatnonzero(neighbours)[delta[neighbours].argmin()]
    obs['highVsLow'].append(dict(upperLocal=L[i].tolist(),single=bool(n[i]==1),
         nearestSingleLow=L[k].tolist(),horizontalDistanceM=float(delta[k]),
         lowerPlaneErrorM=float(errors[i])))
file=options().destination/'pm02-echoes14.json'
file.write_text(json.dumps(obs,ensure_ascii=False,indent=2),encoding='utf8')
print(obs['count'],obs['flightlines'],obs['classes'])
print([r for r in obs['highVsLow']if r['single']])
