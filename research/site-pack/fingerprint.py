"""Create/compare exact sorted payload manifest: path, bytes, SHA-256, executable bit.
Usage: python fingerprint.py path/to/dist [--compare second/dist] [--save output.json]
"""
import argparse,json,stat,hashlib
from pathlib import Path
def manifest(d):
 d=d.resolve()
 if not (d/'index.html').is_file():raise ValueError('missing index.html')
 out=[]
 for p in sorted(d.rglob('*')):
  if p.is_symlink():raise ValueError('unexpected symlink '+str(p))
  if not p.is_file():continue
  out.append([p.relative_to(d).as_posix(),p.stat().st_size,hashlib.sha256(p.read_bytes()).hexdigest(),bool(p.stat().st_mode&0o111)])
 return out
if __name__=='__main__':
 a=argparse.ArgumentParser(description=__doc__);a.add_argument('directory',type=Path);a.add_argument('--compare',type=Path);a.add_argument('--save',type=Path);t=a.parse_args()
 m=manifest(t.directory);b=json.dumps(m,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode('utf-8')
 if t.compare and manifest(t.compare)!=m:raise SystemExit('FAIL: mirror mismatch')
 if t.save:t.save.write_bytes(b+b'\n')
 print('payload files',len(m),'bytes',sum(f[1] for f in m),'manifest SHA256 (canonical JSON w/o trailing newline)',hashlib.sha256(b).hexdigest())

