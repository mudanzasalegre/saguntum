"""Independent, reversible registration of the V7 2022 Soledad study.

All source meshes remain intact in their own scene. Each local companion
object records the source parts, observation date and target native index.
"""
import json
import math
import numpy as np
import bpy
import taller as qa
from estudio import Frame
from soledad_exterior import pair,segment,W
from soledad_portada import lathe,arch
from mathutils import Vector

OFFSET=(0.,.540,.025)
R=3.10
BIRTH=3.95
Y=6.7
SIDE=(0,1,0)

def terrazzo():
    # A deterministic, periodic Voronoi field. 6 mm cells on average.
    # This is material synthesis, with no sampled fragment of the photo.
    name='ca04-terrazo.png'
    res=1024
    rng=np.random.default_rng(20220327)
    n=155
    jx,jy=rng.uniform(.09,.91,(2,n,n)).astype(np.float32)
    a,b=np.meshgrid(np.arange(res,dtype=np.float32)*n/res,np.arange(res,dtype=np.float32)*n/res)
    i,j=a.astype(np.int32),b.astype(np.int32)
    u,v=a-i,b-j
    d=np.full_like(a,10.)
    key=np.zeros_like(i)
    for dx in [-1,0,1]:
        for dy in [-1,0,1]:
            x,y=(i+dx)%n,(j+dy)%n
            radius=(u-dx-jx[x,y])**2+(v-dy-jy[x,y])**2
            mask=radius<d
            key[mask]=(x*n+y)[mask]
            d[mask]=radius[mask]
    factor=rng.uniform(.11,.49,n*n)[key]
    crystal=(np.clip((factor**2-d)*17.,0.,1.))[...,None]
    grey=rng.choice([.037,.091,.171,.29,.45,.585],n*n,p=[.15,.16,.29,.21,.115,.075])[key]
    albedo=np.full((res,res,4),1.,dtype=np.float32)
    cement=np.clip(.207+rng.normal(0,.043,grey.shape),0.,1.)
    albedo[:,:,:3]=(cement[...,None]*(1.-crystal)+grey[...,None]*crystal)*[1.01,1.,.959]
    albedo=np.clip(albedo,0.,1.)
    avg=albedo[:,:,:3].mean((0,1))
    img=bpy.data.images.new(name,width=res,height=res,alpha=False)
    img.file_format='PNG'
    img.colorspace_settings.name='sRGB'
    img.pixels.foreach_set(albedo.ravel())
    img.update()
    img.pack()
    m=qa.solid('04 · Terrazo gris · Árido generado',avg,.697)
    mat=m.node_tree
    tex=mat.nodes.new('ShaderNodeTexImage')
    tex.image=img
    tex.location=(-510,302)
    tex.extension='REPEAT'
    main=mat.nodes.get('Principled BSDF')
    mat.links.new(tex.outputs['Color'],main.inputs['Base Color'])
    m['albedo_mean']=avg.tolist()
    m['provenance']='Árido generado con semilla fija. Muestra de color interpretada de la visita de marzo de 2022.'
    return m

class Interior:
    def __init__(self,st):
        self.st=st
        self.f=st.f.frame(OFFSET,np.eye(3))
        self.ori=st.inside
        self.floor=terrazzo()
        self.lime=self.mat(1)
        self.moulding=self.mat(11)
        self.lower=self.mat(67)
        self.barrel=self.mat(47)
        self.brass=qa.solid('04 · Latón envejecido · lámparas',(.254,.133,.049),.43)
        self.iron=qa.solid('04 · Hierro oscuro · altar',(.043,.036,.03),.671)
        self.brass.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.68
        self.iron.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.52
        self.r=dict(group='interior',stop='calvario-portada',year=2022,opening=False,
                    source=st.inner.name,translationInHermitageM=OFFSET,
                    scale=[1.,1.,1.],objects={},originalCount=len(st.inside),
                    materials=dict(floor='ca04-terrazo.png',seed=20220327,
                        metricSpanM=.93,albedoLinear=list(self.floor.diffuse_color)))
        self.r['worldTransform']=[[*row,float(o)] for row,o in zip(self.f.basis.tolist(),self.f.origin)]+[[0,0,0,1]]
        self.r['originEPSG25830']=(self.f.origin+st.reference['origin']).tolist()
        st.report['interior']=self.r

    def mat(self,i):return self.ori[i].data.materials[0]
    def layer(self,*mats):return self.f.surface(*mats)
    def install(self,mm,name,indices=(),note=''):
        ob=self.st.add(mm,'04 · Soledad · '+name,3,'interior')
        sources=[self.ori[k].name for k in indices]
        ob['source_v7_interior']=json.dumps(sources,ensure_ascii=False)
        ob['interpretation']=note
        self.r['objects'][ob.name]=dict(sourceIndices=list(indices),sourceNames=sources,
            triangles=len(mm.faces),change=note)
        return ob
    def retain(self,mm,index,delta=None,invert=False):
        ob=self.ori[index]
        m=ob.data
        m.calc_loop_triangles()
        idx=qa.array(m.loop_triangles,'vertices',3,dtype=np.int32)
        loops=qa.array(m.loop_triangles,'loops',3,dtype=np.int32)
        raw=qa.coords(m)[idx].astype(float)
        normals=qa.array(m.corner_normals,'vector',3)[loops].astype(float)
        if index in (6,7,10,16,17,20,29,30,33,39,40,43):
            # Clear the duplicate coplanar edge between the flat chapel
            # ceiling and the punched spandrel above the arch.
            mask=np.abs(np.abs(raw[:,:,0])-3.1)<1.e-5
            raw[:,:,0][mask]+=.006*np.sign(raw[:,:,0][mask])
        if index in (85,86):raw[:,:,1]+=.092
        if invert:
            raw=raw[:,::-1]
            normals=-normals[:,::-1]
        if delta is not None:raw+=delta
        ok=np.linalg.norm(np.cross(raw[:,1]-raw[:,0],raw[:,2]-raw[:,0]),axis=1)>1.e-7
        slot=mm.materials.index(self.mat(index)) if self.mat(index) in mm.materials else 0
        uv=raw[:,:,:2]/.93
        mm.raw(self.f.world(raw[ok]),uv[ok],np.ones((*idx[ok].shape,4)),slot,
               self.f.direction(normals[ok]),np.ones(int(ok.sum()),dtype=bool))

    def nave(self):
        floor=self.layer(self.floor)
        indices=[0,4,14,27,37]
        for k in indices:self.retain(floor,k)
        self.install(floor,'Pavimento de la nave y las capillas',indices,'Terrazo gris, escala interpretada del árido y planta V7.')
        shell=self.layer(self.lime,self.moulding)
        sources=sorted(set(range(1,47))-set(indices))
        for k in sources:self.retain(shell,k,invert=k in {8,11,18,21,32,42})
        # Vertical jamb returns are 6 mm farther from the axis to avoid
        # duplicated edge faces. A thin plaster fillet closes the joint.
        for sign in (-1,1):
            for y0,y1 in [(.5,2.74),(3.49,5.75)]:
                for yy in (y0,y1):shell.bar((sign*3.108,yy,.944),(.021,.136,1.888))
        # The back stucco returns continue to the edge of each arch.
        for sign in [-1,1]:
            for y0,y1 in [(.5,2.74),(3.49,5.75)]:
                x0,x1=sorted([sign*3.1,sign*4.])
                shell.bar((sign*3.982,(y0+y1)*.5,1.891),(.075,y1-y0,.044),1)
                for yy in (y0+.08,y1-.08):
                    shell.bar(((x0+x1)*.5,yy,1.89),(.9,.053,.04),1)
                # Returns behind the arc at impost height.
                for side in (-1,1):
                    edge=(y0+.096 if side<0 else y1-.096)
                    shell.bar((sign*3.089,edge,.932),(.064,.046,1.864),0)
        self.install(shell,'Nave y cuatro capillas',sources,'Planta y arcos originales con impostas continuas y orientación del intradós.')
        # At the back of the *closed* leaf there is no through access.
        closure=self.layer(self.lime,self.st.ob(9).data.materials[0],self.iron)
        door=.729
        for sign in [-1,1]:
            section=sorted([sign*door,sign*R])
            segment(closure,(section[0],0),(section[1],0),0,BIRTH,SIDE)
            closure.bar((sign*door,-.052,1.396),(.021,.11,2.792))
            closure.bar((sign*.364,-.156,1.398),(.729,.097,2.796),1,(.189,.185,.15,1))
        closure.bar((0,-.106,1.398),(.019,.007,2.796),2)
        closure.box((-.735,-.109,-.041),(.735,.003,.001))
        closure.box((-.731,-.11,2.775),(.731,.001,BIRTH))
        closure.face([(R*math.cos(t),0,BIRTH+R*math.sin(t))for t in np.linspace(0,math.pi,49)],SIDE)
        self.install(closure,'Cierre opaco de entrada',note='Trasdós de lectura. No se simula la apertura de la puerta.')

    def windows(self):
        # The longitudinal centres agree with both chapel axes to < 6 mm.
        glass=qa.solid('04 · Luz de los cuatro huecos altos',(.87,.864,.774),.338)
        shader=glass.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Emission Color'].default_value=(1.,.959,.887,1.)
        shader.inputs['Emission Strength'].default_value=1.44
        shell=self.layer(self.barrel,self.lime,self.moulding)
        light=self.layer(glass,self.st.ob(335).data.materials[0])
        axes=[]
        for sign in [-1,1]:
            openings=[]
            for w in self.st.report['registeredWindows']:
                if sign==w['side']:
                    a,b=w['y0']-OFFSET[1],w['y1']-OFFSET[1]
                    l,h=w['z0']-OFFSET[2],w['z1']-OFFSET[2]
                    diag=min(abs((a+b)*.5-c)for c in [1.62,4.62])
                    assert diag<.006,diag
                    openings.append((a,b,l,h))
                    axes.append(dict(side=sign,centerY=(a+b)*.5,offsetM=diag))
            # Split the V7 barrel on the four planes through each window.
            def xx(z):return sign*math.sqrt(max(0.,R*R-(z-BIRTH)**2))
            ys=sorted(set([0.,Y]+[y for a,b,_,_ in openings for y in (a,b)]))
            zs=sorted(set([BIRTH+R*math.sin(t)for t in np.linspace(0,math.pi*.5,25)]+
                          [z for _,_,l,h in openings for z in (l,h)]))
            for y0,y1 in zip(ys,ys[1:]):
                for z0,z1 in zip(zs,zs[1:]):
                    if any(y0>=a and y1<=b and z0>=l and z1<=h for a,b,l,h in openings):continue
                    p=[(xx(z),y,z)for z,y in ((z0,y0),(z1,y0),(z1,y1),(z0,y1))]
                    shell.face(p,(-sign,0,-1))
            end=sign*(W-.148)
            for a,b,l,h in openings:
                for z,out in [(l,(0,0,1)),(h,(0,0,-1))]:
                    shell.face([(x,y,z)for x,y in [(xx(z),a),(end,a),(end,b),(xx(z),b)]],out,1)
                for y,out in [(a,(0,1,0)),(b,(0,-1,0))]:
                    for z0,z1 in zip(zs,zs[1:]):
                        if z0>=l and z1<=h:
                            shell.face([(xx(z0),y,z0),(end,y,z0),(end,y,z1),(xx(z1),y,z1)],out,1)
                segment(light,(end,a),(end,b),l,h,(-sign,0,0))
                for y in (a+.025,b-.025,(a+b)*.5):
                    light.bar((end-sign*.026,y,(l+h)*.5),(.05,.048,h-l),1)
                for z in [l+.024,h-.024]:
                    light.bar((end-sign*.026,(a+b)*.5,z),(.05,b-a,.048),1)
        self.r['chapelWindowRegistration']=axes
        self.install(shell,'Cañón y cuatro derrames altos',[47],'Caño original de radio 3,10 m con cuatro perforaciones hasta los vanos V7.')
        self.install(light,'Carpintería interior del claristorio',note='Luz difusa de lectura. Sin escena exterior simulada en el vidrio.')
        dome=self.layer(self.barrel)
        # One angular grid for vault, presbytery and floor. This avoids
        # triangular slits between the V7 dome and the arc of the wall.
        for t,u in pair(0.,math.pi,48):
            for a,b in pair(0.,math.pi*.5,24):
                def pt(t,a):return (R*math.cos(t)*math.cos(a),Y+R*math.sin(t)*math.cos(a),BIRTH+R*math.sin(a))
                face=[pt(t,a),pt(u,a),pt(u,b),pt(t,b)]
                dome.face(face,np.array((0,Y,BIRTH))-np.mean(face,axis=0))
        self.install(dome,'Bóveda de la cabecera',[66],'Semiesfera con intradós hacia el presbiterio y rasantes coincidentes.')
        return zs

    def pilasters(self):
        structure=self.layer(self.moulding,self.lime)
        indices=list(range(48,61))
        for k in indices:self.retain(structure,k)
        # Paired spirals and collars read from the 2022 photograph.
        for sign in (-1,1):
            for y in (2.91,6.20):
                for z,depth,length,height in [(3.537,.298,.42,.045),(3.593,.32,.447,.041),
                        (3.772,.388,.545,.052),(3.814,.42,.563,.034)]:
                    structure.bar((sign*(3.10-depth*.5),y,z),(depth,length,height))
                for j in (-1,1):
                    face=sign*2.761
                    yy=y+j*.151
                    structure.cylinder((sign*2.821,yy,3.664),(face,yy,3.664),.106,steps=16)
                    path=[]
                    for t in np.linspace(.31,math.pi*3.25,22):
                        r=.101-.0083*t
                        path.append((face-sign*.008,yy+j*r*math.cos(t),3.664+r*math.sin(t)))
                    for p,q in zip(path,path[1:]):structure.cylinder(p,q,.009,steps=5)
            for x,width,z,h in [(2.988,.135,3.803,.04),(2.941,.082,3.897,.08),(2.924,.119,3.999,.063)]:
                structure.bar((sign*x,Y*.5,z),(width,Y,h))
        for t,u in pair(0.,math.pi,48):
            points=[(r*math.cos(theta),Y+r*math.sin(theta))for theta,r in [(t,3.1),(u,3.1),(u,2.935),(t,2.935)]]
            structure.prism(points,3.821,3.979)
            for x,width,z,h in [(2.988,.135,3.803,.04),(2.941,.082,3.897,.08),(2.924,.119,3.999,.063)]:
                points=[(r*math.cos(theta),Y+r*math.sin(theta))for theta,r in
                         [(t,x+width*.5),(u,x+width*.5),(u,x-width*.5),(t,x-width*.5)]]
                structure.prism(points,z-h*.5,z+h*.5)
        self.install(structure,'Fajones, capiteles y cornisa curva',indices,
                     'Tres arcos, cuatro parejas de volutas y tres perfiles de cornisa hasta la cabecera.')

    def presbytery(self):
        floor=self.layer(self.floor,self.lime,self.moulding,self.lower)
        for t,u in pair(0.,math.pi,48):
            def xy(theta):return (R*math.cos(theta),Y+R*math.sin(theta))
            p,q=xy(t),xy(u)
            floor.face([(*p,.19),(*q,.19),(0.,Y,.19)],(0,0,1))
            segment(floor,p,q,.19,BIRTH,(-math.cos(t),-math.sin(t),0),1)
            # Fully wrapped edge of the raised floor.
            segment(floor,p,q,-.07,.19,(math.cos(t),math.sin(t),0),1)
        for a,b in [(-R,-2.83),(2.83,R)]:
            segment(floor,(a,Y),(b,Y),0,.19,(0,-1,0),3)
        floor.box((-2.83,6.50,.001),(2.83,6.70,.181),3)
        floor.box((-2.843,6.478,.178),(2.843,6.70,.19),3)
        for x in np.linspace(-2.358,2.358,9):
            floor.bar((x,6.498,.089),(.004,.006,.178),1)
        floor.uv=(self.f.local(np.array(floor.xyz))[:,:2]/.93).tolist()
        self.install(floor,'Pavimento alto, testero y escalón',[61,62,63],
            'Presbiterio semicircular, un escalón de piedra clara y encuentro continuo con el muro.')
        niches=self.layer(self.mat(64),self.moulding,self.lime)
        for k,sign in [(64,-1),(65,1)]:
            self.retain(niches,k,invert=True)
            side=np.array([1.,-sign,0.])/math.sqrt(2.)
            radial=np.array([sign,1.,0.])/math.sqrt(2.)
            def pt(x,d,h):
                return np.array([0.,Y,h])+side*x+radial*d
            for z,w,d,h in [(2.591,.797,.152,.069),(2.528,.71,.105,.061)]:
                niches.prism([pt(x,b,z)[:2]for x,b in [(-w*.5,3.10),(w*.5,3.10),
                        (w*.5,3.10-d),(-w*.5,3.10-d)]],z-h*.5,z+h*.5,1)
            for x in [-.338,.338]:
                niches.prism([pt(i,d,0)[:2]for i,d in [(x-.017,3.092),(x+.017,3.092),
                        (x+.017,3.026),(x-.017,3.026)]],2.628,3.28,1)
            for a,b in pair(0,math.pi,20):
                def rim(t,r):return pt(r*math.cos(t),3.025,3.28+r*math.sin(t))
                niches.face([rim(a,.32),rim(b,.32),rim(b,.354),rim(a,.354)],-radial,1)
        self.install(niches,'Huecos ciegos del presbiterio',[64,65],
           'Dos arcos oscuros y repisas. No se inventan habitaciones detrás de ellos.')

    def altar(self):
        parts=self.layer(self.lower,self.moulding,self.mat(69),self.mat(85))
        ids=list(range(67,87))
        for i in ids:self.retain(parts,i)
        # Recessed main panel and continuous mouldings across the stepped top.
        for z in [1.50,2.556]:
            parts.bar((0.,9.509,z),(.076,.056,.073),3)
        parts.box((-1.139,8.805,.957),(1.139,9.221,1.255),0)
        parts.box((-1.167,8.781,1.245),(1.167,9.226,1.293),0)
        parts.box((-1.035,9.175,.19),(1.035,9.525,1.221),1)
        for sign in (-1,1):
            for h,w,d in [(3.503,.354,.278),(3.616,.419,.303),(3.703,.456,.327)]:
                parts.bar((sign*.931,9.43,h),(w,d,.055),1)
            parts.bar((sign*.932,9.455,2.38),(.184,.164,2.37),1)
        parts.bar((0.,9.396,3.713),(1.98,.305,.072),1)
        parts.bar((0.,9.367,3.794),(1.45,.287,.056),1)
        for y in [8.321,8.275]:
            parts.bar((0.,y,.951),(2.943,.015,.086))
        for x in np.linspace(-1.43,1.43,40):
            parts.face([(x-.036,8.264,.931),(x+.036,8.264,.931),
                        (x+.023,8.264,.898),(x,8.264,.889),(x-.023,8.264,.898)],(0,-1,0))
        self.install(parts,'Altar, retablo y cruz de madera',ids,
            'Mesa con cinco paneles azules, manto y molduras. Cruz de lectura heredada sin reconstrucción de imágenes.')
        votive=qa.solid('04 · Vidrio rojo votivo',(.295,.017,.013),.376)
        fittings=self.layer(self.lower,self.iron,votive)
        ids=list(range(87,93))
        candle_positions=[]
        for i in ids:
            avg=qa.coords(self.ori[i].data).mean(0)
            x=float(avg[0])
            self.retain(fittings,i,delta=[0.,8.51-avg[1],.25])
            candle_positions.append([x,8.51,1.27])
            lathe(fittings,x,8.51,[(0.,1.02),(.045,1.02),(.045,1.04),(.011,1.07),
                  (.011,1.21),(.045,1.25),(.044,1.27),(0.,1.27)],8,1)
            for sign in (-1,1):
                fittings.cylinder((x+.056*sign,8.51,1.02),(x,8.51,1.161),.006,1,steps=5)
        for x in [-1.262,-.916,-.543,-.212,.212,.543,.916,1.262]:
            fittings.cylinder((x,8.381,1.02),(x,8.381,1.147),.031,2,steps=9,tip=.038)
        self.r['candleBases']=candle_positions
        self.install(fittings,'Seis candeleros y vasos votivos',ids,
            'El ajuar del registro de marzo vuelve a apoyar físicamente en la mesa del altar.')
        lamps=self.layer(self.brass,self.iron)
        for sign in (-1,1):
            x=sign*3.558
            y=4.62
            band=[(0.,2.075),(.022,2.079),(.015,2.105),(.034,2.119),(.029,2.136),
                  (.049,2.143),(.081,2.158),(.107,2.191),(.123,2.233),(.145,2.258),
                  (.148,2.279),(.137,2.289),(.142,2.307),(.149,2.322),
                  (.138,2.337),(.11,2.34),(.094,2.309),(0.,2.303)]
            lathe(lamps,x,y,band,16)
            for theta in [0.,math.pi*2/3,math.pi*4/3]:
                p=np.array((x+.14*math.cos(theta),y+.14*math.sin(theta),2.302))
                q=np.array((x+.032*math.cos(theta),y+.032*math.sin(theta),3.223))
                lamps.cylinder(p,q,.005,1,steps=6)
                a=np.array([math.cos(theta),math.sin(theta),0])
                t=[p+a*(.028+.032*math.cos(alpha))+np.array((0,0,.033+.038*math.sin(alpha)))
                   for alpha in np.linspace(-math.pi*.55,math.pi,8)]
                for u,v in zip(t,t[1:]):lamps.cylinder(u,v,.006,steps=6)
        self.install(lamps,'Lámparas suspendidas de las capillas posteriores',note=
            'Par visible en el encuadre del altar. Detalle tipológico del segundo encuadre sin asignar advocaciones.')

def create(st):
    obj=Interior(st)
    obj.nave()
    obj.windows()
    obj.pilasters()
    obj.presbytery()
    obj.altar()
    used=[i for part in obj.r['objects'].values() for i in part['sourceIndices']]
    assert sorted(used)==list(range(93))
    return obj

def interior_rig(study,camera):
    # A separate, non-exportable camera and soft area source allow a local
    # Cycles inspection. Keep the original camera and lights intact.
    from mathutils import Vector
    group=bpy.data.collections.new('04 · Lectura de la Soledad')
    study.scene.collection.children.link(group)
    def place(ob,xyz,aim):
        ob.location=Vector(xyz)
        ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
        ob['study_interior_rig']=True
        ob['study_stop']='calvario-portada'
        ob['study_export']=False
        group.objects.link(ob)
    a=bpy.data.cameras.new('04 · Cámara de lectura de la Soledad')
    a.lens=camera['lens']
    a.clip_start=camera['near']
    a.clip_end=160.
    a.sensor_fit='AUTO'
    a.sensor_height=36.
    cam=bpy.data.objects.new(a.name,a)
    place(cam,camera['eye'],camera['target'])
    position,direction,watts,width=camera['fill']
    lamp=bpy.data.lights.new('04 · Luz de lectura de la Soledad',type='AREA')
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


def test_interior(study,f,camera):
    FLOOR=.025
    # Check every near-plane sample in both directions. The web viewer must
    # retain all objects in 'interior' as a unit, even if it hides lot 3.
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
                hit,name=world.first(eye,vec,16.)
                iso,obj=inner.first(eye,vec,16.)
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
    # Independent ray pairs below the nave and altar. The terrain in V7
    # crosses the original elevated floor. Its risk is measured directly.
    base=qa.Cast([bpy.data.objects[n]for n,source in study.report['controls'].items()
                  if source==study.ob(378).name])
    high=0
    worst=-1.
    for y in np.arange(.132,9.62,.101):
        for x in np.arange(-2.688,2.694,.102):
            if 6.43<=y<=6.87 or math.hypot(x,max(0.,y-6.7))>2.91:continue
            if y>=8.17 and abs(x)<1.55:continue
            z0=FLOOR+(.19 if y>6.70 else 0.)
            p=f.world([x,y,.91])
            deck,owner=world.first(p,(0,0,-1))
            ceiling,obj=world.first(p,(0,0,1))
            assert owner in meta['objects'] and obj in meta['objects'],(x,y,owner,obj)
            assert abs(deck.z-z0)<.007 and ceiling.z-z0>2.18,(x,y,owner,obj,deck.z,ceiling.z)
            before,_=base.first(p+(0.,0.,12.),(0,0,-1))
            high+=int(before.z>z0)
            worst=max(worst,before.z-z0)
            under.append(deck.z)
            head.append(ceiling.z-deck.z)
    closed=0
    for z in np.arange(.041,2.747,.053):
        for x in np.arange(-.713,.721,.031):
            hit,owner=world.first(study.f.world([x,-.368,z]),study.f.direction((0,1.,0)),.908)
            assert hit is not None and study.f.local(hit)[1]<.335,(x,z,owner)
            closed+=1
    meta['terrainTest']=dict(samples=len(under),beforeAboveFloor=high,worstAboveFloorM=worst,
                            afterAboveFloor=0)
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
