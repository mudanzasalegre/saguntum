"""Bake north-up PNOA map sheets for the model footprint. Run after build-mobile-models.mjs."""
import json
import math
import struct
import subprocess
from PIL import ImageDraw
import sys
from pathlib import Path
from PIL import Image

root = Path("dist/assets")
out = root / "mobile"
places = json.loads((out / "places.json").read_text())
selected = set(sys.argv[1:])
places = [p for p in places if not selected or p['id'] in selected]
sheets = [{**p, **sheet, 'id': p['id']+'-'+key, 'detail': True}
          for p in places for key, sheet in p.get('sheets', {}).items()]
places.extend(sheets)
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
core = world["terrain"]["detail"]
core_image = None
photo_index = root/"territory"/"surface-photo"
photo_tiles = json.loads((photo_index/"index.json").read_text())["sheets"]
realism_visits = {"trinquet-municipal", "ermita-sant-cristofol", "alqueria-aigua-fresca"}
def room_plan(mesh_file, destination, size=384):
    data = mesh_file.read_bytes()
    _, vertices, faces = struct.unpack_from("<fHH", data)
    points = list(struct.iter_unpack("<hhh", data[8:8+6*vertices]))
    triangles = []
    for i in range(faces):
        a,b,c,r,g,bv = struct.unpack_from("<HHHBBB", data, 8+6*vertices+i*9)
        triangle = [points[index] for index in (a,b,c)]
        xz = [((x/8192+1)*size/2, (z/8192+1)*size/2) for x,_,z in triangle]
        triangles.append((sum(v[1] for v in triangle), xz, (r,g,bv)))
    image = Image.new("RGB", (size,size), (219,215,198))
    draw = ImageDraw.Draw(image)
    for _,xz,col in sorted(triangles,key=lambda f:f[0]):
        draw.polygon(xz, fill=col)
    image.save(destination,quality=84,method=6)

for place,(o,e,n) in zip(places,frames):
    if place.get('interior'):
        room_plan(out/(place["id"]+".mesh"), out/(place["id"]+".webp"))
        continue
    detailed = place["id"] in realism_visits
    size = 336 if detailed else 320 if place.get('detail') else 208
    radius, = struct.unpack("<f",(out/(place["id"]+".mesh")).read_bytes()[:4])
    x,z = o["x"],o["z"]
    bounds = (l,t,r,b)
    chosen = base
    if detailed:
        if core_image is None:
            core_image = Image.open(root/"territory"/core["texture"]).convert("RGB")
        bounds, chosen = core["bounds"], core_image
    x0,z0,x1,z1 = bounds
    background = chosen.transform((size,size),Image.Transform.EXTENT,
        ((x-radius-x0)*chosen.width/(x1-x0),(z-radius-z0)*chosen.height/(z1-z0),
         (x+radius-x0)*chosen.width/(x1-x0),(z+radius-z0)*chosen.height/(z1-z0)),Image.Resampling.BILINEAR)
    prefix = {"sagunto":"","puerto":"port-"}.get(place["region"],place["region"]+"-")
    data = root/"data"
    layers = [(prefix+"orthophoto.json",prefix+"orthophoto.jpg")]
    if place.get("detail") and place["id"].startswith("castle-"):
        layers.append(("castle-west-pnoa.json","castle-west-pnoa.webp"))
        layers.append(("castle-refectorio-pnoa.json","castle-refectorio-pnoa.webp"))
    ex,ez,nx,nz = e["x"]-x,e["z"]-z,n["x"]-x,n["z"]-z
    det=ex*nz-ez*nx
    lon,lat=place["coordinate"]
    for bounds_file,image_file in layers:
        geo = json.loads((data/bounds_file).read_text())["geographicBounds"]
        with Image.open(data/image_file) as src:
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
    if detailed:
        # Draw the same georeferenced PNOA tiles as the Simulator. Sample
        # into the existing map window to keep the mobile payload small.
        for i in range(math.floor((x-radius)/512),math.floor((x+radius)/512)+1):
            for j in range(math.floor((z-radius)/512),math.floor((z+radius)/512)+1):
                key=f"{i}_{j}"
                if key not in photo_tiles: continue
                with Image.open(photo_index/(key+".webp")) as tile:
                    sx,sz=tile.width/512,tile.height/512
                    rect=((x-radius-i*512)*sx,(z-radius-j*512)*sz,(x+radius-i*512)*sx,(z+radius-j*512)*sz)
                    overlay=tile.convert("RGBA").transform((size,size),Image.Transform.EXTENT,rect,Image.Resampling.BILINEAR)
                    background.paste(overlay,mask=overlay.getchannel("A"))
    background.save(out/(place["id"]+".webp"),quality=57 if detailed else 55,method=6)
