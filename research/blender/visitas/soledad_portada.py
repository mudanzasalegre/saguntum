"""Front and bell of the Soledad. Geometry and colours, no embedded reference photos."""
import numpy as np
import math
import json
import taller as qa
from soledad_exterior import pair,segment,W

FR=-.155
BK=.364
DOOR=.216
RECESS=.137
FG=(0,-1,0)

def poly(mm,points,y,n=FG,color=(1,1,1,1)):
    mm.face([(x,y,z)for x,z in points],n,0,color)
def slab(mm,a,b,y0,y1,out,col=(1,1,1,1)):
    mm.face([(x,y,z)for (x,z),y in [(a,y0),(b,y0),(b,y1),(a,y1)]],out,0,col)
def arch(x,z,r):
    return [(x+math.cos(t)*r,z+math.sin(t)*r)for t in np.linspace(0,math.pi,33)]
def lathe(mm,cx,cy,profile,n=20,slot=0,col=(1,1,1,1)):
    for (r0,z0),(r1,z1) in zip(profile,profile[1:]):
        for a,b in pair(0,math.tau,n):
            xy=[(cx+r*math.cos(t),cy+r*math.sin(t),z)
                 for t,r,z in [(a,r0,z0),(b,r0,z0),(b,r1,z1),(a,r1,z1)]]
            p=(a+b)*.5
            mm.face(xy,((z1-z0)*math.cos(p),(z1-z0)*math.sin(p),r0-r1),slot,col)
def finial(mm,x,y,base,size=.087):
    mm.bar((x,y,base+.048),(2.34*size,2.34*size,.096))
    profile=[(size*.48,base+.093)]
    for a in np.linspace(-1.32,math.pi*.5,8):
        profile.append((math.cos(a)*size,base+.093+size*(math.sin(a)+.98)))
    lathe(mm,x,y,profile,12,col=(.76,.75,.70,1))

def facade(st):
    f=st.f
    measure=json.loads((st.folder/'ca04-front.json').read_text(encoding='utf8'))
    fixed=np.load(st.folder/'ca04-front.npz')
    st.report['facadeRegistration']=measure
    layers={i:st.native_layer(f,i)for i in [3,4,6,7,9,10,12,13,20]}
    lime,ochre,joint,ball,door,gap,white,panel,spheres=layers.values()
    for tri in fixed['render']:poly(ochre,tri,FR)
    for tri in fixed['rear']:poly(ochre,tri,BK,(0,1,0))
    paint=(.89,.851,.75,1)
    for tri in fixed['seams']:poly(joint,tri,FR-.0018,color=paint)
    profile=measure['profile']
    for p,q in [(profile[0],(-5.294,-1.37)),(profile[-1],(4.808,-1.37))]:
        slab(ochre,p,q,FR,BK,(p[0],0,0))
    # A shallow weathering above the eaves and a deeper cap behind the
    # bell, supported by the 17 high returns in front of the roof fit.
    for a,b in zip(profile,profile[1:]):
        x0,z0=a
        x1,z1=b
        out=np.array([z0-z1,0.,x1-x0])
        out=out/np.linalg.norm(out)
        slab(ochre,a,b,FR,BK,out)
        for t0,t1,ya,yb in [(0,.048,FR-.018,BK+.018),(.048,.094,FR-.046,BK+.045)]:
            p0=np.asarray(a)+out[[0,2]]*t0
            p1=np.asarray(a)+out[[0,2]]*t1
            q0=np.asarray(b)+out[[0,2]]*t0
            q1=np.asarray(b)+out[[0,2]]*t1
            poly(joint,[p0,q0,q1,p1],ya,color=paint)
            poly(joint,[p0,q0,q1,p1],yb,(0,1,0),paint)
            slab(joint,p1,q1,ya,yb,out,paint)
            slab(joint,p0,q0,ya,yb,-out,paint)
    # Independent back weathering, kept below the white moulding.
    cap=f.surface(*st.ob(18).data.materials)
    ridges=[(-3.56,7.53),(-2.87,7.89),(-2.25,8.205),(-1.43,8.477),
            (-1.04,8.73),(-.98,9.21),(-.83,9.255),(.83,9.255),
            (.98,9.215),(1.05,8.725),(1.62,8.53),(2.28,8.325),(2.94,7.897),(3.56,7.51)]
    roof=st.fits['nave_abside']['coefficients']
    def seat(x):
        return roof[2]-.16-abs(x-roof[0])*(roof[3] if x<roof[0]else roof[4])
    for a,b in zip(ridges,ridges[1:]):
        z0,z1=a[1],b[1]
        bb=[(a[0],seat(a[0])),(b[0],seat(b[0])),b,a]
        poly(cap,bb,1.015,(0,1,0))
        poly(cap,bb,BK-.001,FG)
        slab(cap,a,b,BK-.001,1.015,(z0-z1,0,b[0]-a[0]))
    st.add(cap,'04 · Trasdós y encuentro del hastial con la cubierta')
    for x,z in [(-5.020,5.72),(4.565,5.72),(-3.265,7.575),(3.251,7.575)]:
        finial(ball,x,.104,z)
    for x in [-.779,.779]:finial(spheres,x,.15,9.268,.091)
    # Keep the same threshold and a double opaque leaf at the back of
    # the reveal. The wall is bored for the arch, the leaf remains closed.
    x,sill,h,r=measure['door']
    arc=arch(x,h,r)
    q=[(x+r,sill),*arc,(x-r,sill)]
    for a,b in zip(q,q[1:]):
        slab(lime,a,b,FR,DOOR,(x-a[0],0,min(0,h-a[1])))
    slab(lime,q[0],q[-1],-.185,DOOR,(0,0,1))
    poly(lime,arc,DOOR)
    for sign in [-1,1]:
        a,b=sorted([.729*sign,r*sign])
        lime.box((a,DOOR,sill),(b,.46,h))
        a,b=sorted([.0028*sign,.729*sign])
        door.box((a,DOOR,sill),(b,DOOR+.112,h),color=(.16,.172,.18,1))
    gap.box((-.003,DOOR+.004,sill),(.003,DOOR+.11,h),color=(.05,.05,.05,1))
    # A row of thin vertical seams in the metal-faced leaves.
    for sign in [-1,1]:
        for x in [.269,.521]:
            gap.bar((x*sign,DOOR-.001,(sill+h)*.5),(.002,.003,h-sill),color=(.087,.092,.10,1))
    means=[[],[],[]]
    for k in [14,15,16]:
        obj=st.ob(k)
        pos=f.local(qa.coords(obj.data))
        for i,(u,sill,h,r) in enumerate(measure['panels']):
            mask=(pos[:,0]<-2. if i==0 else pos[:,0]>2. if i==2 else np.abs(pos[:,0])<1.6)
            if k==14:means[i]=((pos[mask].min(0)+pos[mask].max(0))*.5).tolist()
            pos[mask]+=np.array([u,.074,sill+(.80 if i==1 else .691)])-means[i]
        st.revise(k,f.world(pos),'Panel V7 en su hornacina. Se conserva la representación cerámica previa y cambia su posición.')
    for u,sill,h,r in measure['panels']:
        arc=arch(u,h,r)
        q=[(u+r,sill),*arc,(u-r,sill)]
        poly(panel,q,RECESS,color=(.79,.766,.674,1))
        for a,b in zip(q,q[1:]):
            norm=(u-a[0],0,min(0,h-a[1]))
            slab(white,a,b,FR,RECESS,norm,paint)
        slab(white,q[0],q[-1],FR,RECESS,(0,0,1),paint)
        outside=r+(.329 if sill<3. else .312)
        for radius in [r+.012,outside-.009]:
            p=arch(u,h,radius-.011)
            v=arch(u,h,radius+.011)
            for k in range(32):
                poly(white,[p[k],p[k+1],v[k+1],v[k]],FR-.0024,color=paint)
        for theta in np.linspace(0,math.pi,8):
            poly(white,[(u+math.cos(theta)*rho-math.sin(theta)*w,
                         h+math.sin(theta)*rho+math.cos(theta)*w)
                        for rho,w in [(r,.011),(outside,.011),(outside,-.011),(r,-.011)]],FR-.003,color=paint)
    # The V7 brick map contains its own broad joints. Sample the plaster
    # interior only. The new, explicit fine seams carry the entire pattern.
    u=np.asarray(ochre.uv)
    ochre.uv=(.074+.341*(u-u.min(0))/np.ptp(u,axis=0)).tolist()
    for k,note in [(3,'Revelado de la portada de medio punto y fondo opaco de cal.'),
                   (4,'Muro de fachada con tres hornacinas excavadas, portada y remate mixtilíneo.'),
                   (6,'Juntas de esgrafiado de 24 a 26 mm recortadas en los arcos y moldura sobre el perfil.'),
                   (7,'Cuatro bolas de remate sobre los arranques de la cornisa.'),
                   (9,'Dos hojas ciegas al fondo del derrame, mismo eje de puerta.'),
                   (10,'Junta central y paños del cierre.'),
                   (12,'Revelados de las hornacinas y filetes radiales blancos a nivel del esgrafiado.'),
                   (13,'Fondos de las tres hornacinas a 292 mm del frente.'),
                   (20,'Dos remates redondos sobre podio donde nace la espadaña.')]:
        st.replace(k,layers[k],note)
    # The V7 remap left two small floating polygons from old eaves in the
    # stone material. Keep every original vertex and triangle of the steps.
    stone=st.ob(17)
    m=stone.data
    indices=qa.array(m.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
    keep=qa.coords(m)[indices][:,:,2].max(1)<1.
    assert keep.sum()==160
    st.replace(17,st.native_layer(f,17,keep),'Retirada de cuatro triángulos sueltos del alero. Las contrahuellas se conservan íntegras.')
    return measure

def belfry(st):
    f=st.f
    bronze=st.native_layer(f,21)
    yoke=st.native_layer(f,22)
    iron=st.native_layer(f,23)
    cross=st.native_layer(f,11)
    cx=.047
    cy=.145
    z=9.498
    patina=(.171,.119,.074,1)
    timber=(.147,.108,.074,1)
    dark=(.052,.046,.039,1)
    # The rim is 2 cm thick. The vertical cross section describes the
    # inside as well as the outside, leaving space for the actual clapper.
    section=[(0.,.177),(.046,.176),(.053,.151),(.055,.107),(.068,.070),
             (.084,.039),(.105,.014),(.105,0),(.125,0),(.124,.017),
             (.112,.024),(.102,.039),(.093,.053),(.079,.081),
             (.071,.106),(.068,.147),(.066,.177),(.063,.188),(.051,.195),(.024,.20),(0.,.20)]
    lathe(bronze,cx,cy,[(r,z+h)for r,h in section],24,col=patina)
    for h in [.007,.014,.036,.042,.048,.134,.139,.166,.171]:
        r=np.interp(h,*np.array(section[8:]).T[::-1])
        ring=[(r+delta,z+h+offset)for offset,delta in [(-.0021,-.002),(-.0008,.0017),(.0008,.0017),(.0021,-.002)]]
        lathe(bronze,cx,cy,ring,24,col=(.209,.162,.083,1))
    for j in [-1,0,1]:
        pts=[(cx+.013*math.cos(t),cy+.019*j,z+.195+.029*math.sin(t))for t in np.linspace(0,math.pi,7)]
        for a,b in zip(pts,pts[1:]):bronze.cylinder(a,b,.0045,steps=6,color=patina)
    iron.cylinder((cx,cy,z-.048),(cx,cy,z+.174),.008,steps=8,color=dark)
    lathe(iron,cx,cy,[(0.,z-.063),(.016,z-.055),(.019,z-.024),(.011,z-.004),(0.,z+.002)],12,col=dark)
    def block(z1,z2,lo,hi,r):
        front=[(cx-lo,cy-r,z1),(cx+lo,cy-r,z1),(cx+hi,cy-r,z2),(cx-hi,cy-r,z2)]
        back=[(x,cy+r,h)for x,_,h in front]
        yoke.face(front,FG,0,timber)
        yoke.face(back,(0,1,0),0,timber)
        for i,n in enumerate([(0,0,-1),(1,0,0),(0,0,1),(-1,0,0)]):
            j=(i+1)%4
            yoke.face([front[i],front[j],back[j],back[i]],n,0,timber)
    block(9.708,9.805,.188,.188,.058)
    block(9.805,9.883,.107,.087,.052)
    block(9.883,9.971,.083,.087,.050)
    block(9.971,10.036,.087,.115,.050)
    block(10.036,10.073,.115,.129,.054)
    block(10.073,10.096,.137,.137,.059)
    iron.cylinder((-.231,cy,9.755),(.258,cy,9.755),.014,steps=8,color=dark)
    for sign in [-1,1]:
        iron.cylinder((cx+sign*.026,cy-.065,9.717),
                      (cx+sign*.078,cy-.065,10.112),.006,steps=6,color=dark)
        iron.bar((cx+sign*.081,cy-.041,10.107),(.022,.035,.021),color=dark)
        for side in [-1,1]:
            iron.bar((cx+sign*.174,cy+.059*side,9.754),(.012,.009,.088),color=dark)
    # A stationary crank and counterweight. The 1860 bell remains silent.
    iron.cylinder((.229,cy,9.755),(.227,cy-.052,9.644),.007,steps=8,color=dark)
    for a,b in [((cx,cy,10.655),(cx,cy,11.278)),((cx-.164,cy,11.082),(cx+.164,cy,11.082))]:
        cross.cylinder(a,b,.016,steps=6,color=dark)
    for sign in [-1,1]:
        pts=[(cx+sign*(.056+.053*math.cos(t)),cy,10.964+.105*math.sin(t))
             for t in np.linspace(1.7,math.tau,13)]
        for a,b in zip(pts,pts[1:]):cross.cylinder(a,b,.005,steps=5,color=dark)
        # Match the central lock positions to the closed leaves below.
        cross.bar((sign*.084,DOOR-.024,1.023),(.024,.022,.172),color=dark)
        for h in [.946,1.098]:
            cross.cylinder((sign*.084,DOOR-.024,h),(sign*.084,DOOR+.003,h),.009,color=dark)
    st.replace(11,cross,'Cruz de coronación y dos tiradores sobre las hojas cerradas.')
    st.replace(21,bronze,'Bronce de 25 × 20 cm, borde de 2 cm, nueve cordones y tres asas sencillas documentadas.')
    st.replace(22,yoke,'Truja antigua de perfil local según la ficha 2832 de Campaners.')
    st.replace(23,iron,'Badajo, ejes, flejes y cigüeñal inmóviles documentados.')
    st.report['bell']=dict(diameterM=.25,heightM=.2,lipM=.02,cordons=[2,3,2,2],
        handles=3,year=1860,clapper=True,stationary=True,inscriptions=False,
        source='https://campaners.com/php/campana1.php?numer=2832')
