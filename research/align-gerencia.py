"""Align the gate and the tour to the mapped entrance, without re-tracing streets.
Run on the V81 source (with compressed or raw data). The updated JSON next to
the .gz is the input for site-pack/pack.py update --document ... then pack.
"""
import gzip
import json
import math
from pathlib import Path

assets = Path(__file__).resolve().parents[1] / 'dist' / 'assets'
visit_id = 'gerencia-acceso'
scale = 111320 * math.cos(math.radians(39.679))


def xy(p):
    return [(p[0] + .278) * scale, (39.679 - p[1]) * 111320]


def read(name):
    path = assets / (name + '.json')
    if path.exists():
        return json.loads(path.read_bytes())
    return json.loads(gzip.decompress(Path(str(path) + '.gz').read_bytes()))


def save(name, value, pretty=False):
    plain = assets / (name + '.json')
    if read(name) == value:
        return
    sep = (',', ': ') if pretty else (',', ':')
    text = json.dumps(value, ensure_ascii=False, indent=2 if pretty else None, separators=sep)
    plain.write_text(text + ('\n' if pretty else ''), encoding='utf-8', newline='\n')


data = read('data/gerencia-context')
entrance = next(p for p in data['paths'] if p['id'] == 'gerencia-path-0-0')['coordinates'][0]
x, z = xy(entrance)
gx, gz = xy(data['coordinate'])
assert math.dist([x, z], [4738.5324, 2167.2717]) < .001

# Split the existing fence only at the two piers. The paving and the garden
# walk already meet at the endpoint of OSM way 447370841.
boundary = 'gerencia-boundary-1-casino-split-1'
gate = data['gates'][0]
if gate['coordinate'] != entrance:
    r = next(r for r in data['fences'] if r['id'] == boundary)
    a, b = map(xy, r['coordinates'][:2])
    yaw = math.atan2(a[1]-b[1], b[0]-a[0])
    assert abs((x-a[0])*math.sin(yaw) + (z-a[1])*math.cos(yaw)) < .015
    gate.update(coordinate=entrance, yaw=yaw)
    half = gate['clearWidthM'] / 2 + .33
    left, right = [[round(entrance[0]+sign*math.cos(yaw)*half/scale, 9),
                    round(entrance[1]+sign*math.sin(yaw)*half/111320, 9)] for sign in (-1, 1)]
    tail = r['coordinates'][1:]
    r['coordinates'] = [r['coordinates'][0], left]
    data['fences'].append({**r, 'id': boundary+'-gate', 'coordinates': [right]+tail})
focus = data['focusSpecs'][visit_id]
focus.update(targetCoordinates=entrance, targetHeight=1.87, far=[8.25, 3.17, -10.86], near=[4.44, .23, -6.27])
save('data/gerencia-context', data)

# Ground at new coordinates from the shipped raw MDT and the same surface
# after the 5 m terrain mesh has been bound. Heights refer to the same point.
elevation = 5.829418550523798 + focus['targetHeight'] - 6
for name in ['data/gerencia-visit', 'data/gerencia-plan', 'territory/visit-stops']:
    doc = read(name)
    group = doc['gerencia'] if 'territory' in name else doc
    stop = next(q for q in group['stops'] if q['id'] == visit_id)
    for k in ('coordinate', 'coordinates'):
        if k in stop:
            stop[k] = entrance
    if 'localTarget' in stop:
        stop.update(elevation=elevation, localTarget=[x-gx, elevation, z-gz])
    if name.endswith('-visit'):
        stop['intro'] = 'Sigue el eje del paseo desde la avenida. La cancela se abre entre los machones de ladrillo, en la línea de la verja.'
    if name.endswith('visit-stops'):
        stop['intro'] = read('data/gerencia-visit')['stops'][1]['intro']
    save(name, doc, name.endswith('-visit'))

cameras = read('territory/visit-cameras')
camera = cameras['gerencia'][visit_id]
target = [x, 5.815588293397286+focus['targetHeight'], z]
camera.update(target=[round(v, 4) for v in target], ground=5.8294)
for key in ('wide', 'portrait'):
    camera[key].update(eye=[round(a+b, 4) for a, b in zip(target, focus['far'])], fov=focus['fov'])
save('territory/visit-cameras', cameras)
