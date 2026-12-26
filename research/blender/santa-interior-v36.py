"""V36. Interior returns photographed at the tower, aisles and west end.
Use Blender 4.3.2 and the same CLI as santa-interior-v35.py, on V35.
"""
import bpy
import sys
import json
from pathlib import Path
import numpy as np
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent / 'visitas'))
import taller as qa

params = sys.argv[sys.argv.index('--')+1:]
raw, output, report = (Path(s).resolve() for s in params[:3])
dry = '--test' in params
src = Path(bpy.data.filepath).resolve()
source_sha = qa.digest(src)
assert source_sha == 'cde20e22a5ed7309c1d8245c42e2e73d341e01a95286ccffe312fcc84aa346b7'
assert output != src and output.suffix == '.blend' and (not output.exists() or dry)
assert not output.is_relative_to(Path(__file__).resolve().parents[2] / 'dist')
data = json.loads((raw / 'native.json').read_text('utf8'))
sc = bpy.data.scenes[2]
assert sc.name.startswith('03') and sc.render.engine == 'CYCLES'
bpy.context.window.scene = sc
bpy.context.view_layer.update()
before = qa.snapshot()
matrix = np.asarray(data['objects'][300]['matrix']).reshape(4,4).T
matrix[:3,3] -= [sc['origin_easting']-730000,sc['origin_height_m'],4395000-sc['origin_northing']]
matrix = matrix[[0,2,1,3]]
matrix[1] *= -1
inverse = np.linalg.inv(matrix)
stone=qa.source(sc,34).data.materials[1]
def inside(i,p):
    def flat(k,x):return np.max(np.abs(p[:,k]-x))<.012
    if i==129:
        # Only the two sides towards the nave and the chapel. Include the
        # short returns that touch their wall. Preserve the street side.
        return flat(0,13.13) or flat(2,7.08) or (flat(2,7.32) and p[:,0].max()<14) or flat(0,14.14)
    if i in (25,29):
        return flat(2,14.425) or (np.ptp(p[:,2])>.8 and p[:,1].min()>1 and p[:,1].max()<15.5)
    assert i==118
    return flat(2,-27.255)

checks={}
changed=[]
for i in [25,29,118,129,19,28,73]:
    o=qa.source(sc,i)
    if o.data.users>1:o.data=o.data.copy()
    m=o.data
    geo=qa.signature(o,('material',))
    xyz=qa.coords(m)
    loops=qa.array(m.loops,'vertex_index',dtype=np.int32)
    uv=qa.array(m.uv_layers.active.data,'uv',2)
    if i in [19,28,73]:
        # The bottom fifth of the V10 map imitates a dark wall below a pane.
        # These three meshes already end on sills. Register just the mineral
        # field within each opening, keeping the complete packed map intact.
        assert 'Alabastro' in m.materials[1].name
        old=uv.copy()
        uv[:,1]=.232+.758*uv[:,1]
        assert np.array_equal(old[:,0],uv[:,0])
        checks[i]=dict(uRange=[float(uv[:,0].min()),float(uv[:,0].max())],
                       vRange=[float(uv[:,1].min()),float(uv[:,1].max())])
    else:
        p=xyz@inverse[:3,:3].T+inverse[:3,3]
        assert len(m.materials)==2
        m.materials.append(stone)
        count=0
        for f in m.polygons:
            if not inside(i,p[list(f.vertices)]):continue
            f.material_index=2
            ids=list(f.loop_indices)
            v=xyz[loops[ids]]
            n=np.cross(v[1]-v[0],v[2]-v[0])
            axis=np.argmax(np.abs(n))
            uv[ids]=v[:,[1,2] if axis==0 else [0,2] if axis==1 else [0,1]]/4
            count+=1
        assert 0<count<len(m.polygons),(i,count)
        checks[i]=dict(internal=count,kept=len(m.polygons)-count)
    m.uv_layers.active.data.foreach_set('uv',np.ascontiguousarray(uv,np.float32).reshape(-1))
    m.update()
    assert np.array_equal(xyz,qa.coords(m)) and np.array_equal(loops,qa.array(m.loops,'vertex_index',dtype=np.int32))
    changed.append(o.name)
audit=qa.compare(before,changed,[])
note=bpy.data.texts.new('LEER · V36 · superficies interiores')
note.write('Capilla, cabeceras laterales y testero occidental. Referencias de lectura en el Atlas, '
           'capilla-lateral, naves-pies y naves-altar. Se conserva la geometría y los mapas originales. '
           'El ajuste de la lectura mineral y de las juntas es visual, sin atribuirles medidas de obra.')
result=dict(version=36,engine=bpy.app.version_string,sourceSHA256=source_sha,checks=checks,audit=audit)
if not dry:
    bpy.context.window.scene=bpy.data.scenes[1]
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(output),compress=True,check_existing=True)
    result['sha256']=qa.digest(output)
    report.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n','utf8')
print(json.dumps(result['checks'],ensure_ascii=False))
