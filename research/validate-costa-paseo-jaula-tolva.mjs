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
const baselineModel=model.href+'?base-jaula-tolva',baselineWorker=worker.href+'?base-jaula-tolva';
const workerDispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const distributed=readFileSync(worker,'utf8');
assert.equal(distributed.split(workerDispatch).length,2,'Un único dispatch vivo para Pantalán');
const baselineSource=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
registerThreeTestLoader();
registerHooks({load(url,context,next){
 if(url===baselineModel)return {format:'module',source:baselineSource,shortCircuit:true};
 if(url===baselineWorker)return {format:'module',source:distributed.replace(workerDispatch,workerDispatch.replace('./coast-pier.js','./coast-pier.js?base-jaula-tolva')),shortCircuit:true};
 return next(url,context);
}});
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const options={project,heightAt:()=>0,data};
const [old,current]=await Promise.all([baselineModel,model.href].map(async url=>(await import(url)).createCoastPier(options)));
const prev=old.sites['pantalan-paseo'],next=current.sites['pantalan-paseo'];
const matches=name=>name==='Paseo construido · 2024 · tolva · orange';
const array=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const mesh=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,array(m.geometry),m.geometry.index.array];
const compare=(a,b)=>assert.deepEqual(a.children.filter(m=>!matches(m.name)).map(mesh),b.children.filter(m=>!matches(m.name)).map(mesh));
compare(prev.currentGroup,next.currentGroup);compare(prev.historicalGroup,next.historicalGroup);
for(const k of ['currentGroup','historicalGroup'])compare(old.sites['pantalan-maritimo'][k],current.sites['pantalan-maritimo'][k]);
assert.deepEqual(prev.plan,next.plan);assert.deepEqual(prev.cyclePath,next.cyclePath);
const [a,b]=[prev,next].map(p=>p.currentGroup.children.find(m=>matches(m.name)));
assert.ok(a&&b&&b.userData.publicWalkingSurface===false);
const [g0,g1]=[a.geometry,b.geometry],count=g0.attributes.position.count;
assert.equal(g1.attributes.position.count-count,4*24);
assert.equal((g1.index.count-g0.index.count)/3,4*12);
assert.ok(g0.boundingBox.equals(g1.boundingBox),'No cambia la envolvente');
for(const [k,buffer] of Object.entries(array(g0)))assert.deepEqual(buffer,array(g1)[k].subarray(0,buffer.length),'Conservar bastidor, escalera, aros, cinta y ruedas');
assert.deepEqual(g0.index.array,g1.index.array.subarray(0,g0.index.count));
const [s,,c]=next.visit.getFocus('pantalan-paseo-tolva').localTarget;
const testPrior=new THREE.Mesh(g0,a.material);
for(const [i,j] of [2,4,6,8].entries()){
 const angle=j*Math.PI/9,x=s+2.9+Math.cos(angle)*.47,z=c+2.6+Math.sin(angle)*.47;
 const box=new THREE.Box3();
 for(let k=0;k<24;k++)box.expandByPoint(new THREE.Vector3().fromBufferAttribute(g1.attributes.position,count+24*i+k));
 const center=box.getCenter(new THREE.Vector3());
 assert.ok(Math.abs(center.x-x)<.00003&&Math.abs(center.z-z)<.00003);
 assert.ok(Math.abs(box.min.y-8.65)<.00001&&Math.abs(box.max.y-12.25)<.00001);
 for(const h of [3,4.2,5.4,6.6]){
  const ray=new THREE.Raycaster(new THREE.Vector3(x-.045,h+5.65,z),new THREE.Vector3(1,0,0),0,.09);
  assert.ok(ray.intersectObject(testPrior,false).length,'La varilla no llega a uno de los aros existentes');
 }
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
const o=w1.objects.find(o=>matches(o.name));assert.equal(o?.visibility,1);
const [attrs,idx]=row(w1,o).slice(-2);
assert.deepEqual(attrs,array(g1));assert.deepEqual(idx,g1.index.array);
assert.deepEqual(w0.publicDeck,w1.publicDeck);
assert.deepEqual(w0.pavement,w1.pavement);
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(const k of ['claims','relief'])assert.deepEqual(w0[k],w1[k]);
assert.ok(w0.walkBarriers instanceof Float32Array&&w1.walkBarriers instanceof Float32Array);
console.log(useTerrain?'Paquete de terreno territorial':'Cuadrícula a cero','worker barriers',w0.walkBarriers.length/6,w1.walkBarriers.length/6,bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)));
const nativeModels=new URL('../dist/js/territory-heritage-models.js',import.meta.url),nativePrev=nativeModels.href+'?base-jaula-tolva';
const nativeSource=readFileSync(nativeModels,'utf8'),nativeDispatch="'pantalan':['coast-pier','createCoastPier',()=>import('./coast-pier.js')]";
assert.equal(nativeSource.split(nativeDispatch).length,2);
registerHooks({load(url,context,next){
 if(url===nativePrev)return {format:'module',source:nativeSource.replace(nativeDispatch,nativeDispatch.replace('./coast-pier.js','./coast-pier.js?base-jaula-tolva')),shortCircuit:true};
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
console.log('Pantalán 31 · Tolva: cuatro varillas, 16 contactos con aros, +48 triángulos sin malla nueva; barreras y worker iguales.');
