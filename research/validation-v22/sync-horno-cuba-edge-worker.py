"""Synchronize the visible perimeter band of one Horno deck, not the bundle."""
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
digest = lambda blob: hashlib.sha256(blob).hexdigest()
if args.expect_sha256 and digest(raw) != args.expect_sha256:
    raise SystemExit('Selected worker SHA-256 does not match')
old = "ve?Kn/2:3*Kn/2,72);for(let be=0;be<32;be++){let ve=be*Ma/32,Ve=(be+1)*Ma/32,Le=Math.cos((ve+Ve)/2)>0?E:b;G1(Le,\"barandillas-plataformas\"".encode()
new = "ve?Kn/2:3*Kn/2,72);if(Ee===24.9)for(let ve of[0,1])r5(ve?E:b,Qt(\"rejilla-plataformas\",\"estructura\",\"plate\"),Ee+.045,pe,pe-.07,.24,ve?-Kn/2:Kn/2,ve?Kn/2:3*Kn/2,16);for(let be=0;be<32;be++){let ve=be*Ma/32,Ve=(be+1)*Ma/32,Le=Math.cos((ve+Ve)/2)>0?E:b;G1(Le,\"barandillas-plataformas\"".encode()

def owns(s, text):
    if s.count(text) != 1:
        return False
    i = s.index(text)
    return b'"rejilla-plataformas"' in s[i - 240:i] and b'"cartelas"' in s[i:i + 750]

is_old = owns(raw, old) and not raw.count(new)
is_new = owns(raw, new) and not raw.count(old)
if not (is_old or is_new):
    raise SystemExit('Missing, partial or ambiguous Horno deck edge anchor')

result = raw
if (args.reverse and is_new) or (not args.reverse and is_old):
    x, y = (new, old) if args.reverse else (old, new)
    result = raw.replace(x, y, 1)
    if not owns(result, y) or result.replace(y, x, 1) != raw:
        raise SystemExit('Unexpected collateral changes')
if not args.check and result != raw:
    args.worker.write_bytes(result)
print(digest(result))
