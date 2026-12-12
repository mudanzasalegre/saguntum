#!/usr/bin/env python3
"""A local reading of the western Basilica doorway; not a relief cut or survey."""
import argparse
import math
from pathlib import Path
import random

from PIL import Image, ImageDraw, ImageFont

LIGHT = 1.20                  # Text of Ítaca 1998, p. 61
SPRING = 2.26                 # Approx. reading from the graphical scale, fig. 2
DEPTH = .49                   # Deliberately interpretive, not measured
RADIUS = LIGHT / 2
RING_OUTSIDE = 1.34           # Graphic reading, not a quoted archaeological measure
EDGES = (0, 24, 50, 76)        # Interpretive angles of fragments at right in fig. 2


def mesh():
    solids = []
    rng = random.Random(1998)

    def extrusion(points, z0, z1, tag, color):
        v = [(x, y, z) for z in (z0, z1) for x, y in points]
        n = len(points)
        faces = [list(range(n-1, -1, -1)), list(range(n, 2*n))]
        faces.extend([[i, (i+1) % n, (i+1) % n+n, i+n] for i in range(n)])
        solids.append((tag, color, v, faces))

    def ashlar(x0, x1, y0, y1, thickness, tag, color, bump=.04):
        points = [(x0+bump,y0),(x1-bump,y0+.018),(x1,y0+bump),(x1-.011,y1-.045),
                  (x1-bump,y1),(x0+bump,y1-.012),(x0,y1-bump),(x0+.013,y0+bump)]
        extrusion(points, -.025, thickness, tag, color)

    for i, (low, high, wd) in enumerate([(0,.60,.69),(.62,1.42,.73),(1.44,2.24,.70)]):
        ashlar(.60,.60+wd,low,high,DEPTH,f'jamba-derecha-{i+1}',(178-i*5,157-i*5,129-i*4))
        # The listel is a relief at the front edge, not a second fake jamb.
        extrusion([(.60,low+.02),(.648,low+.025),(.648,high-.04),(.60,high-.045)],
                  DEPTH-.002,DEPTH+.024,f'listel-derecho-{i+1}',(192,174,144))

    ashlar(-1.25,-.60,1.39,2.29,DEPTH,'sillar-izquierdo-alto',(180,157,129))
    ashlar(-1.06,-.66,1.00,1.37,DEPTH-.06,'sillar-izquierdo-bajo',(164,144,120))
    extrusion([(-.648,1.42),(-.60,1.42),(-.60,2.25),(-.648,2.25)],DEPTH-.002,DEPTH+.024,
              'listel-izquierdo',(195,174,144))

    for row in range(5):
        for i in range(3):
            x=-1.24+i*.197+rng.uniform(-.026,.018)
            y=row*.205+rng.uniform(0,.026)
            h=rng.uniform(.135,.192)
            shade=rng.randrange(-11,10)
            ashlar(x,x+rng.uniform(.156,.204),y,y+h,DEPTH-rng.uniform(.055,.175),
                   f'relleno-izquierdo-{row+1}-{i+1}',(162+shade,144+shade,123+shade),.027)

    def wedge(a,b,outer,tag,color):
        radii=[RADIUS,outer]
        arco=lambda rr,t:(math.cos(math.radians(t))*rr,SPRING+math.sin(math.radians(t))*rr)
        ang=[a+(b-a)*i/10 for i in range(11)]
        # Consecutive narrow quads preserve the central void on rendering and OBJ export.
        for i in range(10):
            points=[arco(radii[0],ang[i]),arco(radii[1],ang[i]),arco(radii[1],ang[i+1]),arco(radii[0],ang[i+1])]
            extrusion(points,0,DEPTH,tag,color)

    for i in range(3):
        wedge(EDGES[i]+1,EDGES[i+1]-1,RING_OUTSIDE-.022*i,f'dovela-derecha-{i+1}',(185-4*i,163-2*i,133))
    wedge(168,179,1.29,'fragmento-arranque-izquierdo',(181,156,126))

    return solids


def obj(path, solids):
    idx=1
    with path.open('w') as f:
        f.write('# Lectura local de la puerta occidental de la basilica, Saguntum.\n')
        f.write('# Dimensiones en metros; no georreferenciada.\n')
        for tag, _, vertices, faces in solids:
            f.write(f'g {tag}\n')
            for v in vertices:
                f.write('v %.6f %.6f %.6f\n'%v)
            for face in faces:
                f.write('f '+' '.join(str(i+idx) for i in face)+'\n')
            idx+=len(vertices)


def dot(a,b):
    return sum(x*y for x,y in zip(a,b))


def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]


def normal(v):
    scale=math.sqrt(dot(v,v))
    return [x/scale for x in v] if scale else v


def panel(solids, size, view, front):
    w,h=size
    im=Image.new('RGB',(w*2,h*2),'#26383a')
    p=ImageDraw.Draw(im)
    cam=normal(view)
    rt=normal(cross([0,1,0],cam));up=cross(cam,rt)
    div=245.0
    def to_screen(v):
        return (w+dot(v,rt)*div,h*1.77-dot(v,up)*div)
    faces=[]
    for _,rgba,vertices,sides in solids:
        for face in sides:
            xyz=[vertices[i] for i in face]
            a,b,c=xyz[:3]
            n=normal(cross([z-y for z,y in zip(b,a)],[z-y for z,y in zip(c,a)]))
            if dot(n,cam)<=0:continue
            brightness=.62+.38*max(0,dot(n,normal([-.35,.72,1])))
            col=tuple(int(i*brightness) for i in rgba)
            faces.append((sum(dot(v,cam) for v in xyz)/len(xyz),col,[to_screen(v) for v in xyz]))
    if front:
        # Dashes outside surviving pieces: reference, never part of the mesh.
        for theta in range(76,168,5):
            p.line([to_screen((math.cos(math.radians(a))*RADIUS,SPRING+math.sin(math.radians(a))*RADIUS,DEPTH+.06))
                    for a in range(theta,min(theta+3,168)+1)],fill='#d4a557',width=4)
    for _,c,pts in sorted(faces,key=lambda f:f[0]):
        p.polygon(pts,fill=c)
    if front:
        x0,y=to_screen((-.60,.40,0));x1,_=to_screen((.60,.40,0))
        c='#ffe5af'
        p.line((x0,y,x1,y),fill=c,width=3)
        for x in (x0,x1):p.line((x,y-11,x,y+11),fill=c,width=3)
        p.text(((x0+x1)/2,y-14),'1,20 m',font=font(36,True),anchor='ms',fill=c)
        x0,y=to_screen((-.65,3.00,0))
        p.text((x0-20,y),'Arco perdido',font=font(30,True),anchor='rm',fill='#edb266')
    return im.resize(size,Image.Resampling.LANCZOS)


def font(sz,b=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',sz)


def draw(path, solids):
    im=Image.new('RGB',(1440,895),'#16282d');d=ImageDraw.Draw(im)
    def text(x,y,s,sz,b=False,c='#ffeccf'):
        d.text((x,y),s,font=font(sz,b),fill=c)
    text(35,24,'La puerta occidental de la basílica',41,True)
    text(37,76,'Castillo de Sagunto · plaza de Armas · acceso documentado a las subestructuras',22,False,'#c7cdbc')
    text(40,135,'Alzado de los restos',26,True)
    text(746,135,'Vista oblicua · volumen interpretado',26,True)
    im.paste(panel(solids,(670,548),(0,0,1),True),(38,176))
    im.paste(panel(solids,(670,548),(-.42,.32,1),False),(744,176))
    text(39,752,'Tres dovelas a la derecha y un fragmento en el arranque opuesto.',23,True)
    text(39,792,'El arco perdido solo aparece a trazos. La profundidad del corte no está medida.',19,False,'#e1cfad')
    text(39,824,'Lectura local de Ítaca 1998, figura 2 y lámina 4. No indica que el paso sea visitable hoy.',19,False,'#e1cfad')
    im.save(path,quality=84,method=6)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image',type=Path)
    parser.add_argument('--obj',type=Path,help='optional local geometry with interpreted depth')
    args=parser.parse_args()
    solids=mesh()
    draw(args.image,solids)
    if args.obj:obj(args.obj,solids)


if __name__=='__main__':main()
