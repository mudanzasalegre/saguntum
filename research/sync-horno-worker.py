"""Add the Alto Horno deck join without regenerating the shared worker.

Run this after the code patch, allowing edits elsewhere in the worker.
"""
from pathlib import Path
import sys

worker=Path(sys.argv[1] if len(sys.argv)>1 else 'dist/js/territory-heritage-worker.js')
source=worker.read_text(encoding='utf-8')
import_line="import {hornoDeckJoin} from './horno-deck-join.js';\n"
anchor='let $e=Be.coordinates.map(to=>e(...to)),Je=[$e[4],$e[5],$e[10],$e[11]],ao=r+3;'
insert='const hornoJoin=hornoDeckJoin(H,J.x,J.z,We/we,Ke/we,he(1)+ke,ye+ke);if(hornoJoin)de("pavilion-floor","horno-acceso",hornoJoin.vertices,"#96a297");'
qa_anchor='floorOffsetM:Be.portalFloorM,surfaceLiftM:ke,openPortal:!0}),A.pavilion={mappedMainOutline:Be.mainCoordinates'
qa_target='floorOffsetM:Be.portalFloorM,surfaceLiftM:ke,openPortal:!0,deckJoin:hornoJoin}),A.pavilion={mappedMainOutline:Be.mainCoordinates'

if source.count(import_line)==1 and source.count(insert+anchor)==1 and source.count(qa_target)==1:
    print('Alto Horno worker already synchronized')
    sys.exit(0)
if source.count(import_line) or source.count(insert) or source.count(qa_target):
    sys.exit('Mismatched partial previous Alto Horno synchronization')
if source.count(anchor)!=1 or source.count(qa_anchor)!=1:
    sys.exit('Missing or ambiguous Alto Horno synchronization anchor')
p=source.index(anchor)
if 'horno-crisol-connection' not in source[p:p+900] or 'horno-acceso' not in source[max(0,p-1000):p]:
    sys.exit('Anchors are not confined to the Alto Horno routine')
updated=import_line+source.replace(anchor,insert+anchor,1).replace(qa_anchor,qa_target,1)
if updated[len(import_line):].replace(insert+anchor,anchor,1).replace(qa_target,qa_anchor,1)!=source:
    sys.exit('Unexpected collateral edits')
worker.write_text(updated,encoding='utf-8')
print('Alto Horno worker synchronized at two local anchors')
