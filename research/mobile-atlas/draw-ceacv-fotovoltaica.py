from pathlib import Path
import math, json, hashlib, io, sys
from PIL import Image, ImageDraw, ImageFont
import argparse

parser=argparse.ArgumentParser()
parser.add_argument('--repo', type=Path, default=Path('.'))
parser.add_argument('--output', type=Path)
args=parser.parse_args()

# Manual control of blue panel faces only in the same 1240 × 1240 WMS crop.
# Rectangles are rounded envelopes, not module footprints or surveyed heights.
panels=[(47,308,113,318),(47,331,113,342),(47,355,113,365)]
coverage=[-0.2673,39.63065,-0.26465,39.63400]
def ll(x,y):
    lo,la,hi,top=coverage
    return lo+(x+.5)/1240*(hi-lo),top-(y+.5)/1240*(top-la)
data=json.loads((args.repo/'dist/assets/data/landscape-marjal.json').read_text(encoding='utf-8'))['sites'][0]['survey']['ceacv']
ref=(-.26713,39.63309); scale_x=111195*math.cos(math.radians(ref[1])); scale_z=111195
def meters(p):
    return ((p[0]-ref[0])*scale_x,(ref[1]-p[1])*scale_z)
outline=[meters(p) for p in data['polygon']]
garden=[meters(p) for p in data['historicGarden']['corners']]
centers=[meters(ll((l+r)/2,(t+b)/2)) for l,t,r,b in panels]
assert len(centers)==3 and all(6.6<centers[i+1][1]-centers[i][1]<7.6 for i in [0,1])

im=Image.new('RGB',(1400,800),'#f8f6ef'); d=ImageDraw.Draw(im)
dev=Path('/usr/share/fonts/truetype/dejavu')
def font(s,b=False): return ImageFont.truetype(str(dev/('DejaVuSans-Bold.ttf' if b else 'DejaVuSans.ttf')),s)
def text(x,y,t,s=24,color='#23352e',bold=False): d.text((x,y),t,font=font(s,bold),fill=color)
ink='#263b34'; teal='#25596b'; muted='#4e6256'; mint='#a5beb0'
text(55,43,'ALQUERIA DELS FRARES · CEACV',23,teal,True)
text(54,91,'Las tres filas de la planta fotovoltaica',43,ink,True)
text(55,151,'Planta de situación · norte arriba · no muestra alturas ni accesos',23,muted)
left,top=55,214
d.rounded_rectangle((left,top,877,656),radius=18,fill='#e8eee7',outline='#c6d5ca',width=2)
def mp(p): return (225+p[0]*3,355+p[1]*3)
def poly(p,fill,border):
    ps=list(map(mp,p));d.polygon(ps,fill=fill);d.line(ps+[ps[0]],fill=border,width=3)
poly(outline,'#e8c99e','#8f6849')
poly(garden,'#c7d7a7','#78864f')
for a,b,c,e in panels:
    u,v=mp(meters(ll(a,b)));x,y=mp(meters(ll(c,e)))
    d.rounded_rectangle((u,v,x,y),radius=3,fill=teal)
# Non-cartographic links for legibility only: no route nor enclosed perimeter.
text(119,281,'Planta fotovoltaica',24,teal,True)
d.line([(230,317),(228,323)],fill=teal,width=2)
g=mp((sum(x for x,z in garden)/len(garden),sum(z for x,z in garden)/len(garden)))
a=mp((sum(x for x,z in outline)/len(outline),sum(z for x,z in outline)/len(outline)))
text(577,267,'Huerto Histórico',22,'#51623f',True)
d.line([(639,305),g],fill='#78864f',width=2)
text(583,588,'Alqueria dels Frares',22,'#805d42',True)
d.line([(577,602),a],fill='#8f6849',width=2)
d.line((105,555,105,514),fill=ink,width=3)
d.polygon([(105,498),(97,517),(113,517)],fill=ink)
text(96,470,'N',20,ink,True)
d.line((84,620,144,620),fill=ink,width=2)
d.line((84,613,84,627),fill=ink,width=2)
d.line((144,613,144,627),fill=ink,width=2)
text(87,579,'20 m',20,ink,True)
d.rounded_rectangle((913,214,1345,656),radius=18,fill='#edf1e9',outline='#c6d5ca',width=2)
text(950,249,'Qué se distingue',26,teal,True)
for i,(year,lab) in enumerate([('2021','PNOA · IGN/SCNE'),('2024','PNOA · IGN/SCNE'),('2025','ICV · Generalitat Valenciana')]):
    y=307+i*65
    d.rounded_rectangle((952,y-1,1024,y+29),radius=7,fill='#d4e4dc')
    text(960,y+1,year,21,teal,True);text(1043,y+1,lab,20,ink,False)
text(952,523,'Tres filas en las tres tomas.',21,ink,True)
text(952,558,'La sombra queda fuera del esquema.',18,muted)
text(55,691,'Dibujo propio a partir de las ortofotos y de la guía del CEACV, p. 2.',23,ink,True)
text(55,734,'No indica dimensiones de los módulos, potencia, funcionamiento actual ni recorridos de visita.',21,muted)
buf=io.BytesIO();im.save(buf,format='WEBP',quality=84,method=6);out=buf.getvalue()
assert Image.open(io.BytesIO(out)).size==(1400,800) and out[8:12]==b'WEBP'
if args.output:args.output.write_bytes(out)
else: sys.stdout.buffer.write(out)
print(len(out),hashlib.sha256(out).hexdigest(),file=sys.stderr)
