"""Cross sections at the water's edge in two ICV 2025 sheets.

Survey coordinates are *pixel edges*. Read the stretches inland on PNOA
and join only to the OSM coast used in both existing meshes.
No adjustment to the coastline, drainage network, DEM or walking graph.
"""
import json
import math
from hashlib import sha256
from urllib.parse import parse_qs, urlparse

from pyproj import Transformer
from shapely import Polygon, Point, union_all
from sources import ASSETS, DATA, HERE, TERRITORY

WATER = DATA / 'almarda-water.json'
DUNES = DATA / 'landscape-dunes.json'
SHEETS = json.loads((HERE / 'sheets.json').read_bytes())
LL = Transformer.from_crs(25830, 4326, always_xy=True).transform
COMPACT = dict(ensure_ascii=False, separators=(',', ':'))
EVIDENCE = ('Trazado de las dos orillas en la ortofoto ICV de 2025. En el extremo interior se conserva la referencia PNOA. '
            'El encuentro con el mar sigue la costa OSM ya dibujada en el Atlas. La forma de la salida varía con los temporales.')
REFERENCE = 'ICV · Ortofoto verdadera 2025 + IGN/CNIG · PNOA Máxima Actualidad'
# WMS PNOA-MA OI.OrthoimageCoverage JPEG in EPSG:25830, west/north (local),
# coverage in metres, image dimensions and SHA256 of the reference response.
UPSTREAM = {
    'quartell': (10345, -4750, 230, 187, 885, 719,
        '86390985bae550425cb556bbd1fe261745beaa62f62b9cbf6a8bccc7e9e9f4c5', [
        ((238, 240), (221, 270)), ((279, 276), (254, 298)), ((304, 294), (291, 321)),
        ((354, 321), (345, 345)), ((417, 351), (401, 375)), ((475, 377), (461, 407)),
        ((531, 404), (520, 434)), ((568, 423), (555, 451))]),
    'queralt': (10724, -5849, 203, 162, 902, 720,
        'a9894eaea10422c34faa77f913c74027fbe92375821150cb863cf83279adff30', [
        ((103, 287), (92, 306)), ((188, 322), (181, 341)), ((328, 380), (321, 399)),
        ((446, 428), (438, 448)), ((545, 468), (537, 489))]),
}
# (north bank, south bank), ICV 2025 sheets.
SECTIONS = {
    'quartell': [
        ((8, 41), (0, 76)), ((96, 83), (80, 115)), ((168, 117), (153, 151)),
        ((235, 151), (218, 180)), ((286, 181), (272, 207)), ((311, 190), (292, 221)),
        ((323, 199), (306, 226)), ((394, 230), (382, 260)), ((447, 260), (434, 288)),
        ((488, 289), (464, 308)), ((519, 318), (490, 337)), ((537, 340), (510, 347)),
        ((549, 370), (533, 370)),
    ],
    'queralt': [
        ((8, 176), (0, 195)), ((81, 206), (73, 226)), ((172, 245), (164, 265)),
        ((257, 278), (248, 300)), ((320, 306), (312, 325)), ((370, 325), (362, 345)),
        ((426, 350), (417, 369)), ((467, 367), (445, 383)), ((498, 381), (462, 397)),
        ((537, 395), (479, 420)), ((551, 401), (494, 438)), ((565, 409), (518, 454)),
        ((578, 415), (552.32, 436.62)), ((617, 429), (573.82, 436.12)),
    ],
}


def geographic(x, z):
    return [round(n, 9) for n in LL(x + 730000, 4395000 - z)]


def local(name, pairs):
    sheet = SHEETS['gola-' + name]
    data = (TERRITORY / 'edificios' / ('gola-' + name + '.jpg')).read_bytes()
    assert sha256(data).hexdigest() == sheet['sha256']
    spec = parse_qs(urlparse(sheet['url']).query)
    w, s, e, n = map(int, spec['BBOX'][0].split(','))
    dx, dz = (e - w) / int(spec['WIDTH'][0]), (n - s) / int(spec['HEIGHT'][0])
    def at(x, z):
        return [round(w - 730000 + x * dx, 3), round(4395000 - n + z * dz, 3)]
    left, top, sx, sz, nx, nz, _, reach = UPSTREAM[name]
    result = [[[round(left + x*sx/nx, 3), round(top + y*sz/nz, 3)] for x, y in pair] for pair in reach]
    result.extend([[at(*p) for p in pair] for pair in pairs])
    for (a, b), (c, d) in zip(result, result[1:]):
        p = Polygon([a, c, d, b])
        assert p.exterior.is_ccw and p.is_valid and p.equals(p.convex_hull), (a, b, c, d)
    return result


def write():
    data = json.loads(WATER.read_bytes())
    dunes = json.loads(DUNES.read_bytes())
    site = dunes['sites'][0]
    data.update(source='OSM coastline, IGN/CNIG PNOA and ICV 2025 channel reaches', channelRevision='2026-12-20',
                levelNote='Display levels near sea datum 0.08 m. Water levels and depths are illustrative and do not describe current conditions.')
    channels = []
    for i, (name, pairs) in enumerate(SECTIONS.items(), start=1):
        sections = local(name, pairs)
        outline = [a for a, _ in sections] + [b for _, b in reversed(sections)]
        poly = Polygon(outline)
        assert poly.is_valid and poly.exterior.is_ccw
        old = data['surfaces'][i]
        assert old['id'] == 'gola-' + name + '-visible-0'
        title = 'Gola de ' + name.capitalize() + ' · lámina interpretada'
        ring = [geographic(*point) for point in outline]
        old.update(name=title, outer=list(reversed(ring)) + [ring[-1]], source=REFERENCE,
                   evidence=EVIDENCE, areaM2=round(poly.area), levelM=.14, depthM=.65, channel=name)
        data['polygons'][i]['outer'] = old['outer']
        site['survey']['waterPolygons'][i-1].update(name=title, outer=ring, source=REFERENCE, evidence=EVIDENCE)
        channels.append(dict(id=name, levelM=old['levelM'], depthM=old['depthM'], sections=sections))
        print(name, old['areaM2'], 'm²')
    if not any(s['label'].startswith('ICV · Ortofoto verdadera 2025') for s in site['sources']):
        site['sources'].append(dict(label='ICV · Ortofoto verdadera 2025 de las golas de Quartell y Queralt',
                                    url='https://terramapas.icv.gva.es/0202_2025PVAL0015?SERVICE=WMS&REQUEST=GetCapabilities'))
        site['evidence'].append(dict(element='Canales de Quartell y Queralt', level='cartographic', basis=EVIDENCE))
        site['evidence'].append(dict(element='Entorno de las golas', level='interpretive',
            basis='La planta de la caseta, la plazoleta y los bordes de escollera se lee en la ortofoto. Los alzados, los acabados, el arbolado y las alturas del agua son aproximaciones visuales.'))
    for path, obj in ((DUNES, dunes), (WATER, data)):
        path.write_bytes(json.dumps(obj, **COMPACT).encode())
    target = ASSETS.parent / 'js' / 'coastal-channels-data.js'
    target.write_bytes(('// Generated by research/regional-buildings/golas.py. ICV 2025 and PNOA, local ETRS89 / UTM 30N.\n'
                        'export const channels=' + json.dumps(channels, **COMPACT) + ';\n').encode())


def banks():
    def area(name, pairs):
        sections = local(name, pairs)
        return Polygon([a for a, _ in sections] + [b for _, b in reversed(sections)])
    return union_all([area(k, p) for k, p in SECTIONS.items()]).buffer(.43)


def aprons(layers, items, blocks, plans, clean, union, rect):
    """Parking at Almenara, a sandy turnout and the end of Moncofa."""
    angle = -1.226
    c, s = math.cos(angle), math.sin(angle)
    def local_rect(u, v, w, h):
        return rect(*p(u, v), angle, w, h)

    def p(u, v):
        return 10878.5 + u*c - v*s, -5738.3 + u*s + v*c

    def fill(key, area):
        keep = clean(area.difference(blocks).difference(plans))
        for layer in ('cream', 'slab', 'asphalt', 'kerb', 'dust', 'garden', 'ashlar'):
            if layer != key:
                layers[layer] = clean(layers[layer].difference(keep))
        layers[key] = clean(layers[key].union(keep))
        return keep

    # Soil continues around the end of the asphalt on Teuladí. The concrete
    # access and the steps are part of the coastal model, clear of the road.
    space = Polygon([(10566,-4614),(10600,-4601),(10611,-4592),
                     (10606,-4587),(10580,-4599),(10566,-4600)])
    shoulder = space.difference(layers['asphalt'].buffer(.14))
    fill('dust', shoulder)
    fill('asphalt', Polygon([(10923.18,-5699.22),(10932.17,-5696.87),(10930.89,-5691.4),
                              (10923.4,-5693.7)]))
    # The access is a turning space. Through traffic and car positions use
    # only the mapped streets. The individual parking assignments are inferred.
    fill('ashlar', local_rect(36, 0, 79, 24.9))
    island = []
    lines = []
    for row in (-1, 1):
        for j in range(25):
            u = 4.5 + j*2.7
            if 25 < u < 29:
                continue
            lines.append(local_rect(u, row*7.52, .083, 4.99))
            if j in (0, 5, 12, 19, 24):
                island.append(Point(*p(u, row*4.86)).buffer(.67, quad_segs=5))
                items.append(('palm' if j==0 else 'small', *p(u, row*4.86), angle))
            if (j in (2, 6, 14, 17, 18) if row==-1 else j in (4, 10, 11, 16, 20, 22)):
                items.append(('bay', *p(u+1.35, row*7.51), angle+row*math.pi/2))
    for u in (6.2, 36, 63):
        items.append(('light-coast', *p(u, -11.71), angle+math.pi/2))
    for j in range(24):
        lines.append(local_rect(25.94, -10.21+.87*j, 2.73, .41))
    fill('garden', union(island))
    layers['white'] = clean(layers['white'].union(union(lines).intersection(layers['ashlar'])))


if __name__ == '__main__':
    write()
