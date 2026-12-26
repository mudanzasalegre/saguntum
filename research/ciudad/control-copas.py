"""Independent opening and obstacle checks after rebuilding all three areas."""
import math,importlib.util
from copas import *
spec=importlib.util.spec_from_file_location('control',ROOT/'research/ciudad/control-vias.py')
audit=importlib.util.module_from_spec(spec)
spec.loader.exec_module(audit)
audit.OUT=CROWNS/'vias'
rows=load(CROWNS/'arbolado.bin')['rows']
expected={(round(u/10,1),round(v/10,1)):(h/10,r/10) for u,v,h,r,shade in rows}
assert len(expected)==len(rows)
total=0
allresults=[]
for region in BOUNDS:
    record=load(CROWNS/(region+'.json'))
    old=baseline(region);targets=STRtree([p for p,r in old])
    positions=STRtree([Point(q['x'],q['z']) for q in record])
    walls=Store(buildings(region));locked=Store(reserves(region))
    plan=load(audit.OUT/('calles-'+region+'.bin'))
    pavement=[];pits=[]
    for key,cells in plan['tiles'].items():
        offset=np.array(list(map(int,key.split('_'))))*plan['step']
        for k,_,*rings in cells:
            paths=[np.array(p).reshape(-1,2)*.01+offset for p in rings]
            shape=Polygon(paths[0],paths[1:])
            if plan['layers'][k]=='earth':pits.append(shape)
            else:pavement.append(shape)
    openings=Store(pits)
    ground=Store(pavement)
    least={'facade':math.inf,'visit':math.inf,'former':math.inf,'new':math.inf,'lane':math.inf}
    planted=0
    for i,q in enumerate(record):
        p=positions.geometries[i];r=q['r'];h=q['h']
        assert expected[(p.x,p.y)]==(h,r)
        wall=p.distance(walls.tree.geometries[walls.tree.nearest(p)])-r
        visit=p.distance(locked.tree.geometries[locked.tree.nearest(p)])-r
        assert wall-.31*r>.099 and visit-.31*r>.099
        original=p.distance(targets.geometries[targets.nearest(p)])
        approach=positions.query_nearest(p,exclusive=True,return_distance=True)
        other=min(approach[1])
        road=p.distance(ground.tree.geometries[ground.tree.nearest(p)])
        if q['footway']:
            assert len(openings.hit(p))==1,(region,q)
            planted+=1
        assert wall>=.64 and visit>=-.12 and original>=3.199 and other>=3.399 and road>.15,(region,q,wall,visit,original,other,road)
        for k,d in zip(least,[wall,visit,original,other,road]):least[k]=min(least[k],round(float(d),3))
    total+=len(record)
    tested=[q for q in record if q['ch'] is not None]
    e=np.array([abs(q['ch']-q['h']) for q in tested])
    result={'region':region,'n':len(record),'controlled':len(tested),'median':round(float(np.median(e)),2),
            'p90':round(float(np.quantile(e,.9)),2),'extraPits':planted,'least':least}
    allresults.append(result)
    print(result,flush=True)
    audit.audit(region,True)
assert total==len(expected)
save(CROWNS/'control.json',allresults,2)
