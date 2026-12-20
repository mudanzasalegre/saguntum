import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';

registerThreeTestLoader();
const T=await import('three');
const {queueVisiblePrograms,primeRegionTextures}=await import('../dist/js/visible-programs.js');
const {heritageLights}=await import('../dist/js/territory-heritage-lights.js');
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.1,80);
const house=new T.Group();scene.add(house);house.position.set(1,0,-12);
const cube=()=>new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());
const front=cube(),back=cube(),distant=cube(),overlay=cube(),hidden=cube();
house.add(front,back,distant,overlay,hidden);
distant.position.z=-100;back.position.z=30;hidden.visible=false;overlay.layers.set(4);
const light=new T.PointLight(0xffe6c0,4,13),glass=cube();
front.add(light,glass);glass.position.z=.2;
const trees=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);
trees.setMatrixAt(0,new T.Matrix4().makeTranslation(3,0,-3));house.add(trees);
let calls=0;
const renderer={
 isWebGLRenderer:true,extensions:{has:name=>name==='KHR_parallel_shader_compile'},
 compile(batch,view,target){
  calls++;assert.equal(view,camera);assert.equal(target,scene);
  const items=[];
  batch.traverse(o=>{if(o.isMesh||o.isLight)items.push(o);});
  assert.equal(items.length,3);
  assert.deepEqual(items.map(o=>o.material.uuid),[front,glass,trees].map(o=>o.material.uuid));
  assert.equal(items[2].isInstancedMesh,true);
 }
};
assert.equal(queueVisiblePrograms({},scene,camera),0);
assert.equal(queueVisiblePrograms({...renderer,extensions:{has:()=>false}},scene,camera),0);
assert.equal(queueVisiblePrograms(renderer,scene,camera),3);
assert.equal(front.parent,house);assert.equal(light.parent,front);assert.equal(glass.parent,front);
assert.equal(trees.parent,house);assert.equal(calls,1);
house.visible=false;assert.equal(queueVisiblePrograms(renderer,scene,camera),0);
assert.equal(calls,1);
const readyMap=new T.DataTexture(new Uint8Array(4),1,1);
readyMap.needsUpdate=true;
front.material.map=readyMap;glass.material.normalMap=readyMap;
back.material.map=new T.Texture();
hidden.material.map=readyMap.clone();
const uploads=[];
const device={...renderer,initTexture:map=>uploads.push(map),getContext:()=>({flush:()=>uploads.push('flush')})};
assert.equal(primeRegionTextures({...device,atlasPhone:true},[house]),0);
assert.equal(primeRegionTextures({...device,atlasProfile:{safe:true}},[house]),0);
assert.equal(primeRegionTextures(device,[house]),1);
assert.deepEqual(uploads,[readyMap,'flush']);
assert.equal(house.visible,false);
assert.equal(front.material.map,readyMap);
const sources=Array.from({length:8},(_,i)=>({light:new T.PointLight(0xffdca2,17+i,13)}));
for(const slots of [4,8]){
 const rig=heritageLights(scene,slots),group=scene.getObjectByName('Iluminación patrimonial');
 const ids=group.children.map(o=>o.uuid);
 for(const count of [0,2,slots,1,slots-1,0,4,0,4,0]){
  rig.select(sources.slice(0,count));
  assert.equal(rig.capacity,slots);
  assert.deepEqual(group.children.filter(o=>o.visible).map(o=>o.uuid),ids);
  assert.deepEqual(group.children.map(o=>o.intensity),sources.slice(0,slots).map(({light},i)=>i<count?light.intensity:0));
 }
 rig.dispose();
}
console.log('PASS parallel compile, culling, hierarchy, instancing, fallback and fixed lamp slots');
