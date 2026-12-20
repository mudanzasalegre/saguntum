#!/usr/bin/env python3
"""Read-only inventory of ground classes before the renderer filters alpha.

Usage: python research/audit-surface-class-mixing.py [dist/assets/territory/surface-photo]
Requires NumPy and Pillow. This is a material audit, not a frame-time estimate.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re

import numpy as np
from PIL import Image

def smooth(a, b, x):
    s = np.clip((x-a)/(b-a), 0, 1)
    return s*s*(3-2*s)

def class_codes():
    a = np.arange(256, dtype=float)/255
    return (smooth(.827,.85,a)*(1-smooth(.891,.92,a)) > 0).astype(np.uint8) | (
        (1-smooth(.012,.030,np.abs(a-176/255)) > 0).astype(np.uint8) << 1) | (
        (1-smooth(.012,.030,np.abs(a-160/255)) > 0).astype(np.uint8) << 2)

def scan(folder):
    sheets={}
    total=np.zeros(4,dtype=np.int64)
    kinds=np.zeros(8,dtype=np.int64)
    samples={}
    names=sorted(folder.glob('*-land.webp'))
    if not names:
        raise ValueError(f'No land atlas sheets in {folder}')
    pop=np.array([i.bit_count() for i in range(8)])
    codes=class_codes()
    for path in names:
        key=path.name.removesuffix('-land.webp')
        if not re.fullmatch(r'-?\d+_-?\d+',key):
            raise ValueError(f'Unrecognised sheet name: {path.name}')
        cx,cz=map(int,key.split('_'))
        with Image.open(path) as image:
            if image.size != (256,256):
                raise ValueError(f'Expected a 256×256 sheet: {path.name}')
            alpha=np.asarray(image.convert('RGBA').getchannel('A'))
        parts=[]
        for sz in range(2):
            for sx in range(2):
                block=alpha[sz*128:(sz+1)*128,sx*128:(sx+1)*128]
                b=codes[block]
                # Bilinear neighbours never cross a resident subslot.
                w=b[:-1,:-1] | b[1:,:-1] | b[:-1,1:] | b[1:,1:]
                hist=np.bincount(w.ravel(),minlength=8)
                counts=np.bincount(pop[w].ravel(),minlength=4)
                total+=counts;kinds+=hist
                address=[2*cx+sx,2*cz+sz]
                maximum=int(pop[w].max())
                parts.append(dict(cell=address, quadsWithMultiple=int(counts[2]+counts[3]),maxClasses=maximum))
                for iy,ix in np.argwhere(pop[w]>1):
                    sample_key=str(int(w[iy,ix]))
                    if sample_key not in samples:
                        samples[sample_key]=dict(cell=address, metricalCentre=[address[0]*256+2*(int(ix)+1),address[1]*256+2*(int(iy)+1)],alpha=block[iy:iy+2,ix:ix+2].tolist())
        sheets[key]=dict(sha256=hashlib.sha256(path.read_bytes()).hexdigest(), maxClasses=max(p['maxClasses'] for p in parts),subslots=parts)
    if int(total.sum())!=len(names)*4*(127**2):
        raise AssertionError('Incomplete subslot census')
    return dict(codes=dict(soil=1,sand=2,gravel=4),sheets=len(names),countsByClassCount=total.tolist(), countsByUnion=kinds.tolist(),mixedSamples=samples,inventory=sheets)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('folder',type=Path,nargs='?',default=Path('dist/assets/territory/surface-photo'))
    parser.add_argument('--inventory',action='store_true',help='Include per-sheet hashes and subslot maxima.')
    opts=parser.parse_args()
    result=scan(opts.folder)
    if not opts.inventory:
        result['mixedSheets']={k:x['subslots'] for k,x in result.pop('inventory').items() if x['maxClasses']>1}
    print(json.dumps(result,ensure_ascii=False,indent=2))

if __name__=='__main__':
    main()
