"""Independent, physical footprint audit after quantisation, in municipal metres.

No mutation of the model. The geometric comparison uses decoded final rings
and an index built directly from the unmodified cadastral and paving sources.
"""
from pavimentos import *

def audit(region,local):
    model=load((OUT if local else ASSET)/('calles-'+region+'.bin'))
    stock=Store(previous(region));facade=Store(buildings(region));reserved=Store(reserves(region))
    coverage={};checks=Counter();worst=Counter();witness={};steps=defaultdict(list)
    for key,cells in model['tiles'].items():
        i,j=map(int,key.split('_'));origin=np.array([i,j])*TILE
        x,z=origin
        raw=[];paint=[];curbs=[]
        for idx,a,*rings in cells:
            paths=[origin+np.array(q).reshape((-1,2))*.01 for q in rings]
            shape=Polygon(paths[0],paths[1:])
            if not shape.is_valid or shape.area<.01:raise ValueError((key,idx,a,shape.wkt[:300]))
            tag=model['layers'][idx]
            if tag=='zebra':paint.append(shape)
            else:raw.append(shape)
            if tag=='kerb':curbs.append(shape)
        part=shapely.union_all(raw)
        coverage[key]=part
        overlays={'old':stock,'buildings':facade,'visits':reserved}
        q={'double':sum(p.area for p in raw)-part.area,'zebraOut':shapely.union_all(paint).difference(part).area,
           'area':part.area,'rim':sum(p.area for p in curbs)}
        for name,lookup in overlays.items():
            overlap=lookup.hit(part)
            q[name]=sum(p.intersection(part).area for p in overlap)
        for label,v in q.items():
            checks[label]+=v
            if v>worst[label]:worst[label]=v;witness[label]=key
        if checks['old']>1 or checks['buildings']>1:print('overlap',key,q,flush=True);break
    for key,part in coverage.items():
        i,j=map(int,key.split('_'));x,z=i*TILE,j*TILE
        for line,other in [(LineString([(x+TILE,z),(x+TILE,z+TILE)]),f'{i+1}_{j}'),
                           (LineString([(x,z+TILE),(x+TILE,z+TILE)]),f'{i}_{j+1}')]:
            if other not in coverage:continue
            a=part.intersection(line);b=coverage[other].intersection(line)
            difference=a.symmetric_difference(b).length
            if difference>.025:
                steps[key].append([other,round(difference,3)])
                checks['seam']+=difference
            checks['shared']+=a.intersection(b).length
    report={'region':region,'tiles':len(coverage),'sums':dict(checks),'worst':dict(worst),'keys':witness}
    print(json.dumps(report,indent=2))
    report['seams']=steps
    save(OUT/(region+'-control.json'),report)
    for tag in ('old','buildings','visits'):
        assert checks[tag]<.01,(tag,checks[tag])

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('region',choices=BOUNDS)
    cli.add_argument('--local',action='store_true')
    args=cli.parse_args()
    audit(args.region,args.local)
