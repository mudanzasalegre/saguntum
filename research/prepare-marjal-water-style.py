"""Generate the editorial alpha field for one Marjal basin (no network access).

Inputs: 1050x1050 ICV RGBI WMS infrared/red/green, north-up 1.1.1 EPSG:4326
BBOX -0.2628,39.6187,-0.2586,39.6221; CPU controls from
test-marjal-water-pilot.mjs; three UTM projected image corners (UL, UR, LL).
This is a soft contrast mask, not a calibrated vegetation or water map.
"""
import argparse
import base64
from itertools import groupby
import json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates

p=argparse.ArgumentParser(description=__doc__)
p.add_argument('irg',type=Path)
p.add_argument('controls',type=Path)
p.add_argument('corners',type=Path)
p.add_argument('output',type=Path)
args=p.parse_args()
source=np.asarray(Image.open(args.irg).convert('RGB'),dtype=float)
h,w=source.shape[:2]
assert (w,h)==(1050,1050)
nir,red=source[:,:,:2].transpose(2,0,1)
corners=np.array([[r['x'],r['z']] for r in json.loads(args.corners.read_text())])
origin=corners[0]
basis=(corners[1:]-origin).T
inverse=np.linalg.inv(basis).T
ring=np.array([[r['x'],r['z']] for r in json.loads(args.controls.read_text())['ring']])
assert len(ring)==39
xy=(ring-origin)@inverse*(w,h)
mask_img=Image.new('L',(w,h))
ImageDraw.Draw(mask_img).polygon([tuple(point) for point in xy],fill=255)
mask=np.asarray(mask_img)>0
proxy=gaussian_filter((nir-red)/np.maximum(16,nir+red),2)
dist=distance_transform_edt(mask,sampling=(np.linalg.norm(basis[:,1])/h,np.linalg.norm(basis[:,0])/w))
def smooth(lo,hi,value):
    q=np.clip((value-lo)/(hi-lo),0.,1.)
    return q*q*(3-2*q)
weight=np.where(mask,smooth(.35,4.,dist)*(1-smooth(-.28,-.10,proxy)),0.)
l,t=ring.min(axis=0).tolist()
r,b=ring.max(axis=0).tolist()
size=128
world=np.stack(np.meshgrid(np.linspace(l,r,size),np.linspace(t,b,size)),axis=-1)
pixels=(world-origin)@inverse*(w,h)-.5
table=np.uint8(np.round(15*map_coordinates(weight,[pixels[:,:,1],pixels[:,:,0]],order=1,mode='constant',cval=0,prefilter=False)))
assert table.min()==0 and table.max()==15
codes=bytearray()
for value,group in groupby(table.flat):
    count=len(list(group))
    while count:
        n=min(255,count)
        codes.extend((n,int(value)))
        count-=n
data={'version':1,'id':'osm-1134806034-0','projection':'ETRS89/UTM30N con origen territorial; X este, Z sur',
      'bounds':[l,t,r,b],'width':size,'height':size,
      'source':'ICV 2025 RGBI 15 cm; máscara editorial NIR/rojo, no clasificación',
      'bboxIRG':[-.2628,39.6187,-.2586,39.6221],'maximumOpacity':.34,
      'edgeFalloffM':[.35,4.0],'nirRedBand':[-.28,-.10],
      'rle4':base64.b64encode(codes).decode('ascii')}
args.output.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':'))+'\n')
print(f'{table.size} muestras, {len(codes)} bytes RLE, {int(np.count_nonzero(table))} no nulas')
