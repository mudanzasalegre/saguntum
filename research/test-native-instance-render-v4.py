"""Read back actual WebGPU pixels for uniform versus interleaved transforms.

python research/test-native-instance-render-v4.py http://127.0.0.1:8000/
"""
from pathlib import Path
import os
import re
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
html = (root / 'dist/index.html').read_text(encoding='utf8')
imports = re.search(r'<script type="importmap">(.+?)</script>',html,re.S).group(1)
scene = """async () => {
 const T=await import('three'), G=await import('three/webgpu');
 const {sectionWindow}=await import('./js/territory-heritage-section.js');
 const {nativeMaterials}=await import('./js/territory-native-materials.js');
 const w=256,h=192;
 async function render(prefer){
   const renderer=new G.WebGPURenderer({antialias:false});
   renderer.preferInstanceAttributes=prefer;
   renderer.setSize(w,h);await renderer.init();
   if(!renderer.backend.isWebGPUBackend)throw Error('WebGPU no disponible');
   const device=renderer.backend.device;
   device.pushErrorScope('validation');
   const target=new G.RenderTarget(w,h,{type:G.UnsignedByteType});
   renderer.setRenderTarget(target);
   const depot=nativeMaterials(renderer),cut=sectionWindow();
   const world=new T.Scene(),camera=new T.OrthographicCamera(-8,8,6,-6,.1,80);
   camera.position.set(0,20,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0);
   world.background=new T.Color(0);
   world.add(new T.HemisphereLight('#fdf4d0','#7896a3',1.45));
   const rim=new T.DirectionalLight('#fce0d4',2.4);
   rim.position.set(11,7,-4);world.add(rim);
   const data=[],obj=new T.Object3D();
   for(let j=0;j<10;j++){
     const shape=new T.BoxGeometry(.83,1,.69);
     const mat=new T.MeshStandardMaterial({roughness:.72,color:'#eee5d9'});
     cut.material(mat);
     const count=3+j,mesh=new T.InstancedMesh(shape,mat,count);
     if(j%2)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
     for(let i=0;i<count;i++){
       obj.position.set(i-5.8,0,j-4.5);
       obj.rotation.set(.052*(i%3),.409*j-.21*i,.025*(j%3));
       obj.scale.set(.55+i*.027,1.08+i*.05,.95);
       obj.updateMatrix();
       mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(.25+.05*i,.87-.06*j,.56));
     }
     mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
     mesh.frustumCulled=false;world.add(mesh);data.push(mesh);
   }
   const frames=[];
   async function draw(){
     depot.draw(world,()=>renderer.render(world,camera));
     const pixels=await renderer.readRenderTargetPixelsAsync(target,0,0,w,h);
     frames.push(new Uint8Array(pixels.buffer.slice(pixels.byteOffset,pixels.byteOffset+pixels.byteLength)));
   }
   await draw();
   for(let j=0;j<data.length;j++){
     const m=data[j];
     m.setMatrixAt(1,new T.Matrix4().makeTranslation(6,0,j-4.5));m.setColorAt(1,new T.Color(.54,.18,.72));
     m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
   }
   await draw();
   cut.set({rect:[-1,0,.4,0,0,.25],triangles:[[-4,-3,1/6,0,0,1/6]]});
   await draw();cut.set(null);await draw();
   const counts=[renderer._pipelines.programs.vertex.size,renderer._pipelines.programs.fragment.size];
   for(const m of data){m.removeFromParent();m.dispose();m.geometry.dispose();m.material.dispose();}
   depot.dispose();target.dispose();
   const error=await device.popErrorScope();
   renderer.dispose();
   if(error)throw Error(error.message);
   return {frames,counts};
 }
 const a=await render(false),b=await render(true);
 const diff=(a,b)=>a.reduce((n,v,i)=>n+(v!==b[i]?1:0),0);
 return {control:a.counts,stream:b.counts,
   differences:a.frames.map((p,i)=>diff(p,b.frames[i])),
   motion:diff(b.frames[0],b.frames[1]),section:diff(b.frames[1],b.frames[2]),
   restored:diff(b.frames[1],b.frames[3])};
}"""
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel='chromium',args=['--enable-gpu','--ignore-gpu-blocklist']+
                                (['--use-angle=d3d11'] if os.name=='nt' else []))
    page = browser.new_page()
    issues = []
    page.on('pageerror',lambda e: issues.append(str(e)))
    page.on('console',lambda msg: issues.append(msg.text) if msg.type=='error' else None)
    page.route('**/__native_instances',lambda route: route.fulfill(
        content_type='text/html',body=f'<script type="importmap">{imports}</script>'))
    page.goto(sys.argv[1].rstrip('/')+'/__native_instances')
    result = page.evaluate(scene)
    browser.close()
    print(result,issues,flush=True)
    assert not issues and result['differences']==[0,0,0,0]
    assert result['motion']>300 and result['section']>300 and result['restored']==0
    assert result['stream'][0]<result['control'][0] and result['stream'][1]==1
