// Run node research/test-live-heritage-worker.mjs [place place ...]
// Compare real meshes before rendering, including successive transfers in a
// single worker. Canvas paths are stubs. Pixel tests cover the browser separately.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.fetch=async input=>{
 const file=new URL(String(input),new URL('../dist/',import.meta.url));
 if(file.protocol!=='file:')throw Error('File assets only');
 try{return new Response(readFileSync(file));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
globalThis.OffscreenCanvas=class{
 constructor(w,h){this.width=w;this.height=h;}
 getContext(){return canvasTestContext();}
};
globalThis.document={createElement:()=>new OffscreenCanvas(1,1)};
globalThis.createImageBitmap=async input=>{
 const bitmap=new ArrayBuffer(16);
 bitmap.close=()=>{};
 bitmap.width=input.width??2048;
 bitmap.height=input.height??1024;
 return bitmap;
};
let reply,nativeOnly=false,transfers=0;
globalThis.self={postMessage(value,transfer){
 // Castle relief contains callable grading functions. It and Glorieta always
 // run on the foreground thread (see schedule in territory-heritage.js).
 // Compare the bundled meshes there without simulating an impossible message.
 reply=nativeOnly?value:structuredClone(value,{transfer});
 if(!nativeOnly)transfers++;
}};
await import('../dist/js/territory-heritage-worker.js');
const {loadElevation,makeSampler}=await import('../dist/js/territory-ground.js');
const {project}=await import('../dist/js/territory-coordinates.js');
const {loadHeritageCatalog}=await import('../dist/js/territory-heritage-catalog.js');
const {buildHeritageModel,releaseModel,modelId}=await import('../dist/js/territory-heritage-models.js');
const source=new URL('../dist/assets/territory/world.json',import.meta.url);
const grids=await loadElevation(JSON.parse(readFileSync(source)).terrain);
await self.onmessage({data:{grids}});
const inv=await loadHeritageCatalog(project);
const heightAt=makeSampler(grids);
const places=process.argv.length>2?process.argv.slice(2):['santa-maria','juderia','gerencia','sanatorio','domus','juderia'];
function fingerprint(g){
 const h=createHash('sha256');
 for(const k of Object.keys(g.attributes).sort()){
  const a=g.attributes[k];h.update(k+':'+(a.itemSize??a.size)+':'+a.array.constructor.name);h.update(a.array);
 }
 if(g.index)h.update(g.index.array);
 return h.digest('hex');
}
for(const place of places){
 const id=modelId(place);
 nativeOnly=id==='castle'||id==='glorieta'||!!inv.records[id]?.scene;
 const model=await buildHeritageModel(id,{...inv,project,heightAt,needed:()=>true});
 const meshes=new Set();
 for(const old of [false,true]){
  model.setHistorical(old);
  model.group.updateMatrixWorld(true);
  model.group.traverseVisible(o=>{if(o.isMesh)meshes.add(o);});
 }
 const hashes=new WeakMap();
 let lit=0;
 const native=[...meshes].map(o=>{
  if(!hashes.has(o.geometry))hashes.set(o.geometry,fingerprint(o.geometry));
  if(o.material?.userData?.roomBays)lit++;
  return [o.name,hashes.get(o.geometry),o.count,o.matrixWorld.toArray(),o.instanceMatrix?.array];
 });
 model.disposeVisit?.();releaseModel(model.group);
 reply=null;
 await self.onmessage({data:{id}});
 assert.ok(reply&&!reply.error,id+' '+reply?.error);
 const got=reply.geometries.map(fingerprint);
 assert.equal(reply.objects.length,native.length,id+' mesh count');
 for(const [i,o]of reply.objects.entries()){
  const [name,hash,count,matrix,instances]=native[i];
  assert.equal(o.name,name,id+' object '+i);
  assert.equal(got[o.geometry],hash,id+' mesh '+name);
  assert(o.matrix.every((v,k)=>Math.abs(v-matrix[k])<1e-6),id+' transform '+name);
  if(instances){
   assert.equal(o.count,count);assert.deepEqual(o.instances.array,instances);
  }
 }
 for(const tex of reply.textures){
  if(tex.data)assert(tex.data.length>=tex.width*tex.height,id+' missing pixels '+tex.name);
 }
 const marked=reply.objects.filter(o=>o.materials.some(i=>reply.materials[i].roomBays));
 assert.equal(marked.length,lit,id+' illuminated window materials');
 for(const o of marked){
  const m=reply.materials[o.materials.find(i=>reply.materials[i].roomBays)];
  const tex=reply.textures[m.map];
  assert.equal(tex.data.length,tex.width*tex.height*4,id+' window sheet');
 }
 console.log(place,id,nativeOnly?'built':'sent',reply.objects.length,'meshes,',lit,'room batches,',reply.textures.length,'textures');
}
console.log('PASS',places.length,'visits,',transfers,'worker transfers');
