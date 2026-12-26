"""Judería, visita 03. Python del sistema y la tesela original PNOA."""
import sys
sys.dont_write_bytecode=True
import json
import gzip
import numpy as np
from medidas import Survey,DATA,options
from tejados import register,divide,rule,ridge,summarize

ORIGIN=[733452.4586450735,4395581.765278566,61.02347214343027]
s=Survey(ORIGIN,'Judería y Portalet de la Sang',['733-4396'],options().tiles,
         [-230.,230.,-220.,210.],classes=(6,2,1,3))
context=json.load(gzip.open(DATA/'juderia-context.json.gz','rt',encoding='utf8'))
parts={p['id']:p for b in context['coreBuildings']for p in b['cadastralParts']}
registered=[]
def parcel(code,part):
    return parts[f'cat-{code}YJ3935H_part{part}-0']

# Native roof number, first wall index, parcel, part, height above which
# the unmeasured upper storey can change in order to meet the eaves.
config=[
    (18,  0,3557906,1,6.45), (22, 21,3557906,2,3.8),
    (42, 36,3557907,1,4.0),  (64, 45,3557907,2,5.48),
    (89, 88,3557908,2,4.5),  (100,93,3557908,3,7.11),
    (126,125,3558805,1,2.1),(130,129,3558805,2,4.2),
    (142,134,3558805,3,2.03),(163,146,3558805,4,3.18),
    (173,167,3558806,1,4.03),(183,176,3558806,2,6.1),
    (224,217,3558809,1,3.85),(248,247,3558810,2,6.0),
    (258,251,3558810,3,6.50),(295,288,3558230,2,6.03),
    (312,305,3558229,2,6.36),(358,351,3558228,3,4.65),
    (378,371,3558227,1,7.64),(399,392,3558227,3,7.0)]
shape={k:s.shape(parcel(code,part))for k,i,code,part,z in config}

# Segments digitized from the Valencia 2025 orthophoto and the direction
# changes visible in the cloud. WMS reference frame only, no imagery copied.
s.index['orthophoto']={'credit':'Institut Cartogràfic Valencià, Generalitat Valenciana, ortofoto 2025, CC BY',
 'layer':'2025PVAL0015_RGB','bbox':[733429,4395579,733456,4395596],
 'width':643,'height':405,'digitizingGridM':.042}
def trace(points):
    return np.array(points)*[.042,-.042]-s.origin[:2]+[733429.,4395596.]
a,b=divide(shape[163],trace([(372,60),(388,164),(431,370)]))
c,d=divide(a,trace([(2,89),(113,177),(166,200),(263,237),(340,261),(436,254)]),1)
e,f=divide(c,trace([(361,224),(320,350)]))
h,i=divide(e,trace([(160,160),(114,275)]))
j,k=divide(d,trace([(239,111),(195,122),(194,173),(261,178)]))
l,m=divide(shape[126],trace([(232,105),(258,118),(285,181)]))
rule(s,'caseton',j.union(l),30126,.13)
rule(s,'este',m.union(shape[130]),30130,.20)
junction={126:[('caseton',l),('este',m)],130:[('este',shape[130])],
          163:list(zip(('castell','cadera','sang1','sang2','caseton','patio'),(b,f,i,h,j,k)))}
for index,(key,g) in enumerate(junction[163]):
    if key!='caseton':
        rule(s,key,g,30163+index,.283)
ridges={183:([-.515,-.434],-6.61),295:([-.633,.245],-20.10),399:([-.210,-.621],-.922)}
for roof,start,code,part,cutoff in config:
    p=shape[roof]
    registered.append(p)
    if roof in junction:
        facets=junction[roof]
    elif roof in ridges:
        facets=ridge(s,p,'teja'+str(roof),*ridges[roof],31000+roof)
    else:
        key='h'+str(roof)
        rule(s,key,p,33000+roof)
        facets=[(key,p)]
    register(s,p,roof,facets,list(range(start,roof)),cutoff)
    s.index['roofs'][str(roof)]['parcel']=parcel(code,part)['id']

ermita=next(p for p in context['buildings'] if p['id']=='cat-3557914YJ3935H_part1-0')
coords=s.project(ermita['coordinates'])
s.frame('capilla',*coords[2:4])
s.index['frames']['capilla']['footprint']=coords.tolist()
s.band('magdalena','capilla',[-1.72,1.72,.35,2.38,8.3,9.65],3557914,parcel_margin=.05)
s.data['ermita_entera']=s.subset(s.shape(ermita))
registered.append(s.shape(ermita))

# The old number 6 is an open parcel in the recent surveys. Multiple echoes
# at party walls are not interpreted as a cover. The level at the gate is
# measured separately on the public street. Keep both sets in the record.
solar=parcel(3558808,1)
corners=s.project(solar['coordinates'])
s.frame('solar',*corners[:2])
field=s.index['frames']['solar']
field['footprint']=corners.tolist()
soil=s.all[s.all[:,3]==2,:3]
xyh=(soil-field['origin'])@np.asarray(field['basis'])
x,y=xyh[:,:2].T
s.data['solar_calle']=soil[(abs(x)<3.50)&(y<0)&(y>-2)]
for kind,label in [(6,'solar_edif'),(2,'solar_suelo'),(3,'solar_baja')]:
    s.data[label]=s.subset(s.shape(solar),.34,s.all[s.all[:,3]==kind,:3])
s.data['solar_perimetro']=s.subset(s.shape(solar))
registered.append(s.shape(solar))
summarize(s,registered,[s.shape(p)for p in parts.values()]+[s.shape(ermita)])
s.data['sin_editar']=np.vstack([s.subset(s.shape(p),.36) for p in parts.values()
                               if not any(s.shape(p).equals(g)for g in registered)])
s.data['vecindario']=s.subset(s.shape(ermita).buffer(32).difference(s.shape(ermita)).difference(
                         __import__('shapely').union_all([s.shape(p)for p in parts.values()])),.45)
s.save(options().destination,'ju03')
