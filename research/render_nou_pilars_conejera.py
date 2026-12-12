from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import argparse, json, math
import numpy as np

parser=argparse.ArgumentParser(description='Genera la lámina local sobre los Nueve Pilares de Conejera.')
root=Path(__file__).resolve().parents[1]
parser.add_argument('--image',type=Path,default=root/'dist/assets/visitas/castillo/fotos/conejera-nueve-pilares-lectura.webp')
parser.add_argument('--model',type=Path,help='Ruta opcional para el modelo local y sus advertencias en JSON.')
parser.add_argument('--obj',type=Path,help='Ruta opcional para la malla de lectura, sin georreferenciar.')
args=parser.parse_args()
W,H=1440,1010
im=Image.new('RGB',(W,H),'#12272d'); d=ImageDraw.Draw(im)
font=lambda n,b=False:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',n)
big,sub,head,body,small,micro=[font(n,b) for n,b in [(40,True),(21,False),(24,True),(19,False),(16,False),(14,False)]]
cream='#f2e7d2'; faded='#bfd1ce'; gold='#dccc93'; grid='#36525b'
d.text((36,22),'Conejera · cisterna dels Nou Pilars',font=big,fill=cream)
d.text((37,80),'Planta acotada y corte 3D de lectura · los nueve apoyos y las arcadas',font=sub,fill=faded)
for p in [(28,128,678,800),(698,128,1412,800)]:d.rounded_rectangle(p,radius=16,fill='#1d3940',outline='#40575a',width=2)
d.text((53,148),'01  ·  Planta',font=head,fill=cream)
d.text((725,148),'02  ·  Vista seccionada',font=head,fill=cream)
L0,L1,w=18.56,18.72,14.52
rowz=[3.14,7.27,11.45]
rowxs=[[5.05,9.60,13.50],[4.57,9.68,13.92],[4.63,9.73,14.03]]
D=.82
def length(z): return L0+(L1-L0)*z/w
scale=25.2
o=(106,253)
def xy(x,z): return o[0]+x*scale,o[1]+z*scale
vertices=[(0,0),(L0,0),(L1,w),(0,w)]
d.polygon([xy(*p) for p in vertices],fill='#2d474b')
d.line([xy(*p) for p in vertices+[vertices[0]]],fill='#d3c7a6',width=3)
for z in rowz:d.line([xy(1.05,z),xy(length(z)-1.05,z)],fill=grid,width=1)
for row,z in enumerate(rowz):
 for col,x in enumerate(rowxs[row]):
  a=xy(x-D/2,z-D/2); b=xy(x+D/2,z+D/2)
  d.rectangle((*a,*b),fill='#c48d71',outline='#efc7a1',width=2)
  n=str(row*3+col+1); d.text((a[0]+5,a[1]+2),n,font=micro,fill='#1a2e33')
def dimension(a,b,label,at):
 d.line([a,b],fill=gold,width=2)
 if a[1]==b[1]:
  for x,y in (a,b):d.line([(x,y-6),(x,y+6)],fill=gold,width=2)
 else:
  for x,y in (a,b):d.line([(x-6,y),(x+6,y)],fill=gold,width=2)
 d.text(at,label,font=body,fill=gold)
dimension((o[0],230),(o[0]+L0*scale,230),'18,56 m',(293,201))
dimension((o[0],635),(o[0]+L1*scale,635),'18,72 m',(293,647))
dimension((82,o[1]),(82,o[1]+w*scale),'14,52 m',(48,673))
d.line([(590,263),(590,219)],fill=gold,width=2);d.polygon([(590,212),(584,222),(596,222)],fill=gold)
d.text((583,189),'N',font=body,fill=gold)
d.text((54,726),'Nueve apoyos, en tres filas. Posiciones aproximadas.',font=small,fill=faded)
d.text((54,751),'Las cotas del perímetro son las publicadas por Civera.',font=small,fill=faded)
# Isolated model in metric local coordinates, never placed beneath the terrain.
# Show two alternating lines of arches and the square piers. The roof
# skin is cut away, not a reconstruction of its plan or thickness.
surfaces=[]
def quad(a,b,c,e,color): surfaces.append((np.array([a,b,c,e],dtype=float),color))
def box(x0,y0,z0,x1,y1,z1,color):
 a=(x0,y0,z0);b=(x1,y0,z0);c=(x1,y0,z1);e=(x0,y0,z1)
 A=(x0,y1,z0);B=(x1,y1,z0);C=(x1,y1,z1);E=(x0,y1,z1)
 for t in ((A,E,C,B),(a,b,B,A),(b,c,C,B),(c,e,E,C),(e,a,A,E)):quad(*t,color)
base=(111,114,105); brick=(170,112,83); ash=(151,142,117)
quad((0,0,0),(0,0,w),(L1,0,w),(L0,0,0),base)
for j,(z,xgroup) in enumerate(zip(rowz,rowxs)):
 for n,x in enumerate(xgroup):
  tone=tuple(c+4*((j+n)%3-1) for c in ash)
  box(x-D/2,0,z-D/2,x+D/2,2.24,z+D/2,tone)
  box(x-D/2-.025,2.16,z-D/2-.025,x+D/2+.025,2.33,z+D/2+.025,brick)
def arch(x0,x1,z,depth=.57,crown=3.27):
 x=(x0+x1)/2;r=(x1-x0)/2;spring=2.24;ht=crown-spring;thick=.23
 def at(a,small,side):
  dr=0 if small else thick
  return (x+math.cos(a)*(r+dr),spring+math.sin(a)*(ht+dr),z+side*depth/2)
 for j in range(24):
  a=j*math.pi/24;b=(j+1)*math.pi/24
  tone=tuple(c+round(8*math.sin(1+j*.73)) for c in brick)
  for s in (-1,1):quad(at(a,1,s),at(b,1,s),at(b,0,s),at(a,0,s),tone)
  for k in (0,1):quad(at(a,k,-1),at(a,k,1),at(b,k,1),at(b,k,-1),tone)
for i in [0,1]:
 for j in [0,1]:
  arch(rowxs[i][j]+D/2,rowxs[i][j+1]-D/2,rowz[i])
# Axis-aligned side faces present as reading only; corner panel, no access.
box(-.16,0,0,.0,.35,w,base);box(0,0,-.16,L0,.35,0,base)
Az=np.array([.78,.57,.99]);Az/=np.linalg.norm(Az)
right=np.cross(np.array([0.,1.,0.]),Az);right/=np.linalg.norm(right)
vertical=np.cross(Az,right)
light=np.array([-.65,.80,.52]);light/=np.linalg.norm(light)
centre=np.array([9.3,.8,7.0]); ss=25.2
def ax(p):
 dd=np.array(p)-centre;return (1054+ss*dd.dot(right),445-ss*dd.dot(vertical))
for points, color in [surfaces[0],*sorted(surfaces[1:],key=lambda el:el[0].mean(axis=0).dot(Az))]:
 v=np.cross(points[1]-points[0],points[2]-points[0]); n=v/max(np.linalg.norm(v),1e-8)
 tone=.84+.19*abs(n.dot(light))
 rgb=tuple(round(c*tone) for c in color)
 ps=[ax(p) for p in points];d.polygon(ps,fill=rgb,outline=tuple(round(.97*x) for x in rgb))
d.text((725,676),'3,27 m en las arcadas',font=body,fill=gold)
d.text((725,706),'4,45 m en las galerías',font=body,fill=gold)
d.text((725,747),'La cubierta se omite para dejar a la vista los apoyos.',font=small,fill=faded)
d.text((725,772),'La forma de los arcos dibujados es interpretativa.',font=small,fill=faded)
d.line([(36,828),(1401,828)],fill='#57706c',width=1)
d.text((37,849),'Fuente: Manuel Civera i Gómez, Arse 41 (2007), pp. 173, 174 y 177.',font=body,fill=faded)
d.text((37,886),'La publicación atribuye los refuerzos visibles de ladrillo a la reforma del siglo XV.',font=body,fill=cream)
d.text((37,925),'Esquema separado del terreno: no sitúa bocas, no indica la cota exterior y no muestra un acceso.',font=small,fill=gold)
args.image.parent.mkdir(parents=True,exist_ok=True)
im.save(args.image,quality=86,method=6)
# Compact, local model source and repeatable projection inputs.
m={'citation':'Manuel Civera i Gómez, Arse 41 (2007), pp. 173, 174 y 177',
 'orientation':'local plan north at z=0; not georeferenced',
 'interiorMetres':{'northLength':L0,'southLength':L1,'width':w,'arcadeHeight':3.27,'galleryHeight':4.45},
 'supportCentresApproximate':[[x,z] for group,z in zip(rowxs,rowz) for x in group],
 'supportWidthExample':D,'roofModelled':False,'accessModelled':False,'terrainCut':False}
if args.model:
 args.model.parent.mkdir(parents=True,exist_ok=True)
 args.model.write_text(json.dumps(m,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
if args.obj:
 args.obj.parent.mkdir(parents=True,exist_ok=True)
 lines=['# Lectura esquemática de los Nueve Pilares. Metros locales, Y arriba; no georreferenciado.',
        '# No edificacion completa, acceso, cubierta ni relieve.', 'o nou_pilars_lectura']
 for i,(surface,_) in enumerate(surfaces):
  lines.extend('v '+' '.join(f'{v:.5f}' for v in point) for point in surface)
  base=4*i+1
  lines.append(f'f {base} {base+1} {base+2} {base+3}')
 args.obj.write_text('\n'.join(lines)+'\n',encoding='utf-8')
assert len(m['supportCentresApproximate'])==9 and all(0<x<length(z) and 0<z<w for x,z in m['supportCentresApproximate'])
