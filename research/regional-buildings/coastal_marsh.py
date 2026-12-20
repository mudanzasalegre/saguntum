"""Avinguda de Corint and Europa. Local traces from the 2025 ICV flight.

The ditch is a visual approximation in dry-season imagery. Keep the current
crossings open, including the two farm tracks and Camí d'Almardà. The water
level follows the local ground and should not be used for flood modelling.
"""
from math import cos, sin, pi, hypot, atan2
from random import Random

import numpy as np
import shapely as sh
from shapely.geometry import Polygon, Point, LineString

BEARING = .278
C,S = cos(BEARING),sin(BEARING)


def point(u,v):
    return 10172.98+C*u-S*v,-3645.33+S*u+C*v


def local(x,z):
    a,b=x-10172.98,z+3645.33
    return C*a+S*b,C*b-S*a


def rect(a,b,u,v):
    return Polygon([point(a,b),point(u,b),point(u,v),point(a,v)])


def corner():
    return Polygon([point(u,v) for u,v in [
        (-41.57,-13.8),(38.9,-14.5),(46.54,-8.25),(47.96,15.92),
        (38.38,15.92),(37.36,.174),(-4.83,-.18),(-41.56,-.92)]])


def south_bays():
    return Polygon([point(u,v) for u,v in [
        (-41.57,-13.63),(22.55,-13.584),(21,-9.873),(-40.57,-10.51)]])


def corint_paving(layers,clean,merge):
    # Parallel parking and tree strip along the southern edge, across
    # from the perpendicular bays. The tactile T meets the zebra crossing.
    south = corner().intersection(layers['cream'].union(layers['slab']))
    t = clean(rect(24.67,-12.58,31.72,-10.96).union(rect(27.5,-11.82,28.96,.1)).intersection(south))
    soil = merge([rect(-39.25,-10.46,-6.15,-7.77),rect(-4.22,-9.96,22.72,-8.11),
                  rect(22.8,-11.98,25.13,-9.87),rect(31.73,-11.97,35.65,-9.71)])
    beds = clean(soil.intersection(south).difference(t))
    rose = clean(south.difference(t).difference(beds).intersection(rect(-41.6,-8.12,38.51,-4.05)))
    for k in ('cream','slab'):
        layers[k] = clean(layers[k].difference(south))
    layers['cream'] = clean(layers['cream'].union(south.difference(merge([t,beds,rose]))))
    layers['oxideTile'] = t
    layers['rose'] = clean(layers.get('rose',Polygon()).union(rose))
    layers['earth'] = clean(layers['earth'].union(beds))
    # Alternate the painted kerb stones. Split the real annulus so that
    # the red and white segments do not compete with another ground face.
    x,z = 10224.18,-3648.72
    rim = Point(x,z).buffer(7.21,quad_segs=16).difference(Point(x,z).buffer(6.91,quad_segs=16))
    rim = clean(rim.intersection(layers['shingle'].union(layers['kerb'])))
    red = []
    for i in range(0,40,2):
        a,b = (i*.05*pi,(i+1)*.05*pi)
        red.append(Polygon([(x,z),(x+8*cos(a),z+8*sin(a)),(x+8*cos(b),z+8*sin(b))]))
    layers['rimRed'] = clean(rim.intersection(merge(red)))
    layers['rimWhite'] = clean(rim.difference(layers['rimRed']))
    for k in ('kerb','shingle'):
        layers[k] = clean(layers[k].difference(rim))


def corner_furniture(items):
    def keep(row):
        k,x,z,a = row
        if not (10102<x<10256 and -3711<z<-3611):
            return True
        u,v = local(x,z)
        if -40.86<u<39.3 and -14.29<v<1.6:
            return False
        if k in ['park','bay','palm','lattice','bars'] and 23<u<42 and -29<v<-19:
            return False
        if k=='roundBush' and hypot(x-10224.18,z+3648.72)<8:
            return False
        return True
    items[:] = [row for row in items if keep(row)]
    def add(kind,u,v,a=0):
        items.append((kind,*point(u,v),BEARING+a))
    for u in (-37.24,-29.47,-21.6,-13.49,-1.7,7.56,16.76):
        add('small',u,-8.972+.007*u)
    for u in (-34.29,-26.44,-17.29,-10.3,1.66,5.37,10.4,14.2,19.74):
        add('low',u,-8.87)
    for u in (-36.4,-30.33,-18.48,-12.56,-6.78,1.25,7.71):
        add('bay',u,-11.57+.01*u)
    for u in (-32.4,-7.48,21.18):
        add('light-coast',u,-8.111,-pi/2)
    for u in (38.33,40.31,42.33,44.38):
        add('bollard',u,-6.41)
    add('basket',38.68,1.65)
    add('light-coast',46.01,12.377,pi)
    for u in (23.54,24.329,25.12,25.91):
        add('rack',u,-22.01,pi/2)
    for i,k in enumerate(['binGrey','binGrey','binBlue','binYellow']):
        add(k,13.19+i*1.791,-11.085)
    for u,v in [(47.11,-19.57),(50.66,-19.56),(52.36,-17.21),
                (49.04,-14.38),(46.02,-15.08),(45.22,-17.55)]:
        add('myrtle',u,v)
    add('phoenix',43.967,-18.92)
    add('phoenix',51.52,-15.48)
    rng=Random(972)
    for k in range(167):
        u,v=rng.uniform(49.68,76.45),rng.uniform(-34,13)
        if hypot(u-48.3,v+17.31)<14.67 or -8.13<v<-3.18:
            continue
        add('cane' if u<57 else 'sedge',u,v,rng.uniform(0,2*pi))


# Gaps between sections preserve the footpath/road on the culvert.
DITCHES = [
    (2.43,[(10061.2,-4650),(10056.6,-4623.6),(10051.4,-4604.1),(10045.5,-4591.3),
           (10032.7,-4572.8),(10022.2,-4552.4),(10016.3,-4535.3),(10010.7,-4521.7),
           (10008.8,-4514.8),(10010.5,-4505.1),(10016.3,-4489.1),(10018.1,-4478.7)]),
    (2.52,[(10020.92,-4464.38),(10013.56,-4452.75),(10009.68,-4436),(10007.5,-4421.3),
           (10000,-4391.66),(9982.6,-4323.6),(9960.3,-4240.6),(9945.94,-4186.4),
           (9935.9,-4146.5),(9925.5,-4105.42),(9919,-4072),(9907.3,-4038.94),
           (9900,-4002.1),(9891.02,-3963.54),(9889.53,-3944.8)]),
    (1.72,[(10008.2,-4431.2),(9979.07,-4414.91),(9931.06,-4387.7),(9901.2,-4371.4)]),
    (2.83,[(9888.6,-3939.28),(9880.6,-3913.5),(9869.33,-3865.95),(9854.31,-3810.44),(9845.89,-3775.01)]),
    (2.87,[(9844.6,-3763.25),(9837.61,-3731.32),(9831.4,-3693.79),(9823.4,-3646.48),
           (9819.6,-3641.31),(9801.54,-3637.32),(9793.16,-3621.75),(9769.1,-3569.13),
           (9758.62,-3535.02),(9756.71,-3517.08),(9759.92,-3506.72),(9752.33,-3470.18),
           (9745.8,-3434.52),(9744,-3405.5),(9742.41,-3368.33),(9738.3,-3325.64)]),
    (2.15,[(9737.72,-3314.6),(9735.5,-3298.03),(9734.22,-3262.54),(9733.82,-3233.44),(9736.11,-3179.11)])
]


def marsh(layers,items,other,plans,blocks,clean,merge):
    axes = [(r,LineString(points)) for r,points in DITCHES]
    paths = [LineString(r['points']).buffer(max(.8,min((r.get('width') or 4)*.52,3.8)),quad_segs=2)
             for r in other if 9470<r['points'][0][0]<10316 and -4810<r['points'][0][1]<-3100]
    corridor = merge([p.buffer(r+2.6,quad_segs=3) for r,p in axes])
    sh.prepare(corridor)
    exclude = merge([g.intersection(corridor) for g in [*layers.values(),plans,blocks,*paths]
                     if corridor.intersects(g)]).buffer(.43,quad_segs=2)
    water = clean(merge([p.buffer(r,quad_segs=3) for r,p in axes]).difference(exclude))
    shore = clean(merge([p.buffer(r+1.57,quad_segs=3) for r,p in axes]).difference(exclude).difference(water))
    layers['ditch'] = water
    layers['reedBank'] = shore
    sh.prepare(water)
    sh.prepare(shore)
    items[:] = [(k,x,z,a) for k,x,z,a in items if k not in ['sedge','cane'] or not sh.intersects_xy(water,x,z)]
    rand=Random(4640)
    for r,path in axes:
        for t in np.arange(1,path.length-.45,2.4):
            q=path.interpolate(t)
            p=path.interpolate(t+.4)
            angle=atan2(p.y-q.y,p.x-q.x)
            for s in (-1,1):
                if rand.random()<.25:
                    continue
                offset=s*(r+rand.uniform(.16,.94))
                x,z=q.x-sin(angle)*offset,q.y+cos(angle)*offset
                if sh.intersects_xy(shore,x,z):
                    items.append(('cane' if rand.random()<.51 else 'bankGrass',x,z,angle))
