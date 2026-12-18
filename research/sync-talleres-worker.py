"""Apply the Talleres pair-jamb detail without rebundling unrelated models."""
from pathlib import Path
import sys

worker=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/js/territory-heritage-worker.js')
source=worker.read_text(encoding='utf-8')
imp="import {talleresWindowPier} from './talleres-window-pier.js';\n"
anchor='let le=A+(he+.5)*R;for(let _ of[-1.18,1.18])'
new='let le=A+(he+.5)*R;g.box(fn("arcos-laterales","envolvente","brick"),...talleresWindowPier(J,O,le));for(let _ of[-1.18,1.18])'
if source.count(imp)==1 and source.count(new)==1:
    print('Talleres worker already synchronized')
    sys.exit(0)
if source.count(imp) or source.count(new) or source.count(anchor)!=1:
    sys.exit('Missing/ambiguous Talleres anchor or partial previous synchronization')
k=source.index(anchor)
if 'muros-laterales' not in source[k:k+430] or 'for(let O of[-1,1]){let J=O<0?Q:w' not in source[k-190:k]:
    sys.exit('Anchor outside the authored Talleres wall routine')
result=imp+source.replace(anchor,new,1)
if result[len(imp):].replace(new,anchor,1)!=source:
    sys.exit('Unexpected collateral edits')
worker.write_text(result,encoding='utf-8')
print('Talleres worker synchronized')
