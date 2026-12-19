#!/usr/bin/env python3
"""Losslessly wrap four existing Saguntum faces in WOFF2 (fonttools[woff])."""
import argparse
import hashlib
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.ttLib.woff2 import WOFF2FlavorData

FACES=('manrope-semibold','manrope','cormorant','cormorant-italic')
def tables(reader):
    values={tag:reader[tag] for tag in reader.tables}
    # WOFF2 sets a packaging flag in head; the sfnt container checksum can
    # depend on table order. Verify every other bit (including glyph tables).
    head=bytearray(values['head'])
    head[8:12]=b'\0'*4
    head[16]=(head[16]&~8)
    values['head']=bytes(head)
    return values

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source',type=Path,nargs='?',default=Path('dist/assets/fonts'))
    parser.add_argument('--out',type=Path)
    parser.add_argument('--write',action='store_true',help='write the WOFF2 files; no glyph subsetting')
    args=parser.parse_args()
    for name in FACES:
        source=args.source/(name+'.ttf')
        target=(args.out or args.source)/(name+'.woff2')
        if args.write:
            with TTFont(source,recalcTimestamp=False,lazy=True) as f:
                f.flavor='woff2'
                f.flavorData=WOFF2FlavorData(transformedTables=set())
                f.save(target,reorderTables=False)
        with TTFont(source,lazy=True) as before, TTFont(target,lazy=True) as after:
            left,right=tables(before.reader),tables(after.reader)
            assert set(left)==set(right),(name,'different tables')
            assert set(after.flavorData.transformedTables)==set(),name
            assert after.flavorData.metaData is None and after.flavorData.privData is None
            changed=[k for k in left if left[k]!=right[k]]
            assert changed==[],(name,changed)
            assert before.getBestCmap()==after.getBestCmap()
        print(name,source.stat().st_size,target.stat().st_size,hashlib.sha256(target.read_bytes()).hexdigest())

if __name__=='__main__':
    main()
