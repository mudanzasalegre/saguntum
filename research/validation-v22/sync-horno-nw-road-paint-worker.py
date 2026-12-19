"""Sync the NW Horno road paint surface partition, not the bundle."""
import argparse
import hashlib
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('worker', type=Path, nargs='?', default=Path('dist/js/territory-heritage-worker.js'))
p.add_argument('--expect-sha256')
p.add_argument('--check', action='store_true')
p.add_argument('--reverse', action='store_true')
args = p.parse_args()
raw = args.worker.read_bytes()
digest = lambda content: hashlib.sha256(content).hexdigest()
if args.expect_sha256 and digest(raw) != args.expect_sha256:
    raise SystemExit('Selected worker SHA-256 does not match')
header = "import {hornoNwPaintedAsphalt} from './horno-nw-road-paint.js';\n".encode()
base = ["let ze=Qe.attributes.position,Ge=new Cn.Color(Ie),M=[],y=[];for(let V=0;V<ze.count;V++){let H=.985+Jl(V+ze.count)*.03;M.push(Ge.r*H,Ge.g*H,Ge.b*H),y.push(ze.getX(V)/2,ze.getZ(V)/2)}Qe.setAttribute(\"color\",new Cn.Float32BufferAttribute(M,3)),Qe.setAttribute(\"uv\",".encode(), "for(let Ue of te.groups){let Ie=[];for(let M of Ue.indices)Ie.push(...Ce[M]);let Qe=new Cn.BufferGeometry;Qe.setAttribute(\"position\",new Cn.Float32BufferAttribute(Ie,3)),Qe.computeVertexNormals();let ze=Ue.component===\"horno-road\",Ge=Ue.component===\"horno-yard\";T(".encode()]
changed = ["let ze=Qe.attributes.position,Ge=new Cn.Color(Ie),M=[],y=[];for(let V=0;V<ze.count;V++){let H=.985+Jl(V+ze.count)*.03;M.push(Ge.r*H,Ge.g*H,Ge.b*H),y.push(ze.getX(V)/2,ze.getZ(V)/2)}Qe.attributes.color||Qe.setAttribute(\"color\",new Cn.Float32BufferAttribute(M,3)),Qe.setAttribute(\"uv\",".encode(), "for(let Ue of te.groups){let ze=Ue.component===\"horno-road\",Ge=Ue.component===\"horno-yard\",Qe;if(ze)Qe=hornoNwPaintedAsphalt(Cn,Ue.indices,Ce,e,Jl);else{let Ie=[];for(let M of Ue.indices)Ie.push(...Ce[M]);Qe=new Cn.BufferGeometry,Qe.setAttribute(\"position\",new Cn.Float32BufferAttribute(Ie,3))}Qe.attributes.normal||Qe.computeVertexNormals();T(".encode()]


def anchor_pair(content, keys):
    if any(content.count(key) != 1 for key in keys):
        return False
    x, y = (content.index(key) for key in keys)
    return 0 < y - x < 2800 and b'horno-entorno' in content[x - 1000:x] and b'#deddd0' in content[y:y + 2300]


old = not raw.count(header) and anchor_pair(raw, base) and all(not raw.count(k) for k in changed)
new = raw.count(header) == 1 and anchor_pair(raw, changed) and all(not raw.count(k) for k in base)
if not (old or new):
    raise SystemExit('Horno road paint anchors absent, ambiguous or partly applied')
result = raw
if old and not args.reverse:
    result = header + result
    for a, b in zip(base, changed):
        result = result.replace(a, b, 1)
    restored = result.replace(header, b'', 1)
    for a, b in zip(base, changed):
        restored = restored.replace(b, a, 1)
    if restored != raw:
        raise SystemExit('Unexpected collateral changes')
elif new and args.reverse:
    if not result.startswith(header):
        raise SystemExit('Keep this import at the start for exact reversal')
    result = result[len(header):]
    for a, b in zip(base, changed):
        result = result.replace(b, a, 1)
    restored = header + result
    for a, b in zip(base, changed):
        restored = restored.replace(a, b, 1)
    if restored != raw:
        raise SystemExit('Unexpected collateral changes')
if not args.check and result != raw:
    args.worker.write_bytes(result)
print(digest(result))
