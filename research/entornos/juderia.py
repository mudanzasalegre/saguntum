"""Reproducible plan-only checks and geometry for the public foot of visit 03.

Run with Python 3, shapely >=2.1, pyproj, numpy and Node 24+.
No network by default. --contrastar only reads the four public INSPIRE CP
outlines, never ownership or address data. --emitir regenerates the module.
"""
import argparse
import gzip
import json
import math
from pathlib import Path
import subprocess
import urllib.request
import xml.etree.ElementTree as ET

import numpy as np
from pyproj import Transformer
import shapely
from shapely.geometry import Polygon, box

ROOT = Path(__file__).resolve().parents[2]
JS = ROOT / 'dist/js/entorno-juderia-huellas.js'
CP = 'https://ovc.catastro.meh.es/INSPIRE/wfsCP.aspx?service=wfs&version=2&request=getfeature&STOREDQUERY_ID=GetParcel&refcat={}&srsname=EPSG::25830'
UTM = Transformer.from_crs(25830, 4326, always_xy=True)
M = 111320 * math.cos(math.radians(39.679))
PRECISION = .00001
# Extract only street-facing returns. Source: Dirección General del Catastro,
# INSPIRE CP (UTM ETRS89 huso 30), retrieved 26 December 2026.
FRENTES = {
    '3557907YJ3935H': [[733442.23,4395579.15], [733445.17,4395578.65], [733448.92,4395577.99], [733449.49,4395577.9], [733449.55,4395578.49], [733449.8,4395580.21], [733453.49,4395579.52]],
    '3557908YJ3935H': [[733438.86,4395579.71], [733442.23,4395579.15]],
    '3558230YJ3935H': [[733423.33,4395592.01], [733422.87,4395591.26], [733423.18,4395590.93], [733427.12,4395586.77], [733426.17,4395582.46]],
    '3557802YJ3935N': [[733434.74,4395522.02], [733441.14,4395532.4], [733445.45,4395531.4], [733446.01,4395531.27], [733446.41,4395531.18], [733445.71,4395529.52]],
}


def atlas(lon, lat):
    return ((lon + .278) * M, (39.679 - lat) * 111320)


def verify_wfs():
    for ref, front in FRENTES.items():
        with urllib.request.urlopen(CP.format(ref), timeout=15) as result:
            root = ET.fromstring(result.read())
        pts = np.fromstring(root.find('.//{*}posList').text, sep=' ').reshape(-1, 2)
        for a, b in zip(front, front[1:]):
            if not any((np.linalg.norm(p-a) < .02 and np.linalg.norm(q-b) < .02) or
                       (np.linalg.norm(p-b) < .02 and np.linalg.norm(q-a) < .02)
                       for p, q in zip(pts, pts[1:])):
                raise ValueError(f'Ha cambiado el frente de {ref}, tramo {a} a {b}')


def union(parts):
    return shapely.union_all(list(parts), grid_size=PRECISION)


def data():
    file = ROOT / 'dist/assets/data/juderia-context.json'
    if file.exists():
        return json.loads(file.read_text('utf-8'))
    with gzip.open(str(file)+'.gz') as f:
        return json.load(f)


def houses():
    d = data()

    def ring(record):
        return Polygon([atlas(*c[:2]) for c in record['coordinates']],
                       [[atlas(*c[:2]) for c in r] for r in record.get('holes', [])]).buffer(0)

    return union(ring(r) for row in d['coreBuildings']+d['buildings']+d['protectedFootprints']
                 for r in [row]+row.get('secondaryFootprints', []))


def meshes(original, cached):
    if cached:
        return json.loads(Path(cached).read_text('utf-8-sig'))
    cmd = ['node', 'research/entornos/huellas-03.mjs']+([] if original else ['--actual'])
    return json.loads(subprocess.check_output(cmd, cwd=ROOT))


def plans(layers):
    def triangles(v):
        tri = shapely.polygons(np.asarray(v)[:, :, ::2])
        return union(tri[shapely.area(tri) > 1e-10])

    return {k: triangles(row['v']) for k, row in layers.items()
            if not k.startswith('juderia|') or int(k[-3:]) >= 483}


def frontage():
    return {k[:7]: [atlas(*UTM.transform(*pt)) for pt in pts] for k, pts in FRENTES.items()}


def parcels(f):
    # The fictitious rear cuts only close the masks. They always fall behind
    # a real party wall, a retained building or the extent under examination.
    return union([
        Polygon(f['3557908']+f['3557907'][1:]+[(1.1, 96.2), (-13.77, 95.95)]),
        Polygon(f['3558230']+[(-33.30, 86.61), (-28.88, 79.79)]),
        Polygon(f['3557802']+[(-7.71, 146), (-15.7, 152)])
    ])


def rings(q):
    p = np.asarray(q['juderia|404']['v']).reshape(-1, 3)
    abutment = shapely.MultiPoint(p[p[:, 2] > 91, :][:, ::2]).convex_hull
    front = frontage()
    streets, built, private = union(plans(q).values()), houses(), parcels(front)
    # Restrict the search to aprons visible from the public approaches.
    masks = [
        ('sang-vella', box(-14.18, 91.30, 1.42, 94.90)),
        ('sang-vella', box(-29.5, 79.18, -22.05, 89.45)),
        ('antigons', box(-19.63, 134, -7.6, 150.25))
    ]
    limits = union([streets, built, private, abutment])
    pieces = []
    for id_, window in masks:
        for poly in shapely.get_parts(window.difference(limits)):
            if not .028 < poly.area < 5:
                continue
            # Retain exact original pavement subdivisions at the seam.
            simple = poly.simplify(.000015)
            if simple.area < .028 or not simple.is_valid:
                continue
            # Densify long walls for changing ground. Each added edge point
            # is evaluated on the owning source triangle at run time.
            ring = shapely.segmentize(simple, 1.30)
            pieces.append((id_, ring))
    pieces.sort(key=lambda t: (t[0], t[1].centroid.y, t[1].centroid.x))
    return front, pieces, (streets, built, private, abutment)


def generate(front, pieces):
    encode = lambda v: json.dumps(v, separators=(',', ':'))
    fixed = lambda x: int(round(x / PRECISION))
    text = [
        '// Derived street limits only. Source: Dirección General del Catastro,',
        '// INSPIRE CP, Catastro INSPIRE BU, and OpenStreetMap contributors.',
        '// Rebuild and verify with research/entornos/juderia.py. Atlas metres.',
        'export const fachadas03={'
    ]
    for ref, line in front.items():
        text.append(" '"+ref+"':"+encode([[round(x, 5), round(z, 5)] for x, z in line])+',')
    text += ['};', '// Decimal 1e-5 m is seam precision, not survey accuracy.',
             'export const rincones03=[']
    total = 0
    shapes = []
    for key, polygon in pieces:
        vs, faces = [], []
        for tri in shapely.get_parts(shapely.constrained_delaunay_triangles(polygon)):
            p = [[fixed(x), fixed(z)] for x, z in tri.exterior.coords[:3]]
            if Polygon(p).area * PRECISION**2 <= 2e-7:
                continue
            if Polygon(p).exterior.is_ccw:
                p.reverse()
            for v in p:
                if v not in vs:
                    vs.append(v)
                faces.append(vs.index(v))
            shapes.append(Polygon([(x*PRECISION, z*PRECISION) for x, z in p]))
        text.append(" ['juderia-"+key+"',"+encode(vs)+','+encode(faces)+'],')
        total += len(faces)//3
    return '\n'.join(text+['];', '']), total, shapes


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--contrastar', action='store_true')
    parser.add_argument('--emitir', action='store_true')
    parser.add_argument('--actual', action='store_true')
    parser.add_argument('--entrada', help='Optional local output of huellas-03.mjs')
    opt = parser.parse_args()
    if opt.contrastar:
        verify_wfs()
    q = meshes(True, opt.entrada)
    f, pieces, (streets, built, private, abutment) = rings(q)
    text, count, shapes = generate(f, pieces)
    footprint = union(shapes)
    overlaps = [footprint.intersection(g).area for g in (streets, built, private, abutment)]
    overlaps.append(sum(t.area for t in shapes)-footprint.area)
    assert max(map(abs, overlaps)) < .001, overlaps
    print(json.dumps(dict(rincones=len(pieces), caras=count, superficie=footprint.area,
                          calleEdificiosPatiosJambaInterno=overlaps)))
    if opt.emitir:
        JS.write_text(text, encoding='utf-8', newline='\n')
    assert text == JS.read_text('utf-8')
    if opt.actual:
        v = meshes(False, None)
        current = union(plans(v).values())
        added = current.difference(streets)
        removed = streets.difference(current)
        assert added.symmetric_difference(footprint).area < .003, added.area
        assert removed.difference(private.buffer(.0001)).area < .003, removed.area
        print(json.dumps(dict(ampliacion=added.area, retiradaPrivada=removed.area)))


if __name__ == '__main__':
    main()
