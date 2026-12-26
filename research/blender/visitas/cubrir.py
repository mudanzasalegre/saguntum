"""Faldones, petos, vuelos y adaptación de coronaciones al LiDAR.

Este módulo se importa sólo desde Blender. Mantiene el índice nativo de cada
material. Ninguna cara se comparte con los suelos o las instancias de calle.
"""
import math
import numpy as np
from estudio import Frame,triangles_in_frame,emit_triangles
from taller import coords

def tint(v):
    return (v,v,v,1.)

def truncate(poly,dist,side,keep):
    out=[]
    for i,q in enumerate(poly):
        p=poly[i-1]
        a=(p@dist-side)*keep
        b=(q@dist-side)*keep
        if a*b<0:
            out.append(p+(q-p)*(a/(a-b)))
        if b>=0:out.append(q)
    return out

def tile_skin(mm,tri,z,slot,along,step=.202,raise_m=.052,base=-.027):
    """Clip a continuous relief to one triangle. Rows run down the fall line."""
    direction=np.array(along)/np.linalg.norm(along)
    w=direction[::-1]*[1,-1]
    across=tri@w
    start=math.floor(across.min()/step)-1
    end=math.ceil(across.max()/step)+1
    pattern=[(-.5,0),(-.28,.07),(-.2,.60),(0,1),(.2,.60),(.28,.07),(.5,0)]
    for j in range(start,end):
        for (u,p),(v,q) in zip(pattern,pattern[1:]):
            a,b=(j+u)*step,(j+v)*step
            if across.max()<=a or across.min()>=b:continue
            region=truncate(truncate(tri,w,a,1),w,b,-1)
            if len(region)<3:continue
            verts=[(*t,z(*t)+base+raise_m*(p+(q-p)*(t@w-a)/(b-a)))for t in region]
            tone=.91+.045*math.cos(j*2.7)+.035*(p+q)
            mm.face(verts,(0,0,1),slot,tint(tone))

def fascia_edges(pieces):
    # Split the outline at the neighbours' endpoints before matching edges.
    pts=np.unique(np.vstack([r for s in pieces for r in s['boundary']]).round(7),axis=0)
    edges={}
    for i,patch in enumerate(pieces):
        for ring in patch['boundary']:
            for a,b in zip(np.array(ring[:-1]),np.array(ring[1:])):
                e=b-a
                length=np.linalg.norm(e)
                if length<1.e-5:continue
                q=e/length
                d=(pts-a)@q
                keep=(d>.00001)&(d<length-.00001)&(abs((pts-a)@[-q[1],q[0]])<1.e-5)
                distances=[0.,*np.sort(d[keep]),length]
                for s,t in zip(distances,distances[1:]):
                    if t-s<.00001:continue
                    p,r=a+q*s,a+q*t
                    key=tuple(sorted([tuple(p.round(5)),tuple(r.round(5))]))
                    edges.setdefault(key,[]).append((i,p,r))
    return edges.values()

def apply(study,roof,rec):
    f=Frame()
    g=study.ob(roof)
    tiled=g.get('materialKind')=='tiles'
    assert g.get('materialKind') in ('tiles','terrace')
    assert all(study.ob(k).get('source_native_index')==k for k in rec['walls'])
    source_min=coords(study.ob(roof+1).data)[:,2].min()
    anchor=rec['anchorM']
    outline=rec['surfaces']
    functions=[study.plane(r['key'])for r in outline]
    all_z=[fn(x,y) for part,fn in zip(outline,functions) for ring in part['boundary'] for x,y in ring]
    top=float(min(all_z)-.118)
    assert source_min>anchor+.21 and top>anchor+.24,(roof,source_min,anchor,top)
    # Anchor doorways, basements and lower window lights in their original
    # position. If the upper wall grows, translate the original cornice.
    delta=top-float(source_min)
    end=float(source_min)-(min(.20,(float(source_min)-anchor)/2) if delta>0 else .015)
    for k in rec['walls']:
        ob=study.ob(k)
        assert not ob.get('reference_only')
        if ob.get('materialKind')=='shadow':continue
        tri=triangles_in_frame(ob,f)
        h=tri[:,:,2]
        if h.max()<=anchor:continue
        weights=np.clip((h-anchor)/(end-anchor),0,1)
        h+=weights*delta
        surface=study.native_layer(f,k)
        emit_triangles(surface,tri)
        study.replace(k,surface,f'Encuentro con cubierta {roof}. Cotas inferiores a {anchor:.2f} m sin variar.')
    deck=study.native_layer(f,roof)
    walls=study.native_layer(f,roof+1)
    timber=study.native_layer(f,roof+2) if tiled else None
    drops=[]
    for face,fn in zip(outline,functions):
        coeff=study.fits[face['key']]['coefficients']
        textured=tiled and np.linalg.norm(coeff[:2])>.125
        drops.append(-.027 if textured else 0.)
        for raw in face['triangles']:
            u=np.array(raw)
            if textured:
                tile_skin(deck,u,fn,0,coeff[:2])
            else:
                deck.face([(*t,fn(*t))for t in u],(0,0,1))
    # Vertical closures only where there is an actual step in the covering.
    for edges in fascia_edges(outline):
        assert len(edges)in (1,2)
        idx,p,q=edges[0]
        normal=(q[1]-p[1],p[0]-q[0],0.)
        def level(k,t):
            return functions[k](*t)+drops[k]
        a,b=level(idx,p),level(idx,q)
        if len(edges)==2:
            other=edges[1][0]
            c,d=level(other,p),level(other,q)
            if max(abs(a-c),abs(b-d))<.0002:continue
            def step(i,j,g,h):
                # If two planes cross, treat the sides independently.
                if (g-i)*(h-j)<0:
                    t=(g-i)/((g-i)-(h-j))
                    v=p+(q-p)*t
                    m=(*v,i+(j-i)*t)
                    walls.face([(*p,i),(*p,g),m],np.sign(i-g)*np.asarray(normal))
                    walls.face([(*q,j),(*q,h),m],np.sign(j-h)*np.asarray(normal))
                else:
                    walls.face([(*p,i),(*p,g),(*q,h),(*q,j)],
                               np.sign((i+j)-(g+h))*np.asarray(normal))
            step(a,b,c,d)
            continue
        walls.face([(*p,top),(*q,top),(*q,b),(*p,a)],normal)
        if tiled:
            n=np.array(normal[:2])
            n*=.039/np.linalg.norm(n)
            r,s=p+n,q+n
            timber.face([(*r,a-.078),(*s,b-.078),(*s,b),(*r,a)],normal,0,tint(.82))
            timber.face([(*p,a),(*q,b),(*s,b),(*r,a)],(0,0,1),0,tint(.82))
            timber.face([(*p,a-.078),(*q,b-.078),(*s,b-.078),(*r,a-.078)],(0,0,-1),0,tint(.77))
            for v,w,h,norm in [(p,r,a,p-q),(q,s,b,q-p)]:
                timber.face([(*v,h),(*w,h),(*w,h-.078),(*v,h-.078)],(*norm,0),0,tint(.82))
        elif abs(a-b)<.35:
            # Thin edge on existing terraces. Never put a parapet across a ridge.
            n=np.array(normal[:2])
            n*=.044/np.linalg.norm(n)
            r,s=p+n,q+n
            walls.face([(*r,a-.071),(*s,b-.071),(*s,b+.033),(*r,a+.033)],normal)
            walls.face([(*p,a+.033),(*q,b+.033),(*s,b+.033),(*r,a+.033)],(0,0,1))
            walls.face([(*p,a),(*p,a+.033),(*q,b+.033),(*q,b)],-np.asarray(normal))
            walls.face([(*p,a-.071),(*q,b-.071),(*s,b-.071),(*r,a-.071)],(0,0,-1))
    study.replace(roof,deck,'Cubierta con '+str(len(outline))+' superficies medidas en planta.')
    study.replace(roof+1,walls,'Cierres de los faldones, escalones y petos sobre el cuerpo '+str(roof)+'.')
    if tiled:
        study.replace(roof+2,timber,'Borde de alero en la cota corregida del lote '+str(roof)+'.')
    return dict(minimumM=float(min(all_z)),maximumM=float(max(all_z)),originalCorniceM=float(source_min),
                newCorniceM=top,anchorM=anchor,transferFactor=(top-anchor)/(float(source_min)-anchor))
