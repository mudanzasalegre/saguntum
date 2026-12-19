"""Sync the north reception cladding only. Refuses ambiguous or partial anchors."""
import argparse
import hashlib
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('worker', type=Path, nargs='?', default=Path('dist/js/territory-heritage-worker.js'))
p.add_argument('--expect-sha256')
p.add_argument('--reverse', action='store_true')
p.add_argument('--check', action='store_true', help='Deduce the result without writing')
args = p.parse_args()
raw = args.worker.read_bytes()
digest = lambda b: hashlib.sha256(b).hexdigest()
if args.expect_sha256 and digest(raw) != args.expect_sha256:
    raise SystemExit('Selected worker SHA-256 does not match')
header = "import {emitHornoReceptionNorthSkin} from './horno-reception-north-skin.js';\n".encode()
old = "y(ho,ee,Ge(ho),Ge(ee),hornoOriginalRoofAt(ho),hornoOriginalRoofAt(ee),\"horno-entorno\",to===3?(N,Ee)=>N>.24&&N<.47&&Ee>r+2.8&&Ee<r+5.6:null),M(ho)>hornoOriginalRoofAt(ho)&&y(ho,ee,hornoOriginalRoofAt(ho),hornoOriginalRoofAt(ee),M(ho),M(ee),\"horno-entorno\"),L(\"pavilion-frame\"".encode()
new = "if(to===0&&Be.id===\"horno-recepcion\")emitHornoReceptionNorthSkin(ho,ee,Ge(ho),Ge(ee),M(ho),M(ee),{face:de,beam:L,bolt:(Po,Co)=>{let Ho=new Cn.IcosahedronGeometry(.028,0);Ho.translate(...Po),T(\"panel-bolts\",Co,Ho,\"#747c72\")}});else{y(ho,ee,Ge(ho),Ge(ee),hornoOriginalRoofAt(ho),hornoOriginalRoofAt(ee),\"horno-entorno\",to===3?(N,Ee)=>N>.24&&N<.47&&Ee>r+2.8&&Ee<r+5.6:null),M(ho)>hornoOriginalRoofAt(ho)&&y(ho,ee,hornoOriginalRoofAt(ho),hornoOriginalRoofAt(ee),M(ho),M(ee),\"horno-entorno\");}L(\"pavilion-frame\"".encode()


def anchored(src, key):
    if src.count(key) != 1:
        return False
    i = src.index(key)
    return (b'hornoOriginalRoofAt=' in src[i-600:i]
            and b'de("pavilion-floor","horno-entorno",Pe.map(to=>[to.x,Ge(to),to.z])' in src[i:i+2000])


original = not raw.count(header) and not raw.count(new) and anchored(raw, old)
modified = raw.count(header) == 1 and not raw.count(old) and anchored(raw, new)
if not (original or modified):
    raise SystemExit('Missing or ambiguous north facade anchor or header')
if args.reverse and original or not args.reverse and modified:
    result = raw
else:
    result = raw.replace(header, b'', 1).replace(new, old, 1) if args.reverse else header + raw.replace(old, new, 1)
    if args.reverse:
        i = raw.index(header)
        restore = result.replace(old, new, 1)
        restore = restore[:i] + header + restore[i:]
    else:
        restore = result.replace(header, b'', 1).replace(new, old, 1)
    if restore != raw:
        raise SystemExit('Unexpected collateral changes')
if not args.check and result != raw:
    args.worker.write_bytes(result)
print(digest(result))
