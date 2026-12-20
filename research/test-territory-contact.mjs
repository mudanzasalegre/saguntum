import test from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {contactRenderer}=await import('../dist/js/territory-contact.js');

function fixture(supported=true){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,200);
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial());
 mesh.position.z=-10;scene.add(mesh);
 const records=[],programs=[];
 let target=null,fail=false;
 const renderer={
  isWebGLRenderer:true,capabilities:{maxSamples:4},extensions:{has:name=>name==='KHR_parallel_shader_compile'||supported},
  setRenderTarget(to){target=to;},getRenderTarget(){return target;},
  getDrawingBufferSize(out){out.set(540,480);},
  compile(set,view,world){assert.equal(world,scene);assert.equal(view,camera);assert.ok(set.children.includes(mesh));programs.push(target);},
  render(group){
   if(fail&&target)throw Error('test target failure');
   records.push([target,group===scene?'model':'screen',group.children[0].material.uniforms?.strength.value]);
  }
 };
 return {renderer,records,programs,scene,camera,fail:()=>{fail=true;}};
}
test('El programa sigue el destino de color, los sectores y las visitas en pantalla',()=>{
 const {renderer,records,programs,scene,camera}=fixture();
 const draw=contactRenderer(renderer),places=[];
 draw(scene,camera,true,2,places,0);
 const target=programs[0];assert.ok(target?.isWebGLRenderTarget);
 assert.equal(records[0][0],target);assert.equal(records[1][2],.78);
 draw(scene,camera,false,2,places,0);
 assert.equal(records[2][0],target);assert.equal(records[3][2],0);
 assert.equal(draw.stats.active,false);
 draw(scene,camera,true,2,places,1);
 draw(scene,camera,true,2,['museo'],1);
 assert.deepEqual(programs,[target,target,target]);
 assert.equal(renderer.getRenderTarget(),null);
 draw.dispose();
});
test('La pérdida de un destino o de la extensión vuelve al dibujo directo',()=>{
 for(const supported of [false,true]){
  const {renderer,records,programs,scene,camera,fail}=fixture(supported);
  const draw=contactRenderer(renderer),old=console.warn;
  try{
   console.warn=()=>{};fail();draw(scene,camera,true,2,[],1);
   assert.equal(records.length,1);assert.equal(records[0][0],null);
   assert.equal(programs.at(-1),null);assert.equal(draw.stats.failed,supported);
   assert.equal(renderer.getRenderTarget(),null);
  }finally{draw.dispose();console.warn=old;}
 }
});
