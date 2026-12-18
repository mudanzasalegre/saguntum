"""Reproduce the offline inflate-only ES module from pako 1.0.11 (MIT and Zlib).
Usage: python research/site-pack/bundle-pako.py /path/to/installed/pako
All upstream comments and licenses retained. No evaluation or runtime remote dependencies.
"""
from pathlib import Path
import json,re,sys
p=Path(sys.argv[1]).resolve();r=Path(__file__).resolve().parents[2]
if json.loads((p/'package.json').read_text())['version']!='1.0.11':raise ValueError('wrong pako version')
mods={}; regex=re.compile(r"require\((['\"])(\.[^'\"]+)\1\)")
def add(path):
    name=path.relative_to(p).as_posix()
    if name in mods:return name
    body=path.read_text();mods[name]=''
    def sub(m):
        dep=(path.parent/m[2]).with_suffix('.js').resolve()
        return 'take('+json.dumps(add(dep))+')'
    mods[name]=regex.sub(sub,body)
    return name
entry=add(p/'lib/inflate.js');out=r/'dist/assets/vendor';license=(p/'LICENSE').read_text()
parts=['/* pako 1.0.11: inflate-only ES module wrapping upstream CommonJS.\n'+license+'\n*/','const modules={']
for name,body in sorted(mods.items()):
    parts.append(json.dumps(name)+':function(module,exports,take){\n'+body+'\n},')
parts+=['};const cache=Object.create(null);function take(n){if(cache[n])return cache[n].exports;const m={exports:{}};cache[n]=m;modules[n](m,m.exports,take);return m.exports;}','export const ungzip=take('+json.dumps(entry)+').ungzip;','']
(out/'pako-inflate-1.0.11.js').write_text('\n'.join(parts));(out/'pako-LICENSE.txt').write_text(license)

