import json,sys,numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from io import BytesIO
from PIL import Image
A,B=map(lambda p:json.load(open(p)),sys.argv[1:3])
fig,axes=plt.subplots(2,1,figsize=(11.15,7.2),height_ratios=[1,1.3]);plt.subplots_adjust(left=.1,right=.96,top=.845,bottom=.205,hspace=.6)
fig.set_facecolor('#f4f1e9')
fig.text(.1,.94,'San Fernando · La senda baja y el cierre occidental',size=19,weight='bold',color='#173038')
fig.text(.1,.901,'Suelo y barrera en la maqueta · prueba CPU',size=10,color='#3d5a5a')
colors={'mesh':'#366b73','feet':'#ae623b','paint':'#514c80'}
label={'mesh':'Terreno visible','feet':'Apoyo digital*','paint':'Firme dibujado'}
stretch=[r for r in A['rows'] if r['t']==0];outside=[r for r in A['outside'] if r['t']==0 and r['s']<0]
for k,(ax,rows) in enumerate(zip(axes,[stretch,outside+[r for r in stretch if r['s']<=7]])):
 ax.set_facecolor('#fbfaf6')
 for field in colors:
  p=[(r['s'],r[field]) for r in rows if r[field] is not None]
  ax.plot(*zip(*p),color=colors[field],linewidth=1.65 if field=='paint' else 1.25,ls='--' if field=='feet' else '-',label=label[field],zorder=4)
 for f,c in [('2009','#226946'),('2015','#867247')]:
  data=[(p['s'],p['y']) for p in B['points'] if p['flight']==f and abs(p['t'])<=.55 and (k==0 or p['s']<=7)]
  if data:ax.scatter(*zip(*data),s=(10 if k==0 else 18),edgecolors='#fbfaf6',linewidths=.3,color=c,zorder=5,label='LiDAR suelo '+f)
 blocks=[(r['s'],r['feet']) for r in rows if r['blocked']]
 if blocks: ax.scatter(*zip(*blocks),s=29,marker='x',color='#b52a31',zorder=6,label='Rechazo del eje en CPU')
 if k==0:
  ax.axvspan(0,3.54,facecolor='#e0b1ad',alpha=.38,zorder=0)
  ax.set_xlim(0,108);ax.set_title('Eje muestreado · 107,45 m de la maqueta',loc='left',size=11,color='#173038',weight='bold')
 else:
  ax.axvline(0,color='#687569',ls=':',linewidth=1.2);ax.text(.11,140.055,'Nodo OSM',size=8,va='top',color='#3d5a5a')
  ax.axvspan(1.59,2.24,facecolor='#e0b1ad',alpha=.44,zorder=0)
  ax.set_xlim(-5,7);ax.set_ylim(138.65,140.12);ax.set_title('Detalle digital del cierre · −5 m a +7 m respecto al nodo',loc='left',size=11,color='#173038',weight='bold')
 ax.grid(alpha=.22,zorder=1);ax.spines[['top','right']].set_visible(False)
 ax.set_xlabel('Distancia en el eje cartográfico (m)',size=9);ax.set_ylabel('Cota del modelo / LiDAR (m)',size=9)
 ax.tick_params(labelsize=8)
h,l=axes[0].get_legend_handles_labels()
fig.legend(h,l,ncols=3,loc='lower center',bbox_to_anchor=(.54,.06),frameon=False,prop={'size':9})
fig.text(.1,.038,'* Apoyo patrimonial/relieve; no incluye toda la navegación ni describe el acceso real.',size=8,color='#415f61')
fig.text(.1,.013,'Cartografía OSM 733408113 · LiDAR ICV 2009/2015 (CC BY) · Modelo 2d37f6c · No es un itinerario presencial.',size=8,color='#415f61')
b=BytesIO();fig.savefig(b,format='png',dpi=132);b.seek(0)
Image.open(b).convert('RGB').save(sys.argv[3],format='webp',quality=90,method=6)
