"""Visit 02. Public returns over the western arcade and inner roof profiles."""
import sys
sys.dont_write_bytecode=True
import numpy as np
from medidas import Survey,read,DATA,options

ORIGIN=[733394.3300882475,4395718.534713198,51.873264340078464]
if __name__=='__main__':
    args=options()
    s=Survey(ORIGIN,'02 · Plaça Major. Cubiertas del frente occidental y vuelo del mirador.',
             ['733-4396'],args.tiles,[-105,90,-110,90])
    rows=read(DATA/'plaza-mayor-context.json')
    core={r['id']:r for r in rows['coreBuildings']}
    controls=[]
    for j,key in enumerate(['844866517','844866518']):
        label=str(13+j)
        item=core[key]
        assert item['cadastralParentIds']==[['3459615YJ3935G'],['3459614YJ3935G']][j]
        x=s.project(item['coordinates'])
        s.frame(label,*x[:2])
        poly=s.shape(item)
        s.index['frames'][label].update(osm=key,cadastral=item['cadastralParentIds'][0],
                                     footprint=x.tolist(),areaM2=float(poly.area))
        s.data['building'+label]=s.subset(poly,.5)
        s.data['whole'+label]=s.subset(poly,0)
        controls.append(s.data['building'+label])
    s.data['both']=np.vstack(controls)
    b12=core['844866516']
    assert b12['cadastralParentIds']==['3459616YJ3935G']
    s.index['frames']['12']={**s.index['frames']['13'],'osm':b12['id'],'cadastral':b12['cadastralParentIds'][0],
        'footprint':s.project(b12['coordinates']).tolist(),'areaM2':float(s.shape(b12).area),
        'width':float(np.linalg.norm(np.diff(s.project(b12['coordinates'])[:2],axis=0)))}
    s.data['building12']=s.subset(s.shape(b12),.5)
    s.data['whole12']=s.subset(s.shape(b12),0.)
    s.data['westAll']=np.vstack([s.data['both'],s.data['building12']])
    s.data['context']=np.vstack([s.subset(s.shape(r),.5)for r in rows['buildings']])
    for label,key,i in [('15','844866519',0),('16','core-3459612YJ3935G',4),
                        ('17','core-3459611YJ3935H',4)]:
        item=core[key]
        x=s.project(item['coordinates'])
        s.frame(label,*x[i:i+2])
        s.data['building'+label]=s.subset(s.shape(item),.5)
        s.data['whole'+label]=s.subset(s.shape(item),0)
        s.index['frames'][label].update(osm=key if key.isnumeric() else None,
                                       cadastral=item['cadastralParentIds'][0],
                                       footprint=x.tolist(),areaM2=float(s.shape(item).area))
    s.data['westAll']=np.vstack([s.data['building'+str(i)]for i in range(12,18)])
    s.data['westWhole']=np.vstack([s.data['whole'+str(i)]for i in range(12,18)])
    s.data['otherFronts']=np.vstack([s.subset(s.shape(r),.5)for k,r in core.items()
                                  if k not in ('844866516','844866517','844866518','844866519',
                                               'core-3459612YJ3935G','core-3459611YJ3935H')])
    s.band('roof13','13',[-2.08,1.77,-6.91,-1.05,11,11.93],23013)
    s.band('eaves13','13',[-3.0,2.2,.065,1.08,10.80,11.7],23014)
    s.band('roof14','14',[-2.15,1.65,-5.15,.42,9.3,11.6],23015)
    s.band('rear14','14',[-2.04,1.56,-7.72,-5.65,9.78,10.19],23016)
    s.band('high13','13',[-5.30,-1.42,-8.60,-3.30,13.00,14.46],23017)
    s.band('terrace12','12',[-7.30,-4.96,-6.40,-1.10,10.20,10.59],23018)
    s.band('high12','12',[-8.28,-5.15,-10.61,-6.57,12.80,13.05],23019)
    s.band('inner12','12',[-9.35,-5.58,-21.64,-11.27,10.18,10.70],23020,parcel_margin=.5)
    s.band('rear12','12',[-3.72,-.34,-22.96,-18.48,12.53,13.09],23021)
    s.band('inner14','14',[-2.15,.06,-11.72,-8.42,10.05,11.75],23022)
    s.band('upper14','14',[.67,3.8,-15.60,-12.24,12.4,12.96],23023)
    s.band('end14','14',[-1.85,3.6,-20.3,-17,9.9,11.6],23024)
    s.band('low14','14',[.37,4.02,-23.07,-21.65,3.60,3.86],23025)
    s.band('lower14','14',[-1.97,-.42,-14.80,-12.94,9.21,9.55],23026)
    s.band('balcony15','15',[-3.72,3.72,-2.98,-1.23,12.33,13.07],23027)
    s.band('roof15','15',[-1.6,2.4,-23.21,-4.,15.67,16.18],23028,parcel_margin=.5)
    s.band('first15','15',[.95,2.89,-10.10,-6.28,18.18,18.54],23029)
    s.band('second15','15',[.88,2.98,-13.80,-10.69,18.65,19.36],23030)
    s.band('rear15','15',[-6.52,-.96,-27.72,-26.30,17.92,18.6],23031)
    s.band('roof16','16',[-1.85,1.66,-4.75,-.53,11.44,13.38],23032)
    s.band('ridge16','16',[-1.78,1.73,-7.72,-5.32,12.12,13.19],23033)
    s.band('rear16','16',[-1.78,1.73,-9.71,-8.35,9.10,9.84],23034)
    s.band('roof17','17',[-1.08,.72,-2.69,-.61,11.26,12.51],23035)
    s.band('inner17','17',[-1.03,.96,-8.73,-3.64,11.45,12.21],23036)
    s.index['scope']='LiDAR-PNOA clase 6, retornos únicos, sin solapes, puntos sintéticos o retenidos. Margen interior por cuerpo 0,50 m, salvo whole. Frentes según el contexto nativo.'
    s.save(args.destination,'pm02')
