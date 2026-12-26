"""Visit 02. Refit the west eaves and model the three documented facades.

blender -b --factory-startup --disable-autoexec SOURCE.blend --python-exit-code 1
-P plaza_mayor.py -- WORKING_DIRECTORY DESTINATION.blend [--test].
"""
from pathlib import Path
import math
import sys
import bpy
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa
from estudio import Study,Frame,cut,triangles_in_frame,emit_triangles,triangle_data
study=Study('pm02','plaza-mayor','d0b97af7b41ec0ca24b550c80456a3574d5f3d2d67c570c9d278e8b7f8407a8b',
            '04 · Plaça Major · galerías del 12 al Almudín')
f13,f14=study.frames['13'],study.frames['14']
assert study.ob(250).hide_render
assert all(study.ob(k).get('saguntum_from') for k in (235,236,249,251,268,269,272,283,284,290,291,293,294,295,296,298,299))
def tint(v):
    return (v,v,v,1.)

# Surveyed profiles are evaluated along the same local planes as the returns.
# The tile relief and all faces beyond the seams are carried over from source.
def edges(label,depth):
    contour=np.array(study.reference['frames'][label]['footprint'])
    f=study.frames[label]
    xy=f.local(np.column_stack((contour,np.zeros(len(contour)))))[:,:2]
    xs=[]
    for p,q in zip(xy,xy[1:]):
        if min(p[1],q[1])<=-depth<max(p[1],q[1]):
            xs.append(p[0]+(q[0]-p[0])*(-depth-p[1])/(q[1]-p[1]))
    assert len(xs)>=2,(label,depth,xs)
    return min(xs),max(xs)

def rear14(tiles,facing,pitch,ridge,base):
    # The historic cadastral plan marks the open end. The low inner
    # surface is visible from the air. Its use cannot be inferred here.
    shade=triangles_in_frame(study.ob(65),f14)[-12:]
    assert np.ptp(shade[:,:,2])<.001
    def piece(src,limits):
        x1,x2,d1,d2=limits
        _,src=cut(src,1,-d2)
        src,_=cut(src,1,-d1)
        if x1 is not None:_,src=cut(src,0,x1)
        if x2 is not None:src,_=cut(src,0,x2)
        return src
    if tiles is not None:
        src=triangles_in_frame(study.ob(80),f14)
        for limits,key in [((None,.42,7.95,12.35),'inner14'),((None,None,16.33,21.32),'end14')]:
            t=piece(src,limits).copy()
            x,y,z=t[:,:,:3].transpose(2,0,1)
            depth=np.minimum(-y,2.*ridge+y)
            t[:,:,2]+=study.plane(key)(x,y)-.031-(base+pitch*depth)
            emit_triangles(tiles,t)
        return
    flat=f14.surface(qa.solid('02 · Terraza de mortero rosado',(.484,.309,.242),.908),
                     qa.solid('02 · Cubierta clara del 14',(.55,.475,.375),.92),
                     qa.solid('02 · Acabado de la cota baja del 14',(.249,.203,.166),.88))
    def plate(limits,fn,lo,slot=None):
        footprint=piece(shade,limits)
        rim={}
        for tri in footprint:
            poly=tri[:,:2]
            if slot is not None:
                flat.face([(*p,fn(*p))for p in poly],(0,0,1),slot)
            for a,b in zip(poly,np.roll(poly,-1,axis=0)):
                k=tuple(sorted((tuple(np.round(a,4)),tuple(np.round(b,4)))))
                if k in rim:del rim[k]
                else:rim[k]=(a,b,(a+b)*.5-poly.mean(0))
        for a,b,n in rim.values():
            if np.linalg.norm(b-a)<.00001:continue
            facing.face([(*a,lo),(*b,lo),(*b,fn(*b)),(*a,fn(*a))],(*n,0))
    inner=study.plane('inner14')
    last=study.plane('end14')
    h=study.plane('upper14')
    plate((None,.42,7.95,12.35),lambda x,y:inner(x,y)-.030,9.12)
    plate((.42,None,7.95,12.08),lambda x,y:9.994-.005*x-.003*y,9.12,1)
    plate((.42,None,12.08,16.33),h,9.13,0)
    plate((None,.42,12.35,15.48),study.plane('lower14'),9.168,1)
    plate((None,.42,15.48,16.33),lambda x,y:10.47+(-y-15.91)*1.13,9.135,1)
    plate((None,None,16.33,21.32),lambda x,y:last(x,y)-.031,9.14)
    plate((None,None,21.32,25.),study.plane('low14'),3.59,2)
    facing.box((.10,-21.327,3.575),(4.55,-21.049,9.18))
    # Narrow lime coping around the higher central terrace.
    for a,b,c,d in [(.42,.51,-16.32,-12.083),(.51,4.59,-12.18,-12.083),
                    (4.51,4.595,-16.32,-12.18),(.51,4.51,-16.32,-16.222)]:
        facing.prism([(a,c),(b,c),(b,d),(a,d)],lambda x,y:h(x,y)-.07,lambda x,y:h(x,y)+.095)
    study.add(flat,'02 · 14 · Terrazas interiores y cota baja de fondo',80)

def truncate14(k,keep=None):
    tri=triangles_in_frame(study.ob(k),f14)
    if keep is None:keep=np.arange(len(tri))
    keep=np.asarray(keep)
    aft=tri[keep,:,1].min(1)<-21.32
    mesh=study.native_layer(f14,k,keep[~aft])
    tail,orig=cut(tri[keep[aft]],1,-21.32)
    emit_triangles(mesh,orig)
    tail[:,:,2]-=5.615*np.clip((tail[:,:,2]-2.95)/6.36,0,1)
    emit_triangles(mesh,tail)
    return mesh

def roof(label,k,stop,breaks,offset):
    f=study.frames[label]
    top=study.plane('roof'+label)
    gable=f.local(qa.coords(study.ob(k+1).data))
    ridge=-gable[:,1].min()*.5
    base=gable[:,2].min()
    pitch=(gable[:,2].max()-base)/ridge
    print('native roof',label,base,pitch,ridge)
    for idx in (k,k+1):
        ob=study.ob(idx)
        alltri=triangles_in_frame(ob,f)
        keep=alltri[:,:,1].max(1)<-stop if label=='13' else np.zeros(len(alltri),dtype=bool)
        mm=study.native_layer(f,idx,keep)
        old,tri=cut(alltri[~keep],1,-stop)
        if label=='13' and len(old):emit_triangles(mm,old)
        slices=[]
        for d in breaks:
            piece,tri=cut(tri,1,-d)
            slices.append(piece)
        slices.append(tri)
        active=0
        for t in slices:
            if not len(t):continue
            x,y,z=t[:,:,:3].transpose(2,0,1)
            depth=np.maximum(0,-y)
            if label=='14' and depth.mean()>5.25:
                continue
            plain=base+pitch*depth
            weight=np.minimum(1.,depth/(.93 if label=='13' else .32))
            if label=='13':
                weight*=np.clip((stop-depth)/(stop-6.94),0,1)
            delta=(top(x,y)-offset-plain)*weight
            if idx==k+1:
                delta*=np.clip((z-base)/np.maximum(.00001,plain-base),0,1)
            t[:,:,2]+=delta
            emit_triangles(mm,t)
            active+=len(t)
        if label=='14':
            rear14(mm if idx==k else None,mm if idx==k+1 else None,pitch,ridge,base)
            hinter=study.plane('rear14')
            # The change of roof is between two returns at 5.18 and 5.62 m.
            l,r=edges(label,5.25)
            ll,rr=edges(label,stop)
            corners=[(l,-5.25),(r,-5.25),(rr,-stop),(ll,-stop)]
            level=[(x,y,hinter(x,y))for x,y in corners]
            if idx==k+1:
                for i,j,sign in [(1,2,1),(3,0,-1)]:
                    a,b=level[i],level[j]
                    mm.face([a,b,(*b[:2],base),(*a[:2],base)],(sign,0,0))
                mm.face([level[0],level[1],(r,-5.25,top(r,-5.25)-offset),(l,-5.25,top(l,-5.25)-offset)],(0,-1,0))

            else:
                slab=f.surface(qa.solid('02 · Terraza de mortero gris cálido',(.39,.335,.268),.92))
                slab.face(level,(0,0,1))
                study.add(slab,'02 · 14 · Terraza baja tras la cubierta',k)
        study.replace(idx,mm,'Cotas del 13 sin alterar la vertiente de fondo.' if label=='13' else 'Tres faldones y medianeras del 14 ajustados a los retornos de 2023.')
        study.report.setdefault('cut',{})[str(idx)]=dict(sourceFaces=len(alltri),retained=int(keep.sum()),
                                                        cutPieces=int(active),depth=float(stop),pitch=float(pitch))

roof('13',62,7.76,[6.94,.93],.031)
roof('14',80,7.95,[5.25,.32],.031)

# The eave of the oriel has a steeper slope than the main roof.
clay=[qa.solid('02 · Teja curva '+str(i),c,.86)for i,c in enumerate([
    (.344,.167,.093),(.422,.217,.13),(.449,.228,.120),(.374,.184,.101),(.433,.212,.123)])]
wood=qa.solid('02 · Canto de madera bajo teja',(.132,.066,.029),.86)
stone=qa.solid('02 · Revoco de cal en blanco cálido',(.847,.831,.794),.92)
white=qa.solid('02 · Perfil de cal claro',(.928,.911,.868),.86)
pale=qa.solid('02 · Entrecalles en gris perla',(.555,.564,.557),.91)
slat=qa.solid('02 · Persianas de madera tostada',(.25,.095,.039),.69)
slat2=qa.solid('02 · Persiana plegada',(.153,.056,.021),.78)
iron=qa.solid('02 · Hierro pavonado',(.034,.032,.029),.63)
deep=qa.solid('02 · Sombra del respiradero',(.043,.034,.027),.94)

def eaves(f,key,limits,owner,title):
    top=study.plane(key)
    x0,x1,y0,y1=limits
    m=f.surface(*clay,wood)
    n=round((x1-x0)/.198)
    dx=(x1-x0)/n
    corners=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)]
    m.prism(corners,lambda x,y:top(x,y)-.157,lambda x,y:top(x,y)-.039,5)
    # Continuous barrel courses. Each tile has a rounded lip and a closed end.
    rows=round((y1-y0)/.395)
    for i in range(n):
        center=x0+(i+.5)*dx
        for j in range(rows):
            a=y0+j*(y1-y0)/rows
            b=y0+(j+1)*(y1-y0)/rows
            def arc(y,off):
                return [(center+dx*.489*q,y,top(center+dx*.489*q,y)-.046+off+.079*math.sqrt(max(0,1-q*q)))
                        for q in np.linspace(-1,1,7)]
            first,last=arc(a,0),arc(b,.007)
            slot=(3*i+2*j+(i//3))%5
            for k in range(6):
                m.face([first[k],first[k+1],last[k+1],last[k]],(0,0,1),slot)
            if j==0:m.face(first,(0,-1,0),slot)
            m.face(last,(0,1,0),slot)
    study.add(m,title,owner)

eaves(f13,'eaves13',(-2.885,2.60,-.455,1.10),62,'02 · 13 · Tejaroz del mirador')
eaves(f14,'roof14',(-2.684,2.64,-.33,.396),80,'02 · 14 · Vierteaguas de teja')

# No central column is added. The native upper two axes and the single lower
# span belong to separate storeys. The new box projects above the covered walk.
oriel=f13.surface(stone,white,pale,deep)
shade=f13.surface(slat,slat2)
glass=study.native_layer(f13,49)
joinery=study.native_layer(f13,50)
railing=study.native_layer(f13,52)
strings=study.native_layer(f13,51,slice(240,None))
left,right,front=-2.565,2.38,.925
mid=(left+right)*.5
levels=[(4.43,6.57),(7.88,9.96)]
lights=[]
def facade(xy,axis,normal,full,axes,width,vents):
    X=np.array([*axis,0.])
    Y=np.array([*normal,0.])
    Z=np.array([0.,0.,1.])
    origin=np.array([*xy,0.])
    def p(x,y,h):
        return origin+X*x+Y*y+Z*h
    def box(mm,x,y,z,w,d,h,slot=0):
        delta=(abs(X)*w+abs(Y)*d+Z*h)
        mm.bar(p(x,y,z),delta,slot)
    def rect(mm,a,b,h0,h1,d=0.,slot=0):
        if b-a>1e-5 and h1-h0>1e-5:
            mm.face([p(a,d,h0),p(b,d,h0),p(b,d,h1),p(a,d,h1)],Y,slot)
    def hole(a,b,h0,h1,depth):
        for x,s in ((a,1),(b,-1)):
            oriel.face([p(x,0,h0),p(x,-depth,h0),p(x,-depth,h1),p(x,0,h1)],X*s,2)
        for h,s in ((h0,1),(h1,-1)):
            oriel.face([p(a,0,h),p(b,0,h),p(b,-depth,h),p(a,-depth,h)],Z*s,2)
    a,b=-full/2.,full/2.
    for h0,h1 in ((3.783,levels[0][0]),(levels[0][1],levels[1][0]),(levels[1][1],10.367),(10.667,10.974)):
        rect(oriel,a,b,h0,h1)
    for row,(h0,h1) in enumerate(levels):
        start=a
        for j,c in enumerate(axes):
            l,r=c-width*.5,c+width*.5
            rect(oriel,start,l,h0,h1)
            hole(l,r,h0,h1,.16)
            start=r
            rect(glass,l,r,h0,h1,-.16)
            lights.append((p(c-.207*width,.30,h0+.54),-Y))
            # Dark timber casement, partly closed slat blinds and flush ironwork.
            for x in (l+.032,r-.032,c):
                box(joinery,x,-.127,(h0+h1)*.5,.063 if x!=c else .044,.074,h1-h0)
            for z in (h0+.052,h0+.925,h1-.052):
                box(joinery,c,-.127,z,width-.068,.071,.074)
            for x in (l-.042,r+.042):
                box(oriel,x,.017,(h0+h1)*.5,.084,.042,h1-h0+.08,1)
            for z,w,d,h in [(h0-.046,.16,.135,.093),(h0-.111,.063,.078,.043),
                            (h1+.041,.14,.087,.085),(h1+.118,.225,.144,.069)]:
                box(oriel,c,.029,z,width+w,d,h,1)
            if width>1.:
                for spin in (-1,1):
                    box(oriel,c+spin*width*.32,.017,h0-.152,.125,.088,.088,1)
            blindlen=(1.03 if j==0 else .927) if not row else (1.66 if j==0 else 1.47)
            if width<1.:blindlen=1.47 if row else 1.32
            low=h1-blindlen
            box(shade,c,-.052,(h1+low)*.5,width-.046,.025,blindlen,0)
            strips=round(blindlen/.056)
            for z in np.linspace(low+.010,h1-.010,strips):
                rect(shade,l+.026,r-.026,z-.006,z+.006,-.038,1)
            for pos in (-.34,.34):
                box(shade,c+pos*width,-.036,(h1+low)*.5,.010,.008,blindlen,1)
            # A segmented railing, subdivided in plan. No projecting floor slab.
            z0=h0+.045
            z1=h0+.824
            for z in (z0,z1):
                box(railing,c,.086,z,width+.076,.036,.035)
                for x in (l-.022,r+.022):
                    box(railing,x,.044,z,.03,.106,.032)
            centres=np.linspace(l-.015,r+.015,10 if width>1 else 5)
            for i,x in enumerate(centres):
                box(railing,x,.084,(z0+z1)*.5,.020,.023,z1-z0)
                if width>1 and i%3==1:
                    for side in (-1,1):
                        for end in (-1,1):
                            startp=p(x,.085,(z0+z1)*.5+end*.265)
                            endp=p(x+side*.126,.085,(z0+z1)*.5)
                            railing.cylinder(startp,endp,.011,steps=4)
        rect(oriel,start,b,h0,h1)
    # Grey recessed panels with white mouldings and a central lozenge.
    for c in axes:
        w=width+.105 if width>1. else width-.015
        z=7.224
        rect(oriel,c-w*.5,c+w*.5,z-.375,z+.375,.007,2)
        for h in (z-.335,z+.335):
            box(oriel,c,.033,h,w,.066,.059,1)
        for x in (c-w*.5+.027,c+w*.5-.027):
            box(oriel,x,.033,z,.054,.064,.651,1)
        r=min(.145,w*.31)
        pts=[p(c-r,.022,z),p(c,.022,z+r),p(c+r,.022,z),p(c,.022,z-r)]
        for i in range(4):
            oriel.face([pts[i-1],pts[i],p(c,.116,z)],Y,1)
    # Narrow ventilated attic. Openings are recessed and backed independently.
    strip=(full-.19)/vents
    start=a
    for i in range(vents):
        c=a+.095+(i+.5)*strip
        l,r=c-strip*.318,c+strip*.318
        rect(oriel,start,l,10.367,10.667)
        hole(l,r,10.367,10.667,.078)
        rect(oriel,l,r,10.367,10.667,-.078,3)
        start=r
    rect(oriel,start,b,10.367,10.667)
    for z,d,h in [(3.799,.136,.092),(3.903,.068,.064),(10.255,.097,.097),
                  (10.764,.082,.096),(10.876,.136,.109)]:
        box(oriel,0,.026,z,full+.068,d,h,1)

facade((mid,front),(1,0),(0,1),right-left,[ -1.174,1.174 ],1.294,16)
for x,sign in [(left,-1),(right,1)]:
    facade((x,(.205+front)*.5),(0,1),(sign,0),front-.205,[0],.438,2)
oriel.box((left-.03,.176,3.682),(right+.03,front+.04,3.783),1)
oriel.box((left,.176,10.923),(right,front,10.975),0)
# Back of the eave where it rises above the lower longitudinal roof surface.
top=study.plane('eaves13')
oriel.prism([(-2.844,-.449),(2.57,-.449),(2.57,.14),(-2.844,.14)],10.88,
            lambda x,y:top(x,y)-.128,0)
for i in range(15):
    strings.bar((mid+(i-7)*.317,.426,3.671),(.205,.464,.056),color=tint(.917))

for k,mesh,note in [
    (49,glass,'Fondos retranqueados del mirador, cuatro luces frontales y cuatro laterales.'),
    (50,joinery,'Carpintería del mirador del 13.'),
    (51,strings,'Se eliminan los cuatro balcones salientes del 13. Se conservan las cornisas previas.'),
    (52,railing,'Antepechos enrasados con rombos de hierro en el 13.')]:
    study.replace(k,mesh,note)
study.add(oriel,'02 · 13 · Mirador de cal y entrepaños moldurados',48)
study.add(shade,'02 · 13 · Persianas de listones',50)

# Behind the single opening is an entrance with a shallow stone arch. Do not
# introduce an interior of a private dwelling. The portico itself stays open.
back=study.native_layer(f13,53,slice(52,None))
leaf=study.native_layer(f13,54)
metal=study.native_layer(f13,55)
transom=study.native_layer(f13,56)
gc=qa.solid('02 · Madera encarnada bajo el arco',(.235,.080,.027),.76)
gne=qa.solid('02 · Madera velada',(.166,.054,.022),.8)
stonework=[qa.solid('02 · Piedra parda de las dovelas '+str(i),c,.89) for i,c in enumerate(
    [(.245,.159,.094),(.202,.125,.070),(.288,.194,.115),(.186,.107,.056)])]
vous=f13.surface(*stonework,deep)
panels=f13.surface(gc,gne)
W=1.493
rise=.795
spring=2.097
radius=(W*W+rise*rise)/(2*rise)
cz=spring+rise-radius
extent=math.asin(W/radius)
N=15
cx=-.035
def arch(angle,rad,y):
    return (cx+rad*math.sin(angle),y,cz+rad*math.cos(angle))
# The rear plane uses the same rebate and extents as the native one.
a,b=cx-W,cx+W
for i,j in [(-2.955,a),(b,2.944)]:
    back.face([(i,-2.682,.197),(j,-2.682,.197),(j,-2.682,3.54),(i,-2.682,3.54)],(0,1,0))
for i in range(N):
    t0,t1=-extent+i*2*extent/N,-extent+(i+1)*2*extent/N
    p,q=arch(t0,radius,-2.682),arch(t1,radius,-2.682)
    back.face([p,q,(q[0],q[1],3.54),(p[0],p[1],3.54)],(0,1,0))
    # Deep reveal and slightly chamfered voussoirs, with individual joints.
    def sector(t0,t1,ri,ro,y0,y1,slot):
        l=[arch(t,rr,y0)for t,rr in ((t0,ri),(t1,ri),(t1,ro),(t0,ro))]
        h=[(x,y1,z)for x,y,z in l]
        tm=(t0+t1)*.5
        nx=(math.cos(tm),0.,-math.sin(tm))
        nz=(math.sin(tm),0.,math.cos(tm))
        vous.face(h,(0,1,0),slot)
        for k,normal in enumerate([np.negative(nz),nx,nz,np.negative(nx)]):
            j=(k+1)%4
            vous.face([l[k],l[j],h[j],h[k]],normal,slot)
    sector(t0,t1,radius-.021,radius+.234,-2.993,-2.672,4)
    h=.253+.023*math.sin(i*3.13)+(.041 if i==N//2 else 0)
    sector(t0+.0025,t1-.0025,radius-.036,radius+h,-2.678,-2.588+(.015 if i==N//2 else 0),
           (i+int(i/3))%4)
    p,q=arch(t0,radius,-2.989),arch(t1,radius,-2.989)
    panels.face([(p[0],p[1],spring-.005),(q[0],q[1],spring-.005),q,p],(0,1,0),1)
for x,side in [(a,-1),(b,1)]:
    for i in range(5):
        h=.367+(spring-.367)*i/5
        mm=(spring-.367)/5
        vous.bar((x+side*.078,-2.79,h+mm*.5),(.244,.39,mm-.006),i%4)
# Glazing hidden behind a narrow, slatted transom and closed opaque leaves.
transom.box((a,-3.015,2.234),(b,-2.96,2.50))
leaf.box((a,-3.02,.367),(b,-2.986,2.242))
for x in (a+.051,cx,b-.051):
    leaf.bar((x,-2.945,1.336),(.105,.114,1.936))
for h in (.442,2.18,2.521):
    ww=2*min(W,math.sqrt(max(0.,radius*radius-(h-cz)**2))) if h>spring else 2*W
    leaf.bar((cx,-2.94,h),(ww,.097,.097))
for i in range(24):
    w=(2*W-.218)/24.
    x=a+.109+(i+.5)*w
    panels.bar((x,-2.956,1.31),(w-.004,.048,1.641),i%2 if i%7==0 else 0)
for i in range(5):
    leaf.bar((cx,-2.902,2.243+i*.055),(2.65,.042,.022))
for x in (cx-.127,cx+.127):
    metal.bar((x,-2.924,1.353),(.067,.031,.216))
    metal.cylinder((x,-2.908,1.395),(x,-2.847,1.395),.028,steps=8)
# Hanging lanterns retain their original anchor and the original bottom level.
# They are modelled as unlit glass and iron. Never use a light as a wall texture.
def lantern(metal_id,glass_id,custom=None):
    data=triangle_data(study.ob(glass_id))
    p=data['p'][-12:].reshape(-1,3)
    centre=(p.min(0)+p.max(0))*.5
    support=triangle_data(study.ob(metal_id))['p'][-96:].reshape(-1,3)
    bottom=support[:,2].min()
    top=support[:,2].max()
    axis=np.linalg.svd(p[:,:2]-p[:,:2].mean(0))[2][0]
    B=np.array([[*axis,0],[-axis[1],axis[0],0],[0.,0.,1.]]).T
    # Recover the two actual edges of the rectangular glass box.
    for tri in data['p'][-12:]:
        for e in np.roll(tri,-1,axis=0)-tri:
            if abs(e[2])<.00001 and abs(np.linalg.norm(e)-.22)<.002:
                axis=e[:2]/np.linalg.norm(e[:2])
                B=np.array([[*axis,0],[-axis[1],axis[0],0],[0.,0.,1.]]).T
                break
    frame=Frame([*centre[:2],0.],B)
    lamp=study.native_layer(frame,metal_id,slice(None,-96)) if custom is None else custom
    panes=study.native_layer(frame,glass_id,slice(None,-12))
    def ring(r,z):
        return [frame.world([x*r,y*r,z]) for x,y in ((-1,-1),(1,-1),(1,1),(-1,1))]
    def loft(mesh,rs,heights):
        rows=[ring(r,h)for r,h in zip(rs,heights)]
        # For a custom mesh the handles and the lantern share a different frame.
        def local(a):return mesh.frame.local(a)
        for a,b in zip(rows,rows[1:]):
            for j in range(4):
                k=(j+1)%4
                s=np.array([a[j],a[k],b[k],b[j]])
                n=s.mean(0)-frame.origin
                n[2]=0
                mesh.face(local(s),n@mesh.frame.basis)
        mesh.face(local(rows[0]),(0,0,-1))
        mesh.face(local(rows[-1]),(0,0,1))
    loft(lamp,[.026,.108,.107],[bottom,bottom+.074,bottom+.095])
    loft(panes,[.093,.138],[bottom+.095,bottom+.402])
    loft(lamp,[.164,.162,.065,.037],[bottom+.398,bottom+.422,bottom+.508,bottom+.544])
    for a,b in zip(ring(.095,bottom+.087),ring(.139,bottom+.402)):
        lamp.cylinder(lamp.frame.local(a),lamp.frame.local(b),.012,steps=6)
    def rod(z0,z1,r):
        lamp.cylinder(lamp.frame.local(frame.world([0,0,z0])),lamp.frame.local(frame.world([0,0,z1])),r,steps=8)
    rod(bottom+.533,top,.013)
    rod(top-.121,top-.084,.063)
    rod(bottom+.546,bottom+.577,.039)
    if custom is None:study.replace(metal_id,lamp,'Farol suspendido con remate piramidal. Se mantienen los herrajes de la puerta.')
    study.replace(glass_id,panes,'Vidrio troncopiramidal del farol sin cambiar la iluminación.')

# Covered public passage. Closed door and window surfaces only. None of the
# residential premises is exposed or presented as a reconstructed interior.
f15,f16,f17=(study.frames[k]for k in ('15','16','17'))
honey=qa.solid('02 · Carpintería de miel del paso',(.355,.135,.041),.704)
oak=qa.solid('02 · Entablado de nogal',(.208,.066,.029),.826)
piedra=qa.solid('02 · Cerco de caliza gris',(.364,.319,.276),.887)
grano=qa.solid('02 · Sillar más poroso',(.289,.246,.199),.943)
plinth=qa.solid('02 · Zócalo de mortero oscuro',(.114,.1,.098),.894)
# No. 14. The view along the arcade shows a broad, straight lintel and
# horizontal boards. Switch the small barred light into the transom above it.
w14=study.native_layer(f14,71,slice(-12,None))
w14.box((-2.722,-3.024,.125),(-1.846,-2.683,3.495))
w14.box((1.803,-3.024,.125),(2.710,-2.683,3.495))
w14.box((-1.846,-3.024,2.966),(1.803,-2.683,3.495))
w14.box((-1.846,-3.024,.125),(1.803,-2.683,.287))
study.replace(71,w14,'Dintel y frente del soportal del 14 según la vista longitudinal de la galería.')
d14=study.native_layer(f14,72)
d14.box((-1.85,-3.021,.285),(1.81,-2.982,2.635))
for x in (-1.79,.746,1.746):
    d14.bar((x,-2.91,1.616),(.121,.147,2.692))
for h in (.305,2.596,2.925):
    d14.bar((-.02,-2.895,h),(3.65,.16,.085))
for x in (-.62,.75):
    d14.bar((x,-2.904,2.758),(.047,.079,.273))
study.replace(72,d14,'Bastidor de madera y pasos desiguales del cierre del 14.')
toplight=study.native_layer(f14,74)
toplight.box((-1.85,-2.978,2.624),(1.81,-2.945,2.942))
study.replace(74,toplight,'Luz sobre el portón del 14, sin mostrar la vivienda.')
gear14=study.native_layer(f14,73)
for x in (.608,.89):
    gear14.bar((x,-2.863,1.279),(.061,.039,.249))
    gear14.cylinder((x,-2.852,1.335),(x,-2.785,1.335),.028,steps=9)
gear14.bar((-2.004,-2.626,1.774),(.081,.036,.16))
door14=f14.surface(oak,piedra,grano)
for a,b in [(-1.739,.695),(.796,1.695)]:
    for j in range(17):
        z=.35+j*2.206/17
        door14.box((a,-2.989,z),(b,-2.885,z+2.206/17-.006),0)
for a in (-1.988,1.941):
    for j in range(5):
        h=.295+j*.53
        door14.bar((a,-2.816,h+.265),(.274,.368,.526),1+(j%3==0))
for j in range(4):
    door14.bar((-1.634+j*1.065,-2.816,3.07),(1.062,.375,.264),1)
study.add(door14,'02 · 14 · Cerco recto y cierre de tablas horizontales',71)

# No. 15. The recessed glazed bays have a separate frame recessed from the
# plaster and the visible dark iron closure, as in the two photographs.
facing15=study.native_layer(f15,88)
glass15=study.native_layer(f15,91)
timber15=study.native_layer(f15,89)
gear15=study.native_layer(f15,90)
for x1,x2 in ((-4.204,-3.564),(-.26,.14),(3.53,4.192)):
    facing15.box((x1,-3.023,-.469),(x2,-2.683,2.901))
for x1,x2 in [(-3.564,-.26),(.14,3.53)]:
    facing15.box((x1,-3.023,2.26),(x2,-2.683,2.901))
    facing15.box((x1,-3.023,-.469),(x2,-2.683,-.25))
    xc=(x1+x2)*.5
    width=x2-x1
    glass15.box((x1,-3.026,-.231),(x2,-3.003,2.26))
    for h in (-.178,1.916,2.224):
        timber15.bar((xc,-2.932,h),(width,.155,.091))
    for x in (x1+.061,x2-.061):
        timber15.bar((x,-2.93,1.),(.125,.176,2.53))
    for x in np.linspace(x1+.126,x2-.126,5):
        gear15.bar((x,-2.914,1.),(.04,.087,2.532))
    for x in (xc-.093,xc+.093):
        gear15.cylinder((x,-2.806,.545),(x,-2.806,1.054),.016)
        for h in (.578,1.02):gear15.cylinder((x,-2.81,h),(x,-3.015,h),.014)
    for x in np.linspace(x1+.074,x2-.074,17):
        gear15.bar((x,-2.809,1.),(.018,.021,2.499))
    for h in (-.231,.695,1.877,2.222):
        gear15.bar((xc,-2.832,h),(width,.04,.038))
study.replace(88,facing15,'Dos vanos cerrados de la galería del 15, entre machones y bajo el forjado.')
study.replace(89,timber15,'Bastidores del frente acristalado del 15.')
study.replace(91,glass15,'Paños de vidrio detrás de la cerrajería del 15.')

# No. 16. The door is next to the stone arch of the Almudín. Reflect the
# apertures, reversing triangle order to preserve front normals. The lintel
# and all ten native beams remain fixed.
def reflected(f,k,lo,hi,mesh):
    tris=triangles_in_frame(study.ob(k),f)[lo:hi,::-1].copy()
    tris[:,:,0]=-tris[:,:,0]-.009
    emit_triangles(mesh,tris)
for k,stop in [(222,52),(225,12)]:
    original=study.native_layer(f16,k,slice(stop,None))
    reflected(f16,k,0,stop,original)
    study.replace(k,original,'Ventana a la izquierda y puerta junto al Almudín según la fotografía del 16.')
timber16=study.native_layer(f16,223,slice(84,None))
reflected(f16,223,0,12,timber16)
gear16=study.native_layer(f16,224)
reflected(f16,224,24,108,gear16)
door16=f16.surface(oak,honey,plinth,piedra,deep)
for a,b in [(-2.255,.383),(1.402,2.241)]:
    door16.box((a,-2.705,-.623),(b,-2.665,-.137),2)
for j in (-1,1):
    cx=.9+j*.217
    for x in (cx-.201,cx+.201):
        door16.bar((x,-2.920,.524),(.057,.12,2.3),1)
    for h in (-.564,.128,1.174,1.608):
        door16.bar((cx,-2.925,h),(.396,.137,.073),1)
    for z0,z1 in ((-.528,.091),(1.211,1.575)):
        door16.box((cx-.177,-2.985,z0),(cx+.177,-2.896,z1))
        door16.box((cx-.141,-2.906,z0+.039),(cx+.141,-2.882,z1-.039),1)
    door16.box((cx-.176,-2.97,.16),(cx+.176,-2.956,1.137),4)
    for h in (.313,.625,.947):
        for edge in (-1,1):
            path=[(cx+edge*.074+.066*math.cos(t),-2.861,h+.109*math.sin(t))
                  for t in np.arange(11)*math.tau/10.]
            for a,b in zip(path,path[1:]):gear16.cylinder(a,b,.009,steps=5)
    for x in (cx-.15,cx,cx+.15):
        gear16.bar((x,-2.861,.641),(.013,.018,1.012))
for x in (.414,1.386):
    door16.bar((x,-2.839,.532),(.07,.304,2.328),0)
door16.bar((.90,-2.84,1.676),(1.032,.299,.067),0)
door16.bar((-1.129,-2.853,.559),(.917,.401,.076),3)
for x in (.843,.957):
    gear16.cylinder((x,-2.914,.207),(x,-2.798,.207),.024)
study.replace(223,timber16,'Se mantiene el envigado del 16 y se sitúa la hoja junto al Almudín.')
study.add(door16,'02 · 16 · Carpintería bajo el techo de madera',223)

lantern(37,40)
lantern(55,58,metal)
for gear,metal_id,glass_id,note in [
        (gear14,73,76,'Herrajes de las hojas del 14 y farol troncopiramidal.'),
        (gear15,90,93,'Reja del vano del 15 y farol troncopiramidal.'),
        (gear16,224,227,'Reja de la ventana, cerrajería de las hojas del 16 y farol troncopiramidal.')]:
    lantern(metal_id,glass_id,gear)
    study.replace(metal_id,gear,note)
# The entrance to the Almudín. All frame dimensions come from the original
# door and shield. Reference images support the relief and relationships, not
# surveyed depths, a state of conservation or a reconstruction of the granary.
redwall=qa.solid('02 · Revoco de almagra',(.422,.115,.054),.888)
aged=qa.solid('02 · Madera agrisada del pie',(.169,.117,.086),.951)
hardwood=[qa.solid('02 · Entablado oscuro '+str(i),c,.86)for i,c in enumerate([
    (.105,.039,.018),(.081,.036,.023),(.125,.051,.024),(.085,.044,.026),(.067,.038,.03)])]
endwall=f17.surface(redwall,piedra,grano,oak,honey,iron,deep)
# Avoid a false ceiling in the timber bay at no. 16. The present entrance of
# 17 has a separate, plain ochre-red ceiling and a side wall with a low plinth.
endwall.box((-1.687,-2.681,2.597),(1.603,-.107,2.634),0)
endwall.box((1.581,-2.518,-.631),(1.63,-.173,2.632),0)
for i,(l,r) in enumerate([(-2.542,-1.92),(-1.92,-1.384),(-1.384,-.966)]):
    endwall.box((1.54,l+.005,-.631),(1.599,r,-.044),1 if i!=1 else 2)
for z in (-.032,.659,1.559):
    endwall.bar((1.542,-1.745,z),(.057,1.29,.047),3)
endwall.box((1.563,-2.33,.68),(1.592,-1.184,1.55),6)
for y in (-2.326,-1.189):
    endwall.bar((1.541,y,1.108),(.076,.056,.904),3)
for y in np.linspace(-2.291,-1.211,14):
    endwall.cylinder((1.461,y,.656),(1.461,y,1.584),.013,5,7)
for z in np.linspace(.747,1.494,6):
    endwall.bar((1.473,-1.765,z),(.024,1.163,.015),5)
for z in (.655,1.562):
    endwall.bar((1.497,-1.765,z),(.145,1.258,.035),5)
# Closed leaf facing the public path. No access through the neighbouring wall.
endwall.box((1.533,-.991,-.609),(1.597,-.223,1.609),3)
for y in (-.982,-.246):
    endwall.bar((1.52,y,.517),(.103,.082,2.26),4)
for z in (-.544,-.084,1.526):
    endwall.bar((1.511,-.614,z),(.076,.719,.092),4)
for z0,z1 in ((-.487,-.138),(-.038,1.472)):
    endwall.box((1.522,-.904,z0),(1.538,-.324,z1),4)
endwall.cylinder((1.541,-.795,.432),(1.438,-.795,.432),.039,5,9)
study.add(endwall,'02 · 17 · Techo liso y cierre transversal de la galería',192)

# The door plane and the original arch are retained. Shape each planked face
# to the polygon actually cut in the source door, without a rectangular overrun.
p=triangles_in_frame(study.ob(193),f17)
front=p[p[:,:,1].min(1)>-2.85]
assert len(front)>=20
x0=front[:,:,0].min()
x1=front[:,:,0].max()
bottom=float(front[:,:,2].min())
boards=f17.surface(*hardwood,aged)
joints=study.native_layer(f17,194)
xx=np.linspace(x0,x1,15)
for i,(a,b) in enumerate(zip(xx,xx[1:])):
    half=.005 if i in (6,7) else .0025
    _,part=cut(front,0,a+half)
    part,_=cut(part,0,b-half)
    y=-2.795+.0024*((i*7)%4)
    slot=(i*3+i//2)%5
    for tri in part:
        boards.face([(x,y,z)for x,_,z in tri[:,:3]],(0,1,0),slot)
    h0,h1=part[:,:,2].min(),part[:,:,2].max()
    # Find upper intersections of the board ends directly on the source profile.
    for x,s in ((a+half,-1),(b-half,1)):
        z1=float(part[np.abs(part[:,:,0]-x)<.00001][:,2].max())
        boards.face([(x,-2.826,h0),(x,-2.826,z1),(x,y,z1),(x,y,h0)],(s,0,0),slot)
    if i<13:
        crest=float(part[np.abs(part[:,:,0]-(b-half))<.00001][:,2].max())
        joints.bar((b,-2.813,(h0+crest)*.5),(.015 if i==6 else .006,.023,crest-h0),color=tint(.792))
    # Restrained, irregular wear at the foot of the boards.
    z1=h0+.035+.046*(1+math.sin(1.71*i))
    for j in range(10):
        u=a+half+(b-a-2*half)*j/10
        v=a+half+(b-a-2*half)*(j+1)/10
        def wear(x):
            return h0+.61*(z1-h0)*(.8+.18*math.sin(129*x)+.22*math.sin(507*x))
        boards.face([(u,y+.001,h0),(v,y+.001,h0),(v,y+.001,wear(v)),(u,y+.001,wear(u))],(0,1,0),5)
    for t in (1,2,3):
        length=.16+.063*((i+3*t)%8)
        x=a+(b-a)*t*.25
        h0=bottom+.128+((7*i+13*t)%19)*.064
        w=.002+.001*((i+t)%4)
        boards.face([(x-w,y+.001,h0),(x+.002,y+.001,h0+length*.4),(x,y+.001,h0+length)],
                    (0,1,0),(slot+t)%5)
study.replace(194,joints,'Juntas entre tablas recortadas por el arco real de la hoja de partida.')
study.add(boards,'02 · Almudín · Entablado sobre las dos hojas conservadas',193)

# The original free-standing bars did not touch the stone. The four ribs and
# the curved bottom are now facets of one relief, backed by the keystone.
shield=study.native_layer(f17,204)
ribs=study.native_layer(f17,205)
def outline(rx):
    arc=[(-rx*math.cos(a),2.24-.896*rx*math.sin(a))for a in np.linspace(0,math.pi,19)]
    return [(-rx-.007,2.491)]+arc+[(rx+.007,2.491)]
def connect(a,b,normal,value):
    shield.face([a[0],a[1],b[1],b[0]],normal,color=tint(value))
rings=[]
for r,y in [(.178,-2.435),(.176,-2.378),(.163,-2.354),(.15,-2.354),(.14,-2.371)]:
    path=[(x-.006,y,z)for x,z in outline(r)]
    rings.append(path)
for i,(a,b) in enumerate(zip(rings,rings[1:])):
    for j in range(len(a)):
        k=(j+1)%len(a)
        nx=(a[j][0]+a[k][0])*.5+.006
        nz=(a[j][2]+a[k][2])*.5-2.329
        normal=(nx,.012,nz) if i<2 else ((0,1,0) if i==2 else (-nx,.138,-nz))
        connect([a[j],a[k]],[b[j],b[k]],normal,[.84,.93,.95,.77][i])
shield.face(list(reversed(rings[0])),(0,-1,0),color=tint(.81))
shield.face(rings[-1],(0,1,0),color=tint(.84))
shield.bar((-.006,-2.381,2.501),(.366,.081,.026),color=tint(.874))
for i in range(4):
    x=-.006+(i-1.5)*.069
    z0=2.24-.122*math.sqrt(max(0.,1.-((x+.006)/.143)**2))+.011
    z1=2.477
    ribs.prism([(x-.019,-2.377),(x+.019,-2.377),(x+.013,-2.354),(x-.013,-2.354)],z0,z1,
               color=(.38+.012*i,.285+.007*i,.205+.008*i,1.))
study.replace(204,shield,'Escudo de fondo curvo integrado en la dovela central sin coronación añadida.')
study.replace(205,ribs,'Cuatro palos en relieve con fuste biselado ajustado a la curvatura del escudo.')



for k,mesh,note in [
    (53,back,'Se conserva el techo del paso público. Hastial de fondo con cerco de arco rebajado.'),
    (54,leaf,'Carpintería de cierre interpretativa del número 13.'),
    (55,metal,'Farol troncopiramidal y herrajes del portón.'),
    (56,transom,'Fondo oscuro de la sobrepuerta bajo el antiguo arco.')]:
    study.replace(k,mesh,note)
study.add(vous,'02 · 13 · Jambas y dovelas del fondo del porche',53)
study.add(panels,'02 · 13 · Portón con entablado de madera',54)

# Number 14 has pairs of short independent balconies on two levels and a lighter
# plaster finish. Keep the four native openings and their timber and glass.
plaster=f14.surface(stone,white)
floors=truncate14(69,np.r_[0:192,216:396])
for k in (66,82):
    study.replace(k,truncate14(k),'Rebaje del tramo de fondo del 14, coincidente con el patio del PEP.')
bars=study.native_layer(f14,70)
ends=(-2.694,2.694)
glass14=f14.local(qa.coords(study.ob(67).data)).reshape(4,-1,3)
sills=[]
for i,pane in enumerate(glass14):
    x0,y0,z0=pane.min(axis=0)
    x1,y1,z1=pane.max(axis=0)
    x=(x0+x1)/2.
    sills.append((x0,x1,z0,z1))
    w=1.41
    floors.bar((x,.453,z0-.12),(w+.016,.676,.139),color=tint(.915))
    # Short, separate guardrails. The front and side bars touch the two rails.
    z=z0+.013
    for level in (z,z+.828):
        bars.bar((x,.779,level),(w,.027,.029))
        for sign in (-1,1):
            bars.bar((x+sign*w*.5,.489,level),(.025,.598,.028))
    for pos in np.linspace(-w/2,w/2,11):
        bars.bar((x+pos,.779,z+.413),(.018,.021,.847))
    for sign in (-1,1):
        for y in (.31,.452,.607):
            bars.bar((x+sign*w*.5,y,z+.413),(.015,.021,.843))
        bars.bar((x+sign*(w*.5-.045),.779,z-.037),(.029,.032,.118))
    # Paired narrow shutter guides.
    for sign in (-1,1):
        plaster.bar((x+sign*((x1-x0)*.5+.039),.229,(z0+z1)*.5),(.076,.049,z1-z0+.058),1)
def coat(l,r,h0,h1):
    plaster.face([(l,.222,h0),(r,.222,h0),(r,.222,h1),(l,.222,h1)],(0,1,0))
for i in (0,2):
    l,r,b,t=sills[i]
    ll,rr,_,_=sills[i+1]
    coat(ends[0],l,b,t)
    coat(r,ll,b,t)
    coat(rr,ends[1],b,t)
for i,j in ((3.77,sills[0][2]),(sills[0][3],sills[2][2]),(sills[2][3],9.275)):
    coat(*ends,i,j)
study.add(plaster,'02 · 14 · Enlucido entre las cuatro luces',66)
study.replace(69,floors,'Cuatro losas separadas en el 14. Se retiran las dos corridas anacrónicas.')
study.replace(70,bars,'Rejas de los balcones del 14 según el ritmo de la fotografía de 2026.')
# Number 12. The PEP photograph and the municipal view give two large openings
# one above the other. The third small bay in the native source was speculative.
# A low terrace precedes two separately measured roof volumes.
def roof_block(name,owner,title,bounds,low):
    a,b,c,d=bounds
    project=np.array([[math.cos(.14),-math.sin(.14)],[math.sin(.14),math.cos(.14)]])
    corners=np.array([(a,c),(b,c),(b,d),(a,d)])@project
    plane=study.plane(name)
    m=f13.surface(stone,pale,white)
    roofmat=0 if name=='high12' else 1
    m.prism(corners,low,lambda x,y:plane(x,y)-.148,0)
    center=corners.mean(0)
    m.prism(center+1.031*(corners-center),lambda x,y:plane(x,y)-.148,
            lambda x,y:plane(x,y),roofmat)
    study.add(m,title,owner)

roof_block('high13',62,'02 · 12–13 · Volumen alto sobre la medianera',(-3.76,-1.79,-7.93,-4.59),10.267)
roof_block('high12',44,'02 · 12 · Cuerpo alto sobre la terraza',(-6.56,-4.15,-11.25,-7.43),10.267)
# The rear volume is pitched in the native scene. The returns and the
# 2025 orthophoto agree on two planes separated by a pronounced step.
level=study.plane('terrace12')
inner=study.plane('inner12')
upper=study.plane('rear12')
L,R=edges('12',.018)
surface=f13.surface(qa.solid('02 · Mortero fino de terraza',(.505,.455,.376),.917),stone,pale)
def slab12(x,y):
    blend=np.clip((-y-5.8)/2.4,0.,1.)
    return (1.-blend)*level(x,y)+blend*inner(x,y)
# Reuse the native footprint including the notch of the patio.
foot=triangles_in_frame(study.ob(43),f13)
aft,front=cut(foot,1,-8.2)
middle,front=cut(front,1,-5.8)
for tri in np.vstack((aft,middle,front)):
    face=[(x,y,slab12(x,y))for x,y in tri[:,:2]]
    surface.face(face,(0,0,1))
surface.prism([(L,-.245),(R,-.245),(R,.117),(L,.117)],10.25,10.605,1)
surface.prism([(L,-.262),(R,-.262),(R,.136),(L,.136)],10.605,10.664,2)
study.add(surface,'02 · 12 · Terraza anterior y pretil',44)
project=np.array([[math.cos(.14),-math.sin(.14)],[math.sin(.14),math.cos(.14)]])
# Each polygon lies within the historically irregular rear footprint.
outline=np.array([(-.94,-16.88),(2.62,-16.88),(2.62,-21.),(3.12,-21.),
                  (3.12,-23.74),(-2.086,-23.64),(-2.086,-18.245),(-.94,-18.245)])@project
roof12=study.native_layer(f13,44)
walls=study.native_layer(f13,45)
cornice=study.native_layer(f13,46)
a,b,c,d,e,g,h,i=outline
p=np.array([-.94,-21.])@project
q=np.array([-2.086,-21.])@project
for area in [[a,b,c,p],[i,p,q,h],[q,d,e,g]]:
    roof12.face([(x,y,upper(x,y))for x,y in area],(0,0,1))
for k,(a,b) in enumerate(zip(outline,np.roll(outline,-1,axis=0))):
    unit=(b-a)/np.linalg.norm(b-a)
    out=np.array([-unit[1],unit[0]])
    walls.face([(*a,10.31),(*b,10.31),(*b,upper(*b)),(*a,upper(*a))],(*out,0))
    walls.prism([a-.105*out,b-.105*out,b+.009*out,a+.009*out],
                lambda x,y:upper(x,y)-.12,lambda x,y:upper(x,y)+.085)
study.replace(44,roof12,'Terraza de acabado cerámico en el cuerpo alto de fondo del 12.')
study.replace(45,walls,'Encuentros del cuerpo de fondo con la terraza baja del 12.')
wood_edge=triangles_in_frame(study.ob(46),f13)
wood_edge[:,:,2]-=.349
emit_triangles(cornice,wood_edge)
study.replace(46,cornice,'Remate del tablero del 12 a la altura de la terraza.')
# The original front was three storeys high and mustard-coloured.
o=study.ob(30)
tris=triangles_in_frame(o,f13)
mask=(np.arange(len(tris))>=72)&(tris[:,:,2].max(1)>10.59)
m=study.native_layer(f13,30,(np.arange(len(tris))>=72)&~mask)
near=tris[mask].copy()
near[:,:,2]-=np.clip((near[:,:,2]-9.5)/1.44,0,1)*.349
emit_triangles(m,near)
study.replace(30,m,'Se mantienen los testeros y se libera el paño frontal de tres plantas.')
trim12=study.native_layer(f13,33,np.r_[168:180])
q=triangles_in_frame(study.ob(33),f13)[180:].copy()
q[:,:,2]-=.349
emit_triangles(trim12,q)
centre=(L+R)/2
spans=[(4.347,6.451),(7.215,9.192)]
lw=1.575
for k,count in ((31,12),(32,72)):
    src=triangles_in_frame(study.ob(k),f13)
    assert len(src)==3*count
    pane=study.native_layer(f13,k)
    for i,(z0,z1) in enumerate(spans):
        row=src[i*count:(i+1)*count].copy()
        h=row[:,:,2]
        row[:,:,2]=z0+(h-h.min())*(z1-z0)/(h.max()-h.min())
        x=row[:,:,0]
        row[:,:,0]=centre+(x-(x.max()+x.min())*.5)*lw/(x.max()-x.min())
        emit_triangles(pane,row)
    study.replace(k,pane,'Dos huecos de un eje sobre el porche según las fuentes del 12.')

m=f13.surface(qa.solid('02 · Enlucido de cal tostada',(.713,.653,.573)),stone,pale,slat2)
br=study.native_layer(f13,34)
for a0,b0 in ((3.86,spans[0][0]),(spans[0][1],spans[1][0]),(spans[1][1],10.527)):
    m.box((L,-.208,a0),(R,.214,b0))
for i,(z0,z1) in enumerate(spans):
    m.box((L,-.208,z0),(centre-lw*.5,.214,z1))
    m.box((centre+lw*.5,-.208,z0),(R,.214,z1))
    trim12.bar((centre,.494,z0-.114),(2.98,.823,.151),color=tint(.963))
    for sign in (-1,1):
        m.bar((centre+sign*(lw*.5+.045),.23,(z0+z1)*.5),(.081,.075,z1-z0+.058),1)
    m.bar((centre,.24,z1+.066),(lw+.21,.121,.149),2)
    m.bar((centre,.283,z1-.137),(lw+.074,.163,.245),3)
    # Railings continue around the shallow return.
    for z in (z0+.026,z0+.896):
        br.bar((centre,.875,z),(2.76,.033,.031))
        for sign in (-1,1):
            br.bar((centre+sign*1.38,.552,z),(.031,.662,.033))
    for x in np.linspace(centre-1.38,centre+1.38,23):
        br.bar((x,.875,z0+.462),(.023,.026,.909))
    for sign in (-1,1):
        for y in np.linspace(.236,.754,5):
            br.bar((centre+sign*1.38,y,z0+.462),(.025,.025,.901))
        for y in (.434,.775):
            br.bar((centre+sign*1.38,y,z0-.006),(.031,.030,.113))
study.replace(33,trim12,'Moldura de cornisa y balcones anchos del 12.')
study.replace(34,br,'Barandillas de los balcones del 12, incluidos los retornos cortos.')
study.add(m,'02 · 12 · Frente de dos plantas sobre el soportal',30)
passage_checks={}
def courses(native):
    # Recover both profiles directly from the native vertices. Never move a
    # transverse passage, even where an end is hidden by the neighbouring roof.
    p=qa.coords(study.ob(native).data).astype(float)
    axis=np.linalg.svd(p[:,:2]-p[:,:2].mean(0))[2][0]
    if np.dot(axis,f13.basis[:2,1])<0:axis*=-1
    B=np.array([[*axis,0],[-axis[1],axis[0],0],[0.,0.,1.]]).T
    q=p@B
    origin=(q.min(0)+q.max(0))*.5
    origin[2]=0
    q-=origin
    f=Frame(origin@B.T,B)
    passage_checks[native]=f
    R,D,Z=q.max(0)
    masonry=f.surface(*stonework)
    profiles=[]
    for r,z in [(R-.21,Z-.24),(R,Z)]:
        if native in (97,230):
            xx=np.linspace(-r,r,41)
            zz=z-1.4*r+1.4*r*np.sqrt(np.maximum(0.,1-((np.abs(xx)+r)/(2*r))**2))/(np.sqrt(3)/2)
        else:
            a=np.arange(33)*np.pi/32
            xx=-np.cos(a)*r
            zz=z-.54*r+.54*r*np.sin(a)
        profiles.append(np.c_[xx,zz])
    matches=[]
    for sign in (-1,1):
        pool=q[q[:,1]*sign>0]
        rows=[]
        for profile in profiles:
            dist=np.linalg.norm(profile[:,None,:]-pool[None,:,[0,2]],axis=2)
            line=pool[np.argmin(dist,axis=1)]
            err=float(np.max(np.min(dist,axis=1)))
            assert err<.005,(native,err)
            matches.append(err)
            rows.append(line)
        arc,top=rows
        count=len(arc)-1
        for i in range(count):
            offset=.014+.004*((i//2+native)%3)
            l=.018 if i%2==0 else 0
            r=.982 if i%2==1 else 1.
            def point(at,h):
                a=arc[i]*(1-at)+arc[i+1]*at
                b=top[i]*(1-at)+top[i+1]*at
                return a+h*(b-a)
            base=np.array([point(l,.019),point(r,.019),point(r,.95),point(l,.95)])
            raised=base+[0,sign*offset,0]
            slot=((i//2)*3+native+(i//6))%4
            masonry.face(raised,(0,sign,0),slot)
            for k in (0,1,2,3):
                if (k==1 and i%2==0) or (k==3 and i%2==1):continue
                j=(k+1)%4
                out=(base[k]+base[j])*.5-base.mean(0)
                masonry.face([base[k],base[j],raised[j],raised[k]],out,slot)
    study.add(masonry,'02 · Dovelas vistas en '+study.ob(native)['component'],native)
    study.report.setdefault('voussoirs',{})[str(native)]=dict(
        archPointsMatched=2*len(arc)*2,maxLookupDistanceM=max(matches),projectionM=[.014,.022])

for k in (61,79,97,230,201):
    courses(k)

# The complete portico remains at native levels. The uppermost window line
# of no. 15 recedes behind a full-width open terrace. Its ceiling follows the
# 2023 returns, not the regulatory height in the PEP.
setback=3.36
terrace=study.plane('balcony15')
rooflevel=study.plane('roof15')
for k in (83,84,85,86,87,99,100):
    src=triangles_in_frame(study.ob(k),f15)
    mm=study.native_layer(f15,k)
    def front(piece):
        base,top=cut(piece,2,12.12)
        top[:,:,1]-=setback
        top[:,:,2]=12.58+(top[:,:,2]-12.12)*(3.268/2.711)
        base[:,:,2]+=.468*np.clip((base[:,:,2]-11.18)/.94,0.,1.)
        emit_triangles(mm,base)
        emit_triangles(mm,top)
    def sides(piece):
        back,local=cut(piece,1,-setback)
        for t,fn in [(back,rooflevel),(local,terrace)]:
            x,y,z=t[:,:,:3].transpose(2,0,1)
            offset=fn(x,y)-14.901
            if k!=100:offset*=np.clip((z-10.)/4.83,0.,1.)
            t[:,:,2]+=offset
            emit_triangles(mm,t)
    if k==83:
        front(src[:220])
        sides(src[220:])
        for sign in (-1,1):
            mm.bar((sign*4.196,-setback,14.18),(.43,.434,3.374))
    elif k in (84,85):front(src)
    elif k==86:
        front(src[:576])
        mm.retain(study.ob(k),np.r_[576:612,624:636])
        tread=src[612:624].copy()
        tread[:,:,2]+=.342
        emit_triangles(mm,tread)
        front(src[636:648])
        sides(src[648:])
    elif k==87:
        mm.retain(study.ob(k),slice(0,2376))
        bars=src[2376:].copy()
        bars[:,:,2]+=.223
        emit_triangles(mm,bars)
    elif k==99:
        high,low=cut(src,1,-setback)
        for t,fn in ((high,rooflevel),(low,terrace)):
            t[:,:,2]=fn(*t[:,:,:2].transpose(2,0,1))
            emit_triangles(mm,t)
    else:
        back,side=cut(src[12:],1,-setback)
        for t,fn in ((back,rooflevel),(side,terrace)):
            t[:,:,2]+=fn(*t[:,:,:2].transpose(2,0,1))-15.122
            emit_triangles(mm,t)
        mm.bar((0,-3.36,16.023),(8.542,.153,.391))
    study.replace(k,mm,'Retranqueo de la última planta y ajuste de las terrazas del 15 sin cambiar el paso cubierto.')
machine=f15.surface(piedra,qa.solid('02 · Terraza gris verdosa',(.322,.363,.333),.891),stone)
for name,corners in [
    ('first15',[(.65,-6.02),(3.244,-6.02),(3.244,-10.48),(.65,-10.48)]),
    ('second15',[(.65,-10.48),(3.244,-10.48),(3.244,-13.913),(.65,-13.913)]),
    ('rear15',[(-6.878,-26.17),(-.841,-26.17),(-.841,-28.43),(-7.12,-27.767)])]:
    fn=study.plane(name)
    machine.prism(corners,15.686,lambda x,y:fn(x,y)-.114,0)
    machine.prism(corners,lambda x,y:fn(x,y)-.114,fn,1)
# The photograph shows pale fins above the balcony. Section, finish and
# spacing are inferred, with no equipment added behind them.
for x in np.linspace(-3.847,3.847,18):
    machine.bar((x,-.187,14.581),(.082,1.176,.074),2)
for x in (-3.877,3.877):
    machine.bar((x,.136,13.63),(.092,.13,1.94),2)
machine.bar((0,.176,14.532),(7.865,.087,.099),2)
study.add(machine,'02 · 15 · Volúmenes altos y remate de la terraza',99)

# Roofs above the last pair of portals. The fall behind the ridge of 16
# has a second, lower plane. Returns over no. 17 support a short tile roof
# and a nearly flat terrace, without an extra storey.
def top_pair(label,f,facade,tiles,building,breakpoint,ridge):
    base=f.local(qa.coords(study.ob(building).data))[:,2].max()
    first=study.plane('roof'+label)
    second=study.plane('ridge16' if label=='16' else 'inner17')
    end=study.plane('rear16') if label=='16' else second
    delta=first(0,0)-.034-base
    # Keep every portal, beam and lower window in place.
    for index in facade+[tiles+2]:
        tri=triangles_in_frame(study.ob(index),f)
        mm=study.native_layer(f,index)
        back,front=cut(tri,1,-breakpoint)
        for seg,offset in ((front,delta),(back,9.069-base if label=='16' else delta)):
            seg[:,:,2]+=offset*np.clip((seg[:,:,2]-7.595)/(base-7.595),0.,1.)
            emit_triangles(mm,seg)
        study.replace(index,mm,'Encuentro de cornisa, ático y paramentos con las cotas de cubierta del '+label+'.')
    g=f.local(qa.coords(study.ob(tiles+1).data))
    oldridge=-g[:,1].min()*.5
    h=g[:,2].max()-base
    top=study.native_layer(f,tiles)
    trim=study.native_layer(f,tiles+1)
    rear,middle=cut(triangles_in_frame(study.ob(tiles),f),1,-breakpoint)
    middle,front=cut(middle,1,-ridge)
    for tri,fn in ((front,first),(middle,second),(rear,end)):
        if not len(tri) or (label=='17' and fn is second):continue
        x,y,z=tri[:,:,:3].transpose(2,0,1)
        native=base+h/oldridge*np.minimum(-y,2.*oldridge+y)
        tri[:,:,2]+=fn(x,y)-.031-native
        emit_triangles(top,tri)
    foot=np.array(study.reference['frames'][label]['footprint'])
    xy=f.local(np.c_[foot,np.zeros(len(foot))])[:,:2]
    for a,b in zip(xy,xy[1:]):
        marks=[0.,1.]
        if abs(b[1]-a[1])>.0001:
            for d in (ridge,breakpoint):
                s=(-d-a[1])/(b[1]-a[1])
                if .00001<s<.99999:marks.append(s)
        marks.sort()
        for u,v in zip(marks,marks[1:]):
            p,q=a+u*(b-a),a+v*(b-a)
            depth=-(p[1]+q[1])*.5
            fn=first if depth<ridge else second if depth<breakpoint else end
            lo=9.027 if label=='16' and depth>breakpoint else base+delta-.081
            n=(q-p)[::-1]*[1,-1]
            trim.face([(*p,lo),(*q,lo),(*q,fn(*q)-.031),(*p,fn(*p)-.031)],(*n,0))
    if label=='16':
        a,b=edges(label,breakpoint)
        y=-breakpoint
        trim.face([(a,y,end(a,y)-.081),(b,y,end(b,y)-.081),(b,y,second(b,y)-.031),
                   (a,y,second(a,y)-.031)],(0,-1,0))
        a,b=edges(label,ridge)
        y=-ridge
        trim.prism([(a,y-.086),(b,y-.086),(b,y+.086),(a,y+.086)],
                    lambda x,y:min(first(x,y),second(x,y))-.13,lambda x,y:max(first(x,y),second(x,y))+.007)
    else:
        rear,_=cut(triangles_in_frame(study.ob(206),f),1,-ridge)
        plateau=f.surface(qa.solid('02 · Mortero oscuro de azotea',(.272,.221,.19),.921))
        for tri in rear:
            plateau.face([(x,y,second(x,y))for x,y in tri[:,:2]],(0,0,1))
        a,b=edges(label,ridge)
        y=-ridge
        trim.face([(a,y,second(a,y)-.078),(b,y,second(b,y)-.078),(b,y,first(b,y)-.03),
                   (a,y,first(a,y)-.03)],(0,-1,0))
        study.add(plateau,'02 · 17 · Terraza tras el faldón',tiles)
    study.replace(tiles,top,'Recorte del tejar del '+label+' en las discontinuidades observadas desde el aire.')
    study.replace(tiles+1,trim,'Testeros y cierres de las pendientes del '+label+'.')

top_pair('16',f16,[216,218,219,220],232,216,7.976,4.632)
top_pair('17',f17,[186,187,188,189,190],207,188,9.537,2.973)

# White and red returns under the eaves. Protective slatted shades are
# indicated at two different levels. The dimensions are inferred, not readings.
entry17=f17.surface(redwall,piedra,qa.solid('02 · Persiana de madera color avellana',(.20,.081,.043),.724))
for sign in (-1,1):
    x=sign*1.692
    entry17.bar((x,.249,1.176),(.412,.038,3.611))
entry17.bar((0,.241,2.853),(3.675,.044,.478))
entry17.bar((0,.417,3.012),(3.472,.047,.251))
entry17.bar((0,.08,2.601),(3.123,.352,.068))
for i in range(19):
    entry17.bar((0,.061,5.296-i*.067),(1.004,.036,.064),2)
entry17.bar((0,.062,5.329),(1.079,.096,.112),2)
study.add(entry17,'02 · 17 · Jambas en almagra y persiana sobre la portada',188)
entry16=f16.surface(wood,stone,qa.solid('02 · Persiana clara del 16',(.612,.557,.473),.765))
entry16.bar((0,.152,2.507),(4.238,.388,.264))
entry16.bar((0,.343,2.535),(4.248,.021,.12))
for i in range(23):
    entry16.bar((0,.06,5.069-i*.063),(1.003,.034,.06),2)
entry16.bar((0,.062,5.113),(1.061,.082,.099),2)
study.add(entry16,'02 · 16 · Dintel de madera y persiana del primer balcón',216)

# Preserve every boundary of the existing archivolt. Longest-edge subdivision
# adds material samples for a subtle mottled surface, without photographic UVs.
for native in (202,203):
    src=triangles_in_frame(study.ob(native),f17)
    geom=src[:,:,:3]
    normal=np.cross(geom[:,1]-geom[:,0],geom[:,2]-geom[:,0])
    face=(np.abs(normal[:,1])>.000001)&(geom[:,:,1].mean(1)>-2.465)
    mm=study.native_layer(f17,native,~face)
    small=[]
    def divide(tri,n=0):
        xyz=tri[:,:3]
        v=xyz-np.roll(xyz,-1,axis=0)
        length=np.sum(v*v,axis=1)
        j=np.argmax(length)
        if length[j]<.068**2 or n>12:
            small.append(tri)
            return
        a,b,c=np.roll(tri,-j,axis=0)
        m=(a+b)*.5
        divide(np.array([a,m,c]),n+1)
        divide(np.array([m,b,c]),n+1)
    for tri in src[face]:divide(tri)
    fine=np.array(small)
    x,y,z=fine[:,:,:3].transpose(2,0,1)
    def stain(a,b):
        i,j=np.floor(a),np.floor(b)
        s,t=a-i,b-j
        s=s*s*(3.-2.*s)
        t=t*t*(3.-2.*t)
        def noise(u,v):return np.mod(np.sin(u*74.381+v*153.17)*31955.838,1.)-.5
        row0=(1.-s)*noise(i,j)+s*noise(i+1.,j)
        row1=(1.-s)*noise(i,j+1.)+s*noise(i+1.,j+1.)
        return (1.-t)*row0+t*row1
    grain=stain(x*4.3,z*4.3)+.79*stain(x*11.8,z*11.8)+.94*stain(x*47.5,z*47.5)
    var=np.clip(.742+.207*grain+.038*np.cos(1.63*x+8.65*z),.45,1.08)
    fine[:,:,5:8]*=var[:,:,None]*np.array([.959,.913,.88])
    emit_triangles(mm,fine)
    study.replace(native,mm,'Moteado mineral interpolado en la geometría original. Se conserva el perfil de la portada.')

rays=study.verify()
for o,d in lights:
    q,name=study.after.first(f13.world(o),f13.direction(d),.568)
    assert q is not None
study.report['arcades']={}
for label,frame,width,lo in [('13',f13,5.8984,.367),('14',f14,5.432,.295),('15',f15,8.395,-.299),('16',f16,4.515,-.633)]:
    controlled=loss=blocked=0
    # Public walkway along the gallery. No ledge, ramp or wall relocated.
    for y in np.linspace(-2.31,-.50,23):
        for h in np.linspace(lo+.14,lo+2.005,21):
            origin=frame.world([-width*.5-.027,y,h])
            direction=frame.direction([1,0,0])
            a,_=study.original.first(origin,direction,width+.054)
            b,_=study.after.first(origin,direction,width+.054)
            controlled+=1
            if a is None and b is not None:loss+=1
            if b is not None:blocked+=1
    print(label,'passage',controlled,loss,blocked)
    study.report['arcades'][label]=dict(samples=controlled,lost=loss,blocked=blocked)
    assert not loss
# Narrow rays across the five transverse arches. Reference the existing
# intrados and springing floor. Frequency is a sampling specification only.
for native,f in passage_checks.items():
    blocked=lost=0
    z0=qa.coords(study.ob(native).data)[:,2].min()+.14
    for x in np.linspace(-1.01,1.01,37):
        for h in np.linspace(.128,2.025,29):
            src=f.world((x,-.388,z0+h))
            ray=f.direction((0,1,0))
            before,_=study.original.first(src,ray,.776)
            after,_=study.after.first(src,ray,.776)
            if after is not None:blocked+=1
            if before is None and after is not None:lost+=1
    print('arch',native,'lost',lost,'blocked',blocked)
    study.report['arcades']['arch'+str(native)]=dict(samples=37*29,blocked=blocked,lost=lost)
    assert not lost
# Irrespective of roof targets, test the actual openings from pedestrian height.
study.report['shut']={}
for label,f,ranges in [
    ('13',f13,[(-1.09,1.04,-2.337,.5,2.286)]),
    ('14',f14,[(-1.783,1.772,-2.331,.48,2.561)]),
    ('15',f15,[(-3.48,-.308,-2.337,-.104,1.79),(.28,3.396,-2.337,-.105,1.808)]),
    ('16',f16,[(.489,1.308,-2.45,-.515,1.492),(-1.438,-.858,-2.45,.64,1.532)]),
    ('17',f17,[(-.86,.846,-2.166,-.514,1.369)])]:
    n=miss=0
    for x0,x1,y,z0,z1 in ranges:
        for x in np.linspace(x0,x1,15):
            for z in np.linspace(z0,z1,21):
                hit,_=study.after.first(f.world((x,y,z)),f.direction((0,-1,0)),.844)
                n+=1
                if hit is None:miss+=1
    study.report['shut'][label]=dict(samples=n,misses=miss)
    print('closed',label,n,miss)
    assert not miss
# Named domains identify covered public space without assigning private
# interiors to exterior phases in the web model.
public_keys={37,40,53,54,55,56,58,61,71,72,73,74,76,79,88,89,90,91,93,97,
             192,193,194,201,202,203,204,205,222,223,224,225,227,230}
for o in [study.ob(int(k))for k in study.report['actions']]+[bpy.data.objects[k]for k in study.report['targets']]:
    key=o.get('study_target_native_index',o.get('source_native_index'))
    o['study_domain']='galería pública' if key in public_keys else 'fachada y cubierta'
study.scene['study_domain']='Exterior y pasos cubiertos. Las viviendas permanecen cerradas.'
study.scene['study_materials']='PBR Principled BSDF. UV y texturas empaquetadas de origen. Variación por vértice y materiales minerales sin luz emitida.'
study.scene['study_lighting']='Sol y mundo originales. Faroles geométricos sin emisión. Luz de relleno temporal solo en las vistas de cotejo.'
study.report['sources']=[
    'Ayuntamiento de Sagunto. PEP tomo I, fichas 133 a 138. Contraste de fotografías de 2018, 2026 y Rutas Jaume I.',
    'Institut Cartogràfic Valencià, Generalitat Valenciana. Ortofoto verdadera RGBI de 2025, 15 cm, CC BY. Consulta de geometría.',
    'Plantas de la escena nativa. © colaboradores de OpenStreetMap ODbL y Dirección General del Catastro.']

study.save('Se revisan las galerías públicas y las cubiertas del 12 al 17. El Almudín se estudia desde el paso público. '
           'Se conservan las luces y el terreno de referencia de la base compartida.',
           ['Suelos y rasantes','Interiores privados','Almacenes y horno desaparecidos',
            'Cotas compartidas con Santa María y tímpano retirado del 7–8'],
           improved=['building'+str(i)for i in range(12,18)]+['westAll','westWhole']+list(study.fits),
           unchanged=('otherFronts','context'))
