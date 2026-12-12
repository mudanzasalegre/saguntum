#!/usr/bin/env python3
"""Lectura local de la cisterna norte del foro (Aranegui 1984, figs. 1–2)."""
import argparse
from math import cos, sin, sqrt, pi
from pathlib import Path
from statistics import mean

from PIL import Image, ImageDraw, ImageFont

LENGTH, WIDTH, DEPTH = 6.00, 2.90, 4.00
WALL, OUTLET_WIDTH, OUTLET_HEIGHT = 1.20, .30, .34
# Mouth dimensions and overflow are reported. Diagram corners, wall cut and
# exact placement of the slot are an interpretation, not a surveyed section.
SILL, SOFFIT = -.40, -.40 + OUTLET_HEIGHT
PLASTER = (177, 154, 118)
CAP = (146, 127, 98)
FOUNDATION = (126, 116, 100)
STONE = (144, 126, 110)


def ring(y):
    # Rounded plan in the local reference frame, following the overall
    # published envelope. The figure's slight taper is depicted qualitatively.
    zscale = 1 + .14 * min(0, y) / DEPTH
    points = []
    for (cx, cz), start in (((2.16, .61), 0), ((-2.16, .61), 90),
                            ((-2.16, -.61), 180), ((2.16, -.61), 270)):
        points += [(cx+.84*cos(pi*a/180), y, (cz+.84*sin(pi*a/180))*zscale)
                   for a in range(start, start+91, 9)]
    # Mouth of the overflow is centred in the interpretive east end.
    return points+[(3., y, -.15), (3., y, .15)]


def geometry(cutaway=False):
    faces=[]
    def add(vertices, color, tag):
        faces.append((vertices,color,tag))
    def box(x0,x1,y0,y1,z0,z1,color,tag):
        v=[(x,y,z) for z in (z0,z1) for y in (y0,y1) for x in (x0,x1)]
        for ids in ((0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)):
            add([v[i] for i in ids],color,tag)

    floor=ring(-DEPTH)
    rim=ring(0)
    add(floor,PLASTER,'fondo_revestido')
    for i, a in enumerate(rim):
        j=(i+1)%len(rim)
        b=rim[j]
        outlet=a[0]==b[0]==3. and a[2]==-.15 and b[2]==.15
        top=0 if not cutaway or (a[2]+b[2])/2<=.27 or outlet else -3.32
        levels=[(-DEPTH,SILL),(SOFFIT,top)] if outlet else [(-DEPTH,top)]
        for y0,y1 in levels:
            rl,rh=ring(y0),ring(y1)
            lo,hi=rl[i],rl[j]
            u,v=rh[i],rh[j]
            tint=(i*17)%13-6
            add([hi,lo,u,v],tuple(x+tint for x in PLASTER),'revestimiento_hidraulico')
            add([lo,hi,((hi[0])*1.027,hi[1],hi[2]*1.09),(lo[0]*1.027,lo[1],lo[2]*1.09)],
                FOUNDATION,'base_corte')
            outer=lambda p:(p[0]*1.027,p[1],p[2]*1.09)
            add([outer(lo),outer(hi),outer(v),outer(u)],STONE,'fabrica')
            add([v,u,outer(u),outer(v)],CAP,'corte_convencional')
    # Only an isolated sample of wall B adjoining the slot is shown; the
    # survey does not establish a roof, a visitor route or an outer outlet.
    for z0,z1,lo,hi in [(-.62,-.15,-.96,.28),(.15,.62,-.96,.28),
                        (-.15,.15,-.96,SILL),(-.15,.15,SOFFIT,.28)]:
        box(3.,3.+WALL,lo,hi,z0,z1,STONE,'muro_B_muestra')
    add([(3.,SILL,-.15),(4.2,SILL,-.15),(4.2,SILL,.15),(3.,SILL,.15)],
        (115,149,139),'tramo_rebosadero')
    return faces


def write_obj(path, faces):
    index=1
    with path.open('w') as f:
        f.write('# Cisterna septentrional · lectura local, medidas en metros.\n')
        f.write('# No es un corte del terreno ni un acceso actual.\n')
        for vertices,_,tag in faces:
            f.write('g '+tag+'\n')
            for v in vertices:f.write('v %.6f %.6f %.6f\n'%v)
            f.write('f '+' '.join(str(i+index) for i in range(len(vertices)))+'\n')
            index+=len(vertices)


def norm(v):
    d=sqrt(sum(x*x for x in v))
    return [x/d for x in v] if d else v


def dot(a,b):
    return sum(x*y for x,y in zip(a,b))


def cross(a,b):
    return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]


def f(sz,b=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',sz)


def draw(path, faces):
    im=Image.new('RGB',(1520,896),'#18282c')
    d=ImageDraw.Draw(im)
    paper='#f8ead2';copper='#f2bd78';low='#c1cdc4'
    def text(x,y,s,sz,b=False,c=paper,anchor=None):
        d.text((x,y),s,font=f(sz,b),fill=c,anchor=anchor)
    text(35,21,'La cisterna del flanco norte del foro',42,True)
    text(38,77,'Castillo de Sagunto · Lectura del sondeo de 1983',25,False,low)
    d.rectangle((35,132,695,708),fill='#273739')
    d.rectangle((719,132,1484,708),fill='#273739')
    text(57,151,'Planta · medidas publicadas',25,True)
    text(741,151,'Corte 3D · interior del depósito',25,True)
    xs,zs,unit=309,410,70
    pt=lambda v:(xs+v[0]*unit,zs+v[2]*unit)
    d.polygon([pt(v) for v in ring(0)],fill='#82735d',outline='#edcc98',width=3)
    d.rectangle((xs+3*unit,zs-.63*unit,xs+4.2*unit,zs+.63*unit),fill='#6b6258',outline='#d5b888',width=2)
    d.rectangle((xs+2.99*unit,zs-.15*unit,xs+4.28*unit,zs+.15*unit),fill='#68a79c')
    d.line((xs-3*unit,550,xs+3*unit,550),fill=copper,width=2)
    for x in (xs-3*unit,xs+3*unit):d.line((x,539,x,561),fill=copper,width=2)
    text(xs,558,'6,00 m',22,True,copper,'mt')
    x=71; z0=zs-WIDTH*unit/2;z1=zs+WIDTH*unit/2
    d.line((x,z0,x,z1),fill=copper,width=2)
    for z in (z0,z1):d.line((x-8,z,x+8,z),fill=copper,width=2)
    text(x+12,zs+9,'2,90 m',22,True,copper)
    text(526,454,'Muro B: 1,20 m',20,True)
    text(449,315,'Rebosadero oriental',21,True,'#a5e0d1')
    text(490,344,'30 × 34 cm',19,True,'#a5e0d1')
    d.line((539,372,565,405),fill='#a5e0d1',width=2)
    text(56,634,'Contorno redondeado y boca local aproximados.',18,False,low)

    eye=norm([.73,1.08,1.37])
    side=norm(cross([0,1,0],eye))
    up=cross(eye,side)
    def screen(v):
        q=(v[0]-.55,v[1]+1.6,v[2])
        return (1104+dot(side,q)*77,433-dot(up,q)*77)
    for vertices,col,tag in sorted(faces,key=lambda item:mean(dot(v,eye) for v in item[0])):
        a,b,c=vertices[:3]
        n=norm(cross([i-j for i,j in zip(b,a)],[i-j for i,j in zip(c,a)]))
        if dot(n,eye)<0:n=[-q for q in n]
        shade=.69+.31*max(0,dot(n,norm([.4,1,.6])))
        # Borders are not trenches or joints: show only the ends of the cut.
        d.polygon([screen(v) for v in vertices],fill=tuple(int(x*shade) for x in col))
    dx,dy=screen((-2.66,-4,1.28));X,Y=screen((-2.66,0,1.28))
    d.line((dx-13,dy,X-13,Y),fill='#f4c888',width=3)
    for x,y in ((dx-13,dy),(X-13,Y)):d.line((x-9,y,x+8,y),fill='#f4c888',width=3)
    text(dx-23,(dy+Y)/2,'4 m',22,True,copper,'rm')
    text(741,651,'Corte de lectura: sin relleno ni cubierta reconstruida.',18,False,low)
    text(35,750,'La cavidad estaba revestida de cal y arena. Un rebosadero atravesaba el muro oriental.',24,True)
    text(36,797,'El relleno y la batería posterior se explican en la ficha. La lámina no muestra un paso visitable.',19,False,low)
    text(36,831,'Fuente: Aranegui, SAGVNTVM 18 (1984), figuras 1 y 2. Volumen interpretado, sin georreferenciar.',19,False,low)
    im.save(path,quality=86,method=6)


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('image',type=Path)
    parser.add_argument('--obj',type=Path,help='optional unregistered local cutaway in metres')
    args=parser.parse_args()
    faces=geometry(True)
    draw(args.image,faces)
    if args.obj:write_obj(args.obj,faces)


if __name__=='__main__':main()
