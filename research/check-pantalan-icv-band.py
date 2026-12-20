"""Read I3S-derived exploratory rays; resolution is triangles, not 10-cm grid."""
from pathlib import Path
import argparse, hashlib, json
import numpy as np
cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument("source",type=Path,help="I3S sampled grid NPZ with s, c, low and high arrays")
source=cli.parse_args().source
d=np.load(source);s,c=d['s'],d['c'];z=d['low'];top=d['high'];eps=1e-5

def pct(a,vals):
 return [round(float(x),3) for x in np.nanpercentile(a,vals)]

def section(a,b,lo,hi):
 sel=np.ix_((s>=a-eps)&(s<=b+eps),(c>=lo-eps)&(c<=hi+eps)); g=z[sel];k=top[sel];
 return dict(points=int(np.isfinite(g).sum()),p10_50_90=pct(g,[10,50,90]),maxLayers=round(float(np.max(k-g)),3))

sweep=[]
for st in (424,428.25,431,435,440,445,449,454,460):
 d0={name:section(st-.5,st+.5,lo,hi) for name,lo,hi in [('portsafe',8.9,9.7),('inside',4.5,6.1),('paintaxis',6.6,7.8)]}
 sweep.append(dict(s=st,med={k:v['p10_50_90'][1] for k,v in d0.items()},ranges=d0))
obsband=section(428.25,449,8.9,9.7)
assert obsband['points']==1872 and obsband['maxLayers']==0
print(json.dumps(dict(metadata='already extracted ICV Norte v2025 visual I3S; EPSG:3855, no absolute datum conversion',sha256=hashlib.sha256(source.read_bytes()).hexdigest(),obsband=obsband,sweep=sweep),indent=2))
