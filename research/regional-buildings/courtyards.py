"""Open-air water in residential courtyards, based on DGC footprints.

Download the public BU file for municipality 46222 into a local cache.
Preserve centimetre coordinates after a 4 cm simplification. Store neither
the source file nor parcel identifiers in the distribution.
"""
import argparse
from collections import Counter
import hashlib
import json
import math
from pathlib import Path
import xml.etree.ElementTree as ET
from zipfile import ZipFile

import numpy as np
import shapely as sh
from shapely.geometry import Polygon, box

from sources import ASSETS, HERE

URL = ('https://www.catastro.hacienda.gob.es/INSPIRE/Buildings/46/'
       '46222-SAGUNTO%20SAGUNT/A.ES.SDGC.BU.46222.zip')
SHA = '8fb79bd4735f25d6f5f7032fa35523c4dfc4d59cb089d5b41dfc6388912c97bf'
OUT = HERE / 'courtyards.json'
CROPS = dict(sagunto=box(2090,-1990,4840,723), puerto=box(5510,30,9760,2450),
             almarda=box(8935,-5840,10900,-1145))


def pools(archive):
    if hashlib.sha256(archive.read_bytes()).hexdigest() != SHA:
        raise ValueError('Check the vintage of BU 46222 before re-registering the footprints.')
    with ZipFile(archive).open('A.ES.SDGC.BU.46222.otherconstruction.gml') as f:
        for _,e in ET.iterparse(f):
            if not e.tag.endswith('}OtherConstruction'):
                continue
            if e.findtext('{*}constructionNature') == 'openAirPool':
                loops = []
                for p in e.findall('.//{*}posList'):
                    v = np.fromstring(p.text,sep=' ').reshape(-1,2)
                    loops.append((v-[730000,4395000])*[1,-1])
                yield Polygon(loops[0],loops[1:])
            e.clear()


def snap(g):
    return sh.set_precision(g.simplify(.04,preserve_topology=True),.01)


def flat(loop,x=0,z=0):
    return np.rint((np.asarray(loop.coords)[:-1]-[x,z])*100).astype(int).reshape(-1).tolist()


# Garden behind the open terraces of Millau. The pool is visible in the
# 2025 RGB sheet but missing in the archived DGC openAirPool layer.
MILLAU = Polygon([(3043.8,-1272.07),(3054.27,-1273.78),(3067.48,-1276.58),
                  (3069.34,-1275.88),(3070.11,-1274.29),(3069.78,-1268.25),
                  (3065.43,-1268.31),(3044.23,-1269.75)])
ICV = "https://terramapas.icv.gva.es/0202_2025PVAL0015"


def build(archive):
    from avenues import parcels, protected
    source = list(pools(archive))
    if any(p.intersects(MILLAU) for p in source):
        raise ValueError('Millau is now in the cadastral register. Use the new footprint.')
    source.append(MILLAU)
    plans = protected()
    net = [json.loads(p.read_bytes()) for p in sorted((ASSETS/'network').glob('*.json'))]
    roads = sh.STRtree([sh.LineString(r['points']).buffer(max(1.,(r.get('width') or 4)*.43))
                        for tile in net for r in tile.get('roads',[])
                        if r.get('car') and not r.get('bridge') and not r.get('tunnel') and len(r.get('points',[]))>1])
    rows, bounds, counts = {}, {}, {}
    for region,area in CROPS.items():
        walls = sh.STRtree(parcels(area)[0])
        boxes, keep, reasons = [], [], Counter()
        for p in source:
            if not p.within(area):
                continue
            if not p.is_valid or p.interiors or p.area < 5:
                reasons['shape'] += 1
                continue
            pool = snap(p)
            near = walls.geometries.take(walls.query(pool.buffer(.6)))
            if any(pool.intersection(g).area > .015 for g in near):
                reasons['building'] += 1
                continue
            if pool.intersects(plans) or len(roads.query(pool,predicate='intersects')):
                reasons['publicSpace'] += 1
                continue
            if not pool.is_valid or pool.geom_type != 'Polygon' or pool.interiors:
                reasons['shape'] += 1
                continue
            # Reserve enough room for a small stone edging even along walls.
            gap = min((pool.distance(q) for q in near),default=1.)
            rim = min(.38, max(.085, gap-.04))
            outside = snap(pool.buffer(rim,join_style='mitre',mitre_limit=1.48))
            if outside.interiors or not outside.contains_properly(pool):
                reasons['rim'] += 1
                continue
            boxes.append([math.floor(v) if i<2 else math.ceil(v) for i,v in enumerate(outside.bounds)])
            keep.append([flat(pool.exterior),flat(outside.exterior)])
        print(region,len(keep),reasons)
        rows[region],bounds[region] = keep,boxes
        counts[region] = dict(kept=len(keep),omitted=reasons)
    assert rows['sagunto'][-1][0]==flat(snap(MILLAU).exterior)
    data = dict(source=URL,sha256=SHA,additional=dict(url=ICV,region='sagunto',index=len(rows['sagunto'])-1),
                counts=counts,water=rows)
    OUT.write_text(json.dumps(data,separators=(',',':'))+'\n',encoding='utf-8',newline='\n')
    # The planting grid only needs an integral exclusion box. Keep the actual
    # geometry in the on-demand street tiles, out of the loading path.
    text = '// Generated by research/regional-buildings/courtyards.py. At most one metre of planting clearance.\n'
    text += 'export const gardenWater='+json.dumps(bounds,separators=(',',':'))+';\n'
    (ASSETS.parent/'js/courtyard-margins.js').write_text(text,encoding='utf-8',newline='\n')


# Visual garden limits inferred from the ICV 2025 orthophoto. Each
# straight run fronts the street. These are not property lines. The seed
# indicates the side occupied by the pool, which may be very near the kerb.
FRONTS = {
    'sagunto': [
        ((2678.46,-1284.70),(2694.14,-1307.26),(2690,-1298),'lattice'),
        ((2786.69,-1434.51),(2796.88,-1435.54),(2794,-1430),'bars'),
        ((2796.88,-1435.54),(2798.44,-1421.48),(2794,-1430),'bars'),
        ((3359.17,-1233.15),(3380.28,-1233.43),(3370,-1236),'lattice')
    ],
    'puerto': [
        ((8511.79,762.94),(8531.46,769.24),(8524,762),'bars'),
        ((8583.49,603.02),(8588.91,590.36),(8587.8,597),'lattice')
    ],
    'almarda': [
        ((10449.65,-5231.87),(10446.34,-5220.59),(10443,-5228),'lattice'),
        ((10466.94,-5232.36),(10463.28,-5219.1),(10469,-5226),'bars'),
        ((10420.13,-5055.93),(10416.63,-5043.31),(10421,-5049),'reedFence'),
        ((9509.94,-2005.44),(9505.33,-1988.12),(9511,-1995),'reedFence'),
        ((9505.33,-1988.12),(9515.26,-1985.54),(9511,-1995),'bars'),
        ((9646.19,-2513.16),(9643.32,-2504.34),(9648,-2507),'bars')
    ]
}


def private_edges(region):
    data = json.loads(OUT.read_bytes())['water'][region]
    water = [Polygon(np.reshape(edge,(-1,2))*.01) for _, edge in data]
    tree = sh.STRtree(water)
    limits = []
    for (x,z),(u,v),(px,pz),_ in FRONTS[region]:
        side = 1 if (u-x)*(pz-z)-(v-z)*(px-x)>0 else -1
        line = sh.LineString([(x,z),(u,v)])
        # Inside the property reserve a strip for the entrance, hedge
        # and coping. The outside edge gives a straight limit to the slab.
        margin = line.buffer(4*side,single_sided=True)
        limits.append(margin.buffer(.105,quad_segs=2))
        for i in tree.query(margin,predicate='intersects'):
            limits.append(water[i].buffer(.115,quad_segs=2))
    return limits, tree


def fences(region,fixture,parcels,tree,rect):
    occupied = sh.STRtree(parcels)
    for (x,z),(u,v),_,style in FRONTS[region]:
        angle = math.atan2(v-z,u-x)
        length = math.hypot(u-x,v-z)
        n = math.floor(length/2.45)
        for i in range(n):
            t = length/2+(i+.5-n/2)*2.45
            a,b = x+math.cos(angle)*t,z+math.sin(angle)*t
            panel = rect(a,b,angle,2.50,.374)
            if fixture.ground.intersects(panel) or fixture.crossings.intersects(panel):
                continue
            if len(occupied.query(panel,predicate='intersects')) or len(tree.query(panel,predicate='intersects')):
                continue
            if any(panel.distance(sh.Point(p,q))<r+.072 for _,p,q,r in fixture.near(a,b)):
                continue
            fixture.items.append((style,a,b,angle))
            fixture.block(style,a,b,.42)


def pack_water(region, tiles, layers, items, step):
    data = json.loads(OUT.read_bytes())['water'][region]
    exclusions = sh.STRtree([g for k,g in layers.items() if k in ('asphalt','sett','ashlar','kerb','slab','cycle','brick')])
    obstacles = sh.STRtree([sh.Point(x,z) for _,x,z,a in items])
    count = 0
    for inner,outer in data:
        ring = np.asarray(inner).reshape(-1,2)*.01
        p = Polygon(ring)
        if len(exclusions.query(p,predicate='intersects')) or len(obstacles.query(p.buffer(.32),predicate='intersects')):
            continue
        x,z = p.centroid.coords[0]
        i,j = math.floor(x/step),math.floor(z/step)
        # Keep each basin whole even when the tiling crosses the water.
        tile = tiles.setdefault(f'{i}_{j}',[[],[]])
        if len(tile)==2:
            tile.append([])
        origin = np.array([i*step*100,j*step*100])
        vector = np.roll(ring,-1,axis=0)-ring
        dx,dz = vector[np.argmax(np.sum(vector**2,axis=1))]
        entry = [round(math.atan2(dz,dx)*1000)]
        for flat_loop in [inner,outer]:
            entry.append((np.asarray(flat_loop).reshape(-1,2)-origin).reshape(-1).tolist())
        tile[2].append(entry)
        count += 1
    return count


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=URL)
    parser.add_argument('archive',type=Path)
    build(parser.parse_args().archive)
