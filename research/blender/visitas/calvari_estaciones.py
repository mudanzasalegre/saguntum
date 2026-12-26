"""Calvari 04. Station supports, tested separately from route and terrain.

The surveyed sites retain their V7 placement. The side arches are inferred
from front-and-side photographs or from light seen through opposed grilles.
No new tile subject, inscription, station, number or access is inferred.
"""
from pathlib import Path
import math
import json
import bpy
import bmesh
import numpy as np
from estudio import Frame,triangle_data
from soledad_exterior import pair,segment
import taller as qa

STATIONS=(55,68,77,86,95,104,113,122,131,141,150)
PIERCED={3,5,6,10,12}
HALF=.176
LOW=1.253
BIRTH=1.855
Y=-.047

def reference(st,j):
    k=STATIONS[j-3]
    stop=STATIONS[j-2] if j<13 else 159
    roof=66 if j==3 else 139 if j==11 else stop-1
    verts=qa.coords(st.ob(roof).data).astype(float)
    center=verts.mean(0)
    center[2]=qa.coords(st.ob(k).data)[:,2].min()
    e=verts[1]-verts[0]
    e[2]=0.
    e/=np.linalg.norm(e)
    q=np.array([[*e],[-e[1],e[0],0],[0.,0.,1.]]).T
    if ((qa.coords(st.ob(k+1).data)-center)@q)[:,1].mean()<0:q[:,:2]*=-1.
    return k,Frame(center,q)

def bore(st,k,frame):
    """Exact Blender difference on a detached, welded copy of the V7 body."""
    obj=st.ob(k)
    a=bpy.data.objects.new('CA · Cuerpo de ensayo',obj.data.copy())
    st.exterior.objects.link(a)
    def weld(ob):
        bm=bmesh.new()
        bm.from_mesh(ob.data)
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.00008)
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bm.to_mesh(ob.data)
        ok=all(e.is_manifold for e in bm.edges)
        bm.free()
        ob.data.update()
        return ok
    assert weld(a),obj.name
    mm=frame.surface(*obj.data.materials)
    outline=[(Y+HALF,LOW),*[(Y+HALF*math.cos(t),BIRTH+HALF*math.sin(t))
                            for t in np.linspace(0,math.pi,19)],(Y-HALF,LOW)]
    left=[(-.85,y,z)for y,z in outline]
    right=[(.85,y,z)for y,z in outline]
    mm.face(left,(-1,0,0))
    mm.face(right,(1,0,0))
    for j in range(len(left)):
        p,q=left[j-1],left[j]
        mm.face([p,q,right[j],right[j-1]],(0,q[2]-p[2],p[1]-q[1]))
    cutter=mm.install(st.exterior,'CA · Abertura de ensayo',st.owner,'temporary')
    assert weld(cutter)
    modifier=a.modifiers.new('Aberturas laterales','BOOLEAN')
    modifier.operation='DIFFERENCE'
    modifier.object=cutter
    modifier.solver='EXACT'
    bpy.context.view_layer.update()
    mesh=a.evaluated_get(bpy.context.evaluated_depsgraph_get()).data
    mesh.calc_loop_triangles()
    ids=qa.array(mesh.loop_triangles,'vertices',3,dtype=np.int32)
    raw=qa.coords(mesh)[ids].astype(float)
    assert len(raw)>170
    final=st.native_layer(frame,k)
    color=np.array(triangle_data(obj)['color'][0,0])
    local=frame.local(raw)
    uv=local[:,:,[0,2]].copy()
    norm=np.cross(local[:,1]-local[:,0],local[:,2]-local[:,0])
    mask=np.abs(norm[:,0])>np.abs(norm[:,1])
    uv[mask,:,0]=local[mask,:,1]
    final.raw(raw,uv/1.54,np.broadcast_to(color,(*ids.shape,4)))
    for temp in (a,cutter):
        m=temp.data
        bpy.data.objects.remove(temp,do_unlink=True)
        bpy.data.meshes.remove(m)
    st.replace(k,final,'Dos arcos de luz en los costados. Se conservan el replanteo V7 y el panel del fondo.')

def stations(st):
    # The V7 ironwork of III and XI is individual. Preserve it as a control
    # when articulating the intermediate grilles of the generic stations.
    lime=st.ob(361).data.materials[0]
    iron=qa.solid('04 · Rejas de los casalicios',(.057,.053,.045),.76)
    iron.node_tree.nodes.get('Principled BSDF').inputs['Metallic'].default_value=.31
    catalogue=json.loads((Path(__file__).resolve().parents[3]/'dist/assets/data/calvario-visit.json').read_text(encoding='utf8'))
    stations=[]
    for j in range(3,14):
        k,frame=reference(st,j)
        target=st.ob(k)['source_geometry_id']
        assert 65<=target<=160
        note=next(s for s in catalogue['stops'] if s['id']==f'calvario-estacion-{j:02d}')
        row=dict(number=j,source_native_index=target,origin=frame.origin.tolist(),
                 basis=frame.basis.tolist(),sideLight=j in PIERCED,
                 reference=note['gallery']['archiveLinks'][0]['url'])
        stations.append(row)
        mm=frame.surface(lime,iron)
        if j in PIERCED:
            bore(st,k,frame)
            # Replace V7's two lining sheets only where the new perforations
            # require actual clear air. Full source copies are kept.
            if j==3:
                returns=st.native_layer(frame,58)
                for x in [-.285,.285]:
                    for a,b in [(-.368,Y-HALF),(Y+HALF,.291)]:
                        segment(returns,(x,a),(x,b),1.261,1.847,(-x,0,0),0,(.72,.694,.62,1))
                st.replace(58,returns,'Recorte de las jambas encaladas de III en el paso de luz.')
                intrados=st.native_layer(frame,59)
                for a,b in [(-.379,Y-HALF),(Y+HALF,.291)]:
                    for p,q in pair(0.,math.pi,16):
                        intrados.face([(.288*math.cos(t),y,1.86+.288*math.sin(t))
                            for t,y in ((p,a),(q,a),(q,b),(p,b))],
                            (-math.cos(p),0,-math.sin(p)),0,(.824,.814,.751,1))
                st.replace(59,intrados,'El intradós cerámico de III conserva luz de ambos costados.')
            for sign in (-1,1):
                x=sign*.524
                for off in [-.127,-.043,.043,.127]:
                    mm.cylinder((x,Y+off,LOW-.003),(x,Y+off,BIRTH+math.sqrt(HALF**2-off**2)+.003),
                                  .007,1,steps=6)
                for z in [1.328,1.562,1.809]:
                    mm.cylinder((x-sign*.009,Y-HALF,z),(x-sign*.009,Y+HALF,z),.008,1,steps=6)
        if j not in {3,11}:
            metal=st.ob(k+6)
            tri=triangle_data(metal)
            pts=frame.local(tri['p'])
            keep=pts[:,:,2].min(1)>2.849
            assert keep.sum()==24,(j,keep.sum())
            gate=st.native_layer(frame,k+6,keep)
            oldc=(.038,.033,.027,1)
            for x in np.linspace(-.233,.233,6):
                top=1.86+math.sqrt(.289**2-x*x)
                gate.cylinder((x,-.307,1.238),(x,-.307,top+.006),.008,steps=6,color=oldc)
            for z in [1.347,1.599,1.856]:
                gate.cylinder((-.294,-.321,z),(.294,-.321,z),.009,steps=6,color=oldc)
            st.replace(k+6,gate,'Reja con seis montantes y tres travesaños dentro del vano. Cruz de V7 conservada.')
        # Fine rectangular abacus at the base of the hip, and an observed
        # plaster drip at the junction between the pedestal and upper stage.
        def rim(w,d,z,h):
            for sign in (-1,1):
                mm.bar((0.,sign*(d-.023),z),(2*w,.046,h))
                mm.bar((sign*(w-.023),0,z),(.046,2*d-.092,h))
        if j!=11:
            rim(.628,.436,2.303,.042)
            rim(.651,.47,2.378,.04)
            rim(.662,.49,2.425,.036)
        rim(.616,.416,1.197,.038)
        rim(.602,.401,1.166,.021)
        ob=st.add(mm,f'04 · Casalicio {j:02d} · Albardilla y cornisa',target)
        ob['study_stop']=note['id']
        ob['study_interpretation']='Remates de la serie. Se conserva el único panel de cada estructura.'
        row['mesh']=ob.name
    st.report['stations']=stations

def check(st):
    # Check every station against its retained stone plinth and the same
    # row of rays on the walking side. Piercing must admit real light.
    all_tests=[]
    for row in st.report['stations']:
        j=row['number']
        k,frame=reference(st,j)
        q=np.array([[x,y,1.] for x in np.linspace(-.71,.71,29) for y in np.linspace(-1.35,-.67,15)])
        p=frame.world(q)
        old,_=st.original.heights(p)
        now,_=st.after.heights(p)
        assert np.allclose(old,now,atol=.00005,rtol=0,equal_nan=True),(j,np.max(np.abs(old-now)))
        result=dict(number=j,outsideChecks=len(old),changed=0)
        if j in PIERCED:
            control=bpy.data.objects[next(name for name,old in st.report['controls'].items()if old==st.ob(k).name)]
            prev=qa.coords(control.data).astype(float)
            current=qa.coords(st.ob(k).data).astype(float)
            v0=prev[frame.local(prev)[:,2]<1.24]
            v1=current[frame.local(current)[:,2]<1.24]
            assert np.max([np.min(np.linalg.norm(v1-point,axis=1))for point in v0])<1.e-5
            passed=0
            before=0
            for y in [Y-.093,Y-.012,Y+.012,Y+.093]:
                for z in np.linspace(1.379,1.779,17):
                    start=frame.world((-.672,y,z))
                    direction=frame.direction((1,0,0))
                    _,older=st.original.first(start,direction,1.332)
                    _,after=st.after.first(start,direction,1.332)
                    before+=int(older is None)
                    passed+=int(after is None)
            assert before==0 and passed>=40,(j,before,passed)
            result.update(throughRays=68,clearBefore=before,clearAfter=passed,
                          exactContactChecks=len(v0))
        all_tests.append(result)
    st.report['stationChecks']=all_tests

def portal(st):
    # Existing arch, plaques and supports stay in place. The outer moulding
    # follows the 2018 and 2022 images with a continuous double torus.
    q=qa.coords(st.ob(166).data).astype(float)
    e=q[1]-q[2]
    e[2]=0
    e/=np.linalg.norm(e)
    frame=Frame([43.60479379,33.09895785,q[:,2].min()],
                np.array([[*e],[-e[1],e[0],0.],[0,0,1.]]).T)
    mm=frame.surface(st.ob(361).data.materials[0])
    def bead(cx,sill,h,r,y,depth,width,legs=True):
        # Semicircular moulding with tangent, stepped jambs.
        for theta,phi in pair(0,math.pi,36):
            def pt(t,a):
                v=r+width*math.cos(a)
                return (cx+v*math.cos(t),y+depth*math.sin(a),h+v*math.sin(t))
            for a,b in pair(0,math.pi,5):
                mid=(a+b)*.5
                direction=(math.cos(theta)*math.cos(mid),math.sin(mid),math.sin(theta)*math.cos(mid))
                mm.face([pt(theta,a),pt(phi,a),pt(phi,b),pt(theta,b)],direction)
        if legs:
            for sign in (-1,1):
                mm.cylinder((cx+sign*r,y,sill),(cx+sign*r,y,h),width,steps=9)
    bead(0.,3.4,3.4,1.258,.393,.021,.017,False)
    bead(0.,3.4,3.4,1.306,.392,.018,.012,False)
    for x,sill,h,r in [(-2.604,2.61,3.585,.394),(0,5.32,6.07,.369),(2.604,2.61,3.585,.394)]:
        bead(x,sill,h,r+.019,.399,.018,.014)
        bead(x,sill,h,r+.054,.399,.011,.009)
        for width,z,depth,thick in [(r*2+.223,-.101,.113,.048),(r*2+.137,-.143,.101,.044)]:
            mm.bar((x,.393,sill+z),(width,depth,thick))
    for sign in (-1,1):
        for h,depth,thick in [(3.342,.091,.053),(3.451,.098,.039)]:
            mm.bar((sign*1.711,.388,h),(.912,depth,thick))
    ob=st.add(mm,'04 · Arco del Calvari · Molduras de cal y ménsulas',176)
    ob['study_stop']='calvario-acceso'
    st.report['portal']=dict(name=ob.name,origin=frame.origin.tolist(),basis=frame.basis.tolist(),
        phase=ob['native_phase'],primaryOpeningWidthM=2.454,shaftRetained=True,paintedPanelsRetained=3)
    return frame

def test_portal(st,frame):
    n=0
    sillHits={}
    for z in np.arange(.76,4.59,.061):
        half=math.sqrt(max(0.,1.227**2-max(0.,z-3.4)**2))-.063
        for x in np.linspace(-half,half,31):
            p=frame.world([x,1.05,z])
            direction=frame.direction([0,-1.,0])
            old=st.original.first(p,direction,1.60)
            now=st.after.first(p,direction,1.60)
            assert old[1]==now[1],(x,z,old[1],now[1])
            if old[1] is None:n+=1
            else:
                assert np.linalg.norm(np.array(old[0])-np.array(now[0]))<.00005
                sillHits[old[1]]=sillHits.get(old[1],0)+1
    assert n>1750
    st.report['portal'].update(clearRays=n,originalHitsUntouched=sillHits)
