import argparse, sys, json, math, hashlib, io
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
a=argparse.ArgumentParser()
a.add_argument('--repo',type=Path,default=Path('.'));a.add_argument('--output',type=Path)
o=a.parse_args()
j=json.loads((o.repo/'dist/assets/network/4_4.json').read_text())
ways=[223352302,223352269,223352286,223352309,223352311]
rows=[r for r in j['roads'] if r.get('osm') in ways];assert len(rows)==13
baseCenter=(4648.84030512821,4401.83707696939); photoCenter=(4649.207172997179,4399.842193955556)
delta=(photoCenter[0]-baseCenter[0],photoCenter[1]-baseCenter[1])
# Direction east, then south. Rounded scene dimensions read from the ICV crop.
island=(3.48,3.31)
anchors={
 223352269: (4644.744131668471,4398.7298635607585,.42),
 223352286: (4653.10259013006,4404.341850450262,1.10),
 223352309: (4645.2558122724295,4405.091988455504,1.83),
 223352311: (4652.199242803035,4397.813880958594,1.54)
}
im=Image.new('RGB',(1400,800),'#f8f6ef');d=ImageDraw.Draw(im)
dev=Path('/usr/share/fonts/truetype/dejavu')
def tx(x,y,v,s=24,col='#25372f',b=False):
    f=ImageFont.truetype(str(dev/('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf')),s)
    d.text((x,y),v,font=f,fill=col,stroke_width=0)
tx(51,41,'MARJAL DELS MOROS · HUERTO HISTÓRICO',23,'#345e60',True)
tx(50,87,'La corona del paseo no rodea bien la isla',45,'#25372f',True)
tx(53,150,'Comparación de planta, sin reconstruir el borde ni mover el camino',23)
C=(434,444);D=(1081,453);scale=24
for i,k in enumerate([C,D]):
    xa=55 if i==0 else 728
    d.rounded_rectangle((xa,210,xa+617,660),radius=18,fill='#edf1e9',outline='#c6d5ca',width=2)
    tx(xa+22,226,'El trazado de la maqueta' if i==0 else 'Si sólo se desplaza la corona',28,'#345e60',True)
    p=lambda m:(round(k[0]+(m[0]-baseCenter[0])*scale),round(k[1]+(m[1]-baseCenter[1])*scale))
    def path(ring,col,width):
        d.line([p(m) for m in ring],fill=col,width=width,joint='curve')
    def limit(points):
        # Keep the schematic to the four innermost arms, not an access map.
        def step(p0,p1):
            d0=math.dist(baseCenter,p0);d1=math.dist(baseCenter,p1)
            if d0<6.2 and d1>=6.2 or d1<6.2 and d0>=6.2:
                close,far=(p0,p1) if d0<d1 else (p1,p0)
                lo,hi=0,1
                for _ in range(32):
                    t=(lo+hi)/2;q=(close[0]+t*(far[0]-close[0]),close[1]+t*(far[1]-close[1]))
                    if math.dist(baseCenter,q)<7.3:lo=t
                    else:hi=t
                if math.dist(baseCenter,far)>=7.3:return [close,q]
            return None
        return [s for q,r in zip(points,points[1:]) if (s:=step(q,r))]
    px,py=p(photoCenter); rx,ry=(island[0]*scale,island[1]*scale)
    d.ellipse((px-rx,py-ry,px+rx,py+ry),fill='#b9cea6',outline='#547450',width=3)
    ring=[[ (x+(delta[0] if i else 0),z+(delta[1] if i else 0)) for x,z in r['points']]
          for r in rows if r['osm']==223352302]
    fill='#c1a47d' if i==0 else '#6592a4'
    for pts in ring:
        path(pts,fill,39)
        for q in pts:
            x,y=p(q);d.ellipse((x-19,y-19,x+19,y+19),fill=fill)
    for pts in ring:path(pts,'#967046' if i==0 else '#315b6f',2)
    for r in rows:
        if r['osm']!=223352302:
            for pts in limit(r['points']):
                path(pts,'#af9878',39)
                path(pts,'#85673e',2)
    if i==0:
        q=p(baseCenter);d.ellipse((q[0]-4,q[1]-4,q[0]+4,q[1]+4),fill='#a06138')
        q=p(photoCenter);d.ellipse((q[0]-4,q[1]-4,q[0]+4,q[1]+4),fill='#416740')
        tx(82,302,'Isla en la ortofoto',20,'#416740',True)
        d.line([(273,326),(px-52,py-15)],fill='#416740',width=2)
        tx(83,563,'Trazado OSM',21,'#85673e',True)
        tx(82,610,'El firme de la maqueta invade parte del borde.',22,'#25372f')
    else:
        for i2,(id,(x,z,val)) in enumerate(anchors.items()):
            q=p((x,z)); d.ellipse((q[0]-5,q[1]-5,q[0]+5,q[1]+5),fill='#8f4837')
            offs={223352269:(-94,-30),223352286:(22,-4),223352309:(-92,8),223352311:(25,-55)}[id]
            tx(q[0]+offs[0],q[1]+offs[1],str(f"{val:.2f}").replace('.',',')+' m',19,'#7f4030',True)
        tx(750,610,'Cuatro uniones cambian de posición.',22,'#25372f')
tx(54,701,'El centro de la isla aparece entre 1,4 y 2,0 m más al norte en tres vuelos.',25,'#25372f',True)
tx(54,748,'Cálculo sobre PNOA 2021/24, ICV 2025 y © colaboradores de OpenStreetMap. Las cifras no son un levantamiento.',19)
b=io.BytesIO();im.save(b,format='WEBP',quality=84,method=6);v=b.getvalue()
assert Image.open(io.BytesIO(v)).size==(1400,800)
if o.output:o.output.write_bytes(v)
else:sys.stdout.buffer.write(v)
print(len(v),hashlib.sha256(v).hexdigest(),file=sys.stderr)
