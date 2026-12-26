"""Shared inspection poses and ray checks in registered Blender coordinates."""
import math
import numpy as np
import bpy
import taller as qa

def identify(ob):
    return ob.get('source_native_index',ob.get('study_target_native_index'))

def survey(study,cameras,active,stops=None,check_rays=(39,31),limit=300.):
    """Test the actual near plane with horizontal and vertical viewports.

    Directions sample a rectangular grid in perspective projection. Depth, not
    the length of an oblique ray, is compared to the clipping distance.
    """
    axes=np.array([0.,0.,1.])
    origin=np.asarray(study.reference['origin'])
    selection={row['name']:row for row in cameras}
    full=study.after
    table={}
    castings={():full}
    for key in active:
        row=selection[key]
        eye=np.array(row['eye'],dtype=float)
        target=np.array(row['target'],dtype=float)
        direction=target-eye
        distance=float(np.linalg.norm(direction))
        direction/=distance
        right=np.cross(direction,axes)
        assert np.linalg.norm(right)>.00001
        right/=np.linalg.norm(right)
        up=np.cross(right,direction)
        w,h=row['pixels']
        aspect=w/h
        half=18./row['lens']/max(1.,aspect)
        hide=tuple(row.get('hideNative',[]))
        if hide not in castings:
            castings[hide]=qa.Cast([o for o in qa.scene_meshes(study.scene) if identify(o) not in hide])
        world=castings[hide]
        floor,name=world.first(eye,-axes)
        ceiling,other=world.first(eye,axes)
        center,obj=world.first(eye,direction)
        trials=[]
        rx,ry=check_rays
        for ratio in [aspect,16/9,9/16]:
            minimum=limit
            hits=0
            depth_limit=0
            surfaces={}
            for x in np.linspace(-1.,1.,rx):
                for y in np.linspace(-1.,1.,ry):
                    v=direction+half*(right*ratio*x+up*y)
                    v/=np.linalg.norm(v)
                    point,surface=world.first(eye,v,limit)
                    if point is None:continue
                    depth=float((np.array(point)-eye)@direction)
                    minimum=min(minimum,depth)
                    if depth<row['near']:depth_limit+=1
                    hits+=1
                    surfaces[surface]=surfaces.get(surface,0)+1
            if not study.dry:
                assert depth_limit==0,(key,depth_limit,minimum)
            trials.append(dict(aspect=ratio,rays=rx*ry,hits=hits,minimumDepthM=minimum,
                               clipped=depth_limit,firstSurfaces=surfaces))
        data=dict(eye=row['eye'],target=row['target'],originEPSG25830=origin.tolist(),
            eyeEPSG25830=(eye+origin).tolist(),targetEPSG25830=(target+origin).tolist(),
            stop=(stops or {}).get(key),hideNative=list(hide),up=[0,0,1],distanceM=distance,nearM=row['near'],
            pixels=[w,h],lensMm=row['lens'],verticalFovDeg=math.degrees(2*math.atan(half)),
            centerHit=obj,centerDistanceM=float(np.linalg.norm(np.array(center)-eye))if obj else None,
            floorObject=name,overheadObject=other,verification=trials,fill=row.get('fill'),exposure=row.get('exposure'))
        if floor is not None:
            data.update(floorLocalM=float(floor.z),floorOrthoM=float(floor.z+origin[2]),eyeAboveFloorM=float(eye[2]-floor.z))
        if ceiling is not None:
            data.update(overheadM=float(ceiling.z-eye[2]))
        print('POSE',key,round(data.get('eyeAboveFloorM',-100),3),name,obj,round(min(t['minimumDepthM'] for t in trials),4))
        table[key]=data
    return table

def rig(study,camera,stop,label):
    # A separate, non-exportable camera and soft area source allow a local
    # Cycles inspection. Keep the original camera and lights intact.
    from mathutils import Vector
    group=bpy.data.collections.new(label+' · Lectura')
    study.scene.collection.children.link(group)
    def place(ob,xyz,aim):
        ob.location=Vector(xyz)
        ob.rotation_euler=(Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
        ob['study_interior_rig']=True
        ob['study_stop']=stop
        ob['study_export']=False
        group.objects.link(ob)
    a=bpy.data.cameras.new(label+' · Cámara de lectura')
    a.lens=camera['lens']
    a.clip_start=camera['near']
    a.clip_end=160.
    a.sensor_fit='AUTO'
    a.sensor_width=36.
    cam=bpy.data.objects.new(a.name,a)
    place(cam,camera['eye'],camera['target'])
    position,direction,watts,width=camera['fill']
    lamp=bpy.data.lights.new(label+' · Luz de lectura',type='AREA')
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
