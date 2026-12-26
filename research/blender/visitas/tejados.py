"""Faldones por huella y sección, en el sistema métrico de una visita.

Sólo Python del sistema. Los recortes se definen en planta y la partición de
reserva se realiza ANTES de ajustar la altura de cada faldón. Las áreas y las
líneas de rotura son interpretaciones de la ortofoto y de la nube disponible.
"""
import numpy as np
import shapely
from shapely.ops import split
from shapely.geometry import LineString,Polygon
from medidas import fit

def divide(polygon,path,axis=0):
    chunks=split(polygon,LineString(path))
    assert len(chunks.geoms)==2,(len(chunks.geoms),path)
    return sorted(chunks.geoms,key=lambda g:g.centroid.coords[0][axis])

def rule(survey,key,shape,seed,margin=.36,slope=True):
    points=survey.subset(shape,margin)
    axes=(0,1) if slope else ()
    datum=fit(points,axes,seed)
    datum.update(frame='visit',parcelMarginM=margin)
    survey.index['fits'][key]=datum
    survey.data[key]=points
    return datum['coefficients']

def ridge(survey,shape,name,axis,offset,seed,margin=.31):
    # First segment the two populations in plan. Intersect the actual
    # fitted planes to obtain the break line used to build the geometry.
    normal=np.asarray(axis,dtype=float)
    def line(n,c):
        mid=-c*n/(n@n)
        t=np.array([-n[1],n[0]])*250/np.linalg.norm(n)
        return mid-t,mid+t
    names=(name+'a',name+'b')
    pa,pb=divide(shape,line(normal,offset))
    left=np.array(rule(survey,names[0],pa,seed,margin))
    right=np.array(rule(survey,names[1],pb,seed+1,margin))
    a,b,c=left-right
    pa,pb=divide(shape,line(np.array([a,b]),c))
    return [(names[0],pa),(names[1],pb)]

def polygon_mesh(shape):
    polygon=shapely.orient_polygons(shape)
    assert polygon.is_valid and polygon.geom_type=='Polygon'
    sides=[np.asarray(r.coords).tolist()for r in [polygon.exterior,*polygon.interiors]]
    mesh=shapely.constrained_delaunay_triangles(polygon)
    assert abs(sum(t.area for t in mesh.geoms)-polygon.area)<1.e-6
    faces=[np.asarray(t.exterior.coords)[:3].tolist()for t in mesh.geoms]
    return dict(boundary=sides,triangles=faces)

def register(survey,shape,roof,patches,items,threshold,margin=.36):
    """items contains the wall and detail indices of this exact native part."""
    outline=shapely.union_all([g for name,g in patches])
    assert outline.symmetric_difference(shape).area<1.e-6,(roof,outline.area,shape.area)
    assert abs(sum(g.area for name,g in patches)-shape.area)<1.e-6
    survey.index.setdefault('roofs',{})[str(roof)]=dict(
        surfaces=[dict(key=name,**polygon_mesh(g))for name,g in patches],
        walls=items,anchorM=threshold,areaM2=shape.area)
    survey.data['zone'+str(roof)]=survey.subset(shape,margin)

def summarize(survey,collection,context,margin=.36):
    """A full untrimmed control complements anonymized groups of reserved rays."""
    f=survey.index['fits']
    survey.data['fitted']=np.unique(np.vstack([survey.data[k]for k in f]),axis=0)
    survey.data['held']=np.unique(np.vstack([survey.data[k][v['testIndices']] for k,v in f.items()]),axis=0)
    survey.data['registered']=np.unique(np.vstack([survey.subset(s,margin)for s in collection]),axis=0)
    survey.data['context']=np.unique(np.vstack([survey.subset(s,margin)for s in context]),axis=0)
