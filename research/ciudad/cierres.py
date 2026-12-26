"""Choose and trim physical street-facing walls and railing runs."""
from frentes import *

def lines_of(g):
    if g.is_empty:return
    if g.geom_type=='LineString':yield g
    elif hasattr(g,'geoms'):
        for item in g.geoms:yield from lines_of(item)

def school():
    """Point-check the court-facing run separately across gaps under crowns.

    The 2025 orthophoto, 2023 cloud and surveyed ICV
    trajectory identify the north half of one 154 m boundary. The inner
    entrance frontage and its south gate are outside this interpretation.
    """
    refs,_=fetch('puerto')
    line=next(line for key,code,line in lines(refs) if key=='4322388')
    full=np.asarray(line.coords)
    a=full[2];b=full[1]
    u=b-a;length=np.linalg.norm(u);u=u/length
    v=np.array([u[1],-u[0]])
    q,y,data,part,_=returns(17,0)
    s=(q-a)@u;d=(q-a)@v
    # Plinth and top rail belong to distinct bands of near-vertical returns.
    sel=(s>=0)&(s<=length)&(abs(d)<.33)
    low=sel&(y>.6)&(y<1.15)
    high=(s>=0)&(s<=np.linalg.norm(full[0]-a))&(abs(d)<.33)&(y>2.42)&(y<2.86)
    train=low&(part==0);gate=low&(part==1)
    assert train.sum()>=12 and gate.sum()>=6
    height=np.median(y[train]);bias=np.median(d[train])
    top=np.median(y[high&(part==0)])
    assert abs(np.median(y[gate])-height)<.12 and abs(np.median(d[gate])-bias)<.15
    assert (high&(part==0)).sum()>=6 and (high&(part==1)).sum()>=2
    assert abs(np.median(y[high&(part==1)])-top)<.2 and 2.45<top<2.85
    held=sel&(part==2)
    return dict(id='4322388',code='CON41',start=np.round(a+v*bias,2).tolist(),end=np.round(b+v*bias,2).tolist(),
        h=round(float(height),2),top=round(float(top),2),span=round(float(length),2),d=round(float(bias),3),
        a=int(train.sum()),b=int(gate.sum()),c=int(held.sum()),valid=int((held&low).sum()),light=None,
        train=np.round(s[train],2).tolist(),check=np.round(s[gate],2).tolist(),
        control=np.round(np.column_stack((s[held],y[held]-height)),3).tolist(),
        bands=[np.bincount(part[low],minlength=3).tolist(),np.bincount(part[high],minlength=3).tolist()],
        reviewed=True)

def fixtures(region):
    original=load(TERRITORY/'streets'/(region+'.bin'))
    for key,(_,items,*_) in original['tiles'].items():
        offset=np.array(list(map(int,key.split('_'))))*TILE
        for slot,px,pz,angle,*_ in items:
            centre=offset+np.asarray([px,pz])*.01
            t=np.array([math.cos(angle*.001),math.sin(angle*.001)])
            kind=original['items'][slot]
            if kind in ('lattice','bars','reedFence','rail','hedge','separator'):
                # Preserve all previous fence, hedge and railing modules.
                yield LineString([centre-t*1.52,centre+t*1.52]).buffer(1.48,quad_segs=3)
            elif kind in ('park','bay','estate'):
                yield LineString([centre-t*1.76,centre+t*1.76]).buffer(1.11,quad_segs=3)
            else:
                r=.23 if kind in ('drain','cover') else 1.15 if kind in ('bench','cane','bush') else .61
                yield Point(centre).buffer(r,quad_segs=3)

def trees(region):
    for p,k,r,h in crowns(region):
        yield p.buffer(.34+min(.77,r*.24),quad_segs=5)
    for p in load(CROWNS/(region+'.json')):
        r=p['r'];h=p['h']
        # Protect the lower trunk, including its rotated bole and leaning forks.
        margin=.16+min(.88,r*(.105 if h>=10 else .145 if h>=8 else .22 if h>=6 else .29))
        if (p['x'],p['z'])==(8586.8,112.4):
            # At the verified open railing, allow separately for solid and
            # thin portions. Use the maximum branch radius at any rotation.
            wood=load(ROOT/'dist/assets/materials/streets/tree-shape.json')['wood']
            q=np.asarray(wood['position']).reshape((-1,3))*.001
            def trunk(y):
                sub=q[q[:,1]<y*4.55/h]
                return np.max(np.hypot(sub[:,0],sub[:,2]))*r/2.55
            margin=max(.13+trunk(1.34),.054+trunk(3.10))
            assert .39<margin<.41
        yield Point(p['x'],p['z']).buffer(margin,quad_segs=5)

def paving(region):
    data=load(CROWNS/'vias'/('calles-'+region+'.bin'))
    if region!='puerto':return data
    # The previously interpolated outer sidewalk ran up to 42 cm beyond
    # the actual low wall. Trim that single ring against its measured line.
    q=school()
    start=np.array(q['start']);end=np.array(q['end'])
    u=(end-start)/np.linalg.norm(end-start);v=np.array([u[1],-u[0]])
    clip=Polygon([start+u*s+v*t for s,t in ((-.42,-.173),(-.42,2),(22,2),(22,-.173))])
    offset=np.array([8480,0]);edits=0
    for row in data['tiles']['53_0']:
        if data['layers'][row[0]]!='slab':continue
        pts=[np.asarray(path).reshape((-1,2))*.01+offset for path in row[2:]]
        original=Polygon(pts[0],pts[1:])
        if not original.intersects(clip):continue
        updated=clean(original.difference(clip),0)
        assert updated.geom_type=='Polygon' and 2<original.area-updated.area<9
        row[2:]=[np.rint((np.asarray(path.coords)[:-1]-offset)*100).astype(int).reshape(-1).tolist()
                 for path in [updated.exterior,*updated.interiors]]
        edits+=1
    assert edits==1
    return data

def walkways(region):
    data=paving(region)
    for key,cells in data['tiles'].items():
        offset=np.array(list(map(int,key.split('_'))))*TILE
        for slot,_,*rings in cells:
            paths=[np.asarray(q).reshape((-1,2))*.01+offset for q in rings]
            yield Polygon(paths[0],paths[1:])

def constraints(region):
    roads,objects,others,rails=mapped(region)
    axes=[];ways=[]
    for road in {**roads,**others}.values():
        if road.get('bridge'):continue
        axis=LineString(road['points'])
        if road.get('car'):
            axes.append(axis)
            ways.append(axis.buffer(max(1.88,road['width']*.45)+.29,quad_segs=3))
        elif road.get('foot') or road['kind'] in ('footway','path','pedestrian','cycleway'):
            ways.append(axis.buffer(.89,quad_segs=2))
    ways.extend(g.buffer(3.21,quad_segs=2) for g in rails)
    ways.extend(Point(q['x'],q['z']).buffer(.52,quad_segs=2) for q in objects.values())
    return Store(axes),[(Store(reserves(region)),.55),(Store(buildings(region)),.25),
        (Store(previous(region)),.18),(Store(walkways(region)),.155),(Store(ways),.018),
        (Store(fixtures(region)),.018),(Store(trees(region)),.012)]

def clip(line,layers):
    result=line;boundary=line.buffer(1.,cap_style='square')
    for lookup,pad in layers:
        if result.length<3:return []
        items=lookup.hit(boundary)
        for g in items:
            if result.distance(g)>pad+.007:continue
            if pad:g=g.buffer(pad,quad_segs=3)
            result=result.difference(g)
            if result.length<3:return []
    return [p for p in lines_of(result) if p.length>=3.3]

def silhouette(profile):
    # The reflected colour only modulates an architectural palette.
    color=profile['light']
    if profile['code']=='CON39':return 1
    if color:
        red,green,blue=color
        if red-green>15 and red-blue>13:return 2
        if blue-red>19 and green-red>4:return 3
        if np.mean(color)<93:return 1
    return 0

def trim(region,records):
    axes,layers=constraints(region)
    area=box(*BOUNDS[region]).buffer(-.2)
    if region=='puerto':
        special=school()
        records=[special]+[q for q in records if q['id']!=special['id']]
    closed=defaultdict(list);out=[]
    for r in sorted(records,key=lambda q:(q.get('reviewed',False),q['a']+q['b']),reverse=True):
        line=LineString([r['start'],r['end']])
        contacts=axes.hit(line.buffer(18.5,quad_segs=2))
        if not len(contacts):continue
        window=shapely.union_all([g.buffer(18.5,quad_segs=2) for g in contacts])
        potential=line.intersection(area).intersection(window)
        if potential.length<3.6:continue
        for base in lines_of(potential):
            for segment in clip(base,layers):
                i,j=map(int,np.floor(np.asarray(segment.centroid.coords[0])/100))
                for k in range(i-1,i+2):
                    for l in range(j-1,j+2):
                        for other in closed.get((k,l),()):
                            if other.intersects(segment):segment=segment.difference(other)
                for retained in lines_of(segment):
                    if retained.length<4.2:continue
                    a,b=np.round(np.asarray(retained.coords)[[0,-1]],2)
                    u,v=sorted([line.project(Point(a)),line.project(Point(b))])
                    def present(x):return u<=x<=v
                    train=[x for x in r['train'] if present(x)]
                    gate=[x for x in r['check'] if present(x)]
                    if not r.get('reviewed'):
                        if len(train)<3 or not gate:continue
                        if np.ptp(train+gate)<min(4.5,(v-u)*.41):continue
                    elif len(train)+len(gate)<3:continue
                    test=[e for x,e in r['control'] if present(x)]
                    q=LineString([a,b])
                    closed[i,j].append(q.buffer(.30,quad_segs=3))
                    out.append(dict(id=r['id'],code=r['code'],start=a.tolist(),end=b.tolist(),
                        h=r['h'],top=r['top'],tint=silhouette(r),span=round(q.length,2),shift=r['d'],
                        a=len(train),b=len(gate),c=len(test),residuals=test))
    return out

def bundle(region,records):
    rows=defaultdict(list)
    for q in records:
        a,b=np.asarray(q['start']),np.asarray(q['end'])
        axis=LineString([a,b])
        for i,j in grid(axis.bounds,TILE):
            start=np.array([i,j])*TILE
            frame=box(*start,*(start+TILE))
            link=axis.intersection(frame)
            if link.length<.05:continue
            local=np.rint((np.asarray(link.coords)[[0,-1]]-start)*100).astype(int).reshape(-1).tolist()
            rows[f'{i}_{j}'].append([*local,round(q['h']*100),round((q['top'] or 0)*100),q['tint']])
    cells={k:rows[k] for k in sorted(rows)}
    primary=paving(region)
    payload={**primary,'edges':cells}
    raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False).encode()
    file=EDGE/('calles-'+region+'.bin')
    file.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
    dif=file.stat().st_size-(CROWNS/'vias'/file.name).stat().st_size
    report=dict(region=region,occupied=len(cells),newTiles=len(set(rows)-set(primary['tiles'])),
       parts=len(records),ids=len({q['id'] for q in records}),rails=sum(bool(q['top']) for q in records),
       cuts=sum(len(p) for p in rows.values()),length=round(sum(q['span'] for q in records),2),
       bytes=file.stat().st_size,difference=dif,sha256=digest(file))
    print(report,flush=True)
    save(EDGE/(region+'-cerramientos.json'),dict(report=report,records=records))
    return report

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('region',nargs='*')
    parser.add_argument('--dist',action='store_true')
    args=parser.parse_args()
    for r in args.region or BOUNDS:
        rows=calculate(r,workers=1)
        result=trim(r,rows)
        bundle(r,result)
        if args.dist:
            name='calles-'+r+'.bin'
            (ASSET/name).write_bytes((EDGE/name).read_bytes())
