"""Generate metric street profiles for the Atlas and the Simulator.

Input: the shipped OSM network and DGC parts. ETRS89 / UTM 30N in local
metres from (730000, 4395000), south positive. The marked widths, surfacing,
light types and separations are visual estimates. Keep the route graph and
givens of the ten measured sections and the heritage plans intact.
Run with Python, Shapely 2.1, pyproj and numpy. See docs/edificios/calles.
"""
import argparse
from collections import Counter, defaultdict
from dataclasses import dataclass
import gzip
import json
import math
from pathlib import Path
import runpy
import subprocess

import numpy as np
from pyproj import Transformer
import shapely as sh
from shapely.geometry import Polygon, Point, LineString, box

from sources import ASSETS, TERRITORY, HERE
import cavallers
import placa_arse
import golas
import palancia
import delta
import platja
from coastal_edges import signed_spacing, margins
from coastal_marsh import corner, south_bays, corint_paving, corner_furniture, marsh
from courtyards import pack_water, private_edges, fences

STEP = 160
DEST = TERRITORY / 'streets'
REPORT = HERE / 'avenues.json'
EMPTY = Polygon()
# Nominal half width to kerb, half width to private space, luminaire,
# spacing, tree or planting type and number of parking lanes.
PROFILES = {
    'moncofa': (2.71, 3.58, '', 0, '', 0),
    'teuladi': (2.86, 3.45, '', 0, '', 0),
    'almenara': (2.84, 4.12, 'coast', 26, '', 0),
    'arse': (2.98, 6.42, 'elbow', 26, 'small', 0),
    'blasco': (5.27, 11.87, 'elbow', 26, 'small', 1),
    'cronista': (3.3, 7.64, 'high', 27, 'plane', 0),
    'cami': (2.05, 6.55, 'globe', 21, 'small', 0),
    'horts': (3.36, 6.5, 'arm', 26, '', 1),
    'valencia': (3.71, 8.6, 'disc', 24, 'small', 0),
    'pais': (2.03, 12.1, 'elbow', 26, 'plane', 1),
    'sants': (4.72, 10.1, 'high', 28, '', 1),
    'roda': (4.56, 9.84, 'high', 26, '', 1),
    'bank': (3.23, 5.36, '', 0, '', 0),
    'palos': (3.82, 9.85, 'disc', 28, 'small', 0),
    'major': (1.66, 4.12, 'lantern', 19, '', 0),
    'gilet': (3.31, 6.16, 'disc', 27, '', 0),
    'agermanats': (5.15, 11.74, 'high', 28, '', 2),
    'palmosa': (3.78, 7.72, 'elbow', 30, 'plane', 0),
    'moreries': (3.4, 7.7, 'high', 32, 'small', 0),
    'nou': (5.71, 10.67, 'double', 27, 'palm', 2),
    'camp': (5.7, 10.4, 'disc', 27, 'small', 2),
    'cendoya': (3.61, 6.74, 'arm', 27, '', 1),
    'llorente': (3.67, 6.71, 'arm', 24, '', 1),
    'llibertat': (2.41, 5.2, 'arm', 25, '', 0),
    'alts': (4.37, 8.0, 'double', 30, '', 0),
    'port': (4.1, 7.27, 'high', 31, '', 0),
    'ojos': (5.95, 10.9, 'high', 28, 'plane', 2),
    'sagasta': (4.56, 8.72, 'disc', 24, 'small', 2),
    'galiano': (4.65, 8.66, 'disc', 26, 'small', 2),
    'menorca': (4.09, 8.4, 'disc', 29, 'palm', 1),
    'mediterrani': (5.76, 11.63, 'double', 27, 'palm', 2),
    'america': (3.89, 7.65, 'disc', 27, '', 1),
    'hispanitat': (4.07, 8.9, 'elbow', 27, 'small', 1),
    'assagador': (1.83, 2.53, 'coast', 20.6, '', 0),
    'italia': (3.24, 6.23, 'coast', 24, 'small', 1),
    'marjal': (3.12, 4.57, 'coast', 24, '', 0),
    'ensanche': (3.61, 8.08, 'disc', 24, 'small', 0),
    'jardines': (3.58, 8.31, 'coast', 26, 'palm', 0),
    'corint': (3.94, 10.7, 'coast', 27, 'palm', 0),
    'gola': (3.26, 5.14, 'coast', 26, '', 0),
    'salines': (4.38, 8.3, 'double', 29, 'small', 2),
    'europa': (3.96, 11.25, 'high', 31, 'small', 0),
    'cigne': (1.84, 5.18, 'coast', 25, 'small', 0),
    'circle': (3.38, 5.1, '', 0, '', 0)
}
NAMES = {
    'Carrer dels Tres Barrancs': 'arse', "Carrer de la Partida de l'Oliba": 'arse',
    'Carrer del Catedràtic Josep Lluís Blasco Estellés': 'blasco',
    'Carrer del Cronista Bru i Vidal': 'cronista', 'Carrer Alquerieta de Roc': 'arse',
    'Carrer Camí Reial': 'cami', 'Carrer dels Horts': 'horts', 'Carrer de València': 'valencia',
    'Avinguda del País Valencià': 'pais', 'Avinguda Doctor Palos': 'palos',
    'Avinguda dels Sants de la Pedra': 'sants', 'Avinguda Sants de la Pedra': 'sants',
    'Carrer de Gilet': 'gilet', 'Carrer Major': 'major', 'Carrer dels Cavallers': 'major',
    'Carrer Gilet': 'gilet', 'Carrer José Lerma': 'major',
    'Avinguda de Palmosa': 'palmosa', 'Avinguda Agermanats': 'agermanats',
    'Avinguda de Montiber': 'palmosa', 'Avinguda de les Moreries': 'moreries',
    "Avinguda del Nou d'Octubre": 'nou', 'Avinguda del Camp de Morvedre': 'camp',
    'Carrer de Teodoro Llorente': 'llorente', 'Carrer de Luis Cendoya': 'cendoya',
    'Carrer de la Llibertat': 'llibertat', 'Avinguda Alts Forns': 'alts',
    'Avinguda de Ojos Negros': 'ojos', 'Avinguda del Port': 'port',
    "Carrer d'Alcalà Galiano": 'galiano', 'Carrer Sagasta': 'sagasta',
    'Carrer de Cánovas del Castillo': 'sagasta', "Carrer de l'Illa de Menorca": 'menorca',
    'Avinguda del Mediterrani': 'mediterrani', "Carrer d'Amèrica": 'america',
    'Avinguda de la Hispanitat': 'hispanitat', "Avinguda de la Corona d'Aragó": 'hispanitat',
    'Carrer Assagador de la Mar': 'assagador', 'Avinguda Itàlia': 'italia',
    'Avinguda de la Marjal': 'marjal', 'Avinguda de Cecina': 'marjal',
    'Carrer de Giacomo Puccini':'ensanche', "Carrer de l'Aljubet":'ensanche',
    'Carrer Assalí de Gudal':'ensanche', 'Carrer Muntanya de Ponera':'ensanche',
    'Carrer La Rodana':'ensanche', 'Avinguda de la Palmera':'jardines',
    "Avinguda d'Alemanya":'jardines', 'Carrer de Juan Molinero':'ensanche',
    'Carrer de Luis Cuadau Marco':'ensanche', 'Carrer Frédéric Chopin':'ensanche',
    'Avinguda Corinto': 'corint', 'Avinguda de la Toscana': 'gola',
    'Carrer de la Gola': 'gola', 'Avinguda de les Salines': 'salines',
    "Avinguda d'Europa": 'europa', 'Carrer del Cigne': 'cigne'
}
CIRCLES = {78554570, 708060295, 78553062, 419854898} | palancia.CIRCLES
STUDY = runpy.run_path(str(HERE / 'quarter-footways.py'))
to_utm = Transformer.from_crs(4326, 25830, always_xy=True).transform


def to_metres(a):
    x, y = to_utm(a[:, 0]/STUDY['X']-.278, 39.679-a[:, 1]/111320)
    return np.column_stack([x-730000, 4395000-y])


def polygons(g):
    if g is None or g.is_empty:
        return
    if g.geom_type == 'Polygon':
        yield g
    elif hasattr(g, 'geoms'):
        for p in g.geoms:
            yield from polygons(p)


def union(seq):
    values = [g for g in seq if not g.is_empty]
    return sh.union_all(values, grid_size=.01) if values else EMPTY


def clean(g):
    obj = sh.set_precision(g if g.is_valid else sh.make_valid(g), .01)
    if obj.geom_type in ['Polygon','MultiPolygon']:
        return obj
    return union(polygons(obj))


def buffered(g, d):
    return g.buffer(d, quad_segs=3, join_style=3)


def protected():
    # Keep the actual shapes, including holes, of the pavements already
    # allocated to the heritage models in both cartographic projections.
    groups = []
    for key in STUDY['SAG']+STUDY['PORT']+['plaza-mayor','santa-maria','casino','horno','pantalan','necropolis']:
        data = STUDY['read'](key+'-context')
        faces = list(STUDY['pavement'](data).values())
        faces += [STUDY['polygon'](s) for s in data.get('corridorSurfaces', [])]
        for group in ['gardens','plantingAreas']:
            faces += [STUDY['polygon'](s) for s in data.get(group, []) if isinstance(s, dict)]
        shape = union(faces)
        if not shape.is_empty:
            groups.append(sh.transform(shape.simplify(.014), to_metres))
    # Include the extended aprons that close gaps between those plans and
    # their neighbours. A patch with two owners can flicker on the incline.
    path = (ASSETS.parent/'js/quarter-footways.js').as_uri()
    script = f"import {{footways}} from '{path}';console.log(JSON.stringify(footways))"
    extra = json.loads(subprocess.check_output(['node','--input-type=module','-e',script]))
    def ring(v):
        return np.asarray(v,dtype=float).reshape(-1,2)/1000
    for layers in extra.values():
        for shapes in layers.values():
            for root,*holes in shapes:
                part = Polygon(ring(root),[ring(h) for h in holes])
                if part.is_valid:
                    groups.append(sh.transform(part, to_metres))
    cells = (ASSETS.parent/'js/sector-streets-cells.js').read_text('utf-8')
    groups += [Polygon(cell) for cell in json.loads(cells.split('streetCells=')[1].strip().rstrip(';'))]
    # The civic square, Ciudad Dormida and the hardscape of Sant Jordi.
    groups += [Polygon([(8019,888),(8214,942),(8198,999),(8003,944)])]
    # Leave about one centimetre of stone under the adjacent plan. Its edge
    # is the registration line for the vertical join below.
    return clean(union(groups).buffer(-.014, quad_segs=3).simplify(.012))


@dataclass
class Section:
    road: dict
    line: LineString
    style: str
    car: float
    total: float
    sign: int

    def coords(self, t, cross=0):
        p = self.line.interpolate(t)
        a = self.line.interpolate(max(t-1, 0))
        b = self.line.interpolate(min(t+1, self.line.length))
        angle = math.atan2(b.y-a.y, b.x-a.x)
        return p.x-math.sin(angle)*cross, p.y+math.cos(angle)*cross, angle

    def cover(self, span):
        if self.style == 'corint' and self.line.centroid.x>9902 and span<=self.car:
            return self.line.buffer(-self.car, single_sided=True).union(
                self.line.buffer(self.car+4.49, single_sided=True))
        if self.style == 'pais' and self.road.get('oneway') and span <= self.car:
            # One running lane plus a band for parking on the outer side.
            return self.line.buffer(-self.car, single_sided=True).union(
                self.line.buffer(self.car+1.94, single_sided=True)).buffer(.06, quad_segs=2)
        if self.style == 'europa' and not self.road.get('oneway') and span > self.car:
            # There is no urban footway extending into the marsh.
            return self.line.buffer(self.sign*span, single_sided=True).union(
                self.line.buffer(-self.sign*(self.car+.56), single_sided=True))
        return self.line.buffer(span, quad_segs=3, join_style=2, mitre_limit=1.5)


def section(r, area):
    kind = 'circle' if r['osm'] in CIRCLES else NAMES.get(r.get('name'))
    if r.get('name') == 'Carrer Rodamilans':
        kind = 'roda'
    elif r['osm'] in palancia.APPROACH:
        kind = 'bank'
    if r['osm'] in (169208939, 1355416938, 169208937, 169208942):
        kind = 'moncofa'
    if r['osm'] == 89457083:
        kind = 'teuladi'
    if r['osm'] == 167009486:
        kind = 'almenara'
    line = LineString(r['points'])
    x, z = list(line.coords)[0]
    if not kind or r.get('bridge') or r.get('deck') or line.length < .05 or not area.covers(Point(x, z)):
        return None
    if kind == 'mediterrani' and (z < 150 or z > 1900):
        return None
    if kind == 'cigne' and z < -5445:
        return None
    if kind == 'europa' and (z < -4720 or r['osm']==78554560):
        return None
    half, total = PROFILES[kind][:2]
    single = bool(r.get('oneway'))
    if kind == 'pais' and not single:
        half, total = 5.91, 9.3
    if kind == 'sants' and single:
        half, total = 2.65, 6.8
    if kind == 'cigne' and not single:
        half, total = 3.14, 4.65
    if kind == 'camp' and single:
        half, total = 3.62, 7.82
    if kind == 'mediterrani' and single:
        half, total = 3.2, 6.84
    if kind == 'europa' and single:
        half, total = 2.15, 3.82
    if kind == 'circle':
        half, total = (2.82, 4.3) if r['osm'] == 78553062 else (3.43, 4.53)
    if kind == 'corint' and x < 9890:
        half, total = 3.53, 5.75
    if kind == 'valencia' and not single:
        half = 4.31
    # Positive lateral distance points towards the right in x,south.
    side = 1 if line.coords[0][1] > line.coords[-1][1] else -1
    return Section(r, line, kind, half, total, side)


def align(rows, streets, walls):
    # Some road axes pass close to the facade on one side. Rebalance the
    # visible kerbs while keeping both sides connected to the mapped nodes.
    for r in rows:
        kind = r.style
        if kind not in ['llorente','llibertat','cendoya','horts','major','cami','gilet'] or r.line.length < 6:
            continue
        step = r.line.length / math.ceil(r.line.length/6)
        positions = [r.coords(t) for t in np.arange(0, r.line.length-.01, step)]
        positions.append(r.coords(r.line.length))
        cuts = []
        for x,z,a in positions:
            widths = []
            for side in (-1, 1):
                reach = r.total+.4
                ray = LineString([(x,z),(x-side*math.sin(a)*reach,z+side*math.cos(a)*reach)])
                ids = streets.query(ray, predicate='intersects')
                widths.append(min((Point(x,z).distance(walls[i].intersection(ray)) for i in ids), default=reach))
            cuts.append(np.clip((widths[1]-widths[0])/2, -1.65, 1.65))
        path = []
        for j,(x,z,a) in enumerate(positions):
            shift = float(np.median(cuts[max(j-1,0):j+2]))
            if j in [0,len(positions)-1]:
                shift *= .5
            path.append((x-math.sin(a)*shift,z+math.cos(a)*shift))
        r.line = LineString(path).simplify(.09)


def parcels(area):
    all_parts, high = [], []
    awnings = platja.codes(platja.OPEN)
    for path in sorted((TERRITORY/'b').glob('*.json')):
        x,z = (500*int(i) for i in path.stem.split('_'))
        if not box(x-110,z-110,x+610,z+610).intersects(area):
            continue
        for b in json.loads(path.read_bytes())['buildings']:
            if b['id'] in awnings:
                continue
            rings = b['rings']
            if len(rings[0]) >= 3:
                g = Polygon(rings[0])
                all_parts.append(g if g.is_valid else g.buffer(0))
                if b.get('height', 0) >= 5.85:
                    high.append(all_parts[-1])
    return all_parts, high


def rect(x,z,a,length,width):
    dx,dz = math.cos(a),math.sin(a)
    return Polygon([(x+u*dx-v*dz,z+u*dz+v*dx) for u,v in
                    [(-length/2,-width/2),(length/2,-width/2),(length/2,width/2),(-length/2,width/2)]])


def band(row, offset, width):
    line = row.line.offset_curve(offset, quad_segs=2, join_style=3)
    return line.buffer(width/2, cap_style=2, quad_segs=1, join_style=2, mitre_limit=1.5)


def gal(u,v):
    c,s = math.cos(.308),math.sin(.308)
    return 8345.41+u*c-v*s,738.11+u*s+v*c,.308


def stadium(u,v):
    c,s = math.cos(.57),math.sin(.57)
    return 8705.54+u*c-v*s,1057.17+u*s+v*c,.57


def between_lanes(rows, axes):
    beds = defaultdict(list)
    for i, a in enumerate(rows):
        if not a.road.get('oneway') or a.style not in ['cigne','pais','palmosa','menorca','alts','port','hispanitat','moreries','galiano','mediterrani','sants']:
            continue
        reach = 46 if a.style=='galiano' else 33 if a.style in ['alts','palmosa','port'] else 16
        for j in sorted(axes.query(a.line, predicate='dwithin', distance=reach)):
            b = rows[j]
            if j <= i or a.style != b.style or not b.road.get('oneway'):
                continue
            for p,q in zip(list(a.line.coords),list(a.line.coords)[1:]):
                line = LineString([p,q])
                if line.length < 1:
                    continue
                a0 = math.atan2(q[1]-p[1],q[0]-p[0])
                for s,t in zip(list(b.line.coords),list(b.line.coords)[1:]):
                    if math.dist(s,t)<1 or math.cos(a0-math.atan2(t[1]-s[1],t[0]-s[0])) > -.94:
                        continue
                    a1,a2 = line.interpolate(line.project(Point(t))),line.interpolate(line.project(Point(s)))
                    if a1.distance(a2)<.8:
                        continue
                    second = LineString([s,t])
                    b1,b2 = second.interpolate(second.project(a1)),second.interpolate(second.project(a2))
                    if max(a1.distance(b1),a2.distance(b2))>reach or min(a1.distance(b1),a2.distance(b2))<a.car+b.car+.18:
                        continue
                    g = sh.convex_hull(sh.MultiPoint([a1,a2,b2,b1]))
                    if not g.is_empty:
                        beds[a.style].append(g)
    return {k: union(v).buffer(.26,quad_segs=2).buffer(-.2,quad_segs=2) for k,v in beds.items()}


def build_surfaces(rows, walls, plans, terrain, other):
    axes = sh.STRtree([r.line for r in rows])
    beds = between_lanes(rows, axes)
    if any(r.style == 'agermanats' for r in rows):
        beds['agermanats'] = palancia.median()
    carriage = union([r.cover(r.car) for r in rows])
    # Between the bridges, the river walk is aligned with the raised cycle
    # track, not with the tangent of the traffic lanes further inland.
    riverside = [LineString(r['points']) for r in other if r['osm'] == 1124952329]
    walks = [line.buffer(5.35,single_sided=True).union(line.buffer(-5.3,single_sided=True)) for line in riverside]
    links = [line.buffer(-10.7, single_sided=True) for line in riverside]
    if riverside:
        walks.extend(palancia.pavement())
    envelope = union([r.cover(r.total) for r in rows]+list(beds.values())+walks+links)
    if any(r.road['osm'] == 22922650 for r in rows):
        carriage = clean(carriage.union(cavallers.roadway()))
        envelope = clean(envelope.union(cavallers.verge(-.9,30.1,0,6.41)))
    has_corint = any(r.style == 'corint' for r in rows)
    if has_corint:
        envelope = clean(envelope.union(corner()))
        carriage = clean(carriage.union(south_bays()))
    # Include the mouths of side roads, keeping the axes open up to the
    # edge of the profile. Never place a kerb across a junction.
    junctions = []
    cycling = []
    sh.prepare(envelope)
    for road in other:
        if road.get('bridge') or road.get('deck'):
            continue
        path = LineString(road['points'])
        if not path.intersects(envelope):
            continue
        if road.get('car'):
            junctions.append(path.buffer(min(4,road.get('width',5.5)/2),quad_segs=2))
        elif road.get('kind') == 'cycleway':
            cycling.append(path.buffer(min(1.37,road['width']/2),quad_segs=2))
    crosses = union(junctions)
    # The actual centre, sand bed and coarse white border are visible in
    # ICV 2025, including the offset of the boat from the island centre.
    roundabouts = [((10044.9,-4502.98),17.22,10.17),((10224.18,-3648.72),13,7.21),
                   ((8345.41,738.11),24.27,16.14)]+palancia.ISLANDS
    islands = [(p,r,a) for p,r,a in roundabouts if envelope.intersects(Point(*p).buffer(r))]
    circles = union(Point(*p).buffer(a,quad_segs=16) for p,r,a in islands)
    envelope = clean(envelope.union(circles))
    sh.prepare(envelope)
    local_walls = union([g for g in walls if envelope.intersects(g)])
    sh.prepare(local_walls)
    if not local_walls.is_empty:
        # Keep the inner courtyards closed even when a ring has no building
        # of its own. Leave at most one centimetre around cadastral walls.
        local_walls = union(Polygon(g.exterior) for g in polygons(local_walls)).buffer(.011,quad_segs=2)
    protected_ground = union(g for g in terrain if g.intersects(envelope))
    allowed = clean(envelope.difference(union([plans,local_walls])))
    if riverside:
        allowed = clean(allowed.difference(union(palancia.channel())))
    # Tested with neighbouring walks, front doors and disconnected paths.
    roads = clean(carriage.union(crosses).intersection(allowed).difference(circles))
    if not circles.is_empty:
        # Replace coarse centreline buffers by the surveyed rings.
        for centre, outer, inner in islands:
            p = Point(*centre)
            disc = p.buffer(outer,quad_segs=16)
            allowed = clean(allowed.union(disc.difference(local_walls).difference(plans)))
            ring = disc.difference(p.buffer(inner,quad_segs=16))
            roads = clean(roads.difference(disc).union(ring.intersection(allowed)))
    land = clean(allowed.difference(roads))
    # Do not lay wide footways over planted strips, natural soil or water.
    exclusive = protected_ground.difference(roads.buffer(.43,quad_segs=2)).difference(union([*beds.values(),circles,*walks,*links]))
    land = clean(land.difference(exclusive))
    kerbs = clean(land.intersection(roads.buffer(.17,quad_segs=3)))
    land = clean(land.difference(kerbs))
    beds = {k:clean(g.intersection(land).difference(circles)) for k,g in beds.items()}
    promenade = beds.get('galiano',EMPTY)
    if not promenade.is_empty:
        # Keep the twelve planted rectangles from the open mapping. The
        # footway crosses the island and follows the central east-west gap.
        study = [p for p in terrain if p.intersects(promenade) and p.area<620]
        beds['galiano'] = clean(union(study).intersection(promenade))
    flats = clean(land.difference(union([*beds.values(),circles])))
    verge = clean(land.intersection(circles))
    layers = {'kerb':kerbs, 'shingle':verge}
    piruli = Point(*palancia.ISLANDS[-1][0]).buffer(14.69,quad_segs=16)
    if verge.intersects(piruli):
        layers['rose'] = clean(verge.intersection(piruli))
        layers['shingle'] = clean(verge.difference(piruli))
    if not promenade.is_empty:
        path = rect(*gal(0,1.35),393,3.075)
        branches = [rect(*gal(u,1.37),3.49,28.3) for u in [-174.6,-124.6,-74.7,-32.6,32.4,95.83,163.36,230.45]]
        ribbons = clean(union([path]+branches).intersection(promenade.union(circles)))
        layers['shingle'] = clean(verge.difference(ribbons))
        layers['rose'] = clean(ribbons.intersection(flats.union(verge)))
        flats = clean(flats.difference(ribbons))
    for surface,kinds in [('earth',['port','alts']),('garden',['palmosa','menorca','pais','cigne','galiano','moreries','hispanitat','mediterrani']),('brick',['sants'])]:
        layers[surface] = union([beds[k] for k in kinds if k in beds])
    for key,kinds in [('sett',['cami','major']),('ashlar',['valencia'])]:
        keep = union(r.cover(r.total) for r in rows if r.style in kinds)
        part = clean(roads.intersection(keep))
        layers[key] = part
        roads = clean(roads.difference(keep))
    layers['asphalt'] = roads
    bike = clean(union(cycling).intersection(flats))
    # Italia's bike path shares the road platform beside a line of low
    # separators, with a different surface from the raised path at Europa.
    annex = union(band(r,2.77*r.sign,1.08) for r in rows if r.style=='italia' and r.road.get('oneway'))
    if not annex.is_empty:
        layers['bikeLane'] = clean(annex.intersection(roads).difference(crosses.buffer(.4)))
    layers['cycle'] = bike
    flats = clean(flats.difference(bike))
    for key,kinds in [('cream',['nou','mediterrani','cami','major','sants','roda','corint','salines','jardines']),
                      ('apricot',['pais','gola','marjal']),('dust',['assagador','alts','teuladi'])]:
        keep = union(r.cover(r.total) for r in rows if r.style in kinds)
        layers[key] = clean(flats.intersection(keep))
        flats = clean(flats.difference(keep))
    # A strip of regular paving, distinct from the grey parking bays.
    # Close the two-metre break between the service access and the
    # riverside path, without extending over the actual river.
    walk = clean(flats.intersection(union(walks)))
    layers['cream'] = clean(layers['cream'].union(walk))
    layers['slab'] = clean(flats.difference(walk))
    if has_corint:
        corint_paving(layers,clean,union)
    palancia.agermanats(beds,layers,clean,union)
    return axes, layers, crosses, beds, local_walls, riverside


def pedestrian_crossings(ground, objects, rows, axes):
    entries = []
    for o in objects:
        if o['kind'] != 'crossing':
            continue
        p = Point(o['x'],o['z'])
        if not ground.covers(p):
            continue
        a = math.pi/2-o.get('heading', 0)
        row = rows[axes.nearest(p)]
        if row.line.distance(p) < 1.94:
            t = row.line.project(p)
            x,z,d = row.coords(t)
            if abs(math.cos(a-d)) > .82:
                entries.append((x,z,d,row.car))
                continue
        entries.append((p.x,p.y,a,o.get('width',5.5)/2))
    if any(r.style=='galiano' for r in rows):
        entries += [(*gal(u,1.35),4.3) for u in [-20.49,20.49] if not any(math.dist(gal(u,1.35)[:2],p[:2])<4 for p in entries)]
        for i,(x,z,a,w) in enumerate(entries):
            if math.dist((x,z),stadium(-10.39,65.01)[:2])<1.4:
                entries[i] = (x,z,.591,5.73)
    if any(r.style == 'corint' for r in rows):
        entries += [(10204.5,-3652.94,.286,4.7),(10079.2,-4497.24,.25,6.43),
                    (10060.39,-4527.52,-1.26,3.8),(10491.7,-5339.95,1.86,5.63)]
    painted, ramps = [], []
    for x,z,a,w in entries:
        n = max(1,math.floor((2*w-.36)/.88))
        for i in range(n):
            cross = (i-(n-1)/2)*.88
            painted.append(rect(x-math.sin(a)*cross,z+math.cos(a)*cross,a,3.44,.431))
        ramps.append(rect(x,z,a,4.35,w*2+4))
    return union(painted).intersection(ground),union(ramps),len(entries)


def stripes(rows, ground, reserved):
    paint = defaultdict(list)
    for row in rows:
        kind = row.style
        length = row.line.length
        facing = row.sign
        if length < 4:
            continue
        def strip(key, offset, width=.116):
            paint[key].append(band(row,offset,width))
        if kind == 'europa' and not row.road.get('oneway'):
            strip('oxide',0,1.04)
            for s in [-1,1]:
                strip('white',.57*s)
                strip('white',3.71*s,.124)
        if kind == 'assagador':
            strip('white',-.82*facing,.079)
        if kind in ['cami','major']:
            for side in (-1,1):
                strip('joint',(row.car-.21)*side,.212)
                if kind == 'cami':
                    strip('brickStripe',(row.car-.42)*side,.19)
            continue
        if kind == 'italia':
            strip('white',2.08*facing,.14)
            if row.road.get('oneway'):
                strip('white',-.22*facing,.082)
            continue
        if kind == 'valencia':
            # The two OSM segments are often on the same platform. Avoid
            # drawing four heavy joints through its centre.
            if not row.road.get('oneway'):
                for s in [-1,1]:
                    strip('joint',(row.car-.17)*s,.107)
        if kind in ['ensanche','jardines']:
            strip('white',0,.094)
        if kind in ['sants','camp','corint','nou','mediterrani','ojos','pais','port','alts'] and row.car>3.74:
            if kind in ['sants','nou','camp','mediterrani'] and not row.road.get('oneway'):
                strip('white',0)
            else:
                for t in np.arange(3,length-1.6,6.35):
                    paint['white'].append(rect(*row.coords(t),2.64,.119))
        if kind == 'pais' and row.road.get('oneway'):
            for t in np.arange(2.2,length-1.35,5.44):
                paint['white'].append(rect(*row.coords(t,2.01),2.7,.086))
        if kind == 'galiano' and row.line.centroid.x<8584:
            for i,t in enumerate(np.arange(2.2,length-1.6,2.664)):
                paint['white'].append(rect(*row.coords(t,-3.19),.084,2.777))
            continue
        if kind in ['sants','horts','camp','cendoya','nou','ojos','galiano','sagasta','llorente','america','mediterrani']:
            for side in (-1,1):
                if side == 1 and row.car<4.1:
                    continue
                position = side*(row.car-1.93)
                for i,t in enumerate(np.arange(2.2,length-1.35,5.44)):
                    tone = 'blue' if kind in ('horts','sagasta') else 'white'
                    paint[tone].append(rect(*row.coords(t,position),2.94,.101))
                    if i%2 == 0:
                        paint[tone].append(rect(*row.coords(t-1.42,position+side*.31),.103,.69))
        if kind == 'corint' and row.line.centroid.x > 9890:
            # Parking perpendicular to the northern edge.
            for t in np.arange(1,length-.57,2.56):
                paint['white'].append(rect(*row.coords(t,6.08),.079,4.4))
        if kind in ['horts','llorente','llibertat','cendoya'] and length>19:
            paint['yellow'].append(rect(*row.coords(length-3.1,row.car-.21),4.13,.098))
        if kind == 'camp' and row.coords(length*.5)[0] < 8410 and not row.road.get('oneway'):
            for t in np.arange(1.4,length-1,2.1):
                x,z,a = row.coords(t)
                paint['white'].append(rect(x,z,a-.77,1.53,.152))
    return {k:clean(union(parts).intersection(ground).difference(reserved)) for k,parts in paint.items()}


class Furniture:
    """Independent proximity checks for poles, crossings, plots and traffic."""

    def __init__(self, walls, objects, ground, flat, beds, crossings, junctions):
        self.items = []
        self.space = defaultdict(list)
        self.walls = walls
        self.ground = ground
        self.flat = flat
        self.beds = beds
        self.crossings = crossings.buffer(.24)
        self.junctions = junctions.buffer(.42)
        for g in [self.ground, self.flat, self.beds, self.crossings, self.junctions, self.walls]:
            sh.prepare(g)
        for o in objects:
            if o['kind'] in ['tree','street_lamp','traffic_signals','bench','bollard']:
                self.block(o['kind'],o['x'],o['z'],.48)

    def near(self,x,z):
        x,z = math.floor(x/28),math.floor(z/28)
        for i in range(x-1,x+2):
            for j in range(z-1,z+2):
                yield from self.space[i,j]

    def block(self,kind,x,z,radius):
        self.space[math.floor(x/28),math.floor(z/28)].append((kind,x,z,radius))

    def put(self,kind,coords,radius,clearance=0,bed=False):
        x,z,a = coords
        p = Point(x,z)
        if self.junctions.covers(p) or self.crossings.covers(p):
            return False
        head = kind.startswith('light-')
        for k,m,n,r in self.near(x,z):
            separate = radius+r+.14
            if (k.startswith('light-') or k=='street_lamp') and head:
                separate = max(separate,clearance)
            if (k==kind or k=='tree') and not head:
                separate = max(separate,clearance)
            if (x-m)**2+(z-n)**2 < separate*separate:
                return False
        if not (self.beds if bed else self.flat).contains(p.buffer(radius,quad_segs=2)):
            return False
        if not head and radius>.4 and self.walls.intersects(p.buffer(1.67,quad_segs=4)):
            return False
        self.block(kind,x,z,radius)
        self.items.append((kind,x,z,a))
        return True

    @staticmethod
    def edge(row, side):
        if row.style == 'corint' and side == 1 and row.line.centroid.x>9902:
            return row.car+4.49
        if row.style == 'pais' and side == 1 and row.road.get('oneway'):
            return row.car+1.94
        return row.car

    def river(self, lines):
        # The water side is to the right of this westbound OSM trace. Keep
        # gaps at the ramps to both bridges, and at vehicular junctions.
        for line in lines:
            if line.length<9:
                continue
            edge = Section({}, line, 'paseo', 0, 0, 1)
            for t in np.arange(5.2,line.length-1,18.75):
                x,z,a = edge.coords(t,3.98)
                self.put('light-globe',(x,z,a-math.pi/2),.12,9.34)
                x,z,a = edge.coords(t-2.37,3.83)
                self.put('bench',(x,z,a-math.pi/2),.9,6.3)
            for t in np.arange(2.4,line.length-1,12.7):
                self.put('tub',edge.coords(t,-1.96),.54,8.5)

    def brackets(self,row,light,step,high):
        # Find a high, exposed edge across the pavement. Move the fixing
        # near a corner of that part, away from the centre of a window.
        n = max(1, round(row.line.length/step))
        for i in range(n):
            t = (i+.5)*row.line.length/n
            side = 1 if (int(row.road['osm'])+i)%2 == 0 else -1
            done = False
            for shift in (0,-2.14,2.14,-4.47,4.47):
                if done or not .55<t+shift<row.line.length-.55:
                    continue
                x,z,a = row.coords(t+shift)
                for s in [side,-side]:
                    ray = LineString([(x,z), row.coords(t+shift,s*(row.total+1.75))[:2]])
                    candidates = high.query(ray,predicate='intersects')
                    if not len(candidates):
                        continue
                    p = Point(x,z)
                    d,idx = min((p.distance(high.geometries[h].intersection(ray)),h) for h in candidates)
                    if d<1.78:
                        continue
                    q = ray.interpolate(d)
                    g = high.geometries[idx]
                    edge = min((LineString([u,v]) for poly in polygons(g)
                                for u,v in zip(poly.exterior.coords,list(poly.exterior.coords)[1:])),
                               key=lambda segment: segment.distance(q))
                    if edge.length<1.61:
                        continue
                    c = edge.project(q)
                    u = edge.interpolate(np.clip(c,.39,edge.length-.39))
                    if min(c,edge.length-c)<2.33:
                        u = edge.interpolate(.38 if c<edge.length/2 else edge.length-.38)
                    heading = math.atan2(edge.coords[-1][1]-edge.coords[0][1],edge.coords[-1][0]-edge.coords[0][0])+math.pi/2
                    if math.cos(heading)*(x-u.x)+math.sin(heading)*(z-u.y)<0:
                        heading += math.pi
                    if abs(math.sin(a-heading))<.8:
                        continue
                    x0,z0 = u.coords[0]
                    check = LineString([(x0+math.cos(heading)*.09,z0+math.sin(heading)*.09),(x,z)])
                    if check.intersects(self.walls) or self.junctions.intersects(check) or not self.flat.intersects(check):
                        continue
                    if any((k.startswith('light-') or k=='street_lamp') and (x0-m)**2+(z0-v)**2<(.68*step)**2
                           for k,m,v,_ in self.near(x0,z0)):
                        continue
                    self.items.append(('light-'+light,x0,z0,heading))
                    self.block('light-'+light,x0,z0,.13)
                    done = True
                    break

    def fornas(self):
        # The axial street lamp cut through the stadium lettering. The
        # survey places a grey disk further along at the pedestrian access.
        banned = Point(*stadium(.55,58.4)[:2]).buffer(11.62)
        self.items[:] = [p for p in self.items if not (p[0] in ('small','light-disc') and banned.covers(Point(*p[1:3])))]
        for t in (-14.97,16.82):
            x,z,a = stadium(t,58.9+.016*t)
            if self.flat.covers(Point(x,z)):
                self.items.append(('light-disc',x,z,a+math.pi*.5))
        x,z,a = stadium(-4.89,58.132)
        self.items.append(('parasolTree',x,z,a))
        for t in (-39,-32,-26,24,32,41,52):
            self.put('parasolTree',stadium(t,57.22+.016*t),.41,6.52)
        # Galiano. Follow the actual green rectangles, not a row of trees
        # across the pedestrian path. Add the paired ramped approaches.
        for u in range(-172,227,8):
            for side in (-1,1):
                self.put('plane',gal(u,1.24+side*4.68),.85,6.8,True)
                for v in [-1,2.4]:
                    self.put('low',gal(u+v,1.29+side*6.613),.284,2.8,True)
                if (u+172)%32==0:
                    x,z,a=gal(u,1.23+side*2.52)
                    self.put('bench',(x,z,a-side*math.pi*.5),.82,13.4,True)
        for u,v in [(-8,-9),(-5,9),(7,8),(10,-6),(-1,5),(3,-12)]:
            self.items.append(('islandTree',*gal(u,v)))
        for u,v in [(-13,6),(-12,-5),(-6,-5),(-1,-5),(8,5),(4,11),(12,4),(-4,13),(-8,6),(2,-9)]:
            self.items.append(('roundBush',*gal(u,v)))

    def along(self, rows, high):
        for row in rows:
            _,_,light,step,tree,parking = PROFILES[row.style]
            length = row.line.length
            if not step or length<3.8 or row.style == 'assagador':
                continue
            # A different assembly is used for wall brackets, where a lit head
            # would otherwise hover unattached in front of a cadastral wall.
            if light in ['arm','lantern']:
                self.brackets(row,light,step,high)
                continue
            n = max(1, round(length/step))
            for i in range(n):
                t = (i+.5)*length/n
                side = 1 if (int(row.road['osm'])+i)%2 == 0 else -1
                sides = [side,-side]
                if row.style == 'cigne' and row.road.get('oneway'):
                    light = 'globe' if row.sign>0 else 'coast'
                    sides = [1]
                if row.style in ('pais','agermanats') and row.road.get('oneway'):
                    sides = [1]
                if row.style == 'europa':
                    sides = [row.sign]
                for s in sides:
                    placed = False
                    for shift in (0,-2.62,2.62):
                        u = t+shift
                        if u<.9 or u>length-.9:
                            continue
                        x,z,a = row.coords(u,s*(self.edge(row,s)+.58))
                        if self.put('light-'+light,(x,z,a-s*math.pi/2),.098,step*.73):
                            placed = True
                            break
                    if placed:
                        break
        for row in rows:
            _,_,light,step,tree,parking = PROFILES[row.style]
            length = row.line.length
            if length<3 or row.style == 'circle':
                continue
            if row.style in ('major','cami','cigne','horts','pais','alts') and not cavallers.platform(row):
                for s in (-1,1):
                    for t in np.arange(1.74,length-.36,3.55 if row.style in ('major','cami','cigne') else 9.84):
                        if row.style not in ('cami','major','cigne') and not self.crossings.intersects(Point(*row.coords(t)[:2]).buffer(7.5)):
                            continue
                        self.put('bollard',row.coords(t,s*(self.edge(row,s)+.31)),.091,2.4)
            if tree:
                for s in (-1,1):
                    if row.style in ['italia','europa'] and s != (-row.sign if row.style=='italia' else row.sign):
                        continue
                    if row.style == 'corint' and s!=1:
                        continue
                    if row.style in ['pais','cigne'] and row.road.get('oneway') and s<0:
                        continue
                    gap = 9.2 if tree=='small' else 12.3
                    for t in np.arange(3.2 if s==1 else 6.4,length-1.6,gap):
                        species = tree
                        if row.style == 'cami' and math.sin(row.coords(t)[2]+math.pi/2)*s > 0:
                            species = 'palm'
                        self.put(species,row.coords(t,s*(self.edge(row,s)+1.2)),.64,gap*.73)
            if row.style in ('sants','nou','mediterrani','cami','hispanitat','camp','corint','pais','palmosa'):
                for t in np.arange(9,length-1.2,32.73):
                    side = row.sign if row.style == 'mediterrani' else (-1 if row.style == 'sants' else 1)
                    x,z,a = row.coords(t,(self.edge(row,side)+1.43)*side)
                    if self.put('bench',(x,z,a-side*math.pi/2),1.01,17.1):
                        self.put('basket',row.coords(t-1.83,(self.edge(row,side)+1.36)*side),.31,13)
            for s in [-1,1]:
                for t in np.arange(4,length-.72,19.36):
                    x,z,a = row.coords(t,s*(self.edge(row,s)-.25))
                    if self.ground.covers(rect(x,z,a,.76,.32)) and not self.crossings.covers(Point(x,z)):
                        self.items.append(('drain',x,z,a))
            if row.style == 'italia' and row.road.get('oneway'):
                for t in np.arange(2.38,length-1.6,4.62):
                    x,z,a = row.coords(t,row.sign*2.08)
                    hull = rect(x,z,a,1.49,.21)
                    if self.ground.covers(hull) and not self.crossings.intersects(hull) and not self.junctions.intersects(hull):
                        self.items.append(('separator',x,z,a))
            if length>11 and row.style not in ('major','assagador'):
                for t in np.arange(7.65,length-1,36.73):
                    x,z,a = row.coords(t,row.car*.52)
                    if self.ground.covers(Point(x,z).buffer(.48)) and not self.crossings.covers(Point(x,z)):
                        self.items.append(('cover',x,z,a))
            if row.style=='corint' and row.line.centroid.x>9902:
                for i,t in enumerate(np.arange(2.68,length-1.6,2.56)):
                    if i%7 not in (0,2,4,5):
                        continue
                    x,z,a = row.coords(t,6.01)
                    hull = rect(x,z,a,2.01,4.45)
                    if self.ground.covers(hull) and not self.crossings.intersects(hull) and not self.junctions.intersects(hull):
                        self.items.append(('bay',x,z,a+math.pi*(.5 if i%3 else -.5)))
                        self.block('park',x,z,.96)
            if row.style=='galiano' and row.line.centroid.x<8584:
                for i,t in enumerate(np.arange(3.532,length-1.44,2.664)):
                    if (i+int(row.road['osm']))%6 in (0,3):
                        continue
                    x,z,a = row.coords(t,-2.416)
                    hull = rect(x,z,a,2.02,4.0)
                    if self.ground.covers(hull) and not self.crossings.intersects(hull) and not self.junctions.intersects(hull):
                        self.items.append(('park',x,z,a+math.pi*(.5 if i%3 else -.5)))
                        self.block('park',x,z,.96)
                parking = 1
            if parking:
                sides = [-1,1][:parking]
                if row.style in ('galiano','blasco'):
                    sides=[1]
                if row.style == 'italia':
                    sides = [row.sign] if row.road.get('oneway') else []
                elif row.style == 'pais':
                    sides = [1] if row.road.get('oneway') else [-1,1]
                elif row.style == 'sants':
                    sides = [-1] if not row.road.get('oneway') else []
                elif row.style == 'roda':
                    # The street is digitised from east to west. East of the
                    # retaining wall only the building side has a parking row.
                    sides = [-1,1]
                for s in sides:
                    for i,t in enumerate(np.arange(4.86,length-2.95,5.44)):
                        if (int(row.road['osm'])+i*7+s)%5<2:
                            continue
                        offset = .966 if row.style == 'italia' else self.edge(row,s)-1.12
                        x,z,a = row.coords(t,s*offset)
                        if row.style=='agermanats' and (z<-1570 or z>-1254):
                            continue
                        if row.style=='roda' and s*math.cos(a)<0 and (x>3980 or x<3880):
                            continue
                        hull = rect(x,z,a,4.52,2.0)
                        if not self.ground.contains(hull) or self.crossings.intersects(hull) or self.junctions.intersects(hull):
                            continue
                        if any((x-m)**2+(z-n)**2<4.64**2 and k=='park' for k,m,n,_ in self.near(x,z)):
                            continue
                        self.items.append(('park',x,z,a if s==1 or row.road.get('oneway') else a+math.pi))
                        self.block('park',x,z,1.56)
        for row in rows:
            if row.style not in ('palmosa','menorca','pais','cigne','alts','moreries','port','hispanitat','mediterrani'):
                continue
            # Opposing carriageways. Search only their shared planted strip.
            for i,t in enumerate(np.arange(2.4,row.line.length-.7,3.3)):
                x,z,a = row.coords(t)
                line = LineString([(x,z),row.coords(t,-19)[:2]])
                hit = line.intersection(self.beds)
                if hit.length < .35:
                    continue
                seg = max((g for g in sh.get_parts(hit) if g.geom_type=='LineString'),key=lambda g:g.length,default=None)
                if seg is None or seg.length<.35:
                    continue
                point = seg.interpolate(.5, normalized=True)
                pos = (point.x,point.y,a)
                wide = seg.length>2.65
                if i%4==0 and seg.length>1.0:
                    species = 'palm' if row.style in ('pais','menorca','mediterrani') else 'small'
                    self.put(species,pos,.388,9.43,True)
                if row.style not in ('port','alts'):
                    self.put('hedge' if wide else 'low',pos,.296 if wide else .145,2.23,True)
        return self.items


def check_parking(items):
    positions = [i for i,(k,*_) in enumerate(items) if k in ('park','bay')]
    slots = [[round(x,2),round(z,2),round(a,3)] for i in positions for _,x,z,a in [items[i]]]
    result = json.loads(subprocess.check_output(
        ['node',str(HERE/'parking.mjs')],input=json.dumps(slots).encode()))
    assert len(result['open']) == len(slots)
    for i,free in zip(positions,result['open']):
        k,x,z,a=items[i]
        items[i]=('bay' if free else 'park',x,z,a)
    print(sum(result['open']),'free of moving traffic,',result['samples'],'route samples')


def pack_surfaces(rows, axes, layers, items):
    names = sorted(layers)
    symbols = sorted(set(k for k,*_ in items))
    tiles = defaultdict(lambda: [[],[]])
    for key in names:
        for poly in polygons(layers[key]):
            if poly.area < .012:
                continue
            x0,z0,x1,z1 = [math.floor(u/STEP) for u in poly.bounds]
            for i in range(x0,x1+1):
                for j in range(z0,z1+1):
                    x,z = i*STEP,j*STEP
                    clip = poly if x0==x1 and z0==z1 else poly.intersection(box(x,z,x+STEP,z+STEP))
                    for s in polygons(clean(clip)):
                        if s.area<.012:
                            continue
                        p = s.representative_point()
                        row = rows[axes.nearest(p)]
                        direction = round(row.coords(row.line.project(p))[2]*1000)
                        if key=='boards':
                            # Wood slats are perpendicular to each access,
                            # even at bends or when the avenue curves away.
                            coords = list(s.minimum_rotated_rectangle.exterior.coords)
                            a,b = max(zip(coords,coords[1:]),key=lambda e:math.dist(*e))
                            direction = round(math.atan2(b[1]-a[1],b[0]-a[0])*1000)
                        rings = []
                        for ring in [s.exterior,*s.interiors]:
                            v = np.rint((np.asarray(ring.coords)[:-1]-[x,z])*100).astype(int).reshape(-1).tolist()
                            rings.append(v)
                        tiles[f'{i}_{j}'][0].append([names.index(key),direction,*rings])
    for kind,x,z,a in items:
        i,j = math.floor(x/STEP),math.floor(z/STEP)
        tiles[f'{i}_{j}'][1].append([symbols.index(kind),round(100*(x-i*STEP)),round(100*(z-j*STEP)),round(a*1000)])
    return dict(schema=1,step=STEP,layers=names,items=symbols,tiles=tiles)


def register_joins(data,plans,layers,region):
    """Only sample the few metres where the two systems meet.

    Influence at whole-metre nodes is shared across tile boundaries and
    independent of the coarse/fine terrain grid. Elevations come from the
    active viewer, not a separately baked version of the terrain.
    """
    if region=='almarda':
        return
    def pieces():
        for key in ('sett','granite','rodeno','header','asphalt','kerb','slab','cream','apricot','ashlar','ramp'):
            if key in layers:
                yield from polygons(layers[key])
    area=plans.boundary
    sh.prepare(area)
    edges=[shape for shape in pieces() if sh.intersects(area,shape)]
    line=area.intersection(union(edges).buffer(.09,quad_segs=2))
    if line.is_empty:
        return
    points=sh.get_coordinates(line.segmentize(.36))
    near=np.unique(np.rint(points).astype(int),axis=0)
    dx,dz=np.meshgrid(np.arange(-5,6),np.arange(-5,6))
    nodes=np.unique((near[:,None,:]+np.stack([dx,dz],axis=-1).reshape(1,-1,2)).reshape(-1,2),axis=0)
    # Query the short segments instead of measuring against every plot.
    segments=sh.get_parts(line)
    tree=sh.STRtree(segments)
    ix,ds=tree.query_nearest(sh.points(nodes),max_distance=4.5,return_distance=True,all_matches=False)
    weight=np.clip((4.5-ds)/3,0,1)
    table=defaultdict(list)
    for (x,z),w in zip(nodes[ix[0]],np.rint(weight*weight*(3-2*weight)*255).astype(int)):
        if not w:
            continue
        x,z=int(x),int(z)
        for a in range((x-1)//STEP,x//STEP+1):
            for b in range((z-1)//STEP,z//STEP+1):
                key=f'{a}_{b}'
                if key not in data['tiles']:
                    continue
                k=x-a*STEP+(z-b*STEP)*(STEP+1)
                table[key].append(k*256+int(w))
    data['seams']={}
    for k,values in sorted(table.items()):
        entries=sorted(values)
        data['seams'][k]=[i-j for i,j in zip(entries,[0]+entries)]
    print(region, 'joints', round(line.length,2), 'm', sum(map(len,table.values())), 'nodes')


def survey(region, area, roads, objects, terrain, plans):
    if region=='almarda':
        plans=union([plans,golas.banks()])
    rows = [s for r in roads if (s := section(r,area))]
    touched = {r.road['id'] for r in rows}
    nearby = area.buffer(90)
    sh.prepare(nearby)
    local = [r for r in roads if r['id'] not in touched and sh.intersects_xy(nearby,*r['points'][0])]
    walls, high = parcels(area)
    limits, pools = private_edges(region)
    align(rows, sh.STRtree(walls), walls)
    print(region, len(rows), 'sections',len(walls),'parcels')
    axes, layers, junctions, beds, blocks, riverside = build_surfaces(rows, walls+limits, plans, terrain, local)
    ground = union(layers[s] for s in ('asphalt','sett','ashlar'))
    flat = union(layers[s] for s in ('slab','cream','apricot','dust'))
    planted = union(layers[s] for s in ('earth','garden'))
    kerbs = layers['kerb']
    sh.prepare(ground)
    zebra, ramps, crossings = pedestrian_crossings(ground, objects, rows, axes)
    layers['zebra'] = zebra
    layers['kerb'] = clean(kerbs.difference(ramps))
    layers['ramp'] = clean(kerbs.intersection(ramps))
    layers.update(stripes(rows,ground,ramps.union(junctions)))
    fixture = Furniture(blocks,objects,ground,flat,planted,ramps,junctions)
    if region=='sagunto':
        palancia.rails(fixture)
        palancia.trees(fixture)
    fixture.river(riverside)
    signed_spacing(fixture,rows)
    items = fixture.along(rows, sh.STRtree(high))
    if region=='puerto':
        fixture.fornas()
        delta_length,batter=delta.draw(layers,roads,blocks,plans,union,clean,rect)
    fences(region,fixture,walls,pools,rect)
    margins(fixture,rows,local,walls+limits+list(pools.geometries),plans,rect)
    if region=='sagunto':
        cavallers.edging(layers,items,clean,rows,union)
        placa_arse.draw(layers,items,blocks,plans,clean,union)
    if region=='almarda':
        corner_furniture(items)
        marsh(layers,items,local,plans,blocks,clean,union)
        golas.aprons(layers,items,blocks,plans,clean,union,rect)
    if region=='puerto':
        beachfront=platja.draw(layers,items,blocks,plans,roads,clean,union,rect)
    check_parking(items)
    print(region, 'packing',len(items),'placements')
    for k,g in layers.items():
        assert g.is_valid, (k,sh.is_valid_reason(g))
        assert not g.intersects(plans) or g.intersection(plans).area < max(.27,g.area*.002), (k,g.intersection(plans).area)
        assert not g.intersects(blocks) or g.intersection(blocks).area < max(.27,g.area*.002), (k,g.intersection(blocks).area)
    data = pack_surfaces(rows,axes,layers,items)
    if region=='sagunto':
        data['river'] = palancia.EDGES
    elif region=='puerto':
        data['batter'] = batter
    register_joins(data,plans,layers,region)
    baths = pack_water(region,data["tiles"],layers,items,STEP)
    payload = gzip.compress(json.dumps(data,separators=(',',':')).encode(),compresslevel=9,mtime=0)
    (DEST/(region+'.bin')).write_bytes(payload)
    paths = Counter()
    if region=='puerto':
        paths['Canyada de la Mar']=delta_length
        paths.update(beachfront)
    for r in rows:
        paths[r.road.get('name') or 'rotonda'] += r.line.length
    print(region,'bytes',len(payload))
    return dict(tiles=len(data['tiles']), bytes=len(payload), crossings=crossings, waterCourts=baths,
                streets={k:round(v,1) for k,v in sorted(paths.items())}, fixtures=dict(sorted(Counter(a[0] for a in items).items())),
                surfaces={k:round(v.area,1) for k,v in layers.items()})


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--region',choices=['sagunto','puerto','almarda'])
    args = parser.parse_args()
    DEST.mkdir(exist_ok=True,parents=True)
    net = [json.loads(p.read_bytes()) for p in sorted((ASSETS/'network').glob('*.json'))]
    roads = [r for tile in net for r in tile.get('roads',[]) if len(r.get('points',[]))>1]
    objects = [o for tile in net for o in tile.get('objects',[])]
    types = ['water','garden','grass','park','wetland','riverbed','beach','forest','basin','orchard']
    terrain = [Polygon(g['rings'][0],g['rings'][1:]).buffer(0) for d in net for g in d.get('areas',[]) if g['kind'] in types]
    plans = protected()
    regions = dict(sagunto=box(2090,-1990,4840,723),puerto=box(5300,30,9760,3200),almarda=box(8700,-5840,10964,-1010))
    indices = json.loads(REPORT.read_bytes()) if args.region and REPORT.exists() else {}
    for key,area in regions.items():
        if not args.region or args.region == key:
            indices[key] = survey(key,area,roads,objects,terrain,plans)
    REPORT.write_text(json.dumps(indices,ensure_ascii=False,indent=2)+'\n',encoding='utf-8',newline='\n')


if __name__ == '__main__':
    main()
