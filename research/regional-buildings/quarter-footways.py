"""Close short public pavement gaps to mapped frontages.

Run with Python and Shapely 2.1. All measurements use the atlas local frame.
The street widths and additional paving are illustrative, not surveyed curbs.
Do not grow the building surfaces, fill private courtyards or cover planting.
"""
from pathlib import Path
import math
import gzip
import json
from collections import defaultdict

import numpy as np
import shapely as sh
from shapely.geometry import Polygon, Point, LineString, box

ROOT = Path(__file__).resolve().parents[2]
DATA = ROOT / 'dist/assets/data'
DEST = ROOT / 'dist/js/quarter-footways.js'
X = 111320 * math.cos(math.radians(39.679))
SAG = 'juderia museo berenguer calvario sangre salvador domus circo forum-plaza portic'.split()
PORT = 'barrio sanatorio gerencia talleres museo-industrial economato begona'.split()
GAP = {'salvador': 4.2, 'portic': 3.2, 'calvario': 1.98, 'sangre': 2.3, 'berenguer': 3.05,
       'juderia': 3.22, 'domus': 3.32, 'santa-maria': 2.2, 'museo': 2.8}


def read(key):
    p = DATA / (key + '.json')
    return json.loads(p.read_bytes() if p.exists() else gzip.decompress(p.with_suffix('.json.gz').read_bytes()))


def project(p):
    return ((p[0] + .278) * X, (39.679 - p[1]) * 111320)


def polygon(b):
    if not b or len(b.get('coordinates') or []) < 3:
        return Polygon()
    return Polygon(list(map(project, b['coordinates']))).buffer(0)


def parts(g):
    if g.geom_type == 'Polygon':
        if not g.is_empty:
            yield g
    elif hasattr(g, 'geoms'):
        for p in g.geoms:
            yield from parts(p)


def union(polys):
    return sh.union_all(list(polys), grid_size=.001)


def pavement(data):
    mesh = data.get('pavementMesh')
    if not mesh:
        return {s.get('component', s['id']): polygon(s) for s in data.get('surfaces', [])}
    vertices = np.array(mesh['vertices'])
    groups = defaultdict(list)
    for part in mesh['groups']:
        indices = np.array(part['indices'], dtype=int).reshape((-1, 3))
        if not len(indices):
            continue
        triangles = sh.polygons(vertices[indices, :2])
        groups[part['component']].append(sh.union_all(triangles, grid_size=.001))
    return {key: union(values) for key, values in groups.items()}


def assemble(port):
    """Build common masks first. Registered porches, churches and other contexts
    may own pavement across the boundary of the context being considered."""
    names = PORT if port else SAG
    sources = names + (['horno', 'casino'] if port else ['necropolis', 'plaza-mayor', 'santa-maria'])
    contexts = {name: read(name + '-context') for name in sources}
    surfaces = {name: pavement(data) for name, data in contexts.items()}
    for key in ('santa-maria', 'plaza-mayor'):
        if key not in contexts:
            continue
        for row in contexts[key].get('corridorSurfaces', []):
            surfaces[key][row['id']] = polygon(row)
    permitted = {name: {k: g for k, g in groups.items() if not k.endswith(
        ('-planted', '-parterres', '-open-ground', '-garden', '-tree-bed', '-tree-pit',
         '-park-green', '-park-path', '-island-green', '-park-earth', '-yard', '-forecourt',
         '-apron', '-island', '-gravel', '-path', '-play-green', '-play-blue'))}
        for name, groups in surfaces.items()}
    eligible = {name: union(permitted[name].values()) for name in names}
    paved = union(p for pgroup in surfaces.values() for p in pgroup.values())
    frame = box(*paved.bounds).buffer(7)
    cart = read('port-cartography' if port else 'cartography')
    shells, protected = [], []
    for row in cart['buildings']:
        if not row.get('coordinates') or not frame.covers(Point(*project(row['coordinates'][0]))):
            continue
        (shells if row.get('parentId') else protected).append(polygon(row))
    for data in contexts.values():
        shells.extend(map(polygon, data.get('buildings', [])))
        for key in ['protectedFootprints', 'coreBuildings', 'coreBuildingParts', 'stairFootprints',
                    'architectureExclusions', 'coreOutlines']:
            for row in data.get(key, []):
                if isinstance(row, dict):
                    protected.append(polygon(row))
                    protected.extend(map(polygon, row.get('secondaryFootprints', [])))
        for key in ['coreOutline', 'coreExclusion', 'foundationExclusion', 'churchParcelFootprint']:
            if isinstance(data.get(key), dict):
                protected.append(polygon(data[key]))
            elif isinstance(data.get(key), list) and data[key]:
                protected.append(polygon({'coordinates': data[key]}))
    for row in cart['landcover']:
        if row.get('kind') in ['park', 'garden', 'grass', 'allotments', 'orchard', 'cemetery',
                               'pitch', 'playground', 'farmland', 'water', 'wood', 'forest']:
            protected.append(polygon(row))
    if not port:
        for road in contexts['plaza-mayor']['roads']:
            coords = list(map(project, road['coordinates']))
            if len(coords) > 1 and road.get('area') != 'yes':
                protected.append(LineString(coords).buffer(1.95))
    facades = union(shells)
    # A cadastral block often consists of many parts defining an internal
    # court. Ignore all inner rings, also when the parent itself has no holes.
    fronts = union(Polygon(g.exterior) for g in parts(facades))
    ban = union([paved, fronts, *protected])
    return names, permitted, eligible, paved, fronts, ban


def links(road, walls, obstacles, gap):
    """Constrained triangulation of negative space. Keep only triangles
    touching both a source pavement and a frontage. Local sampling bounds
    their span even on long blank facades."""
    cells = []
    for block in parts(road):
        if block.area < .1:
            continue
        window = box(*block.bounds).buffer(gap+2)
        near = walls.intersection(window)
        if near.is_empty:
            continue
        free = block.buffer(gap+.12, quad_segs=2).intersection(near.buffer(gap+.12, quad_segs=2))
        if free.is_empty:
            continue
        free = sh.difference(free, obstacles, grid_size=.001)
        for land in parts(free):
            if land.area < .025 or land.distance(block) > .003 or land.distance(near) > .003:
                continue
            tri = sh.get_parts(sh.constrained_delaunay_triangles(land.segmentize(.82)))
            if len(tri) == 0:
                continue
            # Reuse prepared buffers. Distances are tested against the original
            # owners instead of a sample index or aerial colour.
            points = sh.get_coordinates(tri).reshape((-1, 4, 2))[:, :3, :]
            pts = sh.points(points)
            has_road = sh.dwithin(pts, block, .003).any(axis=1)
            has_wall = sh.dwithin(pts, near, .003).any(axis=1)
            spans = np.linalg.norm(np.roll(points, 1, axis=1)-points, axis=2).max(axis=1)
            cells.extend(tri[has_road & has_wall & (spans < gap+.16)])
    if not cells:
        return Polygon()
    selected = union(cells)
    # Fill tooth-sized corner voids between adjacent fans of triangles.
    return sh.difference(selected.buffer(.43, quad_segs=2).buffer(-.43, quad_segs=2), obstacles, grid_size=.001)


def encode(ring):
    return [int(round(q*1000)) for pt in list(ring.coords)[:-1] for q in pt]


def generate(port):
    names, groups, eligible, paved, fronts, ban = assemble(port)
    result = {}
    # Some of the short gaps continue around a bend or a triangular widening.
    # Require enclosure *and* street frontage, no green space within the hole.
    enclosed = defaultdict(list)
    for occupied in parts(ban):
        for ring in occupied.interiors:
            pocket = Polygon(ring)
            if not .14 < pocket.area < (60 if port else 130):
                continue
            street = ring.intersection(paved).length
            if street < .23*ring.length or ring.intersection(fronts).length < .17*ring.length:
                continue
            key, length = max(((k, ring.intersection(eligible[k]).length)
                               for k in names), key=lambda row: row[1])
            if length > .18*ring.length and pocket.area < ring.length*1.59:
                enclosed[key].append(pocket.difference(ban))
    furnished = Polygon()
    for name in names:
        gap = GAP.get(name, 1.72 if port else 2.42)
        owners = groups[name]
        chosen = links(eligible[name], fronts, ban, gap)
        if enclosed[name]:
            chosen = union([chosen, *enclosed[name]])
        additions = sh.difference(chosen, furnished, grid_size=.001)
        rows = defaultdict(list)
        count = area = 0
        shapes = []
        for p in parts(additions):
            if p.area < .045 or p.distance(eligible[name]) > .01:
                continue
            shape = p.simplify(.00077, preserve_topology=True)
            if shape.area < .035 or not shape.is_valid:
                continue
            pnt = shape.representative_point()
            match = min(owners, key=lambda k: owners[k].distance(pnt))
            if name == 'juderia' and -24 < pnt.x < 16 and 3.2 < pnt.y < 120:
                match = 'juderia-museo' if pnt.y < 47 else 'juderia-memoria'
            elif port:
                match = name + '-sidewalk'
            elif match.endswith('-asfalto') and name != 'domus':
                match = name + '-aceras'
            elif name == 'sangre':
                match = 'sangre-entorno'
            elif name == 'domus':
                match = 'domus-aceras'
            rows[match].append([encode(ring) for ring in [shape.exterior, *shape.interiors]])
            shapes.append(shape)
            count += 1
            area += shape.area
        shaped = union(shapes)
        overlap = shaped.intersection(ban).area
        assert overlap < max(.02, area*.0018), (name, area, overlap)
        furnished = union([furnished, shaped])
        print(name, count, round(area, 1), 'm2, simplification intersections', round(overlap, 3), flush=True)
        if rows:
            result[name] = dict(rows)
    if not port:
        # Wider, visible flares at the lanes around l'Escola and either side
        # of the València / Vicent Fontelles fork. Clip to all building walls.
        # The south edge of Cavallers meets the steps of Plaça dels Tarongers.
        cavallers = next(row for row in read('cartography')['roads'] if str(row['id']) == '22922650')
        # Stop just before the north return with large windows. From here
        # on, the downhill lane and parking have their own fitted road bed.
        western = LineString(list(map(project, cavallers['coordinates'][:4]))+[(-137.40,-36.615)])
        outlines = {
            'santa-maria': ('santa-maria-cavallers', union([
                western.buffer(3.13, cap_style='flat', join_style='mitre'),
                Polygon([(-136.8,-42.14),(-116.86,-40.64),(-116.86,-34.9),(-132.5,-35.2),(-135.45,-36.2)]),
                Polygon([(-136.45,-35.7),(-117.6,-36.55),(-113.6,-31.2),(-115.23,-25.1),(-136.2,-27.9)]),
            ])),
            'berenguer': ('berenguer-entorno', union([
                Polygon([(-126.05,36.5),(-118,33),(-115.5,43.2),(-124.88,44.1)]),
                Polygon([(-117.6,22),(-107.8,22.9),(-110.12,38.85),(-116,39.6)]),
            ])),
            'domus': ('domus-aceras', union([
                Polygon([(496.3,172.5),(503.2,170.1),(509.11,181.6),(504.8,186.6),(496.95,184.6)]),
                Polygon([(489,150.5),(501.9,154.84),(499.42,174.35),(484,190.24),(482,187),(488.03,168.61)]),
                Polygon([(504.0,156.38),(508.36,180.8),(514,178.32),(512.5,157.21)])
            ])),
        }
        for name, (id_, outline) in outlines.items():
            free = sh.difference(outline, union([ban, furnished]), grid_size=.001)
            shapes = []
            for part in parts(free):
                if part.area < .06 or part.distance(paved) > .05 and part.distance(furnished) > .05:
                    continue
                shapes.append(part)
                result.setdefault(name, {}).setdefault(id_, []).append(
                    [encode(ring) for ring in [part.exterior, *part.interiors]])
            print(name, 'returns', len(shapes), round(union(shapes).area, 1))
            furnished = union([furnished, *shapes])
        checks = [(-12.431, 44.043), (-2.176, 77.687), (-14.587, 28.38), (-119.037, 40.285),
                  (-119.67, 41.609), (501.784, 176.06), (495.229, 169.521), (-130.479, -31.691)]
        for pt in checks:
            assert furnished.distance(Point(*pt)) < .008, pt
        print(len(checks), 'checked gaps covered')
    return result


if __name__ == '__main__':
    combined = {**generate(False), **generate(True)}
    with DEST.open('w', encoding='utf8', newline='\n') as f:
        f.write('// Interpreted street edges from Catastro and OSM. Atlas millimetres.\n')
        f.write('// Rebuild with research/regional-buildings/quarter-footways.py\n')
        f.write('export const footways={\n')
        for name, layers in combined.items():
            f.write(" '"+name+"':{\n")
            for component, polygons in layers.items():
                f.write("  '"+component+"':[\n")
                for poly in polygons:
                    f.write('   '+json.dumps(poly, separators=(',', ':'))+',\n')
                f.write('  ],\n')
            f.write(' },\n')
        f.write('};\n')
