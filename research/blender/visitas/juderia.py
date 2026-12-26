"""Judería, intervención de arquitectura. Blender 4.3.2, metros y Cycles.

El original se comprueba por SHA-256. Para una prueba sin guardar, añadir
--test al final de la orden de edición indicada en el informe de la visita.
"""
import json
import math
from pathlib import Path
import sys
import bpy
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa
from estudio import Study,Frame,triangles_in_frame,emit_triangles
import cubrir

BASE='3d589606ad3ce5b42a4d1595d8dddce8e1552e912d6bc7cc3af2dabbb89584a8'
study=Study('ju03','juderia',BASE,'03 · Arquitectura de la Judería')
chapel=study.frames['capilla']
court=study.frames['solar']
study.report['heightTransfers']={i:cubrir.apply(study,int(i),record)
                                  for i,record in study.reference['roofs'].items()}


def sang_vella():
    # Number 6. The current façade is an orange enclosure with a closed
    # perforated door. Do not retain the house seen on the old PEP sheet.
    layers={k:study.native_layer(court,k)for k in range(207,217)}
    x0,x1=-3.50973774,3.50973774
    x=-1.24
    left,right=x-.522,x+.522
    top=4.862
    lintel=4.203
    warm=(1.,.772,.496,1.)
    wall=layers[212]
    # The front plane matches the native lot line. A second skin covers
    # the reveals. The public footway is unchanged.
    wall.box((x0,0.,.39),(left,.257,top),0,warm)
    wall.box((right,0.,.39),(x1,.257,top),0,warm)
    wall.box((left,0.,lintel),(right,.257,top),0,warm)
    layers[210].box((left,.014,1.39),(right,.261,1.555),0,(.72,.60,.51,1.))
    # Keep doors opaque. The dark plane behind the metallic grille serves
    # as a light trap, not as a window into the closed parcel.
    layers[207].box((left+.026,.142,1.549),(right-.026,.171,lintel-.026),0,(.55,.47,.42,1.))
    layers[208].box((left,.172,1.54),(right,.205,lintel),0,(.43,.34,.30,1.))
    layers[211].box((left+.035,.134,1.57),(right-.035,.141,lintel-.031),0,(.24,.21,.17,1.))
    iron=layers[209]
    for u in (left+.024,right-.024,right-.18):
        iron.bar((u,.11,(1.55+lintel)*.5),(.048,.059,lintel-1.55))
    for h in (1.614,2.184,lintel-.022):
        iron.bar((x,.098,h),(right-left,.072,.044))
    # At pedestrian distance the grating needs actual depth and a dark back.
    for u in np.linspace(left+.066,right-.066,32):
        iron.bar((u,.110,(1.617+lintel)*.5),(.006,.009,lintel-1.617))
    for h in np.arange(1.638,lintel-.024,.029):
        iron.bar((x,.105,h),(.973,.009,.006))
    iron.bar((left+.055,.087,2.864),(.037,.045,.154))
    for h in (1.843,3.015,3.942):
        iron.cylinder((right-.013,.066,h),(right-.013,.066,h+.106),.013,steps=8)
    # Four edges of the wall have low independent closures. Only the front
    # is visible in the street photo. Do not reconstruct excavations.
    layers[213].box((x0,-.021,top),(x1,.274,top+.035),0,(.75,.68,.58,1.))
    layers[214].box((x0,-.029,top+.035),(x1,.278,top+.067))
    shoulder=layers[215]
    side=(.91,.833,.746,1.)
    for a,b,c,d in [(x0,-3.6854,x0+.152,-3.514),(x1-.145,3.439,x1,3.5875)]:
        shoulder.prism([(a,.255),(c,.255),(d,6.42),(b,6.42)],.44,2.24,0,side)
    shoulder.prism([(-3.513,6.27),(3.445,6.155),(3.443,6.42),(-3.518,6.545)],.44,2.17,0,side)
    layers[216].face([(x0+.055,.262,1.46),(x1-.057,.262,1.46),
                      (x1-.057,.447,1.39),(x0+.055,.447,1.39)],(0,0,1))
    details=['trasdós de la hoja cerrada','cara interior de la hoja','cerrajería y trama perforada',
             'alféizar inferior de la hoja','respaldo oscuro tras la trama','muro de cierre ocre',
             'goterón del muro','albardilla de coronación','límites bajos del recinto',
             'sombra interior del muro']
    for k,item in zip(layers,details):
        study.replace(k,layers[k],'Sang Vella 6, '+item+'. Retirada de la vivienda genérica.')
    # The 2025 orthophoto indicates green cover. Only project a low vegetation
    # assembly here, with density and elevation tied to class 3 observations.
    low=court.local(study.points['solar_baja'])
    green=court.surface(qa.solid('JU · verde de umbría',(.079,.116,.061),.98),
                        qa.solid('JU · brotes del solar',(.145,.181,.086),.96))
    rng=np.random.default_rng(358808)
    def plant(cx,cy,z,r):
        for j in range(9):
            angle=math.tau*j/9+rng.uniform(-.146,.146)
            dr=np.array([math.cos(angle),math.sin(angle),0])
            axis=np.array([dr[1],-dr[0],0.])
            a=np.array([cx,cy,z-.20])
            b=a+dr*r*.57+[0,0,.146]
            c=a+dr*r+[0,0,.175+rng.uniform(-.046,.043)]
            green.face([a,b+axis*r*.197,c,b-axis*r*.197],(0,0,1),j%2)
    terrain=qa.Cast([o for o in qa.scene_meshes(study.scene) if o.get('reference_only')])
    for x,y,z in low:
        if max(abs(x),abs(y-3.1))>2.95:continue
        pos=court.world([x,y,3.15])
        hit,_=terrain.first(pos,(0,0,-1))
        if hit is None:continue
        for _ in range(6):
            plant(x+rng.uniform(-.227,.227),y+rng.uniform(-.197,.197),
                  max(z,hit.z+.173)+rng.uniform(-.018,.087),rng.uniform(.128,.32))
    if green.faces:
        study.add(green,'JU · Sang Vella 6 · vegetación baja del recinto',212)
    study.report['enclosure']={'parcel':'3558808YJ3935H','gateClosed':True,
          'gateX':[left,right],'leafBottomM':1.549,'lintelM':lintel,'copingM':top+.067,
          'lowVegetationSamples':len(low),'vegetationTriangles':len(green.faces)}
sang_vella()


import magdalena
magdalena.roof(study,chapel)
magdalena.bell(study,chapel)


magdalena.nave(study,chapel)

from estudio import cut

# Front-to-back edges of the intrados in the source meshes. Both the plaster
# strip and the stone strip originally lay in the same plane. Rebuild only one
# strip with the original passage profile and recessed joints at either face.
arch_spec=[
    # body, stone, angle, plaster strip, ashlar strip, joints along intrados,
    # and elevations of bed joints on the left/right.
    (404,405,18.05,(76,144),(138,206),
     [.31,.60,.845,1.09,1.35,1.65,1.946,2.24,2.53,2.81,3.085,3.395,3.655],
     [.425,.81,1.13,1.52,1.83,2.27],[.475,.89,1.30,1.72,2.10]),
    (427,427,17.87,(92,176),(354,438),
     [.49,.705,.875,1.02,1.155,1.28,1.4,1.515,1.625,1.725,1.825,1.935,2.05,
      2.17,2.295,2.43,2.575,2.745,2.96],
     [-2.195,-1.83,-1.435,-1.05,-.615],[-2.23,-1.915,-1.56,-1.25,-.805]),
    (434,434,65.85,(76,144),(290,358),
     [.195,.415,.68,.99,1.32,1.665,1.99,2.285,2.535,2.745],
     [2.975,3.255,3.655,3.985,4.285,4.635],[2.945,3.285,3.555,3.845,4.235,4.515,4.845]),
    (432,432,-26.54,(76,144),(290,358),
     [.27,.545,.815,1.09,1.36,1.63,1.905,2.175,2.45,2.72,2.99,3.265,3.535,3.81],
     [12.22,12.61,13.,13.36],[12.22,12.61,13.,13.36])]
passages={}
def dressed_intrados(record):
    base,k,angle,under,strip,seams,left,right=record
    a,b=math.cos(math.radians(angle)),math.sin(math.radians(angle))
    basis=np.array([[-b,a,0],[-a,-b,0],[0.,0.,1.]]).T
    p=qa.coords(study.ob(base).data)@basis
    mid=(p.min(0)+p.max(0))/2.
    mid[2]=0.
    f=Frame(mid@basis.T,basis)
    i,j=strip
    xyz=triangles_in_frame(study.ob(k),f)
    q=xyz[i:j,:,:3]
    assert np.max(np.abs(q[:-2:2,1]-q[2::2,0]))<.00002
    front=np.vstack([q[::2,2],q[-1,1]])
    back=np.vstack([q[::2,0],q[-1,0]])
    assert np.all(back[:,1]-front[:,1]>.7)
    edge=.5*(front+back)
    dim=np.linalg.norm(np.diff(edge,axis=0),axis=1)
    lengths=np.r_[0,np.cumsum(dim)]
    h0,h1=edge[0,2],edge[1,2]
    void_width=edge[-1,0]-edge[0,0]
    assert abs(edge[-1,2]-h0)<.0002 and .7<dim[0]<2.6
    # Keep the lower 30 cm of the original backing on each pier.
    first,last=under
    hidden=triangles_in_frame(study.ob(base),f)
    keep=np.ones(len(hidden),bool)
    keep[first:last]=False
    if base==k:keep[i:j]=False
    wall=study.native_layer(f,base,keep)
    legs,_=cut(hidden[first:last],2,h0)
    emit_triangles(wall,legs)
    if base!=k:
        study.replace(base,wall,'Portalet. Retirada del revoco coincidente con el intradós de piedra.')
        wall=study.native_layer(f,k,np.r_[0:i,j:len(xyz)])
    # Joints use the measured lengths of the existing front segments and a
    # small return. The mortar retreats into the wall and never narrows the void.
    borders=np.array([z-h0 for z in left]+[lengths[1]]+[lengths[1]+u for u in seams]+
                     [lengths[-2]]+[lengths[-1]-(z-h0)for z in right[::-1]])
    assert np.all(np.diff(borders)>.04)
    samples=np.sort(np.unique(np.r_[lengths,*[borders+dx for dx in [-.013,-.006,.006,.013]]]))
    samples=samples[(samples>=0.)&(samples<=lengths[-1])]
    tangents=np.diff(edge,axis=0)/dim[:,None]
    n=np.c_[tangents[:,2],np.zeros(len(dim)),-tangents[:,0]]
    directions=np.vstack((n[0],.5*(n[1:]+n[:-1]),n[-1]))
    def interpolate(values,d):
        idx=min(len(dim)-1,max(0,int(np.searchsorted(lengths,d)-1)))
        return values[idx]+(values[idx+1]-values[idx])*((d-lengths[idx])/dim[idx])
    def point(d,t):
        u=(1-t)*interpolate(front,d)+t*interpolate(back,d)
        loss=np.clip((.013-np.min(abs(d-borders)))/.007,0,1)
        return u-interpolate(directions,d)*.0085*loss*min(1.,t*25.,(1.-t)*25.)
    transp=[0.,.04,.96,1.]
    grid=[[point(d,t)for t in transp]for d in samples]
    for j in range(len(samples)-1):
        m=(samples[j]+samples[j+1])*.5
        index=np.searchsorted(borders,m)
        dist=np.min(abs(m-borders))
        darkness=(.43 if dist<.006 else .64) if dist<.013 else 1.
        color=(.97+.123*math.sin(1.717*index+k*1.03))*darkness
        for a,b in zip(range(3),range(1,4)):
            wall.face([grid[j][a],grid[j+1][a],grid[j+1][b],grid[j][b]],interpolate(directions,m),
                      0,(color,.987*color,.962*color,1.))
    study.replace(k,wall,'Intradós de piedra, juntas retranqueadas y supresión de las caras dobles del vano.')
    passages[base]=dict(frame=f,edge=edge,number=len(borders),height=h1,opening=void_width,
                        under=under,strip=strip)
for spec in arch_spec:dressed_intrados(spec)


def fountain():
    f=passages[404]['frame']
    layers={k:study.native_layer(f,k)for k in range(414,419)}
    green,white,brass,bowl,hole=layers.values()
    cx=-1.4956
    base=.7485
    def panel(x,z):return (cx+x,-.4725+.00136*x,base+z)
    green.bar((cx,-.4533,base),(.467,.026,.570))
    # Twenty glazed pieces aligned to the original panel. Grout remains
    # visible in the joints. The ceramic decoration is drawn only once.
    white.bar((cx,-.4677,base),(.423,.0022,.528),0,(.72,.66,.58,1.))
    for j in range(5):
        for i in range(4):
            x0,x1=(i-2)*.104+.001,(i-1)*.104-.001
            z0,z1=(j-2.5)*.1042+.001,(j-1.5)*.1042-.001
            a,b,c,d=panel(x0,z0),panel(x1,z0),panel(x1,z1),panel(x0,z1)
            tone=1.+.041*math.sin(1.71*i+3.46*j)
            green.face([a,b,c],(0,-1,0),0,cubrir.tint(tone))
            white.face([a,c,d],(0,-1,0),0,cubrir.tint(tone))
            for p,q,n,mat in [(a,b,(0,0,-1),green),(b,c,(1,0,0),green),
                              (c,d,(0,0,1),white),(d,a,(-1,0,0),white)]:
                mat.face([p,q,(q[0],-.4684,q[2]),(p[0],-.4684,p[2])],n)
    for i in range(4):
        green.bar((cx+.104*(i-1.5),-.4715,base+.2725),(.101,.012,.023))
        green.bar((cx+.104*(i-1.5),-.4715,base-.2725),(.101,.012,.023))
    for i in range(5):
        for s in (-1,1):
            green.bar((cx+s*.221,-.4715,base+.1134*(i-2)),(.025,.013,.112))
    # Bellied tap, collar against the tile, short elbow and dark outlet.
    brass.cylinder((cx,-.469,base),(cx,-.482,base),.027,steps=16)
    brass.cylinder((cx,-.482,base),(cx,-.491,base),.025,steps=16,tip=.018)
    brass.cylinder((cx,-.48,base),(cx,-.548,base),.012,steps=12,tip=.014)
    brass.cylinder((cx,-.51,base-.013),(cx,-.51,base+.035),.016,steps=12,tip=.012)
    brass.cylinder((cx-.034,-.51,base+.029),(cx+.034,-.51,base+.029),.0064,steps=10)
    for s in (-1,1):
        brass.cylinder((cx+s*.03,-.51,base+.029),(cx+s*.039,-.51,base+.029),.0077,steps=10,tip=.0093)
    for d,h,y,z in [(-.541,.748,-.555,.739),(-.555,.739,-.567,.712)]:
        brass.cylinder((cx,d,h),(cx,y,z),.014,steps=14,tip=.012)
    brass.cylinder((cx,-.566,.718),(cx,-.570,.702),.015,steps=14)
    brass.cylinder((cx,-.570,.702),(cx,-.5705,.700),.0095,steps=14,color=(.118,.083,.061,1.))

    # A full hollow ring sits inside the footprint of the old half-pile.
    # Keep both the sill level and the exterior limits of the pedestal.
    def pt(v,w,z,t):
        x=v*math.copysign(abs(math.cos(t))**.81,math.cos(t))
        y=w*math.copysign(abs(math.sin(t))**.81,math.sin(t))
        return np.array([cx+x,-.609+y,z+.0028*math.sin(5*t)+.002*math.cos(9*t)+.009*x])
    profile=[(.315,.159,.156),(.309,.158,.228),(.293,.149,.246),
             (.242,.135,.246),(.221,.134,.267),(.210,.131,.339),
             (.193,.124,.354),(.140,.095,.349),(.128,.089,.336),(.114,.077,.232)]
    n=36
    for j in range(n):
        a,b=j*math.tau/n,(j+1)*math.tau/n
        for index,(p,q) in enumerate(zip(profile,profile[1:])):
            u,v=pt(*p,a),pt(*p,b)
            r,s=pt(*q,a),pt(*q,b)
            radial=np.array([math.cos((a+b)*.5),math.sin((a+b)*.5),0.])
            normal=radial*(q[2]-p[2])+[0.,0.,p[0]-q[0]]
            color=.98+.127*math.cos(j*2.236+index*1.249)
            if index>6:color*=.624
            if (j in (2,12,24,31) and index<3):color*=.53
            bowl.face([u,v,s,r],normal,0,cubrir.tint(color))
        hole.face([pt(*profile[-1],a),pt(*profile[-1],b),(cx,-.609,.213)],(0,0,1))
    for k,item in zip(layers,['azulejos verdes y cenefa','paños blancos y junta de la retícula 4 × 5',
                              'grifo de latón con boquilla y collar','pila hueca completa con reborde redondeado',
                              'fondo del desagüe']):
        study.replace(k,layers[k],'Fuente del Portalet. '+item.capitalize()+'.')
    study.report['fountain']={'mosaicTiles':20,'panelWidthM':.467,'panelHeightM':.57,
        'spoutM':f.world([cx,-.5705,.700]).tolist(),'basinM':f.world([cx,-.609,.213]).tolist()}
fountain()

def cable():
    f=passages[404]['frame']
    mm=study.native_layer(f,425)
    # The interrupted cable bundles follow the two edges. The cornice is
    # free at the centre, as in the contemporary frontal photographs.
    for sign in (-1,1):
        x=2.131 if sign>0 else -2.024
        for off in (-.014,.014):
            path=[(sign*2.244,-.073,3.302+off),(sign*2.249,-.399,3.319+off),(x,-.469,3.327+off),
                  (x-sign*.022,-.476,3.482+off),(x-sign*.034,-.481,3.866+off),
                  (x-sign*.11,-.474,3.936+off),(x-sign*.37,-.484,3.966+off),
                  (x-sign*.71,-.464,3.971+off),(x-sign*.864,-.406,4.028+off)]
            magdalena.rod(mm,path,.010,0,6)
        for h in (3.418,3.856):
            mm.bar((x-sign*.022,-.436,h),(.069,.101,.017))
        coil=[(x+(.078 if sign>0 else -.048)+sign*.063*math.cos(t),-.472,3.251+.086*math.sin(t))for t in np.linspace(0,math.tau,16)]
        magdalena.rod(mm,coil,.0078,0,5)
    study.replace(425,mm,'Portalet de la Sang. Atados y retornos de las líneas en ambos extremos de la cornisa.')
cable()


def rough_stone(key,k):
    f=passages[key]['frame']
    ob=study.ob(k)
    tr=triangles_in_frame(ob,f)
    p=tr[:,:,:3]
    normal=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0])
    area=np.linalg.norm(normal,axis=1)
    broad=(abs(normal[:,1])>.817*area)&(area>.0037)
    assert broad.sum()>0
    mm=study.native_layer(f,k,~broad)
    # Subdivide in barycentric coordinates. All original triangle edges stay
    # in place. Low-amplitude stone relief has no projection into the opening.
    cells=[]
    steps=4
    def bary(i,j):return [1.-(i+j)/steps,i/steps,j/steps]
    for i in range(steps):
        for j in range(steps-i):
            a,b,c=bary(i,j),bary(i+1,j),bary(i,j+1)
            cells.append([a,b,c])
            if i+j<steps-1:cells.append([b,bary(i+1,j+1),c])
    parts=np.einsum('tij,mjk->mtik',np.asarray(cells),tr[broad])
    local=parts[:,:,:,:3]
    x,y,z=np.moveaxis(local,-1,0)
    coeff=27*np.prod(np.asarray(cells),axis=-1)
    rough=(.00173*np.sin(52.4*x+35.5*z)+.00138*np.cos(48.*z-31.*x))*coeff[None]
    y+=rough
    age=np.minimum(1.,np.maximum(0.,(z-passages[key]['edge'][0,2])/.81))
    stone=.921+.055*np.sin(36.7*x-21.4*z)+.081*np.cos(13.72*x+21.1*z)+.047*np.sin(100.*x+41.7*z)
    stone*=.86+.14*age
    parts[:,:,:,5:8]*=stone[:,:,:,None]*np.array([1.,.992,.948])
    emit_triangles(mm,parts.reshape(-1,3,9))
    study.replace(k,mm,'Cantería. Relieve milimétrico y variación mineral en caras de piedra, conservando aristas y UV.')
for key,ids in [(404,[406,407,409]),(427,[428,429]),(434,[435,436]),(432,[433])]:
    for k in ids:rough_stone(key,k)


study.verify()
cams=json.loads(Path(__file__).with_name('03-camaras.json').read_text(encoding='utf8'))
magdalena.test_interior(study,chapel,next(c for c in cams if c['name']=='interior'))
def check_gates():
    summary={}
    for k,item in passages.items():
        f=item['frame']
        edge=item['edge']
        h0,h1=edge[0,2],edge[1,2]
        x0,x1=edge[0,0],edge[-1,0]
        open0=open1=gains=losses=tests=walk=changed_ground=0
        mesh_names=set()
        floor_dz=[]
        intrados=[]
        for x in np.linspace(x0+.064,x1-.064,37):
            crown=np.interp(x,edge[1:-1,0],edge[1:-1,2])
            for side in (-1,1):
                for h in np.linspace(h0+.357,crown-.047,19):
                    orig=f.world((x,side*.648,h))
                    vec=f.direction((0,-side,0))
                    a,aa=study.original.first(orig,vec,1.296)
                    b,bb=study.after.first(orig,vec,1.296)
                    tests+=1
                    open0+=int(a is None)
                    open1+=int(b is None)
                    gains+=int(a is not None and b is None)
                    losses+=int(a is None and b is not None)
                    if b is not None:mesh_names.add(bb)
            for y in np.linspace(-.356,.354,9):
                orig=f.world((x,y,h0+1.452))
                a,aa=study.original.first(orig,(0,0,-1),3.0)
                b,bb=study.after.first(orig,(0,0,-1),3.0)
                assert a is not None and b is not None,(k,x,y)
                walk+=1
                floor_dz.append(abs(a.z-b.z))
                changed_ground+=int(aa!=bb or floor_dz[-1]>.0001)
                a,aa=study.original.first(orig,(0,0,1),3.6)
                b,bb=study.after.first(orig,(0,0,1),3.6)
                assert a is not None and b is not None,(k,x,y)
                intrados.append(b.z-a.z)
        assert not losses and not changed_ground,(k,losses,changed_ground)
        summary[str(k)]={'openingM':item['opening'],'springM':item['height'],'bedAndRadialJoints':item['number'],
                      'rays':tests,'clearBefore':open0,'clearAfter':open1,'gains':gains,'losses':losses,
                      'otherHits':sorted(mesh_names),'floorSamples':walk,'floorChanged':changed_ground,
                      'maxFloorDeltaM':max(floor_dz),'maxIntradosRiseM':max(intrados),
                      'minIntradosRiseM':min(intrados),'redundantBacking':list(item['under']),
                      'replacedIntrados':list(item['strip'])}
    study.report['passages']=summary
check_gates()


def interior_rig(study,camera):
    # A separate, non-exportable camera and soft area source allow a local
    # Cycles inspection. Keep the original camera and lights intact.
    from mathutils import Vector
    group=bpy.data.collections.new('JU · Lectura de la Magdalena')
    study.scene.collection.children.link(group)
    def place(ob,xyz,aim):
        ob.location=Vector(xyz)
        ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
        ob['study_interior_rig']=True
        ob['study_stop']='juderia-antigons'
        ob['study_export']=False
        group.objects.link(ob)
    a=bpy.data.cameras.new('JU · Cámara de lectura de la Magdalena')
    a.lens=camera['lens']
    a.clip_start=camera['near']
    a.clip_end=160.
    a.sensor_fit='VERTICAL'
    a.sensor_height=36.
    cam=bpy.data.objects.new(a.name,a)
    place(cam,camera['eye'],camera['target'])
    position,direction,watts,width=camera['fill']
    lamp=bpy.data.lights.new('JU · Luz de lectura de la Magdalena',type='AREA')
    lamp.shape='DISK'
    lamp.energy=watts
    lamp.size=width
    source=bpy.data.objects.new(lamp.name,lamp)
    place(source,position,direction)
    bpy.context.view_layer.update()
    study.report['interiorRig']=dict(camera=cam.name,light=source.name,collection=group.name,
        lightType='AREA',energyW=watts,diameterM=width,nearM=a.clip_start,lensMm=a.lens,
        eye=list(cam.location),cameraAngles=list(cam.rotation_euler),
        lampPosition=list(source.location),lampAngles=list(source.rotation_euler),
        originalCamera=study.scene.camera.name if study.scene.camera else None,export=False)
interior_rig(study,next(c for c in cams if c['name']=='interior'))


study.save('Judería, intervención de arquitectura exterior y estudio independiente del interior de la Magdalena.',
    ['Se conservan los pavimentos y la malla de terreno. La cota visible del suelo del solar sigue limitada por el relieve de referencia.',
     'No se abren las puertas privadas ni se recrean la sinagoga, las viviendas o los restos arqueológicos.',
     'La Magdalena es una hipótesis de sección. Se omiten imágenes, tallas e inscripciones sin documentación frontal suficiente.',
     'El ancho de los vanos es el de la base. No se asignan las juntas a una campaña constructiva.'],
    improved=('fitted','held','registered','context','ermita_entera','solar_suelo','solar_edif'),
    unchanged=('sin_editar','vecindario'))
