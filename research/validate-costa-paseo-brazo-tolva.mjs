import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {registerHooks} from 'node:module';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {registerThreeTestLoader} from './three-test-loader.mjs';

const base=process.argv[2];
assert.match(base||'',/^[a-f0-9]{7,40}$/,'Indica el SHA base');
const model=new URL('../dist/js/coast-pier.js',import.meta.url),worker=new URL('../dist/js/territory-heritage-worker.js',import.meta.url);
const baselineModel=model.href+'?base-brazo-tolva',baselineWorker=worker.href+'?base-brazo-tolva';
const workerDispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const distributed=readFileSync(worker,'utf8');
assert.equal(distributed.split(workerDispatch).length,2,'Un único dispatch vivo para Pantalán');
const baselineSource=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
registerThreeTestLoader();
registerHooks({load(url,context,next){
 if(url===baselineModel)return {format:'module',source:baselineSource,shortCircuit:true};
 if(url===baselineWorker)return {format:'module',source:distributed.replace(workerDispatch,workerDispatch.replace('./coast-pier.js','./coast-pier.js?base-brazo-tolva')),shortCircuit:true};
 return next(url,context);
}});
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const options={project,heightAt:()=>0,data};
const [old,current]=await Promise.all([baselineModel,model.href].map(async url=>(await import(url)).createCoastPier(options)));
const prev=old.sites['pantalan-paseo'],next=current.sites['pantalan-paseo'];
const matches=name=>/Paseo construido · 2024 · iluminacion · (rust|white)$/.test(name);
const array=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const mesh=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,array(m.geometry),m.geometry.index.array];
const compare=(a,b)=>assert.deepEqual(a.children.filter(m=>!matches(m.name)).map(mesh),b.children.filter(m=>!matches(m.name)).map(mesh));
compare(prev.currentGroup,next.currentGroup);compare(prev.historicalGroup,next.historicalGroup);
for(const k of ['currentGroup','historicalGroup'])compare(old.sites['pantalan-maritimo'][k],current.sites['pantalan-maritimo'][k]);
assert.deepEqual(prev.plan,next.plan);assert.deepEqual(prev.cyclePath,next.cyclePath);
const s=278,c=-1-(s+125)*2.1/592.29+2.9;
const selected=next.currentGroup.children.filter(m=>matches(m.name));
assert.equal(selected.length,2);
for(const part of selected){
 const graph=part.geometry, prior=prev.currentGroup.getObjectByName(part.name).geometry;
 const [a,b]=[prior.attributes.position,graph.attributes.position];
 assert.equal(a.count,b.count);assert.deepEqual(prior.index.array,graph.index.array);
 assert.deepEqual(prior.attributes.color.array,graph.attributes.color.array);
 const diffs=[];
 for(let i=0;i<a.count;i++){
  const p=new THREE.Vector3().fromBufferAttribute(a,i),q=new THREE.Vector3().fromBufferAttribute(b,i);
  if(p.equals(q))continue;
  assert.ok(Math.abs(q.x-(s-(p.z-c)))<.00005&&Math.abs(q.z-(c+(p.x-s)))<.00005,'Giro sin traslación de apoyo');
  assert.equal(q.y,p.y);
  assert.ok(q.y>12.17,'No tocar mástil, pie u otras luminarias');
  diffs.push(i);
 }
 assert.equal(diffs.length,24,'Gira un solo cubo de brazo o lámpara');
 assert.equal(diffs.at(-1)-diffs[0],23);
 const box=new THREE.Box3();
 for(const i of diffs)box.expandByPoint(new THREE.Vector3().fromBufferAttribute(b,i));
 assert.ok(box.min.z<c-1.36&&box.max.z<=c+.08);
 assert.ok(box.getSize(new THREE.Vector3()).x<=.161);
}
const fetchOriginal=globalThis.fetch;
globalThis.fetch=async (input,init)=>{
 if(typeof input==='string'&&input.startsWith('./assets/territory/'))input=new URL('../dist/'+input,import.meta.url);
 if(input?.protocol!=='file:')return fetchOriginal(input,init);
 try{return new Response(await readFile(input));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
const {loadElevation,makeSampler}=await import('../dist/js/territory-ground.js');
const world=JSON.parse(readFileSync(new URL('../dist/assets/territory/world.json',import.meta.url)));
const useTerrain=process.env.COSTA_TEST_TERRAIN==='1';
const grid=useTerrain?await loadElevation(world.terrain):{base:{width:2,height:2,bounds:[-20000,-20000,25000,25000],unit:.01,data:new Int16Array([0,0,0,0])}};
const run=async href=>{
 let reply;globalThis.self={postMessage(value){reply=value;}};
 await import(href);
 await self.onmessage({data:{grids:grid}});
 await self.onmessage({data:{id:'pantalan'}});
 assert.equal(reply?.error,undefined,reply?.error);
 assert.equal(reply.id,'pantalan');
 return reply;
};
const w0=await run(baselineWorker),w1=await run(worker.href);
const row=(payload,o)=>{
 const g=payload.geometries[o.geometry];
 return [o.name,o.visibility,o.matrix,o.materialKind,o.cast,o.receive,Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,v.array])),g.index?.array];
};
assert.deepEqual(w0.objects.filter(o=>!matches(o.name)).map(o=>row(w0,o)),w1.objects.filter(o=>!matches(o.name)).map(o=>row(w1,o)));
for(const part of selected){
 const o=w1.objects.find(o=>o.name===part.name);assert.equal(o?.visibility,1);
 const [attrs,idx]=row(w1,o).slice(-2);
 assert.deepEqual(attrs,array(part.geometry));assert.deepEqual(idx,part.geometry.index.array);
}
assert.deepEqual(w0.publicDeck,w1.publicDeck);
assert.deepEqual(w0.pavement,w1.pavement);
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(const k of ['claims','relief'])assert.deepEqual(w0[k],w1[k]);
assert.ok(w0.walkBarriers instanceof Float32Array&&w1.walkBarriers instanceof Float32Array);
console.log(useTerrain?'Paquete de terreno territorial':'Cuadrícula a cero','worker barriers',w0.walkBarriers.length/6,w1.walkBarriers.length/6,bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)));
const nativeModels=new URL('../dist/js/territory-heritage-models.js',import.meta.url),nativePrev=nativeModels.href+'?base-brazo-tolva';
const nativeSource=readFileSync(nativeModels,'utf8'),nativeDispatch="'pantalan':['coast-pier','createCoastPier',()=>import('./coast-pier.js')]";
assert.equal(nativeSource.split(nativeDispatch).length,2);
registerHooks({load(url,context,next){
 if(url===nativePrev)return {format:'module',source:nativeSource.replace(nativeDispatch,nativeDispatch.replace('./coast-pier.js','./coast-pier.js?base-brazo-tolva')),shortCircuit:true};
 return next(url,context);
}});
const {project:territoryProject}=await import('../dist/js/territory-coordinates.js');
const {loadHeritageCatalog}=await import('../dist/js/territory-heritage-catalog.js');
const inventory=await loadHeritageCatalog(territoryProject);
const buildOptions={...inventory,project:territoryProject,heightAt:makeSampler(grid),needed:()=>true,bindVisit(){}};
const [{buildHeritageModel:buildBefore},{buildHeritageModel:buildAfter,releaseModel}]=await Promise.all([nativePrev,nativeModels.href].map(u=>import(u)));
const n0=await buildBefore('pantalan',buildOptions),n1=await buildAfter('pantalan',buildOptions);
console.log('native barriers',n0.walkBarriers.length/6,n1.walkBarriers.length/6,bytes(n0.walkBarriers).equals(bytes(n1.walkBarriers)));
assert.deepEqual(n0.claims,n1.claims);
assert.deepEqual(n0.relief,n1.relief);
assert.deepEqual(n0.pavement,n1.pavement);
assert.deepEqual(n0.publicDeck,n1.publicDeck);
assert.deepEqual(w0.walkBarriers,n0.walkBarriers);
assert.deepEqual(w1.walkBarriers,n1.walkBarriers);
assert.deepEqual(w0.publicDeck,n0.publicDeck);
assert.deepEqual(w1.publicDeck,n1.publicDeck);
assert.ok(bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)),'No cambia la colisión del paseo');
releaseModel(n0.group);releaseModel(n1.group);old.dispose();current.dispose();
console.log('Pantalán 31 · Tolva: dos bloques de 24 vértices giran sobre el mástil; mismos triángulos, plano, barreras y worker.');
