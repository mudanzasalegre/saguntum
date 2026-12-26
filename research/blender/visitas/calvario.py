"""Calvari 04. Read-only V7 to registered V8, in Blender 4.3.2 headless."""
from pathlib import Path
import sys
import json
import bpy
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).resolve().parent))
import taller as qa
from estudio import Study,Frame

class Calvari(Study):
    def __init__(self):
        # The V7 project predates the native-index convention of later visits.
        # Its stable, scene-local object indices are used only for construction.
        # The export manifest uses actual geometry ids or named V7 additions.
        sc=bpy.context.scene
        assert sc.name.startswith('Calvari ·') and 'visit_id' not in sc
        sc['visit_id']='calvario'
        super().__init__('ca04','calvario',
          'd9e0739df8528742c2c4e160eb2dfeda72ddf1bc44bd43420d7e86c0f4d0c007',
          '04 · Calvari · Nuevos encuentros exteriores',8)
        self.native={k:o for k,o in enumerate(ob for ob in sc.objects if ob.type=='MESH')}
        assert len(self.native)==379 and self.ob(378).name.startswith('Relieve híbrido')
        self.provenance={k:(o.name,o.get('source_mesh'),o.get('source_geometry_id'),o.get('source_triangles'))
                         for k,o in self.native.items()}
        self.report.update(v7Actions={},v7Targets={},controls={},originalSolemnScene=None)
        self.inner=next(sc for sc in bpy.data.scenes if sc.name.startswith('Soledad ·'))
        self.inside={k:o for k,o in enumerate(ob for ob in self.inner.objects if ob.type=='MESH')}
        assert len(self.inside)==93
        self.report['originalSolemnScene']=self.inner.name
        self.report['untouchedScenes']={scene.name:sum(o.type=='MESH'for o in scene.objects)
            for scene in bpy.data.scenes if scene!=self.scene}
        self.ctrl=bpy.data.collections.new('04 · V7 sin intervenir · Control oculto')
        sc.collection.children.link(self.ctrl)
        self.ctrl.hide_viewport=True
        self.ctrl.hide_render=True
        self.exterior=self.group
        self.interior=bpy.data.collections.new('04 · Soledad 2022 · Registro del interior')
        sc.collection.children.link(self.interior)
        for k,ob in self.native.items():
            if k!=378 and not ob.hide_render and ob.get('source_geometry_id') is None:
                # The five V7 roof planes, their accessories, reveals and wall joins.
                if 290<=k<=305 or 333<=k<=365:
                    self.report['v7Targets'][ob.name]=3
                    ob['study_target_native_index']=3
                    ob['saguntum_owner']=self.owner
                    ob['saguntum_group']='exterior'
                    ob['native_phase']=3
        assert len(self.report['v7Targets'])==49
        self.f=self.frames['ermita']

    def control(self,k):
        obj=self.ob(k)
        assert not obj.hide_render
        cp=bpy.data.objects.new('V7 · %03d · '%k+obj.name,obj.data.copy())
        cp['reference_only']=True
        cp['study_export']=False
        cp['source_v7_name']=obj.name
        cp['saguntum_owner']=self.owner
        cp['saguntum_group']='control'
        cp.hide_render=True
        cp.hide_viewport=True
        self.ctrl.objects.link(cp)
        self.new.append(cp.name)
        self.report['controls'][cp.name]=obj.name
        return obj

    def mark(self,k,action,group):
        obj=self.ob(k)
        obj['saguntum_owner']=self.owner
        obj['saguntum_group']=group
        obj['study_change']=action
        gid=obj.get('source_geometry_id')
        if gid is None:
            self.report['v7Actions'][obj.name]=action
        else:
            assert gid in range(35) or 65<=gid<=168 or 176<=gid<=183
            self.report['actions'][str(gid)]=action
            obj['source_native_index']=gid
        if group=='referencia':
            obj['reference_only']=True
            obj['study_export']=False
        return obj

    def replace(self,k,mm,action,group='exterior'):
        self.control(k)
        other=self.report['actions'].copy()
        super().replace(k,mm,action,group)
        self.report['actions']=other
        return self.mark(k,action,group)

    def revise(self,k,xyz,action):
        ob=self.control(k)
        qa.positions(ob.data,xyz)
        self.changed.append(ob.name)
        return self.mark(k,action,'exterior')

    def add(self,mm,name,target=3,group='exterior'):
        self.group=self.interior if group=='interior' else self.exterior
        ob=super().add(mm,name,target,group)
        if group=='interior':
            ob['study_mode']='inside'
            ob['study_stop']='calvario-portada'
            ob['study_observation_year']=2022
        return ob

    def clip_terrain(self):
        src=self.control(378)
        m=src.data
        assert m.users==1 and len(m.loops)==len(m.polygons)*3
        ids=qa.array(m.loops,'vertex_index',dtype=np.int32).reshape(-1,3)
        layer=m.uv_layers.active
        uv=qa.array(layer.data,'uv',2).reshape(-1,3,2)
        patch=np.load(self.folder/'ca04-mask.npz')
        ok=np.ones(len(ids),bool)
        ok[patch['deleted']]=False
        pos=qa.coords(m)
        delta=patch['patch'].reshape(-1,3)
        indices=np.vstack((ids[ok],np.arange(len(delta)).reshape(-1,3)+len(pos)))
        trimmed=bpy.data.meshes.new(m.name+' · recorte interior')
        survive,renumber=np.unique(indices,return_inverse=True)
        xyz=np.vstack((pos,delta))[survive]
        trimmed.from_pydata(xyz.tolist(),[],renumber.reshape(-1,3).tolist())
        for mat in m.materials:trimmed.materials.append(mat)
        def merged(data,extra,dtype):
            return np.ascontiguousarray(np.concatenate((data[ok],extra)),dtype=dtype).ravel()
        slots=qa.array(m.polygons,'material_index',dtype=np.int32)
        smooth=qa.array(m.polygons,'use_smooth',dtype=bool)
        trimmed.polygons.foreach_set('material_index',merged(slots,patch['slots'],np.int32))
        trimmed.polygons.foreach_set('use_smooth',merged(smooth,np.full(len(patch['slots']),smooth[0]),bool))
        uv2=trimmed.uv_layers.new(name=layer.name)
        uv2.data.foreach_set('uv',merged(uv,patch['uv'],np.float32))
        trimmed.update()
        assert not trimmed.validate()
        for key,value in m.items():trimmed[key]=value
        src.data=trimmed
        bpy.data.meshes.remove(m)
        self.changed.append(src.name)
        self.mark(378,'Recorte bajo el pavimento interior. Mismo plano y UV en el exterior.','referencia')
        self.report['terrainChange']=dict(firstUntouchedFaces=int(ok.sum()),originalFaces=len(ids),
            newFaces=len(trimmed.polygons),copiedUV=layer_name(trimmed),export=False)
def layer_name(m):return m.uv_layers.active.name

study=Calvari()
study.clip_terrain()
from soledad_exterior import shell
shell(study)

from soledad_portada import facade,belfry
facade(study)
belfry(study)

from soledad import create
interior=create(study)

from calvari_estaciones import stations
stations(study)
from calvari_estaciones import portal,test_portal
portalFrame=portal(study)

from soledad import test_interior,interior_rig
cams=json.loads((Path(__file__).parent/'04-camaras.json').read_text(encoding='utf8'))
camera=next(c for c in cams if c['name']=='interior')
interior_rig(study,camera)

rays=study.verify()
test_interior(study,interior.f,camera)
from calvari_estaciones import check
check(study)
test_portal(study,portalFrame)

assert not set(study.changed).intersection(o.name for scene in bpy.data.scenes
    if scene!=study.scene for o in scene.objects)
study.report['integration']=dict(
    owner='calvario',targetForUnindexedV7=3,groupInterior='interior',
    excludedGroups=['referencia','control'],
    omitted='El terreno recortado, los originales anteriores a V7 y los controles permanecen locales.',
    closedDoor=True,independentScenes=True)
study.save('V8 · Ermita de la Soledad. Registro rígido de la lectura de marzo de 2022, cubierta y contrafuertes contrastados con LiDAR. La puerta continúa cerrada.',
    ['La escala interior es interpretativa y la fecha de observación importa.',
     'La huella de cubierta y los sondeos no equivalen a un levantamiento.',
     'Sin localización nueva para las piezas de los Siete Dolores.',
     'El recorte de terreno queda bajo la fábrica, sin alterar la explanada ni la pisada exterior.'],
    improved=['nave_abside','cabecera','ala_trasera','reservados','v7_184',
              'altas_fuera_de_planta_v7','conjunto_inclusivo'],
    unchanged=['testigos_fuera_ermita'])
