"""On the outside of the footway. Visual approximations in metres.
The underlying route geometry is from OpenStreetMap. Plots in this module
are landscaping limits, not legal or cadastral property boundaries.
"""
from math import cos, sin, hypot, pi
from random import Random

import numpy as np
from shapely import STRtree
from shapely.geometry import Point, LineString


def signed_spacing(furniture, rows):
    # The council reports 33 six-metre columns and 39 LED heads. Space
    # these along the complete walkway rather than restarting at each
    # crossing or tile. The six second heads are a working hypothesis.
    traces = sorted((r for r in rows if r.style == 'assagador'), key=lambda r:r.line.coords[0][1])
    if not traces:
        return
    line = LineString([p for r in traces for p in r.line.coords])
    assert 680 < line.length < 710
    for i in range(33):
        t = (i+.5)*line.length/33
        kind = 'light-beachpair' if i in (0,6,12,17,25,32) else 'light-coast'
        for shift in [0,-1.7,1.7,-3.3,3.3,-4.75,4.75]:
            p = line.interpolate(t+shift)
            row = min(traces,key=lambda r:r.line.distance(p))
            x,z,a = row.coords(row.line.project(p),-row.sign*(row.car+.37))
            if furniture.put(kind,(x,z,a+row.sign*pi/2),.098,13.4):
                break
        else:
            raise ValueError(f'No clear verge for Assagador column {i+1}')


def margins(furniture, rows, roads, parcels, plans, rect):
    if not any(r.style == 'assagador' for r in rows):
        return
    rng = Random(8605)
    occupied = STRtree(parcels)
    paths = STRtree([LineString(r['points']).buffer(min(4,max(.67,r.get('width',4.6)*.5)),quad_segs=2)
                     for r in roads if not r.get('bridge')])
    excludes = [furniture.crossings, furniture.junctions, furniture.ground, plans]
    def open_patch(shape):
        if any(s.intersects(shape) for s in excludes):
            return False
        return not any(len(tree.query(shape,predicate='intersects')) for tree in [occupied,paths])

    def add(name,coords,radius,clearance=0):
        x,z,a = coords
        if not open_patch(Point(x,z).buffer(radius,quad_segs=2)):
            return
        if not spacing_ok(coords,radius,clearance):
            return
        furniture.block(name,x,z,radius)
        furniture.items.append((name,x,z,a))

    def spacing_ok(coords,radius,clearance):
        x,z,a = coords
        for kind,m,n,r in furniture.near(x,z):
            if hypot(x-m,z-n)<max(radius+r+.105,clearance if kind in ('yucca','parasol','tree','adelfa') else 0):
                return False
        return True

    # Where the wall is set back from the kerb, retain openings across
    # driveways at intervals. Test the full wall length, not just its post.
    def entrance(row,side,offset,style,freq=6):
        length = row.line.length
        step = 2.45
        for i,t in enumerate(np.arange(step*.5,length-1.21,step)):
            x,z,a = row.coords(t,side*offset)
            if (i+int(row.road['osm']))%freq==0 or not open_patch(rect(x,z,a,2.52,.46)):
                continue
            if not spacing_ok((x,z,a),.19,.4):
                continue
            name = style if style!='bars' or (i//6)%2 else 'lattice'
            furniture.block(name,x,z,.34)
            furniture.items.append((name,x,z,a))
            if i%4==1:
                add('adelfa',row.coords(t,side*(offset+1.01)),.54,1.83)
            if i%12==6 or i%12==3 and style=='reedFence':
                add('yucca',row.coords(t,side*(offset+1.6)),.68,3.35)
            if i%16==3:
                add('parasol',row.coords(t,side*(offset+3.46)),2.07,8.52)

    for row in rows:
        kind,side,length = row.style,row.sign,row.line.length
        if length<6:
            continue
        if kind == 'assagador':
            entrance(row,-side,3.53 if row.line.centroid.y<-1684 else 6.93,'reedFence',9)
            for t in np.arange(2.4,length-.62,2.73):
                for band in [4.6,8.1,14.4,22.58]:
                    if rng.random()<.30:
                        continue
                    u = t+rng.uniform(-1.07,1.07)
                    add('strand' if rng.random()>.33 else 'sedge',
                        row.coords(u,side*(band+rng.uniform(-1.24,1.87))),.62,0)
                if t%31<3 and row.line.centroid.y<-1687:
                    add('adelfa',row.coords(t,side*3.48),.574,4.1)
        elif kind == 'italia':
            entrance(row,side,5.75,'lattice',5)
            entrance(row,-side,6.51,'bars',7)
        elif kind == 'cigne' and row.road.get('oneway'):
            entrance(row,1,6.47,'bars' if side>0 else 'reedFence',7)
        elif kind == 'cigne' or kind == 'marjal':
            for t in np.arange(2,length,3.31):
                add('cane',row.coords(t,-side*(row.car+rng.uniform(1.63,3.9))),.71)
        elif kind=='europa' and not row.road.get('oneway'):
            for t in np.arange(2,length-.32,3.36):
                add('cane',row.coords(t,-side*(row.car+rng.uniform(1.54,3.73))),.72)
                if t%20>8:
                    add('sedge',row.coords(t,-side*(row.car+rng.uniform(1.25,2))),.535)
                if t%15<3:
                    add('cane',row.coords(t,-side*(row.car+rng.uniform(12.12,16.3))),1)
            if -4484<row.line.centroid.y<-3179 and length>19:
                entrance(row,side,11.38,'bars',11)
        elif kind=='corint':
            if row.line.centroid.x>9902:
                entrance(row,1,10.31,'bars',6)
                entrance(row,-1,8.13,'lattice',5)
        elif kind=='salines':
            entrance(row,-1,9.96,'bars',6)
            entrance(row,1,9.96,'bars',6)

    # Seven trimmed shrubs on the last island above the dunes in the 2025
    # orthophoto. The irregular centre is intentional.
    for x,z in [(10221.76,-3652.26),(10225.43,-3652.82),(10228.26,-3650.91),
                (10223.7,-3649.17),(10227.27,-3647.84),(10221.51,-3646.77),(10224.15,-3645.16)]:
        furniture.items.append(('roundBush',x,z,.24))
