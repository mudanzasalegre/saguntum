"""Anexo a la calle de los Tres Barrancs. Referencias y límites en
docs/edificios/calles. Planta en metros según el eje del pabellón municipal.
"""
from pathlib import Path
import math
import json

import shapely as sh
from shapely import affinity
from shapely.geometry import LineString, Point, Polygon, box

angle = math.atan2(26.3, 50.7)
c, s = math.cos(angle), math.sin(angle)
x0, z0 = 3448.4, -1367.8
transform = [c,-s,s,c,x0,z0]


def draw(layers, items, blocks, plans, clean, union):
    def world(shape):
        return clean(affinity.affine_transform(shape,transform))

    def put(kind,u,v,a=0):
        items.append((kind,x0+c*u-s*v,z0+s*u+c*v,angle+a))

    def strip(points,thickness=.105):
        return LineString(points).buffer(thickness*.5,cap_style=2,join_style=2)

    # Keep the mapped streets, earlier monuments and the two real water
    # bodies. These pools can straddle cell edges, so clip as complete rings.
    envelope = world(box(-56,-55,121,110))
    occupied = [plans,blocks]
    for g in layers.values():
        if not g.is_empty:
            occupied.append(g.intersection(envelope))
    rims = []
    for _,flat in json.loads((Path(__file__).parent/'courtyards.json').read_bytes())['water']['sagunto']:
        border = Polygon([(x*.01,z*.01) for x,z in zip(flat[::2],flat[1::2])])
        if envelope.intersects(border):
            rims.append(border)
    assert len(rims)==2
    # Let the lawn meet the vertical coping, down to its outer edge.
    room = clean(envelope.difference(union(occupied+rims)))
    def lay(kind,shape):
        nonlocal room
        here = clean(room.intersection(world(shape)))
        layers[kind] = clean(layers.get(kind,Polygon()).union(here))
        room = clean(room.difference(here))
        return here

    # Blue multi-sports pitch with two cross courts. Lines follow the same
    # graded triangles as road paint. The circles and keys are inlaid.
    courts = [(-7.52,-54.4,19.1,-13.7),
              (19.9,-54.92,29.9,-34.92),(32.11,-54.92,42.11,-34.92),
              (44,-40.58,64,-30.58),(44.42,-28.43,64.42,-18.43)]
    outline = union([box(*bounds) for bounds in courts])
    paint,keys = [],[]
    for z in (-43.58,-24.86):
        center = 5.79
        line = box(-6.48,z-7.49,18.06,z+7.49)
        keys.append(Point(center,z).buffer(1.75,quad_segs=12))
        paint.extend([line.boundary.buffer(.058,join_style=2),strip([(center,z-7.49),(center,z+7.49)])])
        for x,t in ((-6.48,1),(18.06,-1)):
            y = x+t*5.03
            keys.append(box(min(x,y),z-2.37,max(x,y),z+2.37))
            cut = box(min(x,y)+t*5.02,z-2.5,max(x,y)+t*5.02,z+2.5)
            paint.append(Point(y,z).buffer(1.73,quad_segs=12).boundary.intersection(cut).buffer(.056))
            arc = Point(x+1.57*t,z).buffer(5.94,quad_segs=20).boundary
            paint.append(arc.intersection(line).buffer(.058))
    for g in keys:
        paint.append(g.boundary.buffer(.055,join_style=2))
    paint.extend([strip([(5.79,-54.17),(5.79,-14.1)],.084),
                  strip([(-7.41,-34.23),(18.99,-34.23)],.084)])
    for a,b,d,e in courts[1:]:
        def pt(u,v):
            return (a+u,b+v) if d-a<15 else (a+v,b+u)
        for t in (3.05,16.95):
            paint.append(strip([pt(.09,t),pt(9.91,t)],.092))
        paint.append(strip([pt(5,2.88),pt(5,17.12)],.092))
    key = lay('courtKey',union(keys))
    blue = lay('court',outline)
    layers['courtLine'] = clean(world(union(paint)).intersection(blue.union(key)))
    assert blue.area+key.area>1790

    # Western parking platform. Keep both entries and the cross aisle clear.
    carpark = Polygon([(-54.6,1),(-7.86,.13),(-6.5,94.82),(-53.94,80.14)])
    pave = lay('asphalt',carpark)
    stripes=[]
    for i,x in enumerate([-52.24,-42.43,-37.32,-27.86,-22.81,-12.68]):
        theta = math.pi if i%2==0 else 0
        for j in range(34):
            z = 6.66+j*2.49
            if 28<z<35.1 or z>76+(x+52)*.272:
                continue
            stripes.append(strip([(x-2.41,z-1.23),(x+2.41,z-1.23)],.088))
            if (i*97+j*19+i*j*41)%13<2 and 10<z<74:
                put('park',x,z,theta+.013*(j%3-1))
    layers['white'] = clean(layers['white'].union(world(union(stripes)).intersection(pave)))
    for u,v in [(-39.88,19),(-39.88,61),(-25.26,19),(-25.26,68),(-10.22,17)]:
        put('light-high',u,v,math.pi/2)
    # South promenade and lawn. The western park keeps its own trees.
    lawn = Polygon([(41,-3),(70,-6),(86,8),(105,43),(94,52),(50,61),(41.2,54)])
    # A shared path between the two lawns and the three small play areas
    # to the west of the courts, visible in the regional orthophoto.
    lay('garden',Polygon([(-54.5,-53),(-37,-53),(-39,-31),(-35,-12),(-53.5,-7)]))
    for x,z,w,h in [(-20,-42,7.6,7.5),(-29,-22,4.7,7.6),(-20.9,-22.3,4.7,7.6)]:
        lay('garden',box(x-w/2,z-h/2,x+w/2,z+h/2))
        put('low',x,z)
    lay('dust',box(-54.5,-53,-7.7,-2.8))
    for u,v in [(-45,-47),(-41,-45),(-49,-29),(-41,-14),(-37,-16),(-11,-28),(-10,-40),(-29,-49),(-35,-36)]:
        put('plane',u,v)
    for u,v in [(-30,-31),(-24,-15),(-14,-38),(-38,-40)]:
        put('light-disc',u,v)
    lay('garden',lawn)
    lay('garden',box(20,-33.5,40,-15.88))
    lay('garden',Polygon([(45,-54),(65,-54),(67,-43),(45,-43)]))
    lay('cream',Polygon([(12.44,88.95),(88.8,75.2),(90.16,80.8),(13.1,94.32)]))
    lay('shingle',Polygon([(12.8,94.32),(89.8,80.58),(92,96.5),(41,109),(20,106)]))
    lay('slab',Polygon([(-7.3,49.34),(30.29,53.42),(31.75,62.55),(20.14,76),(6.34,88.82),(-6.48,92.45)]))
    lay('rose',Polygon([(-7,50),(41,50),(88,43),(111,40),(121,68.4),(100,80),(6.1,96),(-6.5,93.1)]))
    lay('apricot',Polygon([(-8,0),(-8,-55),(67,-55),(72,-14),(53,49),(-6.95,62)]))
    lay('slab',Polygon([(-54,-4.27),(-7.9,-4.27),(-7,-1),(-6,94.5),(-55.68,81.97)]))
    for u,v,t in [(49,17,1),(50,34,0),(88,23,-2),(84,10,-1),(88,37,-1),(52,59,-2),
                  (-14,-2,1),(-30,-2,1),(22.5,96,-1),(49,91,-1)]:
        put('bench',u,v,t*math.pi/2)
    for u,v in [(47,28),(53,6),(90,33),(82,8),(65,50),(28,-27.8),(19,95),(26,94),(33,92.9)]:
        put('small',u,v)
    for u,v in [(43,90.13),(68.3,85.66),(75,84.6)]:
        put('low',u,v)
    for u,v in [(100,74),(98,59),(12,64),(9,81),(54.6,57.7),(61,56.5)]:
        put('light-disc',u,v)
