#!/usr/bin/env python3
"""Compare normalized foundation proportions in project sheet 3.2 and the Atlas diagram."""
import argparse,hashlib,json,math,re,subprocess
from pathlib import Path
from PIL import Image
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('repo',type=Path)
p.add_argument('raster',type=Path)
p.add_argument('--base',default='f310e3c04bf76e218c232edc9281f2beb1e07c92')
a=p.parse_args()
assert a.raster.is_file()
r=Image.open(a.raster).convert('L')
assert r.size==(2929,4489),'Expected sheet 3.2, 120dpi; do not silently rescale'
def read(p):
    return subprocess.check_output(['git','-C',str(a.repo),'show',a.base+':'+p])
sha=lambda b:hashlib.sha256(b).hexdigest()
bands=[(3630,3710,(1111,1135),(2573,2599)),
       (3553,3590,(1433,1457),(2245,2276)),
       (3507,3525,(1526,1548),(2158,2180)),
       (3463,3493,(1625,1650),(2065,2082))]
outs=[]
for lo,hi,left,right in bands:
    sides=[]
    for xl,xr in [left,right]:
        dark,x=min((sum(r.getpixel((u,v)) for v in range(lo,hi+1)),u) for u in range(xl,xr+1))
        sides.append((x,dark))
    w=sides[1][0]-sides[0][0]
    outs.append({'y_band':[lo,hi],'x_edges':[q[0] for q in sides],'width_px':w,'sum_black_control':[q[1] for q in sides]})
assert [i['width_px'] for i in outs]==[1465,817,634,433]
hs=[(1165,1415,3720,3750),(1165,1415,3590,3615),(1460,1510,3530,3554),(1540,1610,3490,3514),(1640,1680,3451,3468)]
levels=[min((sum(r.getpixel((u,v)) for u in range(x0,x1+1)),v) for v in range(y0,y1+1))[1] for x0,x1,y0,y1 in hs]
assert levels==[3731,3604,3542,3503,3461]
raw=read('dist/assets/data/horno-plan.json')
foundation=json.loads(raw)['foundationProfile']
assert len(foundation)==4
engine_paths=['dist/js/horno.js','dist/js/territory-heritage-worker.js']
runtime={}
for filename in engine_paths:
    engine=read(filename).decode()
    pattern=r'\[\{radius:15\.5,bottom:-3\.95,top:-1\.85\},(?:\{radius:[^{}]*\},?){3}\]'
    hits=re.findall(pattern,engine)
    assert len(hits)==1,filename
    text=re.sub(r'([a-z]+):',lambda m:'"'+m.group(1)+'":',hits[0])
    text=re.sub(r'(?<![0-9])\.(?=\d)','0.',text)
    assert json.loads(text)==foundation,filename
    runtime[filename]=sha(engine.encode())

d0=foundation[0]['radius'];h=foundation[-1]['top']-foundation[0]['bottom']
assert math.isclose(h,5.6)
model_width=[p['radius']/d0 for p in foundation]
model_heights=[(p['top']-p['bottom'])/h for p in foundation]
project_width=[o['width_px']/outs[0]['width_px'] for o in outs]
project_heights=[(y-top)/(levels[0]-levels[-1]) for y,top in zip(levels,levels[1:])]
print(json.dumps({'base':a.base,'modelPlanHash':sha(raw),'rasterHash':sha(a.raster.read_bytes()),'runtimeProof':runtime,
     'bands':outs,'verticalPixels':levels,'modelFoundation':foundation,'projectWidthRatios':project_width,
     'modelWidthRatios':model_width,'projectHeightRatios':project_heights,'modelHeightRatios':model_heights,
     'nonMetrologicIllustrationIf31M':[[round(q*31,2),round(d*31,2)] for q,d in zip(project_width,model_width)],
     'limits':'Project proportions only. Hatching and retained/added concrete not resolved. No direct physical diameter/height or access decision.'},indent=2))
