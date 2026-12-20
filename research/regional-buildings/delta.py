"""Walking and cycle path on the gravel barrier at the Palancia mouth.

A 75.9 m by 5 m concrete ford is documented by the town council. Position
of the slab within the concrete section, contraction joints and shoulder
widths are visual interpretations of ICV 2025 and OSM. No new routes.
"""
import math
import shapely as sh
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import substring

WAYS = (121237228, 1340572969, 1149181246, 1149181244)


def centreline(roads):
    # The long walk spans a tile boundary at northing 4395000. Orient
    # every part south to north so both sides share the same seam.
    paths = []
    for osm in WAYS:
        blocks = sorted((r for r in roads if r['osm']==osm and r['foot'] and not r['car']),
                        key=lambda r: int(r['id'].split(':')[1]))
        assert blocks
        for r in blocks:
            line = r['points']
            if line[0][1] < line[-1][1]:
                line = list(reversed(line))
            if paths:
                assert math.dist(line[0],paths[-1])<.17
            paths.extend(line[1:] if paths else line)
    return LineString(paths)


def draw(layers, roads, blocks, plans, union, clean, rect):
    axis=centreline(roads)
    gravel0=axis.project(Point(9594.6,441.9))
    gravel1=axis.project(Point(9826.2,-45.4))
    start=axis.project(Point(9543.6,514.7))
    ford=substring(axis,start,start+75.9).buffer(2.5,join_style=2,cap_style=2)
    assert abs(ford.area-379.5)<.01 and gravel0>start+75.9
    # Irregular shingle narrows towards the hard path. Use the same
    # contiguous perimeter for the two finishes at the survey nodes.
    path=axis.buffer(2.49,join_style=1,cap_style=2,quad_segs=5).union(ford)
    gravel=substring(axis,gravel0,gravel1).buffer(2.67,cap_style=2,quad_segs=3)
    path=clean(path.union(gravel))
    profiles=[[*a,*b,2.54] for a,b in zip(axis.coords,list(axis.coords)[1:])]
    shoulder=[]
    n=math.ceil(axis.length/1.94)
    for i in range(n+1):
        dist=axis.length*i/n
        p=axis.interpolate(dist)
        a,b=axis.interpolate(max(0,dist-1)),axis.interpolate(dist+1)
        theta=math.atan2(b.y-a.y,b.x-a.x)
        row=[]
        for side in (-1,1):
            d=(3.91+.18*math.sin(dist*.34+side)+.137*math.sin(dist*2.39+side)+
               .44*abs(math.sin(dist*.08-2*side)))*side
            row.append((p.x-d*math.sin(theta),p.y+d*math.cos(theta)))
        shoulder.append(row)
    extent=Polygon([p for p,_ in shoulder]+[q for _,q in reversed(shoulder)]).buffer(0)
    # Two narrow tracks enter from the delta. Blend their mouths into the
    # wider path without paving the rest of the dry channels.
    for r in roads:
        if r['osm'] not in [438965250,438965252,78388835]:
            continue
        spur=LineString(r['points'])
        if spur.distance(axis)>.42:
            continue
        a,b=map(Point,(spur.coords[0],spur.coords[-1]))
        if a.distance(axis)>b.distance(axis):
            spur=sh.reverse(spur)
        mouth=substring(spur,0,6.35)
        profiles.extend([*a,*b,1.] for a,b in zip(mouth.coords,list(mouth.coords)[1:]))
        extent=extent.union(mouth.buffer(2.07,quad_segs=4))
    other=union([plans,blocks,layers['asphalt'],layers['kerb'],layers['slab'],layers['cycle']])
    if not other.is_empty:
        path=clean(path.difference(other))
        extent=clean(extent.difference(other))
    layers['ford']=clean(ford.intersection(path))
    layers['trail']=clean(path.intersection(gravel).difference(ford))
    layers['trackbed']=clean(path.difference(union([ford,gravel])))
    layers['strand']=clean(extent.difference(path))
    joints=[]
    for i in range(1,16):
        t=start+75.9*i/16
        p=axis.interpolate(t)
        a,b=axis.interpolate(t-.2),axis.interpolate(t+.2)
        joints.append(rect(p.x,p.y,math.atan2(b.y-a.y,b.x-a.x),.043,5.08))
    layers['fordJoint']=clean(union(joints).intersection(ford))
    return axis.length,profiles
