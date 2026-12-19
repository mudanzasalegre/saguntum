"""Sync the two upper furnace-shell infill bars only; reversible by exact anchors."""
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

before = [
    "function G1(t,n,e,s,o,a,r=1.05,i=1.3){let l=Math.hypot(o[0]-s[0],o[1]-s[1]),c=Math.max(1,Math.ceil(l/i));".encode(),
    "t.beam(g,[p,a+r,m],[h,a+r,x],.027),t.beam(g,[p,a+.52,m],[h,a+.52,x],.024),t.box(g,p,a+r/2,m,.045,r,.045)".encode(),
    "Math.sin(Ve)*pe,Math.cos(Ve)*pe],Ee,1.04,2),be%4===0".encode(),
]
after = [
    "function G1(t,n,e,s,o,a,r=1.05,i=1.3,k=[.52]){let l=Math.hypot(o[0]-s[0],o[1]-s[1]),c=Math.max(1,Math.ceil(l/i));".encode(),
    "t.beam(g,[p,a+r,m],[h,a+r,x],.027);for(const q of k)t.beam(g,[p,a+q,m],[h,a+q,x],.024);t.box(g,p,a+r/2,m,.045,r,.045)".encode(),
    "Math.sin(Ve)*pe,Math.cos(Ve)*pe],Ee,1.04,2,N>=Pe.length-2?[.35,.70]:void 0),be%4===0".encode(),
]


def owns(s, keys):
    if any(s.count(key) != 1 for key in keys):
        return False
    i, j, k = (s.index(key) for key in keys)
    return 0 < j - i < 600 and j < k and b'"barandillas-plataformas"' in s[k - 140:k] and b'"cartelas"' in s[k:k + 280]


is_before = owns(raw, before) and all(not raw.count(k) for k in after)
is_after = owns(raw, after) and all(not raw.count(k) for k in before)
if not (is_before or is_after):
    raise SystemExit('Missing, partial or ambiguous Horno rail anchors')

result = raw
if (args.reverse and is_after) or (not args.reverse and is_before):
    source, target = (after, before) if args.reverse else (before, after)
    for a, b in zip(source, target):
        result = result.replace(a, b, 1)
    if not owns(result, target):
        raise SystemExit('Unexpected replacement scope')
    restored = result
    for a, b in zip(source, target):
        restored = restored.replace(b, a, 1)
    if restored != raw:
        raise SystemExit('Unexpected collateral changes')

if not args.check and result != raw:
    args.worker.write_bytes(result)
print(digest(result))
