"""Verify the shipped urban fill and channel contours in local UTM metres."""
import gzip
import json

from shapely import LineString, Point, Polygon
from pyproj import Transformer
from golas import DATA, TERRITORY, SECTIONS, local


def check():
    project = Transformer.from_crs(4326, 25830, always_xy=True).transform
    def p(lon, lat):
        e, n = project(lon, lat)
        return e - 730000, 4395000 - n

    def unpack(row, left, top):
        return [(left + x*.1, top + z*.1) for x, z in zip(*[iter(row)]*2)]

    water = json.loads((DATA/'almarda-water.json').read_bytes())
    dunes = json.loads((DATA/'landscape-dunes.json').read_bytes())['sites'][0]['survey']
    path = DATA/'almarda-cartography.json'
    survey = json.loads(path.read_bytes() if path.exists() else gzip.decompress(path.with_suffix('.json.gz').read_bytes()))
    buildings = [Polygon([p(*a) for a in b['coordinates']]).buffer(0) for b in survey['buildings']]
    for i, (name, pairs) in enumerate(SECTIONS.items(), start=1):
        sections = local(name, pairs)
        outline = [a for a, _ in sections] + [b for _, b in reversed(sections)]
        bed = Polygon(outline)
        polygons = [water['surfaces'][i], water['polygons'][i], dunes['waterPolygons'][i-1]]
        for x in polygons:
            other = Polygon([p(*a) for a in x['outer']])
            assert bed.hausdorff_distance(other) < .001
        assert all(g.disjoint(bed) for g in buildings)
        for road in survey['roads']:
            if road['kind'] not in ('residential','service','tertiary','secondary','primary'):
                continue
            assert LineString([p(*a) for a in road['coordinates']]).disjoint(bed), road['id']
        left = 10000
        top = -5000 if name=='quartell' else -6000
        tile = TERRITORY/'street-fronts'/f'10_{top//1000}.bin'
        for slot, data in enumerate(json.loads(gzip.decompress(tile.read_bytes()))):
            for row in data:
                g = (LineString(unpack(row, left, top)) if slot==2 else
                     Polygon(unpack(row[0], left, top), [unpack(r, left, top) for r in row[1:]]))
                assert bed.disjoint(g), (name, slot, g.bounds)
        # Exempt the mapped footbridge. Avenue aprons and the new surface
        # of the parking area must also stay off the water after quantisation.
        packed = json.loads(gzip.decompress((TERRITORY/'streets'/'almarda.bin').read_bytes()))
        for key, entry in packed['tiles'].items():
            x, z = [160*int(n) for n in key.split('_')]
            if Point(x+80, z+80).distance(bed) > 115:
                continue
            for _, _, *rings in entry[0]:
                def ring(r):
                    return [(x+u*.01, z+v*.01) for u, v in zip(*[iter(r)]*2)]
                g = Polygon(ring(rings[0]), [ring(r) for r in rings[1:]])
                assert g.disjoint(bed), (name, key, g.bounds)
        print(name, round(bed.area, 2), 'm², dry urban edges')
    assert all(g.distance(Point(10931.45, -5689.46))>.35 for g in buildings)


if __name__ == '__main__':
    check()
