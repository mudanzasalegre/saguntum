"""Ermita de la Magdalena, carrer del Castell 42.

Geometría nueva sin imágenes externas. Las convenciones de posición, anclaje
y fotografía de control de cada superficie se detallan en el informe 03.
"""
import math
import numpy as np
import taller as qa
from estudio import triangles_in_frame,emit_triangles
from cubrir import tile_skin,tint

def material(name,rgb,r=.8,m=0):
    mat=qa.solid('JU · '+name,rgb,r)
    mat.metallic=m
    mat.roughness=r
    mat.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=m
    return mat

def turning(mm,cx,cy,profile,slot=0,steps=24):
    """Surface of revolution. The outer profile rises from foot to neck."""
    def radial(t):
        return np.array([math.cos(t),math.sin(t),0.])
    sides=np.linspace(0,math.tau,steps+1)
    sides=np.column_stack([np.cos(sides),np.sin(sides),np.zeros_like(sides)])
    center=np.array([cx,cy,0.])
    for (r,h),(s,k) in zip(profile,profile[1:]):
        p=center+r*sides+[0,0,h]
        q=center+s*sides+[0,0,k]
        for j in range(steps):
            mm.face([p[j],p[j+1],q[j+1],q[j]],(sides[j]+sides[j+1])*(k-h)+[0,0,2*(r-s)],slot)

def rod(mm,line,r,slot=0,sides=8):
    for a,b in zip(line,line[1:]):
        mm.cylinder(a,b,r,slot,sides)

def roof(study,f):
    plane=study.plane('magdalena')
    shell=triangles_in_frame(study.ob(462),f)
    assert len(shell)==1720
    wall=study.native_layer(f,462,np.r_[0:946,954:1720])
    old=shell[946:952].copy()
    assert abs(old[:,:,2].max()-9.41861)<.001
    u=old[:,:,:3]
    x,y,z=u.transpose(2,0,1)
    z[:]=np.where(z>7.,plane(x,y)-.114,z)
    emit_triangles(wall,old)
    study.replace(462,wall,'Magdalena. Medianeras 946–951 a la cota del faldón y retirada de la tapa plana 952–953.')
    masonry=material('cal de la espadaña',(.729,.697,.623))
    clay=material('barro cocido de la ermita',(.411,.194,.104),.91)
    mm=f.surface(masonry,clay)
    perimeter=f.local(np.c_[study.reference['frames']['capilla']['footprint'],np.zeros(5)])[:4,:2]
    mm.prism(perimeter,lambda x,y:plane(x,y)-.114,lambda x,y:plane(x,y)-.029,0)
    for indices in [(0,1,2),(2,3,0)]:
        tile_skin(mm,perimeter[list(indices)],plane,1,(-1.,.04),.204,.054,-.026)
    # Back of the front cornice and continuous seat under the brick opening.
    mm.prism([(-1.655,.055),(1.692,.055),(1.688,.16),(-1.657,.16)],8.265,9.45)
    mm.prism([(-.52,.16),(.575,.16),(.575,.418),(-.52,.418)],8.59,9.454)
    for x0,x1 in [(-1.647,-.52),(.575,1.66)]:
        mm.prism([(x0,.160),(x1,.160),(x1,.332),(x0,.332)],8.305,9.454)
    study.add(mm,'JU · Magdalena · teja curva y dorso de cornisa',475)
    study.report['roofLot462']={'removedNativeTriangles':[952,953],'adaptedNativeTriangles':[946,951],
        'remainingNativeTriangles':1712,'surface':'magdalena','slope':study.fits['magdalena']['coefficients'],
        'heightRangeM':[min(plane(*t)for t in perimeter),max(plane(*t)for t in perimeter)]}

def bell(study,f):
    # The 1960 brick surround, the cross and the gate fittings are native.
    # Replace the former dark bell and fine suspension rod only.
    iron=study.native_layer(f,478,np.r_[0:138,202:262])
    retain=len(iron.colors)
    cx,cy=.024,.208
    pivot=10.655
    iron.cylinder((-.305,cy,pivot),(.351,cy,pivot),.013,steps=10)
    for x in (-.286,.335):
        iron.bar((x,cy,pivot),(.032,.122,.084))
        iron.cylinder((x-.023,cy,pivot),(x+.023,cy,pivot),.029,steps=12)
        for h in (pivot-.024,pivot+.024):
            iron.cylinder((x,cy-.042,h),(x,cy+.042,h),.008)
    for side in (-1,1):
        for depth in (-.037,.037):
            x=cx+side*.033
            rod(iron,[(x,cy+depth,pivot+.196),(x,cy+depth,pivot-.041),
                      (x,cy,pivot-.094)],.0052)
    # Bell crank and visible part of the manual cable to the roof.
    rod(iron,[(.231,cy,pivot),(.231,.356,pivot),(.19,.459,pivot-.087)],.010)
    rod(iron,[(.19,.459,pivot-.087),(.16,.486,9.087),(.093,.509,8.82)],.0056,0,6)
    iron.cylinder((.16,.486,9.087),(.16,.486,8.77),.022,steps=10)
    # Vane at the foot of the preserved wrought iron cross.
    iron.cylinder((-.26,.188,11.424),(.30,.188,11.424),.0062)
    iron.face([(-.299,.187,11.424),(-.216,.187,11.454),(-.216,.187,11.394)],(0,-1,0))
    tab=[(.217,11.394),(.216,11.487),(.25,11.52),(.29,11.489),(.321,11.383)]
    iron.face([(x,.184,h)for x,h in tab],(0,-1,0))
    iron.face([(x,.192,h)for x,h in tab],(0,1,0))
    for a,b in zip(tab,tab[1:]+tab[:1]):
        iron.face([(a[0],.184,a[1]),(a[0],.192,a[1]),(b[0],.192,b[1]),(b[0],.184,b[1])],
                  (b[1]-a[1],0,a[0]-b[0]))
    iron.colors[retain:]=[(.039,.034,.029,1.)]*(len(iron.colors)-retain)
    study.replace(478,iron,'Magdalena. Cojinetes, herrajes, cigüeñal, cable y veleta sobre el vano de la espadaña.')
    bronze=material('bronce de la campanilla',(.42,.259,.102),.424,.71)
    stain=material('yugo restaurado',(.297,.033,.026),.68)
    mm=f.surface(bronze,stain)
    lip=10.386
    shape=[(.11,0),(.11,.009),(.094,.026),(.084,.043),(.073,.071),(.064,.112),
           (.059,.143),(.054,.154),(.032,.162),(.013,.164),(0.,.164),(0.,.151),
           (.043,.146),(.049,.139),(.056,.113),(.066,.065),(.074,.042),
           (.082,.023),(.092,.006),(.092,0),(.11,0)]
    turning(mm,cx,cy,[(r,h+lip)for r,h in shape])
    turning(mm,cx,cy,[(.069,lip+.095),(.069,lip+.099),(.066,lip+.099)],0,20)
    rod(mm,[(cx,cy,lip+.148),(cx,cy,lip-.036)],.0056)
    turning(mm,cx,cy,[(.005,lip-.016),(.016,lip-.004),(.015,lip+.012),(.006,lip+.021)],0,12)
    mm.bar((cx,cy,lip+.197),(.061,.041,.070))
    mm.bar((cx,cy,pivot),(.336,.073,.066),1)
    for side in (-1,1):
        mm.bar((cx+side*.124,cy,pivot+.033),(.079,.072,.062),1)
    # Four-sided yoke with a concave neck, following the restoration photos.
    contour=[(.032,.096),(.044,.075),(.055,.059),(.067,.051),(.081,.046),(.094,.047),
             (.111,.049),(.125,.057),(.139,.063),(.153,.087),(.169,.100),(.190,.100)]
    for (a,x0),(b,x1) in zip(contour,contour[1:]):
        for s in (-1,1):
            v=cy+s*.036
            mm.face([(cx-x0,v,pivot+a),(cx+x0,v,pivot+a),
                     (cx+x1,v,pivot+b),(cx-x1,v,pivot+b)],(0,s,0),1)
            mm.face([(cx+s*x0,cy-.036,pivot+a),(cx+s*x0,cy+.036,pivot+a),
                     (cx+s*x1,cy+.036,pivot+b),(cx+s*x1,cy-.036,pivot+b)],(s,0,0),1)
    mm.bar((cx,cy,pivot+.196),(.213,.083,.013),1)
    ob=study.add(mm,'JU · Magdalena · campana y yugo restaurado',478)
    ob['documented_diameter_m']=.22
    ob['documentation']='Campaners de la Catedral de València, Santa Maria Magdalena i Sant Blai, núm. 3871'
    study.report['bell']={'nativeIronRetained':[[0,137],[202,261]],'outerDiameterM':.22,'lipHeightM':lip,
                           'pivotM':pivot,'supportM':[cx,cy],'temporalState':'posterior a la restauración de 2008'}


FLOOR=2.84
DOOR=.159
BACK=2.103
SPRING=5.796

def side(y,sign):
    # Parallel offsets inside the surveyed trapezoid.
    return -1.425+.21668*y if sign<0 else 1.425-.07434*y

def middle(y):
    return (side(y,1)+side(y,-1))/2.

def strip(a,b,inset=0.):
    return [(side(a,-1)+inset,a),(side(a,1)-inset,a),
            (side(b,1)-inset,b),(side(b,-1)+inset,b)]

def barrel(y,theta,inset=0.):
    radius=(side(y,1)-side(y,-1))/2.-inset
    return (middle(y)+math.cos(theta)*radius,y,SPRING+math.sin(theta)*radius)

def nave(study,f):
    chalk=material('cal en la bóveda',(.664,.622,.527),.93)
    ivory=material('yeso de cornisa',(.805,.775,.697),.82)
    ochre=material('ocre de dentículos',(.513,.289,.099),.60,.14)
    dark=material('zócalo de piedra gris',(.126,.123,.114),.63)
    joint=material('junta de losa',(.046,.044,.04),.91)
    wood=material('dorso del portón',(.125,.051,.021),.78)
    forged=material('forja del interior',(.041,.032,.026),.68,.37)
    hemp=material('cuerda del volteo',(.482,.362,.207),.89)
    mm=f.surface(chalk,ivory,ochre,dark)
    added=[]
    def place(surface,name):
        obj=study.add(surface,'JU · Magdalena · '+name,475,'interior')
        obj['study_mode']='inside'
        obj['study_stop']='juderia-antigons'
        added.append(obj.name)
        return obj
    # Side surfaces go all the way to the raised start of the barrel.
    # A finite reveal separates them from the exterior walls.
    a,b=DOOR,BACK
    for s in (-1,1):
        xa,xb=side(a,s),side(b,s)
        mm.face([(xa,a,2.652),(xb,b,2.652),(xb,b,SPRING),(xa,a,SPRING)],(-s,0,0))
    # Front wall around the closed door, and the blind rear wall.
    def panel(y,n,x0,x1,h0,h1,slot=0):
        mm.face([(x0,y,h0),(x1,y,h0),(x1,y,h1),(x0,y,h1)],(0,n,0),slot)
    for y,n in [(a,1),(b,-1)]:
        xa,xb=side(y,-1),side(y,1)
        if n>0:
            panel(y,n,xa,-.96,2.65,5.327)
            panel(y,n,.96,xb,2.65,5.327)
            panel(y,n,-.96,.96,5.29,5.327)
            panel(y,n,xa,xb,5.327,SPRING)
        else:
            panel(y,n,xa,xb,FLOOR-.097,SPRING)
    # The barrel and the two shallow raised outlines follow the taper of
    # the parcel, instead of intersecting a rectangular room with its walls.
    angles=np.linspace(0,math.pi,49)
    for u,v in zip(angles,angles[1:]):
        centre=(u+v)*.5
        toward=(-math.cos(centre),0,-math.sin(centre))
        mm.face([barrel(a,u),barrel(a,v),barrel(b,v),barrel(b,u)],toward)
        for y,n in [(a,1),(b,-1)]:
            p,q=barrel(y,u),barrel(y,v)
            mm.face([p,q,(middle(y),y,SPRING)],(0,n,0))
            front=y+n*.031
            mm.face([barrel(y,u,.047),barrel(y,v,.047),barrel(front,v,.047),barrel(front,u,.047)],toward,1)
            mm.face([barrel(front,u),barrel(front,v),barrel(front,v,.047),barrel(front,u,.047)],(0,n,0),1)
    # Moulding profiles with ochre dentil course, based on Campaners 48324.
    # Generate the four runs with mitres. The opening is below these courses.
    def run(h0,h1,depth,slot):
        boundary=strip(a,b)
        inner=strip(a+depth,b-depth,depth)
        for j in range(4):
            if j==0 and h0<4:continue
            i=(j+1)%4
            p,q=boundary[j],boundary[i]
            r,t=inner[j],inner[i]
            toward=np.array([middle(1),1])-(np.array(r)+np.array(t))*.5
            mm.face([(*r,h0),(*t,h0),(*t,h1),(*r,h1)],(*toward,0),slot)
            for h,n in [(h0,-1),(h1,1)]:
                mm.face([(*p,h),(*q,h),(*t,h),(*r,h)],(0,0,n),slot)
    for lo,hi,d,slot in [(FLOOR,FLOOR+.152,.025,3),(FLOOR+.152,FLOOR+.178,.032,3),
                         (5.328,5.364,.033,1),(5.364,5.381,.039,2),
                         (5.381,5.414,.052,1),(5.414,5.493,.043,2),
                         (5.493,5.519,.082,2),(5.519,5.561,.096,1),
                         (5.561,5.594,.083,1),(5.594,5.607,.066,1)]:
        run(lo,hi,d,slot)
    for y,n in [(a,1),(b,-1)]:
        for x in np.arange(side(y,-1)+.11,side(y,1)-.084,.078):
            mm.bar((x,y+.063*n,5.459),(.044,.045,.066),2)
    for sign in (-1,1):
        for y in np.arange(a+.12,b-.08,.078):
            mm.bar((side(y,sign)-sign*.062,y,5.459),(.046,.045,.066),2)
    place(mm,'nave, cornisa y bóveda de cañón peraltada')

    # The measured external sill is preserved. Inside, a single low rise
    # clears the slope of the terrain reference mesh beneath the chapel.
    floor=f.surface(joint,dark,material('huella del umbral',(.304,.164,.099),.65))
    floor.prism(strip(.096,.318),2.588,2.687,2)
    floor.prism(strip(.317,b),2.646,FLOOR-.005,0)
    floor.prism(strip(.314,.354),2.685,FLOOR+.002,2)
    rows=6
    cols=8
    for j in range(rows):
        y0=.355+(b-.355)*j/rows+.0015
        y1=.355+(b-.355)*(j+1)/rows-.0015
        for i in range(cols):
            def col(y,t):
                return side(y,-1)+(side(y,1)-side(y,-1))*t/cols
            stone=[(col(y0,i)+.0015,y0),(col(y0,i+1)-.0015,y0),
                   (col(y1,i+1)-.0015,y1),(col(y1,i)+.0015,y1)]
            floor.prism(stone,FLOOR-.005,FLOOR,1,tint(.92+.071*math.sin(6.3*i+1.6*j)))
    place(floor,'losa y peldaño tras el umbral')
    door=f.surface(wood,forged)
    door.box((-.972,.092,2.655),(.972,.131,5.313))
    for j in range(12):
        door.box((-.952+j*.159,.13,2.693),(-.797+j*.159,.149,5.29),0,
                 tint(1.-.086*math.sin(.594+j*.764)))
    for s in (-1,1):
        door.bar((s*.933,.158,3.994),(.068,.055,2.602))
        door.bar((s*.026,.157,3.994),(.048,.053,2.602))
        for h in (2.985,4.274,5.012):
            door.bar((s*.48,.163,h),(.835,.046,.081))
            door.bar((s*.79,.191,h),(.285,.014,.042),1)
            for u in (.7,.866):
                door.cylinder((s*u,.191,h),(s*u,.207,h),.010,1)
    place(door,'trasdós cerrado y herrajes')
    rope=f.surface(forged,hemp)
    aperture=barrel(.516,math.pi/2.)
    rope.cylinder((aperture[0],.516,aperture[2]-.016),(aperture[0],.516,aperture[2]+.025),.041,0,18)
    line=[[.094,.508,8.860],aperture,(.025,.405,6.392),(.009,.293,5.531),
          (.009,.285,5.414),(-.005,.261,5.342),(-.012,.253,4.612),(-.014,.259,4.532)]
    rod(rope,line,.0064,1)
    rope.cylinder((-.022,.269,5.538),(.042,.269,5.538),.022,0,12)
    rope.bar((.009,.243,5.541),(.023,.061,.018))
    rope.cylinder((-.014,.259,4.532),(-.012,.254,4.589),.0118,1,8,.0141)
    place(rope,'pasacuerdas y cuerda manual')
    altar(study,f,place,ivory,ochre,wood,forged)
    study.report['interior']={'stop':'juderia-antigons','target':475,'objects':added,
        'floorM':FLOOR,'sillM':2.686,'springM':SPRING,'crownM':[barrel(y,math.pi/2.)[2]for y in [a,b]],
        'plan':strip(a,b),'doorClosed':True,'floorRiseM':FLOOR-2.686,
        'kind':'Interpretación de la arquitectura. Sin imágenes de culto ni reproducción del ajuar.'}


def altar(study,f,place,ivory,ochre,wood,forged):
    # The descriptions support two columns and a principal niche. Omit
    # carvings, lettering, the images and liturgical furnishings without
    # adequate frontal records. A small display frame marks the side case.
    stone=material('mármol claro del altar',(.487,.420,.323),.61)
    amber=material('filetes de altar',(.63,.409,.138),.492,.34)
    recess=material('fondo en sombra',(.061,.041,.035),.92)
    grey=material('sombra de la mesa',(.285,.237,.189),.68)
    desk=f.surface(stone,ivory,amber,grey)
    u=middle(BACK)-.042
    def box(mm,x,y,z,w,d,h,slot):
        mm.bar((u+x,y,z),(w,d,h),slot)
    for z,w,d,h,idx in [(2.903,1.488,.437,.126,3),(2.984,1.451,.417,.036,0),
                        (3.321,1.308,.355,.638,0),(3.695,1.421,.424,.110,1),
                        (3.776,1.578,.571,.052,0)]:
        box(desk,0,BACK-d/2-.002,z,w,d,h,idx)
    # Reveal around the front panel of the altar.
    for sign in (-1,1):
        box(desk,sign*.566,1.731,3.319,.043,.039,.592,1)
        box(desk,sign*.502,1.737,3.319,.011,.021,.526,2)
    for z in (3.045,3.594):
        box(desk,0,1.73,z,1.106,.037,.039,1)
    for z in (3.068,3.57):
        box(desk,0,1.737,z,1.023,.022,.012,2)
    place(desk,'mesa y frente del altar')
    body=f.surface(ivory,amber,stone,recess,grey)
    arc=4.799
    lower=3.88
    # Recessed opening, projecting stepped frame, blind curved back.
    def archpoint(angle,r,y):
        return [u+math.cos(angle)*r,y,arc+math.sin(angle)*r]
    for s in (-1,1):
        box(body,s*.439,1.977,(lower+arc)/2,.195,.235,arc-lower,0)
    box(body,0,1.944,3.848,1.152,.304,.091,0)
    box(body,0,1.932,3.893,1.117,.295,.021,1)
    box(body,0,2.067,(lower+arc)*.5,.695,.031,arc-lower,3)
    for s in (-1,1):
        body.face([(u+s*.344,y,z)for y,z in [(1.862,lower),(1.862,arc),(2.081,arc),(2.081,lower)]],(-s,0,0),3)
    for r0,r1,y,slot in [(.342,.365,1.817,1),(.365,.402,1.823,0),(.402,.414,1.805,1),
                         (.414,.442,1.816,0),(.442,.454,1.833,2),(.454,.496,1.854,0)]:
        for sign in (-1,1):
            box(body,sign*(r0+r1)*.5,(y+1.87)*.5,(lower+arc)*.5,r1-r0,1.87-y,arc-lower,slot)
        angles=np.linspace(0,math.pi,25)
        for t,k in zip(angles,angles[1:]):
            p,q=archpoint(t,r0,y),archpoint(k,r0,y)
            v,w=archpoint(t,r1,y),archpoint(k,r1,y)
            body.face([p,q,w,v],(0,-1,0),slot)
            for a,b,r,s in [(p,q,r0,-1),(v,w,r1,1)]:
                body.face([a,b,archpoint(k,r,1.882),archpoint(t,r,1.882)],
                          (s*math.cos((t+k)/2),0,s*math.sin((t+k)/2)),slot)
    for t,k in zip(angles,angles[1:]):
        p,q=archpoint(t,.342,1.881),archpoint(k,.342,1.881)
        v,w=archpoint(t,.342,2.064),archpoint(k,.342,2.064)
        body.face([p,q,w,v],(-math.cos((t+k)/2),0,-math.sin((t+k)/2)),3)
        body.face([v,w,(u,2.064,arc)],(0,-1,0),3)
    for s in (-1,1):
        x=u+s*.591
        y=1.799
        body.bar((x,y,3.903),(.215,.204,.186),2)
        turning(body,x,y,[(.091,3.996),(.094,4.027),(.084,4.039),(.074,4.078),
                           (.065,4.809),(.079,4.836),(.091,4.883),(.095,4.899)],0,20)
        # Shallow cylindrical relief without a speculative iconographic motif.
        for theta in np.arange(10)*math.tau/10:
            dx,dy=math.cos(theta),math.sin(theta)
            body.cylinder((x+.073*dx,y+.073*dy,4.09),(x+.065*dx,y+.065*dy,4.807),
                          .0068,2,6,.0062)
        for h,r in [(4.016,.098),(4.071,.083),(4.818,.079),(4.878,.093)]:
            turning(body,x,y,[(r-.012,h-.013),(r,h-.005),(r,h+.005),(r-.011,h+.013)],1,20)
        body.bar((x,y,4.914),(.224,.219,.039),0)
        body.bar((x,y,4.938),(.231,.223,.014),1)
        body.bar((x,1.947,4.854),(.176,.156,.132),0)
    place(body,'hornacina vacía y dos columnas en relieve')
    case=f.surface(wood,forged,material('arista de vitrina',(.273,.361,.329),.225,.21))
    x=side(1.458,1)-.237
    y=1.482
    case.bar((x,y,3.563),(.385,.342,.038))
    for sign in (-1,1):
        for end in (-1,1):
            case.bar((x+sign*.141,y+end*.126,3.191),(.034,.036,.706))
            case.bar((x+sign*.132,y+end*.102,3.792),(.011,.011,.381),1)
        case.bar((x+sign*.132,y,3.987),(.009,.213,.009),2)
        case.bar((x,y+sign*.102,3.987),(.275,.008,.009),2)
    case.bar((x,y,3.597),(.295,.233,.03))
    place(case,'soporte lateral de la vitrina')


def test_interior(study,f,camera):
    # Check every near-plane sample in both directions. The web viewer must
    # retain all objects in 'interior' as a unit, even if it hides lot 475.
    meta=study.report['interior']
    eye=np.array(camera['eye'])
    origin=np.array(study.reference['origin'])
    center=np.array(camera['target'])
    axis=center-eye
    distance=float(np.linalg.norm(axis))
    axis/=distance
    east=np.cross(axis,[0.,0.,1.])
    east/=np.linalg.norm(east)
    vertical=np.cross(east,axis)
    near=camera['near']
    w,h=camera['pixels']
    aspect=w/h
    # Blender's AUTO sensor fit uses the larger frame dimension, width=36 mm.
    half_y=18./camera['lens']/max(1.,aspect)
    world=study.after
    interior=[ob for ob in qa.scene_meshes(study.scene) if ob.get('saguntum_group')=='interior']
    assert sorted(o.name for o in interior)==sorted(meta['objects'])
    inner=qa.Cast(interior)
    floor,name=world.first(eye,(0,0,-1))
    assert name in meta['objects'] and abs(floor.z-FLOOR)<.006
    # Also test portrait and landscape frusta with identical vertical FOV.
    frusta=[]
    for ratio in [aspect,16/9,9/16]:
        minimum=100.
        hits=0
        escapes=[]
        missed=[]
        for x in np.linspace(-1,1,39):
            for y in np.linspace(-1,1,31):
                vec=axis+half_y*(x*east*ratio+y*vertical)
                vec/=np.linalg.norm(vec)
                hit,name=world.first(eye,vec,6.)
                iso,obj=inner.first(eye,vec,6.)
                if hit is None or name not in meta['objects']:
                    escapes.append((round(x,3),round(y,3),name))
                if iso is None:missed.append((x,y))
                if hit is not None:
                    d=(np.array(hit)-eye)@axis
                    minimum=min(d,minimum)
                    hits+=1
        assert not missed and not escapes and minimum>near+.025,(escapes[:6],len(missed),minimum)
        frusta.append(dict(aspect=ratio,rays=hits,minimumDepthM=float(minimum),outside=0))
    under=[]
    head=[]
    # Only the central standing area. Keep clear of the altar and the case.
    for y in np.arange(.384,1.321,.05):
        for x in np.arange(-.66,.771,.055):
            p=f.world([x,y,FLOOR+.91])
            deck,owner=world.first(p,(0,0,-1))
            ceiling,obj=world.first(p,(0,0,1))
            assert owner in meta['objects'] and obj in meta['objects'],(x,y,owner,obj)
            assert abs(deck.z-FLOOR)<.007 and ceiling.z-FLOOR>2.18
            under.append(deck.z)
            head.append(ceiling.z-deck.z)
    closed=0
    for z in np.arange(2.92,5.25,.056):
        for x in np.arange(-.903,.915,.064):
            hit,owner=world.first(f.world([x,-.161,z]),f.direction((0,1.,0)),.469)
            assert hit is not None and f.local(hit)[1]<.204
            closed+=1
    centre,name=world.first(eye,axis)
    assert name in meta['objects']
    meta.update(doorRays=closed,standingRays=2*len(under),minimumHeadroomM=min(head),
                camera=dict(eye=camera['eye'],target=camera['target'],originEPSG25830=origin.tolist(),
                eyeEPSG25830=(eye+origin).tolist(),targetEPSG25830=(center+origin).tolist(),
                floorLocalM=float(floor.z),floorOrthoM=float(floor.z+origin[2]),eyeAboveFloorM=float(eye[2]-floor.z),
                distanceM=distance,nearM=near,up=[0,0,1],pixels=[w,h],lensMm=camera['lens'],
                verticalFovDeg=math.degrees(2*math.atan(half_y)),centerHit=name,
                centerDistanceM=float(np.linalg.norm(np.array(centre)-eye)),verification=frusta,
                fill=camera.get('fill'),exposure=camera.get('exposure')))
    study.scene['study_interior_camera']=__import__('json').dumps(meta['camera'],ensure_ascii=False)
