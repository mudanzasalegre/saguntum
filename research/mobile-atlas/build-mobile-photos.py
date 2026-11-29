"""Bake north-up PNOA map sheets for the model footprint. Run after build-mobile-models.mjs."""
import json
import struct
import subprocess
from pathlib import Path
from PIL import Image

root = Path("dist/assets")
out = root / "mobile"
places = json.loads((out / "places.json").read_text())
# The renderer and all exported meshes use the Simulator's ETRS89 metre grid.
script = """
import fs from 'node:fs';
import {project} from './dist/js/territory-coordinates.js';
const rows=JSON.parse(fs.readFileSync(0,'utf8'));
console.log(JSON.stringify(rows.map(({coordinate:[lon,lat]})=>[
 project(lon,lat),project(lon+.001,lat),project(lon,lat+.001)
])));
"""
frames = json.loads(subprocess.check_output(["node","--input-type=module","-e",script],input=json.dumps(places).encode()))
world = json.loads((root/"territory/world.json").read_text())
base = Image.open(root/"territory/landscape/territory.jpg").convert("RGB")
l,t,r,b = world["bounds"]
size = 208
for place,(o,e,n) in zip(places,frames):
    radius, = struct.unpack("<f",(out/(place["id"]+".mesh")).read_bytes()[:4])
    x,z = o["x"],o["z"]
    background = base.transform((size,size),Image.Transform.EXTENT,
        ((x-radius-l)*base.width/(r-l),(z-radius-t)*base.height/(b-t),
         (x+radius-l)*base.width/(r-l),(z+radius-t)*base.height/(b-t)),Image.Resampling.BILINEAR)
    prefix = {"sagunto":"","puerto":"port-"}.get(place["region"],place["region"]+"-")
    data = root/"data"
    geo = json.loads((data/(prefix+"orthophoto.json")).read_text())["geographicBounds"]
    ex,ez,nx,nz = e["x"]-x,e["z"]-z,n["x"]-x,n["z"]-z
    det=ex*nz-ez*nx
    lon,lat=place["coordinate"]
    with Image.open(data/(prefix+"orthophoto.jpg")) as src:
        def pixel(u,v):
            dx,dz = radius*(2*u/size-1),radius*(2*v/size-1)
            lo=lon+.001*(nz*dx-nx*dz)/det
            la=lat+.001*(ex*dz-ez*dx)/det
            return ((lo-geo["west"])*src.width/(geo["east"]-geo["west"]),
                    (geo["north"]-la)*src.height/(geo["north"]-geo["south"]))
        p0,pu,pv = pixel(0,0),pixel(1,0),pixel(0,1)
        affine=(pu[0]-p0[0],pv[0]-p0[0],p0[0],pu[1]-p0[1],pv[1]-p0[1],p0[1])
        overlay=src.convert("RGBA").transform((size,size),Image.Transform.AFFINE,affine,Image.Resampling.BILINEAR)
        background.paste(overlay,mask=overlay.getchannel("A"))
    background.save(out/(place["id"]+".webp"),quality=55,method=6)
