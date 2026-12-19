"""Apply/revert the Alto Horno worker micro-patch, preserving all other bytes."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path

parser = ArgumentParser(description=__doc__)
parser.add_argument('worker', nargs='?', default='dist/js/territory-heritage-worker.js', type=Path)
parser.add_argument('--reverse', action='store_true')
parser.add_argument('--expect-sha256')
args = parser.parse_args()
worker, source = args.worker, args.worker.read_bytes()
if args.expect_sha256 and sha256(source).hexdigest() != args.expect_sha256:
    raise SystemExit('Worker checksum did not match the selected baseline')

header = b"import {hornoRampRoofTies,HORNO_RAMP_TIE_STYLE} from './horno-ramp-roof-ties.js';\n"
original = b'fe("pavilion-panel","horno-entorno",Je,ao+2.4,"#c2c8bc"),A.ramps.push({id:"horno-reception-covered-ramp",start:[V.x,he(0)+ke,V.z]'
patched = b'fe("pavilion-panel","horno-entorno",Je,ao+2.4,"#c2c8bc");for(const [ta,tb] of hornoRampRoofTies(j,he,le,ne,Oe))L("pavilion-frame","horno-acceso",ta,tb,HORNO_RAMP_TIE_STYLE.width,HORNO_RAMP_TIE_STYLE.depth,HORNO_RAMP_TIE_STYLE.color);A.ramps.push({id:"horno-reception-covered-ramp",start:[V.x,he(0)+ke,V.z]'

def unique_horno_context(s, anchor):
    if s.count(anchor) != 1:
        return False
    i = s.index(anchor)
    return (b'hornoRampRoofPanels(j,he,le,ne,Oe)' in s[i-2200:i]
            and b'horno-crisol-connection' in s[i:i+1000])

clean = not source.count(header) and not source.count(patched) and unique_horno_context(source, original)
synced = (source.startswith(header) and source.count(header) == 1
          and not source.count(original) and unique_horno_context(source, patched))
if args.reverse and clean or not args.reverse and synced:
    print('Alto Horno roof tie worker already in the requested state')
    raise SystemExit(0)
if not (clean or synced):
    raise SystemExit('Missing/ambiguous Alto Horno roof tie anchor, or partial edit')

apply = lambda s: header + s.replace(original, patched, 1)
revert = lambda s: s[len(header):].replace(patched, original, 1)
result, undo = (revert(source), apply) if args.reverse else (apply(source), revert)
if undo(result) != source:
    raise SystemExit('Unexpected collateral edits')
worker.write_bytes(result)
print(sha256(result).hexdigest() + '  ' + str(worker))
