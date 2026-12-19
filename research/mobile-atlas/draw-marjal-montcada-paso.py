import io,hashlib,base64,math,sys
from PIL import Image,ImageDraw,ImageFont
im=Image.new("RGB",(1400,800),'#f4f4ec'); D=ImageDraw.Draw(im)
font=lambda sz,b=False:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',sz)
def label(x,y,t,size=21,fill='#203743',bold=False):D.text((x,y),t,font=font(size,bold),fill=fill)
def frame(b):D.rounded_rectangle(b,18,fill='#fffef8',outline='#cad5cf',width=2)
label(49,26,'MARJAL DELS MOROS · OBSERVATORI DE MONTCADA',18,'#3b6d61',True)
label(47,59,'Dos estructuras en la ortofoto, un puente identificado',35,bold=True)
label(49,115,'Huella y perfiles de la maqueta  ·  estudio CPU, sin cambios de navegación ni de cota',20)
frame((44,172,740,700));frame((760,172,1356,700))
label(68,194,'01  Planta localizada',23,bold=True);label(780,194,'02  Sección de la maqueta',23,bold=True)
label(68,231,'ICV 2025 · digitalización de lectura',17);label(780,231,'Eje usado por el Simulador, de sur a norte',17)
P=[(4752.2970,6103.8223),(4754.3642,6104.6717),(4752.6486,6107.9169),(4750.6523,6106.9134)]
W=[(4739.6918,6097.0601),(4744.7743,6100.0983),(4742.2987,6103.2146),(4738.2829,6100.4480)]
T=(4754.6371,6096.0586) # approximate diagram symbol, registered in doc
netA=(4750.6,6108.6);netB=(4753.5,6103.4)
def m(p):return (120+(p[0]-4736)*24,270+(p[1]-6094)*24)
# Context lines deliberately schematic; coordinates preserve source positions.
D.polygon([m(p) for p in [(4736,6095.1),(4757,6106.3),(4757,6109.9),(4736,6098.4)]],fill='#d5e6df')
D.line([m(p) for p in [(4736,6100.6),(4755.5,6110.8)]],fill='#eee2c9',width=9)
D.polygon([m(p) for p in W],outline='#83796b',fill='#dbd3bc',width=2)
D.polygon([m(p) for p in P],outline='#427a6b',fill='#b9e2d2',width=3)
def dash(ax,ay,bx,by,color,n=9):
 for k in range(n):
  t=k/n;s=(k+.54)/n;D.line((ax+(bx-ax)*t,ay+(by-ay)*t,ax+(bx-ax)*s,ay+(by-ay)*s),fill=color,width=3)
dash(*m(netA),*m(netB),'#9d5328')
for p in (netA,netB):
 x,z=m(p);D.ellipse((x-5,z-5,x+5,z+5),fill='#9d5328')
x,z=m(T);D.rectangle((x-12,z-10,x+12,z+10),fill='#5b5e3d',outline='#273c31',width=2)
label(514,287,'Atalaya',17)
label(68,465,'Placa occidental',17);label(68,488,'(sin identificación)',15,'#655a44')
label(450,548,'Tablero mineral',17)
D.line((104,632,224,632),fill='#203743',width=3);D.line((104,626,104,639),fill='#203743',width=2);D.line((224,626,224,639),fill='#203743',width=2);label(154,646,'5 m',15)
D.rectangle((350,636,374,651),fill='#b9e2d2',outline='#427a6b',width=2);label(386,633,'Huella visible',15)
D.line((530,650,554,650),fill='#9d5328',width=3);label(565,639,'Eje OSM',15)
origin=815; ys=lambda h: 524-(h-.80)*181; xs=lambda s: origin+478*s
for val in [.8,1.0,1.2,1.4,1.6]:
 y=ys(val);D.line((origin,y,1312,y),fill='#e8ece8',width=1);label(785,y-7,str(val),12)
const=[.839,.851,.863,.887,.921,.956,.991,1.025,1.060,1.104,1.141,1.126,1.111]
D.line([(xs(i/12),ys(h)) for i,h in enumerate(const)],fill='#425949',width=4)
D.line([(xs(0),ys(1.40)),(xs(1),ys(1.47))],fill='#b36933',width=4)
D.line([(xs(0),ys(1.60)),(xs(1),ys(1.67))],fill='#2d7b87',width=4)
for x,t in ((origin,'sur'),(1270,'norte')):
 label(x,535,t,15)
for i,(c,t) in enumerate([('#2d7b87','Tablero dibujado territorial'),('#b36933','Nivel de tránsito territorial'),('#425949','Terreno dibujado clásico (sin tablero propio)')]):
 D.line((788,577+i*30,815,577+i*30),fill=c,width=3);label(827,565+i*30,t,17)
label(48,731,'Planta derivada de observaciones; no es levantamiento. Perfiles de la aplicación, no alturas reales.',17,'#485c60')
label(48,758,'Fuentes: ICV (CC BY), PNOA, cartografía OSM y fotografías de ruta de diciembre de 2021 y enero de 2022.',15,'#485c60')
out=io.BytesIO();im.save(out,'WEBP',quality=84,method=6);b=out.getvalue();print(hashlib.sha256(b).hexdigest(),len(b),file=sys.stderr);sys.stdout.buffer.write(b)
