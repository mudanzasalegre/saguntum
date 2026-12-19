"""Synchronize only the visible northeast gas-fork collars in the worker."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path

p = ArgumentParser(description=__doc__)
p.add_argument('worker', type=Path, nargs='?', default=Path('dist/js/territory-heritage-worker.js'))
p.add_argument('--expect-sha256')
p.add_argument('--reverse', action='store_true')
p.add_argument('--check', action='store_true')
args = p.parse_args()
raw = args.worker.read_bytes()
digest = lambda data: sha256(data).hexdigest()
if args.expect_sha256 and digest(raw) != args.expect_sha256:
    raise SystemExit('Selected worker SHA-256 does not match')
old = "Ge.push({id:\"uptake-\"+Ge.length,role:\"uptake\",points:F,radius:.61})}for(let N of[-2,2]){Ge.push({id:\"purga-\"".encode()
new = "Ge.push({id:\"uptake-\"+Ge.length,role:\"uptake\",points:F,radius:.61})}for(const {points:uptakePoints} of Ge.filter(p=>p.points[0][2]===2)){let u=new kt.CatmullRomCurve3(uptakePoints.map(p=>new kt.Vector3(...p)),!1,\"centripetal\"),g=new kt.TorusGeometry(.626,.037,6,16),t=.89;g.applyQuaternion(new kt.Quaternion().setFromUnitVectors(new kt.Vector3(0,0,1),u.getTangent(t))),g.translate(...u.getPoint(t).toArray()),b.geom(Qt(\"tubos-pantalon\",\"proceso\",\"silver\"),g,td,.86),g.dispose()}for(let N of[-2,2]){Ge.push({id:\"purga-\"".encode()


def anchored(src, key):
    if src.count(key) != 1:
        return False
    i = src.index(key)
    return (b'Z2(b,Qt("tubos-pantalon","proceso","silver"),F,.61' in src[i-240:i]
            and b'0,61.65,N' in src[i:i+2000])


before = anchored(raw, old) and not raw.count(new)
after = anchored(raw, new) and not raw.count(old)
if not (before or after):
    raise SystemExit('Missing or ambiguous northeast gas-fork anchor')
if (args.reverse and before) or (not args.reverse and after):
    result = raw
else:
    a, b = (new, old) if args.reverse else (old, new)
    result = raw.replace(a, b, 1)
    if result.replace(b, a, 1) != raw:
        raise SystemExit('Unexpected collateral changes')
if not args.check and result != raw:
    args.worker.write_bytes(result)
print(digest(result))
