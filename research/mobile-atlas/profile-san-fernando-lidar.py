import json,sys,numpy as np,laspy
from scipy.spatial import cKDTree
j=json.load(open(sys.argv[1])); v=np.array(j['axes']); d=np.diff(v,axis=0); ls=np.linalg.norm(d,axis=1); ds=np.r_[0,np.cumsum(ls)]
all=[]
for name,source in zip(('2009','2015'),sys.argv[2:4]):
 pj=[]
 with laspy.open(source) as f:
  for c in f.chunk_iterator(200_000):
   m=(c.x>=v[:,0].min()-3)&(c.x<=v[:,0].max()+3)&(c.y>=v[:,1].min()-3)&(c.y<=v[:,1].max()+3)
   if not m.any():continue
   x,y,z=np.array(c.x)[m],np.array(c.y)[m],np.array(c.z)[m]
   P=np.array([x,y]).T
   kclass=np.array(c.classification)[m]
   a=P[:,None,:]-v[:-1]; t=np.sum(a*d,axis=2)/ls**2
   dd=np.linalg.norm(a-np.clip(t,0,1)[:,:,None]*d,axis=2)
   for i,k in enumerate(dd.argmin(axis=1)):
    ux,un=d[k]/ls[k]; dist=dd[i,k]; u=t[i,k]
    if dist>2.8 or not 0<=u<=1:continue
    perp=un*a[i,k,0]-ux*a[i,k,1]
    pj.append(dict(y=float(z[i]), E=float(x[i]),N=float(y[i]),s=float(ds[k]+u*ls[k]),t=float(perp),k=int(k),ux=float(ux),uz=float(-un),cls=int(kclass[i]),flight=name))
 all.extend(pj)
for y in ('2009','2015'):
 p=[x for x in all if x['flight']==y]
 print(y,len(p),{k:sum(r['cls']==2 and abs(r['t'])<=.55 and (k==r['k'] or k==-1) for r in p) for k in range(-1,6)},file=sys.stderr)
a,b=[[p for p in all if p['flight']==y and p['cls']==2 and abs(p['t'])<=.65 and p['s']>2] for y in ('2009','2015')]
tree=cKDTree([(r['E'],r['N']) for r in b])
candidates=[]
for i,p in enumerate(a):
 for k in tree.query_ball_point([p['E'],p['N']],r=.55):
  q=b[k]; D=np.hypot(p['E']-q['E'],p['N']-q['N'])
  if abs(p['s']-q['s'])<=.6 and p['k']==q['k']:candidates.append((D,i,k))
usedA,usedB,result=set(),set(),[]
for dd,i,k in sorted(candidates):
 if i in usedA or k in usedB:continue
 p,q=a[i],b[k]
 result.append(dict(dist=float(dd),dy=round(q['y']-p['y'],3),p=p,q=q))
 usedA.add(i);usedB.add(k)
json.dump({'base':j['base'],'distTolerance':.55,'pairs':sorted(result,key=lambda p:p['p']['s']),'points':sorted(a+b,key=lambda p:p['s'])},sys.stdout,indent=2)
