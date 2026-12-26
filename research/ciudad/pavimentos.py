"""Compile surveyed road strips on the public Atlas' 160 m paving grid.

Run vias.py first. Keep original OSM topology, cadastral blocks, monument
envelopes and all detailed, previously modelled sidewalks and roundabouts.
Use local ground transitions to locate kerbs. Keep every accepted reference in
the QA ledger, including the independent class-2 audit on each fitted side.
"""
from vias import *
from pyproj import Transformer
from shapely import STRtree
import shapely.ops
from shapely.geometry import GeometryCollection
import subprocess

SIDES=(('left',-1),('right',1))
PROTECTED={'puerto':[(9530,-84,9837,546),(9195,1352,9425,1540)],
           'sagunto':[(2630,-1260,4200,-790),(2890,-930,3830,-240)],
           'almarda':[]}
TILE=160
def pieces(geom):
    if geom.is_empty:return
    if geom.geom_type=='Polygon':yield geom
    elif hasattr(geom,'geoms'):
        for g in geom.geoms:yield from pieces(g)

def clean(geom,tol=.016):
    if geom.is_empty:return geom
    if not geom.is_valid:geom=shapely.make_valid(geom)
    if tol:geom=geom.simplify(tol,preserve_topology=True)
    return shapely.set_precision(geom,.01)

def polygons(geom):
    return [p for p in pieces(clean(geom,0)) if p.area>=.01]

def close_gaps(g,radius,active):
    grown=g.buffer(radius,quad_segs=2).buffer(-radius,quad_segs=2)
    if g.area-grown.area>max(.25,g.area*.001):
        # Narrow oblique streets can lose a component when both buffers run
        # on a fixed grid. Repeat at full precision, then restore the grid.
        original=shapely.set_precision(g,0)
        grown=original.buffer(radius,quad_segs=2).buffer(-radius,quad_segs=2)
        grown=union([g,clean(grown,0)])
    return clean(grown.intersection(active),0)

def union(gs):
    seq=[p for g in gs if not g.is_empty for p in pieces(g)]
    return shapely.set_precision(shapely.union_all(seq,grid_size=.01) if seq else Polygon(),.01)

def previous(region):
    plan=load(TERRITORY/'streets'/(region+'.bin'))
    for key,(cells,*_) in plan['tiles'].items():
        origin=np.array(list(map(int,key.split('_'))))*plan['step']
        for _,_,*rings in cells:
            rr=[np.array(r).reshape((-1,2))*.01+origin for r in rings]
            if rr and len(rr[0])>=3:
                yield from pieces(clean(Polygon(rr[0],rr[1:]),0))

def buildings(region):
    for i,j in grid(BOUNDS[region],500):
        f=TERRITORY/f'b/{i}_{j}.json'
        if not f.exists():continue
        for b in load(f)['buildings']:
            if not b.get('rings') or len(b['rings'][0])<3:continue
            yield from pieces(clean(Polygon(b['rings'][0],b['rings'][1:]),0))

def reserves(region):
    # All official stops are data inputs. Preserve exterior route envelopes too.
    transform=Transformer.from_crs(4326,25830,always_xy=True).transform
    scope=box(*BOUNDS[region]).buffer(70)
    for k,data in load(TERRITORY/'visit-stops.json').items():
        points=[]
        for stop in data['stops']:
            if not stop.get('coordinate'):continue
            e,n=transform(*stop['coordinate'])
            p=Point(e-730000,4395000-n)
            if p.within(scope):points.append(p)
        if not points:continue
        if k in ('rio-palancia','dunas-almarda','pantalan-maritimo'):
            yield union([p.buffer(38,quad_segs=5) for p in points])
        else:
            yield shapely.convex_hull(shapely.MultiPoint(points)).buffer(48,quad_segs=5)
    for bounds in PROTECTED[region]:yield box(*bounds)

def crowns(region):
    meta=load(TERRITORY/'canopy/index.json')
    radii=np.fromfile(TERRITORY/'canopy/clearance.bin',dtype='u1')
    data=np.fromfile(TERRITORY/'canopy/crowns.bin',dtype=[('x','<u2'),('z','<u2'),('h','u1'),('w','u1'),('g','u1')])
    assert len(data)==meta['count']==len(radii)
    area=box(*BOUNDS[region])
    n=0
    for i,j,count in meta['tiles']:
        if area.intersects(box(i*500,j*500,i*500+500,j*500+500)):
            for idx in range(n,n+count):
                if not radii[idx]:continue
                q=data[idx];x=i*500+.25*q['x'];z=j*500+.25*q['z']
                if (x,z) in [(8295.75,1300.75),(3113.75,-983.75),(3154,-981.25)]:continue
                yield Point(x,z),idx,float(radii[idx])*.1,int(q['h'])
        n+=count

class Store:
    def __init__(self,geoms):
        self.tree=STRtree(list(geoms))
    def hit(self,geom,predicate='intersects'):
        return self.tree.geometries[self.tree.query(geom,predicate=predicate)]
    def cut(self,geom):
        return union(self.hit(geom))
    def setback(self,p,n):
        ray=LineString([p,p+n*16.5]);parcels=self.hit(ray)
        if not len(parcels):return math.inf
        pt=Point(p)
        return min(ray.project(shapely.ops.nearest_points(pt,ray.intersection(parcel))[1]) for parcel in parcels)

def height_band(near,p,t,sign,n,radius,sec):
    """Estimate usable width beyond a step, stopping at ground discontinuities."""
    span=min(5,sec['span']);a=p+n*(radius+2.55)
    off=abs(n)*2.65+abs(t)*span
    cloud=select((*a-off,*a+off),classes=(2,3,4,5))
    if len(cloud)<8:return 0
    x,z=cloud['x']*.001,cloud['z']*.001
    u=(x-p[0])*n[0]+(z-p[1])*n[1]-radius
    s=(x-p[0])*t[0]+(z-p[1])*t[1]
    sel=(abs(s)<span)&(u>.15)&(u<5.05)&(split(x,z)!=2)
    if sel.sum()<9:return 0
    cloud=cloud[sel];u=u[sel];s=s[sel]
    h=cloud['y']*.001-sec['grade']*s
    ok=(cloud['c']==2)
    m=ok&(u<1.12)
    if m.sum()<5:return 0
    y0=np.median(h[m])
    ground=ok&(np.abs(h-y0)<.086+.032*u)
    # A canopy above a pavement is compatible with a sidewalk. A ground void
    # followed by a ditch, soil bank or second carriageway terminates the strip.
    end=.18
    for d in np.arange(.18,4.4,.48):
        m=(u>=d)&(u<d+.56)
        if (m&ground).sum()<3 or (m&ground).sum()<.59*(m&ok).sum():break
        end=d+.56
    if near<5.2 and near<end+1.25:return round(near,2)
    return round(min(3.35,end),2)

def supported(sec,key,sign,road,parcels):
    sample=sec.get(key)
    if not sample:return None
    if sample.get('shrub',0)>.40 or sample.get('ndvi',0)>.18:return None
    if road.get('sidewalk')=='no':return None
    p=np.array([sec['x'],sec['z']]);t=np.array(sec['t'])
    n=sign*np.array([-t[1],t[0]])
    r=sample['r']
    if r<1.65 or sample['mad']>.036:return None
    street=parcels.setback(p,n)
    gap=street-r
    if gap<.6:return None
    width=height_band(gap,p,t,sign,n,r,sec)
    if width<.82:return None
    return {'d':sec['d'],'r':r,'w':width,'front':round(street,2) if street<math.inf else None,
            'h':sample['h'],'c':sample['c'],'rgb':sample.get('rgb')}

def finish(samples):
    rgb=[s['rgb'][:3] for s in samples if s.get('rgb') and min(s['rgb'][:3])>78 and max(s['rgb'][:3])<241]
    if not rgb:return 'slab'
    r,g,b=np.median(rgb,axis=0)
    if r-b>36 and r-g>19:return 'apricot'
    if r-b>14 and r>=g:return 'cream'
    return 'slab'

def smooth(samples):
    out=[]
    for i,s in enumerate(samples):
        # Suppress an isolated radius excursion in the middle of a stable row.
        # Keep distinct widths at junctions and where parking changes sides.
        if 0<i<len(samples)-1:
            a,b=samples[i-1],samples[i+1]
            if b['d']-a['d']<38 and abs(a['r']-b['r'])<.7 and abs(s['r']-a['r'])>2.6:continue
        out.append(s)
    return out

def crossings(region,roads,objects):
    markers=sorted((o for o in objects.values() if o['kind']=='crossing' and
                    'heading' in o and o.get('width',0)>0),key=lambda o:o['id'])
    observed=load(ROOT/'research/ciudad/observaciones-calles.json').get(region,{})
    for i,(credit,road,x,z,width) in enumerate(observed.get('pasos',[])):
        assert credit in observed['fuentes']
        path=axis(roads[road]);p=Point(x,z);s=path.project(p)
        assert path.distance(p)<2.1
        if any(math.hypot(x-m['x'],z-m['z'])<2.8 for m in markers):continue
        t=np.array(path.interpolate(s+1).coords[0])-np.array(path.interpolate(s-1).coords[0])
        markers.append(dict(id=-(i+1),x=x,z=z,heading=math.atan2(*t),width=width))
    return markers

def interpolate(points,steps,crossing):
    position=np.array([p['d'] for p in points])
    radius=np.array([p['r'] for p in points])
    width=np.array([p['w']+(.48 if p['front'] and p['r']+p['w']>=p['front']-.05 else 0) for p in points])
    r=np.interp(steps,position,radius)
    w=np.interp(steps,position,width)
    # Adjacent observations on the same road may bracket a parking strip
    # behind a raised crossing. Keep the curb extension local to the crossing.
    for k in range(len(points)-1):
        diff=radius[k+1]-radius[k]
        if abs(diff)<1.9:continue
        narrow=k if diff>0 else k+1
        if not len(crossing):continue
        d=min(crossing,key=lambda a:abs(a-position[narrow]))
        if abs(d-position[narrow])>6.2:continue
        start=max(position[k],min(position[k+1]-3,d+(1.8 if diff>0 else -4.8)))
        m=(steps>=position[k])&(steps<=position[k+1])
        u=np.clip((steps[m]-start)/3,0.,1.)
        r[m]=radius[k]+diff*u
        w[m]=width[k]+(width[k+1]-width[k])*u
        far=k+1 if diff>0 else k
        w[m]=np.maximum(w[m],np.minimum(width[far]+radius[far]-r[m],6.1))
    return r,w,position

def ribbons(source,line,support,crossing):
    # Resample both sides at common stations. At a kerb, nearest two return
    # windows fix width and radius. Stop the paved side in any unsurveyed gap.
    length=line.length
    stops={0.,length}
    for side in support.values():
        for s in side:stops.update((max(0,s['d']-17.5),s['d'],min(length,s['d']+17.5)))
        for a,b in zip(side,side[1:]):
            if abs(a['r']-b['r'])<1.9:continue
            small=a if a['r']<b['r'] else b
            for d in crossing:
                if abs(small['d']-d)>6.2:continue
                t=max(a['d'],min(b['d']-3,d+(1.8 if small is a else -4.8)))
                stops.update((t,t+3))
    q=np.array(line.coords)
    for d in np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))[:-1]:stops.add(float(d))
    distances=np.unique(np.clip(np.round(sorted(stops),2),0,length))
    d=distances[np.r_[True,np.diff(distances)>.12]]
    d[-1]=length
    p=shapely.get_coordinates(shapely.line_interpolate_point(line,d))
    a=shapely.get_coordinates(shapely.line_interpolate_point(line,np.clip(d-.85,0,length)))
    b=shapely.get_coordinates(shapely.line_interpolate_point(line,np.clip(d+.85,0,length)))
    normal=(b-a)[:,::-1]*np.array([-1.,1.])
    normal/=np.maximum(.05,np.linalg.norm(normal,axis=1)[:,None])
    axis_half=max(1.7,source['width']*.50)
    edges={}
    for name,sign in SIDES:
        obs=support[name]
        nn=normal*sign
        if not obs:
            edges[name]=p+nn*axis_half
            continue
        r,w,sampled=interpolate(obs,d,crossing)
        nearest=np.min(abs(d[:,None]-sampled),axis=1)
        radius=np.where(nearest<24.,r,axis_half)
        lo=edges[name]=p+nn*radius[:,None]
        hi=p+nn*(radius+w)[:,None]
        middle=(d[1:]+d[:-1])*.5
        use=np.min(abs(middle[:,None]-sampled),axis=1)<=17.6
        for first,last in zip(obs,obs[1:]):
            if last['d']-first['d']<=47 and (abs(first['r']-last['r'])<=1.55 or
              any(abs(c-first['d'])<6.2 or abs(c-last['d'])<6.2 for c in crossing)):
                use|=(middle>first['d'])&(middle<last['d'])
        ss=np.where(np.diff(np.r_[False,use,False].astype(int)))[0].reshape((-1,2))
        for start,end in ss:
            low=lo[start:end+1];high=hi[start:end+1]
            if d[end]-d[start]<4:continue
            poly=Polygon(np.r_[low,high[::-1]])
            if not poly.is_valid:poly=poly.buffer(0)
            if poly.area>2:yield finish(obs),clean(poly,.09)
    poly=Polygon(np.r_[edges['left'],edges['right'][::-1]])
    if not poly.is_valid:poly=poly.buffer(0)
    if poly.area>3:yield 'asphalt',clean(poly,.077)


def footprint(region,rebuild=False):
    shapes=OUT/(region+'-trazas.json')
    if shapes.is_file() and not rebuild:
        items=load(shapes)
        return [(tag,shapely.from_wkb(bytes.fromhex(wkb)),key) for tag,wkb,key in items]
    records=load(OUT/(region+'.json'))
    roads,objects,_,_=mapped(region)
    markers=crossings(region,roads,objects)
    court=Store([Point(o['x'],o['z']) for o in markers])
    layer=Store(buildings(region))
    ledger={};all_cells=[]
    for key,samples in records.items():
        road=roads[key];line=axis(road)
        if line.length<10:continue
        support={n:smooth([f for s in samples if (f:=supported(s,n,sign,road,layer))]) for n,sign in SIDES}
        if not any(support.values()):continue
        if sum(map(len,support.values()))*36<line.length:continue
        crossing=[line.project(p) for p in court.hit(line.buffer(2.2))]
        top=list(ribbons(road,line,support,crossing))
        if not any(t=='asphalt' for t,_ in top) or len(top)<2:continue
        all_cells.extend((t,geom,key) for t,geom in top)
        ledger[key]={'name':road['name'],'osm':road['osm'],'length':round(line.length,2),'sides':support}
    save(OUT/(region+'-apoyos.json'),ledger)
    save(shapes,[[t,geom.wkb_hex,key] for t,geom,key in all_cells])
    print('ledger',len(ledger),len({q['name'] for q in ledger.values()}),round(sum(q['length'] for q in ledger.values())),flush=True)
    # WKB intentionally has no fixed-precision metadata. Use the same decoded
    # polygons on both a cold and a cached run, including the first compilation.
    return [(t,shapely.from_wkb(g.wkb),key) for t,g,key in all_cells]


def square(p,t,extent0,extent1,r0,r1):
    points=np.array([[extent0,r0],[extent1,r0],[extent1,r1],[extent0,r1]])
    return clean(Polygon(points@np.array([t,[-t[1],t[0]]])+p),0)

def crown_support(p,h):
    """Match an already displayed MDSnV crown to 2023 vegetation returns."""
    x,z=p.x,p.y
    points=select((x-1.6,z-1.6,x+1.6,z+1.6),(2,5))
    if len(points)<14:return False
    top=points[points['c']==5];ground=points[points['c']==2]
    if len(top)<8 or len(ground)<3:return False
    dz=np.percentile(top['y'],90)-np.median(ground['y'])
    rgbn=top['rgbn'].astype(float)
    ndvi=np.median((rgbn[:,3]-rgbn[:,0])/np.maximum(1,rgbn[:,3]+rgbn[:,0]))
    return dz>max(2050,h*390) and ndvi>.06

def direction(poly):
    p=np.asarray(poly.exterior.coords)
    edges=np.diff(p,axis=0)
    dx,dz=edges[np.argmax((edges**2).sum(axis=1))]
    a=math.atan2(dz,dx)%math.pi
    return int(round(a*1000))

def pack(poly,x,z,index,angle):
    row=[index,angle]
    for ring in [poly.exterior,*poly.interiors]:
        points=np.asarray(ring.coords)[:-1]
        q=np.rint((points-[x,z])*100).astype(int)
        if q.min()<0 or q.max()>TILE*100:raise ValueError((x,z,poly.bounds))
        row.append(q.ravel().tolist())
    return row

def partition(surfaces,tile,tags):
    """Node all shared boundaries once, including tree openings and crossing cuts.

    Cutting two materials separately on a 1 cm grid can produce hairline
    overlaps at a T junction. Polygonise the common graph instead. Only internal
    borders are simplified. Building clearances and source edges stay fixed.
    """
    clipped=[clean(surfaces[tag].intersection(tile),0) for tag in tags if tag!='zebra']
    edges=[p.boundary for g in clipped for p in pieces(g)]
    if not edges:return
    graph=shapely.union_all(edges,grid_size=.01)
    faces=shapely.get_parts(shapely.polygonize(shapely.get_parts(graph)))
    if not len(faces):return
    points=shapely.point_on_surface(faces)
    ids=np.full(len(faces),-1,dtype=int)
    for k,g in enumerate(clipped):
        if g.is_empty:continue
        shapely.prepare(g)
        ids[shapely.intersects(g,points)]=k
    # Dissolve only the internal boundaries of one material.
    full=[];labels=[]
    for idx in range(len(clipped)):
        if not (ids==idx).any():continue
        merged=shapely.coverage_union_all(faces[ids==idx])
        for g in pieces(merged):
            if g.area<.008:continue
            full.append(g);labels.append(idx)
    if not full:return
    if shapely.coverage_is_valid(full):
        trimmed=shapely.coverage_simplify(full,.093,simplify_boundary=False)
        if shapely.coverage_is_valid(trimmed):full=trimmed
    for label,geom in zip(labels,full):
        for g in pieces(geom):
            if g.area>=.01:yield label,g
    for g in pieces(clean(surfaces['zebra'].intersection(tile),0)):
        if g.area>=.04:yield tags.index('zebra'),g

class Compiler:
    def __init__(self,region,refresh=False,canopy=False):
        self.region=region;self.bounds=BOUNDS[region]
        self.canopy=canopy
        self.destination=QA/'copas/vias' if canopy else OUT
        self.area=box(*self.bounds)
        self.plan=load(TERRITORY/'streets'/(region+'.bin'))
        self.tags=['asphalt','slab','cream','apricot','earth','kerb','ramp','zebra']
        roads,objects,others,rails=mapped(region)
        road_cells=footprint(region,refresh)
        self.cells=road_cells
        self.surveyed={key for _,_,key in road_cells}
        self.shapes=STRtree([g for _,g,_ in road_cells])
        self.regular=Store(previous(region))
        self.walls=Store(buildings(region))
        self.reserved=Store(reserves(region))
        self.existing=Store([*[
            LineString(q['points']).buffer(max(1.75,q['width']*.52),quad_segs=3,join_style='mitre')
            for k,q in {**roads,**others}.items() if k not in self.surveyed and q['car']],
            *[r.buffer(1.4,quad_segs=3) for r in rails]])
        markers=crossings(region,roads,objects)
        self.crossings=markers;self.points=STRtree([Point(o['x'],o['z']) for o in markers])
        self.crowns=list(crowns(region))
        if canopy:
            recovered=load(QA/'copas'/(region+'.json'))
            self.crowns.extend((Point(p['x'],p['z']),1000000+i,p['r'],p['h'])
                               for i,p in enumerate(recovered) if p['footway'])
        self.trees=STRtree([k[0] for k in self.crowns])
        self.pits={};self.ramps=set();self.zebras=set();self.seen=set()
        self.blocked=Counter();self.geometry=Counter();self.areaByTag=Counter()
        self.bysection=defaultdict(list)
        self.diagnostic=Counter()
        self.tiles={}
        self.counts={}
        self.one={}
    def sheet(self,i,j):
        x,z=i*TILE,j*TILE
        key=f'{i}_{j}'
        tile=clean(box(x,z,x+TILE,z+TILE),0)
        if not tile.intersects(self.area):return
        window=tile.buffer(14,join_style='mitre')
        batch=self.shapes.query(window,predicate='intersects')
        if not len(batch):return
        blockers=union([self.regular.cut(window).buffer(.04,quad_segs=1,join_style='mitre'),
            self.reserved.cut(window).buffer(.048,quad_segs=1,join_style='mitre'),
            self.walls.cut(window).buffer(.032,quad_segs=1,join_style='mitre')])
        active=clean(window.intersection(self.area).difference(blockers),0)
        if active.is_empty:return
        bytag=defaultdict(list)
        for idx in sorted(batch):
            kind,shape,rec=self.cells[idx]
            cell=clean(shape.intersection(active),0)
            if cell.is_empty:continue
            if kind=='asphalt' and cell.intersection(tile).area>5:self.seen.add(rec)
            bytag[kind].append(cell)
        if not bytag['asphalt']:return
        street=union(bytag['asphalt'])
        # Close only narrow cracks where adjacent OSM ways meet, clip to all
        # source constraints again. Flat ends retain their original location.
        street=close_gaps(street,.34,active)
        stock=self.existing.cut(window)
        walks=union([*bytag['slab'],*bytag['cream'],*bytag['apricot']])
        # Do not let a raised strip run across the unmodified lanes at junctions.
        walks=close_gaps(walks,.42,active)
        walks=union([walks.difference(stock)]).difference(union([street]))
        # Discard accidental triangular remnants trapped between overlapping ways.
        walks=union([p for p in pieces(walks) if p.area>1.3 and not p.buffer(-.21,quad_segs=1).is_empty])
        cut=clean(street.buffer(.175,quad_segs=2),0)
        curb=cut.intersection(walks)
        walk=union([walks.difference(cut)])
        ramps=[];stripes=[]
        for idx in sorted(self.points.query(window,predicate='intersects')):
            obj=self.crossings[idx]
            center=Point(obj['x'],obj['z'])
            if not street.contains(center):continue
            a=obj['heading'];t=np.array([math.sin(a),math.cos(a)])
            p=np.array([obj['x'],obj['z']])
            reach=max(4.2,obj['width']*.5+2.8)
            opening=square(p,t,-1.64,1.64,-reach,reach)
            newramp=walks.intersection(opening).intersection(street.buffer(1.43,quad_segs=1))
            if newramp.area>1:
                ramps.append(newramp)
                if newramp.intersects(tile):self.ramps.add(obj['id'])
            half=min(obj['width']*.5,5)
            n=max(3,round(half*2))
            pitch=(2*half-.22)/n
            start=-(n-1)*pitch*.5
            for k in range(n):
                u=start+pitch*k
                stripe=square(p,t,-1.45,1.45,u-.24*pitch,u+.24*pitch).intersection(street)
                if stripe.area>.45:
                    stripes.append(stripe)
                    if stripe.intersects(tile):self.zebras.add(obj['id'])
        ramps=union(ramps)
        curb=curb.difference(ramps);walk=walk.difference(ramps)
        # A tree opening only accompanies an existing, spatially verified crown.
        # Clear ground exists under the displayed trunk in both rendering frames.
        pits=[];centres=[]
        for idx in sorted(self.trees.query(window,predicate='intersects')):
            p,id_,radius,h=self.crowns[idx]
            if not walk.contains(p) or any(p.distance(c)<1.9 for c in centres):continue
            # The second source has its own independent LiDAR gate in copas.py.
            if radius<.7 or h<3 or (id_<1000000 and not crown_support(p,h)):continue
            boundary=walk.boundary
            if p.distance(boundary)<.49:continue
            near=shapely.ops.nearest_points(p,boundary)[1]
            t=np.array([near.x-p.x,near.y-p.y]);t/=np.linalg.norm(t)
            width=min(.66,max(.46,radius*.26))
            for half in [width,.43]:
                pit=square(np.array([p.x,p.y]),t,-half,half,-half,half)
                if walk.contains(pit):
                    pits.append(pit);centres.append(p)
                    if tile.intersects(pit):self.pits[id_]=[p.x,p.y,h,round(half*2,2)]
                    break
        pits=union(pits);walk=union([walk.difference(pits)])
        apricot=union([walk.intersection(union(bytag['apricot']))])
        pale=union([walk.difference(apricot).intersection(union(bytag['cream']))])
        slab=walk.difference(apricot).difference(pale)
        surfaces={'asphalt':street,'slab':slab,'cream':pale,'apricot':apricot,'kerb':curb,
                  'ramp':ramps,'zebra':union(stripes),'earth':pits}
        rows=[]
        for index,poly in partition(surfaces,tile,self.tags):
            kind=self.tags[index]
            rows.append(pack(poly,x,z,index,direction(poly)))
            self.geometry[kind]+=1
            self.areaByTag[kind]+=poly.area
        if rows:self.tiles[key]=rows
    def write(self,location):
        payload={'v':1,'step':TILE,'region':self.region,'layers':self.tags,'tiles':self.tiles}
        check=subprocess.run(['node',str(ROOT/'research/ciudad/orientar.mjs')],check=True,
                             input=json.dumps(payload).encode('utf-8'),stdout=subprocess.PIPE)
        for key,index,n in json.loads(check.stdout):
            cell=payload['tiles'][key][index]
            row=cell[2]
            cell[2]=row[n*2:]+row[:n*2]
        raw=json.dumps(payload,separators=(',',':'),ensure_ascii=False).encode()
        target=location/('calles-'+self.region+'.bin')
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(gzip.compress(raw,compresslevel=9,mtime=0))
        anchors=load(OUT/(self.region+'-apoyos.json'))
        streets=sorted({anchors[k]['name'] for k in self.seen})
        report={'schema':1,'region':self.region,'tiles':len(self.tiles),'ways':len(self.seen),
                'streets':len(streets),'pits':len(self.pits),'ramps':len(self.ramps),'zebras':len(self.zebras),
                'bytes':target.stat().st_size,'raw':len(raw),'sha256':digest(target),
                'cells':self.geometry,'squareMetres':{k:round(v,2) for k,v in self.areaByTag.items()}}
        print(json.dumps(report,indent=2,ensure_ascii=False),flush=True)
        report.update(axis=sorted(self.seen),names=streets,trees=self.pits,marked=sorted(self.zebras),lowered=sorted(self.ramps))
        save(self.destination/(self.region+'-informe.json'),report)

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('region',choices=BOUNDS)
    cli.add_argument('--rebuild',action='store_true')
    cli.add_argument('--copas',action='store_true',help='Abre los alcorques de la segunda pasada de LiDAR')
    cli.add_argument('--dist',action='store_true',help='Escribe únicamente el fichero de datos local del proyecto')
    cli.add_argument('--sector',nargs=4,type=int)
    args=cli.parse_args()
    if args.dist and not args.copas:
        cli.error('Ejecuta la primera pasada sin --dist y añade --copas después de copas.py.')
    c=Compiler(args.region,args.rebuild,args.copas)
    for i,j in grid(args.sector or c.bounds,TILE):c.sheet(i,j)
    if args.copas and not args.sector:
        assert all(k in c.pits for _,k,_,_ in c.crowns if k>=1000000)
    c.write(QA/'muestra-vias' if args.sector else c.destination)
    if args.dist and not args.sector:
        name='calles-'+args.region+'.bin'
        (ASSET/name).write_bytes((c.destination/name).read_bytes())
