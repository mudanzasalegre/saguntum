"""Synchronize only the lower-crane-deck terminal in the territorial worker."""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path

parser = ArgumentParser(description=__doc__)
parser.add_argument('worker', type=Path, nargs='?', default=Path('dist/js/territory-heritage-worker.js'))
parser.add_argument('--expect-sha256')
parser.add_argument('--reverse', action='store_true')
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
raw = args.worker.read_bytes()
digest = lambda data: sha256(data).hexdigest()
if args.expect_sha256 and digest(raw) != args.expect_sha256:
    raise SystemExit('Selected worker SHA-256 does not match')
old = "/2,Le],.2,.28,.04);G1(b,\"barandilla-puentes\",\"estructura\",[F,-8.1/2],[F,8.1/2],Ee,1.08,1.4);".encode()
new = "/2,Le],.2,.28,.04);N===0&&b.box(Qt(\"puente42\",\"estructura\",\"frame\"),F-.18,Ee-.26,0,.24,.42,8.1);G1(b,\"barandilla-puentes\",\"estructura\",[F,-8.1/2],[F,8.1/2],Ee,1.08,1.4);".encode()


def anchored(src, key):
    if src.count(key) != 1:
        return False
    i = src.index(key)
    return (b'[[0,42,16.45],[1,51,11.1]]' in src[i-1600:i]
            and b'Ve=N?7.7:12.9' in src[i:i+1000])


before = anchored(raw, old) and not raw.count(new)
after = anchored(raw, new) and not raw.count(old)
if not (before or after):
    raise SystemExit('Missing or ambiguous lower-crane-deck anchor')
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
