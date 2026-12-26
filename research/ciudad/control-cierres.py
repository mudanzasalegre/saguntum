"""Check the quantised boundary centre lines against the project data."""
import math,importlib.util
from cierres import *
spec=importlib.util.spec_from_file_location('compare',ROOT/'research/ciudad/control-vias.py')
compare=importlib.util.module_from_spec(spec);spec.loader.exec_module(compare)
compare.OUT=EDGE
def check(region):
    data=load(EDGE/('calles-'+region+'.bin'))
    trace=load(EDGE/(region+'-cerramientos.json'))['records']
    official,_=fetch(region)
    owners={fid:line for fid,code,line in lines(official)}
    axes,layers=constraints(region)
    records=[];details=[];length=0.
    for key,edges in data['edges'].items():
        i,j=map(int,key.split('_'));base=np.asarray([i,j])*160
        for row in edges:
            xy=np.asarray(row[:4]).reshape((-1,2))*.01+base
            geometry=LineString(xy)
            records.append(geometry);details.append((key,row))
            length+=geometry.length
    envelopes=STRtree(records)
    worst=0.;closest=[math.inf]*len(layers)
    for i,r in enumerate(records):
        for j in envelopes.query(r.buffer(.26)):
            if j<=i:continue
            q=records[j];a=details[i][1];b=details[j][1]
            # Consecutive pieces on a tile limit share a single station.
            if a[4:]==b[4:] and r.distance(q)<.003:
                assert r.intersection(q).length<.003
                continue
            assert r.distance(q)>.235,(region,i,r,q,r.distance(q))
        for k,(grid,pad) in enumerate(layers):
            for g in grid.hit(r.buffer(.84)):
                dist=g.distance(r)
                closest[k]=min(closest[k],dist)
                assert dist>=pad-.009 if pad else not g.intersects(r),(k,r,dist,pad)
    for q in trace:
        g=LineString([q['start'],q['end']])
        distance=max(Point(p).distance(owners[q['id']]) for p in g.coords)
        assert distance<.785,(q['id'],distance)
        worst=max(worst,distance)
    residuals=np.abs([e for q in trace for e in q['residuals']])
    summary=dict(area=region,segments=len(trace),pieces=len(records),covered=len({p['id'] for p in trace}),
                 length=round(length,3),maxDistance=round(worst,3),gaps=[round(v,3) if v<math.inf else None for v in closest],
                 test=len(residuals),allMedian=round(float(np.median(residuals)),3),allP90=round(float(np.quantile(residuals,.9)),3),
                 fit=sum(p['a'] for p in trace),accept=sum(p['b'] for p in trace),
                 inBand=int(np.count_nonzero(residuals<=.4)))
    print('REVISADO',summary,flush=True)
    save(EDGE/(region+'-control-ejes.json'),summary,2)
    if region=='puerto':compare.audit(region,True)
for r in BOUNDS:check(r)
