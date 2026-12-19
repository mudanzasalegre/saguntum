"""Reproduce the two existing ICV samples; no network paths or source writes."""
import argparse
import json
from pathlib import Path
import laspy
import numpy as np
args=argparse.ArgumentParser(description=__doc__)
args.add_argument('native_result',type=Path)
args.add_argument('laz2009',type=Path)
args.add_argument('laz2015',type=Path)
a=args.parse_args()
B=json.loads(a.native_result.read_text())
assert B['sha']=='9b9b9a418a9de91215b18a48918b397d9e75fb31'
rows=[];models=[]
for year, path in [('2009',a.laz2009),('2015',a.laz2015)]:
 s=laspy.read(path)
 E,N,H,C=np.asarray(s.x),np.asarray(s.y),np.asarray(s.z),np.asarray(s.classification)
 x=E-B['centre']['E'];z=B['centre']['N']-N
 a=x*B['axis'][0]+z*B['axis'][1];t=x*B['across'][0]+z*B['across'][1]
 mask=(abs(a)<=2.4)&(abs(t)<=2.9)
 for i in np.flatnonzero(mask):
  rows.append(dict(year=year,E=float(E[i]),N=float(N[i]),z=float(H[i]),s=float(a[i]),t=float(t[i]),classification=int(C[i])))
 fit=mask&(C==2)&(t>=-.45)&(t<=1.45)
 M=np.array([np.ones(sum(fit)),a[fit],t[fit]]).T
 c,*_=np.linalg.lstsq(M,H[fit],rcond=None)
 models.append(dict(layer=year,n=int(sum(fit)),h0=c[0],along=c[1],across=c[2],rms=np.mean((H[fit]-M@c)**2)**.5))
pairs=[]
t0=[r for r in rows if r['year']=='2009' and r['classification']==2]
t1=[r for r in rows if r['year']=='2015' and r['classification']==2]
for a in t1:
 choices=[]
 for b in t0:
  ds=np.hypot(a['s']-b['s'],a['t']-b['t']);dz=a['z']-b['z']
  if ds<=.65 and abs(dz)<=.25:
   choices.append((ds+abs(dz),ds,dz,b))
 if choices:
  _,ds,dz,b=min(choices,key=lambda w:w[0])
  pairs.append(dict(echo2015=a,echo2009=b,separation=ds,difference=dz))
print(json.dumps(dict(profile=B['centre'],range=dict(s=2.4,t=2.9),modelsInner=models,pairs=pairs,rows=rows),indent=2))
