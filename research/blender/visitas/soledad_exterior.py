"""Fitted upper envelope, six buttresses and low lateral roofs at El Calvari.

Constructed from the registered, per-echo controls in medir_calvario.py.
Coordinates in metres, with Y pointing towards the semicircular sanctuary.
"""
import math
import numpy as np
import taller as qa

W=3.425    # upper wall face
R=3.56     # eaves between the two observed roof populations
L=5.46     # lower wall
E=5.595    # lower eave
F=.351
SEAT=.031
DOWN=(0,0,-1)
UP=(0,0,1)

def pair(a,b,n):
    t=np.linspace(a,b,n+1)
    return zip(t[:-1],t[1:])

def segment(mm,a,b,z0,z1,normal,slot=0,color=(1,1,1,1)):
    h0=z0 if callable(z0) else lambda x,y:z0
    h1=z1 if callable(z1) else lambda x,y:z1
    mm.face([(*a,h0(*a)),(*b,h0(*b)),(*b,h1(*b)),(*a,h1(*a))],normal,slot,color)

def tile(mm,a,b,za,zb,width,slot=0,tip=None,high=.039,lip=False):
    """Convex, tapered trough cap with five distinct points per cross section."""
    a,b=np.asarray(a),np.asarray(b)
    axis=(b-a)/np.linalg.norm(b-a)
    transverse=np.array([-axis[1],axis[0]])
    def cross(p,h,r,camber):
        return [(*list(p+transverse*r*t),h+camber*f)
            for t,f in [(-1.,-.052),(-.67,.66),(0.,1.),(.67,.66),(1.,-.052)]]
    q=cross(a,za,width*.5,high)
    r=cross(b,zb,(tip if tip else width)*.5,high+.008)
    for k in range(4):mm.face([q[k],q[k+1],r[k+1],r[k]],UP,slot)
    if lip:
        base=[(x,y,z-.013) for x,y,z in q]
        for k in range(4):mm.face([q[k],q[k+1],base[k+1],base[k]],(*-axis,0),slot)

def course(mm,a,b,h,pitch=.383,width=.141,tip=None,slot=0,irregular=False,camber=.039,seed=0):
    a,b=np.array(a),np.array(b)
    v=b-a
    length=np.linalg.norm(v)
    n=max(1,round(length/pitch))
    k=0
    for p,q in pair(0.,1.,n):
        x=a+v*p
        y=a+v*min(1.,q+.012/length)
        wp=width if tip is None else width*(1-p)+tip*p
        wq=width if tip is None else width*(1-q)+tip*q
        idx=(seed*17+k*29+(seed+k*7)**2//3)%len(mm.materials) if irregular else slot
        tile(mm,x,y,h(*x)+.003,h(*y),wp,idx,wq,camber,k==0)
        k+=1
    return n

def apron(mm,p,q,h,out,depth=.085):
    segment(mm,p,q,lambda x,y:h(x,y)-depth,h,out)

def side_x(sign,y):
    # Return into the preserved width of the V7 front wall. Everything aft
    # of 0.94 m is planar, so the four irregular pockets remain undistorted.
    depth=min(1.,max(0.,(y-F)/(.94-F)))
    initial=4.802 if sign>0 else 5.29
    return sign*((1-depth)*initial+depth*L)

def shell(st):
    f=st.f
    U,V,H,neg,pos,cone,rise=st.fits['nave_abside']['coefficients']
    def hi(x,y):
        return H+min(y-V,0)*rise-math.hypot((x-U)*(neg if x<U else pos),max(y-V,0)*cone)-SEAT
    low={1:st.plane('ala_oeste'),-1:st.plane('ala_este')}
    def wing(x,y):return low[1 if x>0 else -1](x,y)-SEAT
    tiles=st.native_layer(f,295)
    ridge=st.native_layer(f,296)
    lip=st.native_layer(f,297)
    apse=st.native_layer(f,292)
    wall=st.native_layer(f,361)
    surfaces=st.native_layer(f,0)
    pockets=st.native_layer(f,1)
    reveals=st.native_layer(f,2)
    sill=f.surface(*wall.materials)
    ntiles=0
    seq=0
    for sign,idx in [(1,290),(-1,291)]:
        mm=st.native_layer(f,idx)
        e=sign*R
        poly=[(U,F),(e,F),(e,V),(U,V)]
        mm.face([(*p,hi(*p))for p in poly],UP)
        apron(lip,(e,F),(e,V),hi,(sign,0,0))
        apron(lip,(U,F),(e,F),hi,(0,-1,0))
        for r0,r1,h0,h1 in [(W,R,.12,.085),(W,W+.073,.166,.127),(W+.073,W+.073,.127,.1)]:
            sill.face([(sign*r,y,hi(sign*r,y)-off)for r,y,off in
              [(r0,F,h0),(r0,V,h0),(r1,V,h1),(r1,F,h1)]],(sign,0,-1))
        segment(wall,(U,F),(e,F),4.09,hi,(0,-1,0))
        for lo,hi_y in pair(F,V,34):
            mid=(lo+hi_y)*.5
            ntiles+=course(tiles,(e,mid),(U+.045*sign,mid),hi,irregular=True,seed=seq)
            seq+=1
        st.replace(idx,mm,'Faldón de la nave según la muestra de ajuste, con pendiente longitudinal y arranque de cabecera.')
    # The eave is semicircular. Every support triangle and tile strip points
    # towards the fitted ridge end, independently of the cadastral centroid.
    center=(U,V)
    def fan(theta,r=R):
        return (r*math.cos(theta),V+r*math.sin(theta))
    nfan=54
    for phi,psi in pair(0.,math.pi,nfan*2):
        a,b=fan(phi),fan(psi)
        normal=(math.cos((phi+psi)*.5),math.sin((phi+psi)*.5),0)
        apse.face([(*p,hi(*p))for p in [center,a,b]],UP)
        apron(lip,a,b,hi,normal)
        p,q=fan(phi,W),fan(psi,W)
        segment(wall,p,q,-1.7,lambda x,y:hi(x,y)-.025,normal)
        for r0,r1,h0,h1 in [(W,R,.12,.085),(W,W+.073,.166,.127),(W+.073,W+.073,.127,.1)]:
            sill.face([(*p,hi(*p)-off)for p,off in
               [(fan(phi,r0),h0),(fan(psi,r0),h0),(fan(psi,r1),h1),(fan(phi,r1),h1)]],
               (normal[0],normal[1],-1))
    for phi,psi in pair(0.,math.pi,nfan):
        a=np.array(fan((phi+psi)*.5))
        b=np.array(center)+.04*(a-center)
        ntiles+=course(tiles,a,b,hi,width=.147,tip=.012,irregular=True,seed=seq)
        seq+=1
    def crest(x,y):return hi(x,y)+.028
    course(ridge,(U,F),(U,V+.035),crest,pitch=.422,width=.252,camber=.084)
    for angle in [math.pi*.25,math.pi*.75]:
        a=np.array(fan(angle))*.985+np.array(center)*.015
        course(ridge,a,np.asarray(center),crest,pitch=.422,width=.208,camber=.061)
    st.replace(292,apse,'Cabecera de trazado semicircular inferido. Testada radial en lugar del recorte oblicuo de parcela.')
    st.replace(296,ridge,'Caballete longitudinal y dos limatesas con cobijas solapadas, según la fotografía posterior de 2018.')

    windows=[]
    for sign,key,wing_id,first in [(1,'oeste',293,333),(-1,'este',294,347)]:
        side=sign*W
        x=sign*L
        e=sign*E
        end=10.77 if sign>0 else 7.73
        outer=end+.114
        n=(sign,0,0)
        # Re-register the V7 reveals and their frames without changing the
        # aperture height, width, axial position or number of light openings.
        cursor=F
        for anchor in (first,first+7):
            verts=f.local(qa.coords(st.ob(anchor).data))
            shift=sign*(W-np.max(np.abs(verts[:,0])))
            for k in range(anchor,anchor+7):
                ob=st.ob(k)
                st.revise(k,qa.coords(ob.data)+f.direction((shift,0,0)),
                          'Traslación al paramento medido de la nave. Carpintería y sección de V7 conservadas.')
            y0,z0=verts[:,1:].min(0)
            y1,z1=verts[:,1:].max(0)
            windows.append(dict(side=sign,opening=anchor,y0=float(y0),y1=float(y1),z0=float(z0),z1=float(z1),
                                depth=.14,outerX=side))
            segment(wall,(side,cursor),(side,y0),4.61,hi,n)
            segment(wall,(side,y0),(side,y1),4.61,z0,n)
            segment(wall,(side,y0),(side,y1),z1,hi,n)
            cursor=y1
        segment(wall,(side,cursor),(side,V),4.61,hi,n)
        # The western wing continues past the apse. The other ends at the rear buttress.
        def xinner(y):
            return sign*max(1.59,math.sqrt(max(0.,W*W-max(0.,y-V)**2))-.02)
        def xouter(y):return side_x(sign,y)+sign*(E-L)
        wing_mm=st.native_layer(f,wing_id)
        sections=[F,.94,V,*np.linspace(V,outer,31)[1:]]
        for a,b in zip(sections[:-1],sections[1:]):
            p=(xinner(a),a)
            q=(xouter(a),a)
            r=(xouter(b),b)
            s=(xinner(b),b)
            wing_mm.face([(*t,wing(*t))for t in (p,q,r,s)],UP)
            apron(lip,q,r,wing,n)
            if a==F:apron(lip,p,q,wing,(0,-1,0))
            if b==outer:apron(lip,s,r,wing,(0,1,0))
            if sign>0 and b>V+2.9:apron(lip,p,s,wing,(-1,0,0))
            sill.face([(*t,wing(*t)-d)for t,d in [(q,.085),(r,.085),
                ((side_x(sign,b),b),.157),((side_x(sign,a),a),.157)]],(sign,0,-1))
        for a,b in pair(F,outer,round((outer-F)/.201)):
            ymid=(a+b)*.5
            inside=max(abs(xinner(b)),abs(xinner(a)))+.005
            outside=min(abs(xouter(a)),abs(xouter(b)))
            ntiles+=course(tiles,(sign*outside,ymid),(sign*inside,ymid),wing,irregular=True,seed=seq)
            seq+=1
        st.replace(wing_id,wing_mm,'Faldón bajo '+key+' y remate posterior según retornos directos del ala.')
        rings=st.reference['openings'][key]
        for tri in st.reference['openings'][key+'_wall']:
            surfaces.face([(x,y,z)for y,z in tri],n,0,(.982,.982,.982,1))
        segment(surfaces,(x,.94),(x,end),4.4,wing,n)
        segment(surfaces,(side_x(sign,F),F),(x,.94),-1.7,wing,n)
        segment(surfaces,(side,F),(side_x(sign,F),F),-1.7,wing,(0,-1,0))
        for ring in rings:
            front=[(x,y,z)for y,z in ring]
            back=[(x-sign*.122,y,z)for y,z in ring]
            centerline=np.mean(front,axis=0)
            for a,b in zip(range(len(ring)),[1,2,3,4,0]):
                direction=centerline-(np.array(front[a])+front[b])*.5
                reveals.face([front[a],front[b],back[b],back[a]],direction,0,(.704,.67,.59,1))
            pockets.face(back,n,0,(.11,.1,.08,1))
        if sign>0:
            segment(wall,(x,end),(1.69,end),-1.7,wing,(0,1,0))
            stop=V+math.sqrt(W**2-1.69**2)
            segment(wall,(1.69,end),(1.69,stop-.007),-1.7,wing,(-1,0,0))
        else:
            segment(wall,(x,end),(xinner(end),end),-1.7,wing,(0,1,0))
        for h0,h1,dx in [(.21,.16,.026),(.16,.131,.044)]:
            sill.prism([(x,.94),(x+sign*dx,.94),(x+sign*dx,end),(x,end)],
                lambda x,y:wing(x,y)-h0,lambda x,y:wing(x,y)-h1)
    st.report['registeredWindows']=windows
    st.replace(0,surfaces,'Alineación de ambos flancos bajo el borde medido. Ocho oquedades dibujadas a partir de sus polígonos V7.')
    st.replace(1,pockets,'Fondos a 122 mm en las mismas ocho oquedades. Continúan cegadas.')
    st.replace(2,reveals,'Derrames de las ocho oquedades en los paños de cal ajustados.')
    st.replace(295,tiles,'Hileras de teja curva sobre los faldones y abanico radial, con extremos y seis tonos de arcilla V7.')
    st.replace(297,lip,'Cantos inferiores continuos, con el alero posterior curvo.')
    st.replace(361,wall,'Lienzo de nave con cuatro vanos, semicírculo exterior y testeos diferenciados de las alas.')
    st.add(sill,'04 · Dobles hiladas bajo alero y remate sobre la cal')
    st.report['envelope']=dict(tiles=ntiles,radialRows=nfan,highEaveM=R,wallFaceM=W,lowEaveM=E,
        lowWallM=L,seatM=SEAT,westEndM=10.77,eastEndM=7.73,joinY=V,centerX=U)
    # Each peak uses only the *multiple* pulses within its band. Single
    # returns are assessed separately against the resulting triangles.
    report=[]
    for sign,key,top,bottom in [(1,'oeste',298,362),(-1,'este',302,364)]:
        for j,(ya,yb) in enumerate([(F+.002,1.15),(3.735 if sign>0 else 3.584,4.545),
                                     (7.01,7.99) if sign>0 else (6.98,7.79)]):
            actual=st.reference['supports'][key+str(j)]
            def roof(x,y):return actual['slope']*x+actual['intercept']-.02
            old=j<2
            def build(k):return st.native_layer(f,k) if old else f.surface(*st.ob(k).data.materials)
            cover=build(top+2*(j if old else 1))
            rows=build(top+2*(j if old else 1)+1)
            pier=build(bottom+(j if old else 1))
            def outer(y):return sign*(5.419 if y>.94 else min(5.42,abs(side_x(sign,y))+.11))
            def inner(y):return sign*min(W-.002,math.sqrt(W**2-max(0.,y-V)**2)-.018)
            def ledges(width):
                corner=[(sign*(5.419-width),.898)] if j==0 and sign>0 else []
                return [(inner(ya+width),ya+width),(outer(ya+width)-width*sign,ya+width),
                        *corner,(outer(yb-width)-width*sign,yb-width),(inner(yb-width),yb-width)]
            cover.prism(ledges(0),lambda x,y:roof(x,y)-.094,roof)
            pier.prism(ledges(.008 if j==0 else .06),lambda x,y:wing(x,y)-.026,lambda x,y:roof(x,y)-.089)
            count=0
            for yl,yr in pair(ya,yb,max(2,round((yb-ya)/.204))):
                yy=(yl+yr)*.5
                ax=outer(yl)-.017*sign
                bx=inner(yr)+.023*sign
                count+=course(rows,(ax,yy),(bx,yy),roof,width=.134)
            note='Contrafuerte '+key+' '+str(j+1)+' ajustado al estrato intermedio de pulsos con ecos múltiples.'
            if old:
                st.replace(top+j*2,cover,note)
                st.replace(top+j*2+1,rows,note)
                st.replace(bottom+j,pier,note)
            else:
                st.add(cover,'04 · Tejaroz posterior '+key)
                st.add(rows,'04 · Cobijas del contrafuerte posterior '+key)
                st.add(pier,'04 · Contrafuerte del presbiterio '+key)
            report.append(dict(side=key,number=j+1,tiles=count,y=[ya,yb],new=not old,
                               fit=actual['fit'],supportDepthM=.094))
    st.report['buttresses']=report
