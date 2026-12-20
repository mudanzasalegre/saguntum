"""Join the autumn 2026 DGC changes to the August municipal inventory.

Use only geometries and storeys from the public BuildingPart service. The six
small windows select whole cadastral buildings. No part of the project needs
network access at runtime. Run with a local directory for the original XML.
"""
import argparse
from hashlib import sha256
import json
import math
from pathlib import Path
import time
from urllib.request import urlopen
import xml.etree.ElementTree as ET

import shapely as sh
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import nearest_points
from sources import ASSETS, HERE, TERRITORY, atlas
from prepare import project

BASE = ('https://ovc.catastro.meh.es/INSPIRE/wfsBU.aspx?service=wfs&request=getfeature'
        '&typenames=BU.BUILDINGPART&bbox={}&srsname=EPSG::25830')
# Centres local to E730000 N4395000. These are selection points inside
# cadastral parts, not the positions used to draw or orient the buildings.
CASES = {
    '8146703YJ3984N': ('allegro',8107,601,'4b3a3aa948bcfb6600feb1826b96f335a4d095f5c059c0038ebd66a406d804ca'),
    '8644301YJ3984S': ('noguera',8388,713,'005d3c434ef876e1dcbe527836d3d8205e32def2a45c31f1d529e1c629ad9e61'),
    '8645910YJ3984N': ('puccini',8541,653,'2213a4ba11e7f669fa6ae7c6bb0339392261dfbbcdc1c13b51d8a61db523eb2c'),
    '4168104YJ3946N': ('aljubet',4032,-1594,'cfbdaea30be0e4b08b6d481578e0788b6611df3aa880d199b487018a26f7bc77'),
    '0079302YJ4909S': ('almarda',9903,-2858,'a06c5e83d10a76ecc04eb02133480fa81d4865167853bc9b0351578daa7920cc'),
    '2967707YJ3926N': ('rodana',2844,-1463,'570bd4d6d07e20ddd47ed16a9436887c6a058494b38ffec1412c7214833118e7')
}


def read(folder,ref):
    name,x,z,key = CASES[ref]
    url = BASE.format(f'{730000+x-3},{4395000-z-3},{730000+x+3},{4395000-z+3}')
    path = folder / (ref+'.xml')
    if not path.exists():
        with urlopen(url,timeout=60) as response:
            path.write_bytes(response.read())
        time.sleep(2)
    raw = path.read_bytes()
    if sha256(raw).hexdigest() != key:
        raise ValueError(f'{name} has changed. Check the recorded DGC vintage and neighbouring plots.')
    out, underground = [], 0
    for part in ET.fromstring(raw).findall('.//{*}BuildingPart'):
        if part.findtext('.//{*}localId').split('_')[0] != ref:
            continue
        day = part.findtext('.//{*}beginLifespanVersion')[:10]
        n = int(part.findtext('.//{*}numberOfFloorsAboveGround'))
        if n <= 0:
            underground += 1
            continue
        rings = []
        for pos in part.findall('.//{*}posList'):
            v = list(map(float,pos.text.split()))
            rings.append([(round(x-730000,2),round(4395000-y,2)) for x,y in zip(v[::2],v[1::2])])
        p = Polygon(rings[0],rings[1:])
        assert p.is_valid
        out.append((n,p))
    assert out
    u = sh.union_all([g for _,g in out])
    assert abs(sum(p.area for _,p in out)-u.area)<.01
    return out, dict(url=url,version=day,parts=len(out),below=underground,
                      ground=round(u.area,2),levels=max(t[0] for t in out))


def inventory(parts):
    # Compare against BOTH geometries, including OSM substitutes. The
    # Simulator and the 6 Atlas crops have different polygon resolutions.
    regions = [p.bounds for p in parts]
    wanted = sh.STRtree([box(*a).buffer(32) for a in regions])
    def near(p):
        return len(wanted.query(p,predicate='intersects'))>0
    result = []
    for path in sorted((TERRITORY/'b').glob('*.json')):
        i,j = (500*int(n) for n in path.stem.split('_'))
        if not near(box(i-200,j-200,i+700,j+700)):
            continue
        for b in json.loads(path.read_bytes())['buildings']:
            r = b['rings']
            p = Polygon(r[0],r[1:]).buffer(0)
            if near(p):
                result.append(p)
    for prefix in ('','port-','almarda-','palancia-','coast-','marjal-'):
        data = atlas(prefix)
        for b in data['buildings']:
            ring = b['coordinates']
            if len(ring)<3 or not near(Point(project(ring[0])).buffer(145,quad_segs=1)):
                continue
            p = Polygon([project(p) for p in ring],[[project(p) for p in h] for h in b.get('holes',[])]).buffer(0)
            if near(p):
                result.append(p)
    return sh.STRtree(result)


def compress(g):
    return sh.orient_polygons(g.simplify(.055,preserve_topology=True))


def local_pair(p,origin):
    return [round(a-b,2) for a,b in zip(p,origin)]


def homes(out,walls,roads):
    origin = [round(a,2) for a in sh.union_all([p for _,p in out]).centroid.coords[0]]
    levels, preferred = [], []
    for floor in range(max(n for n,_ in out)):
        mass = compress(sh.union_all([p for n,p in out if n>floor]))
        parts = []
        for g in sh.get_parts(mass):
            path = list(g.exterior.coords)
            assert not g.interiors
            clear = []
            for i,(a,b) in enumerate(zip(path,path[1:])):
                L = math.dist(a,b)
                mid = Point((a[0]+b[0])/2,(a[1]+b[1])/2)
                dx,dz = (b[1]-a[1])/L,(a[0]-b[0])/L
                sight = LineString([mid,Point(mid.x+dx*1.1,mid.y+dz*1.1)])
                free = L>1.3 and not len(walls.query(sight,predicate='intersects'))
                clear.append(int(free))
                if floor==0 and free and L>2.7:
                    street = nearest_points(mid,roads.geometries[roads.nearest(mid)])[1]
                    dot = dx*(street.x-mid.x)+dz*(street.y-mid.y)
                    score = (dot/max(mid.distance(street),1)+1.2)*min(L,8)/(mid.distance(street)+2)
                    preferred.append((score,len(parts),i))
            parts.append([[local_pair(p,origin) for p in path[:-1]],clear])
        levels.append(parts)
    if preferred:
        _,k,i = max(preferred)
        levels[0][k][1][i] = 2
    return dict(origin=origin,levels=levels)


def build(folder):
    folder.mkdir(exist_ok=True,parents=True)
    records,info = {},{}
    for ref,(name,*_) in CASES.items():
        records[name],info[name] = read(folder,ref)
    all_parts = [p for d in records.values() for _,p in d]
    walls = inventory(all_parts)
    for p in all_parts:
        for i in walls.query(p,predicate='intersects'):
            area = p.intersection(walls.geometries[i]).area
            assert area<.16, (p.bounds,area)
    roads = sh.STRtree([LineString(r['points']) for f in sorted((ASSETS/'network').glob('*.json'))
                        for r in json.loads(f.read_bytes()).get('roads',[]) if len(r['points'])>1 and not r.get('bridge')])
    houses = {}
    for name,d in records.items():
        if name in ('allegro','noguera'):
            upper = compress(sh.union_all([p for n,p in d if n>=6]))
            rects = [g.minimum_rotated_rectangle for g in sh.get_parts(upper) if g.area>100]
            assert len(rects)==2
            info[name]['centres'] = sorted([[round(x,2),round(z,2)] for g in rects for x,z in g.centroid.coords])
            # Draw the setbacks and common spaces separately in puerto-galiano.js.
            continue
        houses[name] = homes(d,walls,roads)
    text = '// Created by research/regional-buildings/infill.py from DGC, autumn 2026.\n'
    text += 'export const infill='+json.dumps(houses,separators=(',',':'))+';\n'
    (ASSETS.parent/'js/street-infill-data.js').write_text(text,encoding='utf-8',newline='\n')
    (HERE/'infill.json').write_text(json.dumps(info,indent=2)+'\n',encoding='utf-8',newline='\n')
    for name,d in info.items():
        print(name,d['parts'],d.get('centres'))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('folder',type=Path)
    build(parser.parse_args().folder)
