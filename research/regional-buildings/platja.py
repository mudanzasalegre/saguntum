"""Avinguda del Mediterrani, la Concòrdia and the Travessia.

Coordinates are local ETRS89 / UTM 30N in metres. Polygon vertices come
from the same Catastro extract as the Simulator. Street outlines, trees,
colours and open/closed use have been checked against ICV 2025 and the
waterfront references in docs/edificios/recorrido-puerto.md.
"""
import json
import math
from collections import defaultdict
from shapely.geometry import Polygon, Point, LineString, box
from sources import ASSETS, TERRITORY

PLAZA = '9441901YJ3994A'
SOUTH = '9238601YJ3993G'
# The U-shaped pergola was dismantled. The other open structures have
# either a hip or an awning on four corner posts. Keep enclosed kiosks.
OPEN = {(PLAZA, i) for i in [12,13,14,17,18]} | {(SOUTH,i) for i in [23,24,25,26]}
PARTS = OPEN | {(PLAZA,i) for i in [7,8,9,10,11,15,16,19,20,22]} | {(SOUTH,i) for i in [22,27]}

def key(ref,n):
    return f'cat-{ref}_part{n}-0'

def codes(parts):
    return {key(*p): p for p in parts}

def shapes():
    source = codes(PARTS)
    rows = {}
    for sector in ['18_2','18_3','18_1']:
        for row in json.loads((TERRITORY/'b'/(sector+'.json')).read_bytes())['buildings']:
            if row['id'] in source:
                rows[source[row['id']]]=row['rings'][0]
    assert set(rows)==PARTS, PARTS-set(rows)
    return rows

TENNIS = [(9271.5,1136.52),(9289.55,1142.97),(9307.52,1149.6)]
ANGLE = .353
COURTS = [(9261.3,1110.1),(9327,1133.9),(9311.6,1174.6),(9244.8,1150.7)]
PARK = [(9239.6,1155.8),(9309.8,1182.2),(9288,1237.8),(9209.1,1207.2)]
PALMS = [[(9350.4,1096.5),(9346.6,1121.8),5],
         [(9338.9,1146.8),(9306.4,1226.9),11],
         [(9300,1249.2),(9288,1280.8),4],
         [(9282,1305.3),(9264.2,1355),7],
         [(9235.3,1447.5),(9227.4,1520.8),8],
         [(9226,1530),(9221.1,1579),6],
         [(9219.6,1593.2),(9214.7,1634.7),5],
         [(9213,1649),(9210.8,1669),3],
         [(9203.8,1716),(9201.3,1742),4]]
PASEO = 437563947
SAND = {451055428,451055429,451055431,451055432,451055433,451055430,451055434,451052437,451052436,451050542}
TRAVESSIA = {85594147,448165284,448165281}

def along(a,b,n):
    for i in range(n):
        t=i/(n-1)
        yield a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t

def access_roads(roads):
    return [(r['osm'],r['points']) for r in roads if r['osm'] in SAND and
            max(p[0] for p in r['points'])>9380]

def put_file(roads=None):
    if roads is None:
        roads=[r for p in sorted((ASSETS/'network').glob('*.json')) for r in json.loads(p.read_bytes()).get('roads',[])]
    accesses=sorted(access_roads(roads))
    assert {i for i,_ in accesses}==SAND

    rows=shapes()
    water=json.loads((TERRITORY/'world.json').read_bytes())['water'][0]['outer']
    arm=water[264:276]
    shore=water[276:292]
    assert shore[0]==[9620.7,675.3] and shore[-1]==[9431.9,1804.2]
    data={'beachParts': [[int(r==SOUTH),i,rows[r,i]] for r,i in sorted(rows)],
          'openShades':sorted(codes(OPEN)),'tennis':TENNIS,'courts':COURTS,
          'arm':arm,'sandEdge':shore,'beachPaths':accesses}
    output=['// Generated from platja.py · ETRS89 UTM 30N, local grid.']
    for k,v in data.items():
        output.append(f'export const {k}='+json.dumps(v,separators=(',',':'))+';')
    output.append('export const shoreIds=new Set([...beachParts.map(([s,i])=>\'cat-\'+(s?\''+SOUTH+'\':\''+PLAZA+'\')+\'_part\'+i+\'-0\'),\'444042318\',\'451042891\']);')
    (ASSETS.parent/'js/puerto-playa-data.js').write_text('\n'.join(output)+'\n',encoding='utf-8',newline='\n')

def draw(layers, items, blocks, plans, roads, clean, union, rect):
    put_file(roads)
    props=[]
    edits=defaultdict(list)
    def prop(k,x,z,a=0):
        props.append((k,x,z,a))
    def fill(k,g):
        if not g.is_empty:
            edits[k].append(g)
    def line(k,pts,w):
        fill(k,LineString(pts).buffer(w/2,join_style=2,cap_style=2))
    def stroke(k,x,z,a,l,w):
        fill(k,rect(x,z,a,l,w))
    def trail(osms):
        return [LineString(r['points']) for r in roads if r['osm'] in osms]
    pergolas=shapes()
    closed=union([Polygon(p)for k,p in pergolas.items() if k not in OPEN])
    excluded=union([blocks,plans,closed])
    # The course of the road stays intact. Restrict the two-colour tiles
    # to the seaward sidewalk, including its stepped and tapering corners.
    east=Polygon([(9537,541),(9364.8,939.9),(9207.7,1209),(9246,1234),(9382,1065),(9552,546)])
    built=union(v for k,v in layers.items() if k not in ('white','blue','zebra','yellow'))
    layer=layers['slab'].union(layers['cream']).union(layers['apricot']).intersection(east)
    for k in ('slab','cream','apricot'):
        layers[k]=clean(layers[k].difference(east))
    # A border of grey slabs and a line of granite divide the promenade
    # into bays. Leave the existing pier pavement and buffers untouched.
    axis=trail({PASEO})
    promenade=union(g.buffer(3.84 if g.centroid.y<936 else 6.62,quad_segs=3) for g in axis)
    sw=Polygon([(9221.2,1532),(9212.7,1617),(9198.6,1752),(9209.1,1753),
                (9219,1670),(9232.7,1531)])
    half=Point(9224.4,1386.65).buffer(31.3,quad_segs=12)
    junction=Polygon([(9229.4,1362.9),(9258.9,1364.3),(9265,1374.9),
                      (9245.1,1439.2),(9173,1415.5),(9186.3,1350.1)])
    junction=union([junction,half.intersection(box(9232,1364,9264,1427))])
    garden=[]
    for dx in [-14,14]:
        for dz in [-13.12,13.12]:
            x=9215.7+.951*dx-.309*dz
            z=1384.3+.309*dx+.951*dz
            grass=rect(x,z,.314,22,20.1)
            garden.append(grass.difference(rect(x,z,.314,8.52,8.51)))
            prop('palm',x+6,z+5)
            prop('small',x-6.2,z-6.1)
            prop('bench',x+1.4,z-3.1,.314)
    fill('garden',union(garden).intersection(junction))
    raw=Polygon([(9365,929),(9373.1,934.6),(9353,1141),(9315,1237.2),
                 (9284.3,1306.1),(9232,1280),(9182.2,1259),(9211.3,1197),(9357,938.4)])
    reserve=Polygon([(9207.3,1208.4),(9287.6,1239),(9268.2,1292.2),(9185,1262.8)])
    apron=union([raw.difference(reserve),promenade,junction,sw,
      Polygon([(9299.5,1215.7),(9245,1363.7),(9267,1371.3),(9321.7,1218)])])
    fill('sandstone',apron)
    # Dark crossbands at landings and between the pale fields of paving.
    for a,b,n in PALMS:
        angle=math.atan2(b[1]-a[1],b[0]-a[0])
        for i,(x,z) in enumerate(along(a,b,n)):
            prop('palm',x,z,angle)
            if i%3==1:
                prop('light-globe',x+1.9,z-2.36,angle)
            if i%2==1:
                stroke('shoreBand',x,z+2,angle,.52,29.4)
            if i%4==0:
                prop('bench',x-.67,z+2.7,angle)
    for path in axis:
        if path.centroid.y>946:
            fill('shoreBand',path.buffer(.29,cap_style=2))
    # Give a continuous dry route to the wood paths but end each one on
    # the sand, well short of the present shoreline.
    water=json.loads((TERRITORY/'world.json').read_bytes())['water'][0]
    dry=Polygon(water['outer'],water['holes']).buffer(5.5,quad_segs=4)
    clear_paths=[LineString(points)for _,points in access_roads(roads)]
    for g in clear_paths:
        plank=g.buffer(.97,cap_style=2).difference(dry).difference(apron)
        fill('boards',plank)
    # Children’s play mats and paved plaza. The old U is visible as a
    # change of colour in the paving only.
    old=Polygon(pergolas[PLAZA,13])
    fill('rose',old)
    for x,z,w,h in [(9294.3,1077.6,9.12,13.16),(9287,1095,9.39,7.56),(9283.6,1106.4,11.01,5.98)]:
        fill('play',rect(x,z,.412,w,h))
    line('shoreBand',[(9297.1,1059),(9351.6,1090)],.954)
    line('shoreBand',[(9281.2,1084.7),(9297.9,1092.2)],.96)
    # Green perimeter, doubles and singles, service boxes, centre marks.
    fill('courtGreen',Polygon(COURTS))
    c,s=math.cos(ANGLE),math.sin(ANGLE)
    for x,z in TENNIS:
        def mark(u,v,w,h):
            stroke('courtLine',x+c*u-s*v,z+s*u+c*v,ANGLE,w,h)
        stroke('clay',x,z,ANGLE,11.67,24.84)
        for side in (-1,1):
            for d in [5.485,4.115]:
                mark(side*d,0,.074,23.77)
            mark(0,side*11.885,10.97,.081)
            mark(0,side*6.4,8.23,.072)
            mark(0,side*11.73,.077,.3)
        mark(0,0,.074,12.8)
    # Parking, marked bays, blue accessibility stripe, four aisles.
    park=Polygon(PARK)
    fill('asphalt',park)
    for j,(count,z0) in enumerate([(21,1166.3),(22,1177.1),(22,1181.94),(23,1192.68),(18,1197.5),(23,1207.98)]):
        x0=9248-(z0-1166.3)*.51
        for i in range(count+1):
            x=x0+c*i*2.489
            z=z0+s*i*2.489
            if park.contains(Point(x,z)):
                stroke('white',x,z,ANGLE,.078,4.62)
            if i==count:continue
            u,v=x+c*1.244,z+s*1.244
            slot=rect(u,v,ANGLE,2.38,4.67)
            if not park.covers(slot) or slot.intersects(excluded):continue
            if j==5 and i>=16:
                fill('accessible',slot)
            elif (j*23+i*7)%17<6:
                prop('park',u,v,ANGLE+(-1 if j%2 else 1)*math.pi/2)
    for x,z in [(9244.6,1178.32),(9294.2,1180.12),(9237.6,1208.2),(9277.7,1227.4)]:
        prop('light-double',x,z,ANGLE+1.57)

    # Approach to the old pier. Keep all existing OSM segments, merge the
    # right-of-way with the seaward bays, and cut openings on the three
    # cross walks, including the one between the older access buildings.
    travessia=trail(TRAVESSIA)
    route=union(g.buffer(3.43,quad_segs=5) for g in travessia)
    shoulders=union(g.buffer(5.85,quad_segs=4) for g in travessia)
    fill('asphalt',route)
    fill('shingle',shoulders)
    for i,points in enumerate([
        [(9174,1480),(9175.44,1519.4)],[(9174.8,1531),(9169,1579)],
        [(9167.8,1592.6),(9161.7,1641)],[(9160.1,1651),(9154.4,1699)],
        [(9153.6,1715),(9157,1746)]]):
        a,b=points
        n=round(math.dist(a,b)/2.58)+1
        direction=math.atan2(b[1]-a[1],b[0]-a[0])
        for j,(x,z) in enumerate(along(a,b,n)):
            u=x+11.25*math.sin(direction)
            v=z-11.25*math.cos(direction)
            stroke('asphalt',u,v,direction,2.77,6.53)
            stroke('white',u,v,direction,.09,4.76)
            if 0<j<n-1 and (7*j+3*i)%11<6:
                prop('park',u+1.36*math.cos(direction),v+1.36*math.sin(direction),
                     direction-math.pi*.5+(j%3==0)*math.pi)
            if j%5==1:
                prop('palm',u+5.25,v+.64,direction)
            if j%10==2:
                prop('light-double',u+4.94,v+.55,direction+math.pi/2)
        for t in range(4):
            prop('phoenix',a[0]+22.3-t*1.07,a[1]+4.3+t*7.26)
    for x,z in [(9181,1525.52),(9173.2,1586.72),(9165.6,1646.1)]:
        for i in range(-4,5):
            stroke('zebra',x+i*.715,z+i*.072,.101,.348,3.52)
    # Sand and water are checked after forming the hard edges. Do not pave
    # the mobile dune. The upper loop of the promenade is intentionally narrow.
    fill('garden',Polygon([(9175.5,1450.8),(9138,1422.3),(9153,1413.6),(9184,1419.2),
                           (9207,1428.3),(9213,1443.5),(9192.8,1631.4),(9176.5,1627.1),
                           (9192.8,1492.7),(9187.3,1468.7)]))
    for k in range(3):
        for i,(x,z) in enumerate(along((9164+k*10,1423+k*3.1),(9192.2+k*6.66,1453.6),5)):
            prop('palm' if i%2 else 'pine',x,z)
    for k in range(2):
        for i,(x,z) in enumerate(along((9193.1+k*12.23,1460),(9174.84+k*11.01,1632),16)):
            prop('phoenix' if (i+k)%3 else 'palm',x,z)
    for a,b,n in [[(9264,1108.27),(9327,1131.85),10],[(9261.4,1113.2),(9247.1,1149.5),6],
                  [(9309.4,1172.4),(9320.36,1140.2),5]]:
        for i,(x,z) in enumerate(along(a,b,n)):
            prop('pine' if i%4==0 else 'plane',x,z)
    for x,z,kind in [(9290.2,1070,'phoenix'),(9296.1,1067.3,'small'),
                      (9280,1089.25,'small'),(9279,1103.13,'phoenix'),
                      (9321,1043,'small'),(9316.55,1037.1,'palm'),
                      (9337,1026.6,'palm'),(9355.23,1040.8,'palm'),
                      (9362.3,951.3,'palm'),(9362.5,974.1,'palm'),
                      (9383.3,918.2,'phoenix'),(9415.81,847.5,'phoenix'),
                      (9456.5,754.66,'phoenix'),(9478.63,707.23,'phoenix')]:
        prop(kind,x,z)
    for x,z in [(9321.27,1084.16),(9306,1107.9),(9330.25,1106.4),(9337.9,1097.7),
                (9350,1025),(9343.11,1123.6),(9344.3,1077.5),(9275.6,1318.6),
                (9217.44,1356),(9196.1,1388),(9244.84,1391.73),(9216.4,1410.25)]:
        prop('light-globe',x,z)
    # Close the gravel parking area, which was represented by two thin
    # access tracks against an empty plot. The southern garden has a
    # different limit on the current orthophoto than on the 2018 panorama.
    fill('shingle',Polygon([(9218.5,1280.8),(9263.6,1302.7),(9245,1356),(9194,1338.1)]))
    for j in range(13):
        if j%4!=3:
            prop('park',9184.54+j*.929,1378.03-j*2.56,.337)
    for j in range(15):
        if j%3!=0:
            prop('park',9234.4-j*.96,1294+j*2.7,.347)
    # Cut once in priority order, so there is just one walking height
    # across boundaries. Paint is separate and is clipped to its support.
    claimed=union([excluded,built])
    fresh={}
    for k in ['asphalt','clay','courtGreen','play','garden','rose','sandstone','shingle','boards']:
        surface=clean(union(edits[k]).difference(claimed))
        if k=='boards':
            surface=clean(surface.difference(dry))
        if k in ('sandstone','shingle','garden'):
            surface=clean(surface.difference(dry))
        fresh[k]=surface
        claimed=union([claimed,surface])
    for key,base in [('shoreBand','sandstone'),('courtLine','clay'),('white','asphalt'),
                     ('accessible','asphalt'),('zebra','asphalt')]:
        fresh[key]=clean(union(edits[key]).intersection(fresh[base]))
    for k,v in fresh.items():
        layers[k]=v if k not in layers else union([layers[k],v])
    if not layer.is_empty:
        layers['checker']=clean(layer)
    # Lightweight, reusable trees, seats, luminaires and vehicles. Leave the
    # Pantalán's surveyed specimens and the avenue's earlier fixtures alone.
    existing=[(k,Point(x,z))for k,x,z,a in items if x>9030 and 490<z<1820]
    existing.extend(('plane',Point(x,z))for x,z in [(9185,1716),(9187,1686),(9189,1656),
                                                 (9190,1627),(9192,1598),(9195,1569)])
    for k,x,z,a in props:
        p=Point(x,z)
        if p.distance(closed)<.94 or p.distance(blocks)<.86 or p.distance(dry)<1:
            continue
        if any(line.distance(p)<1.44 for line in clear_paths):
            continue
        if k!='park':
            if plans.distance(p)<.77 or fresh['asphalt'].distance(p)<.34:
                continue
            if any(p.distance(q)<(3.42 if b in ('palm','plane','small','phoenix','pine') and k in ('palm','plane','small','phoenix','pine') else 1.21) for b,q in existing):
                continue
        existing.append((k,p))
        items.append((k,x,z,a))
    return {'Passeig marítim de la platja':sum(l.length for l in axis),
            'Travessia de la Mediterrània':sum(l.length for l in travessia)}

if __name__=='__main__':
    put_file()
