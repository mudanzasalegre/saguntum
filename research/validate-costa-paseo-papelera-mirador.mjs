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
const baselineModel=model.href+'?base-papelera-juegos',baselineWorker=worker.href+'?base-papelera-juegos';
const workerDispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const distributed=readFileSync(worker,'utf8');
assert.equal(distributed.split(workerDispatch).length,2,'Un único dispatch vivo para Pantalán');
const baselineSource=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
registerThreeTestLoader();
registerHooks({load(url,context,next){
 if(url===baselineModel)return {format:'module',source:baselineSource,shortCircuit:true};
 if(url===baselineWorker)return {format:'module',source:distributed.replace(workerDispatch,workerDispatch.replace('./coast-pier.js','./coast-pier.js?base-papelera-juegos')),shortCircuit:true};
 return next(url,context);
}});
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const options={project,heightAt:()=>0,data};
const [old,current]=await Promise.all([baselineModel,model.href].map(async url=>(await import(url)).createCoastPier(options)));
const prev=old.sites['pantalan-paseo'],next=current.sites['pantalan-paseo'];
const matches=name=>name==='Paseo construido · 2024 · papelera-mirador · pile';
const array=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const mesh=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,array(m.geometry),m.geometry.index.array];
const compare=(a,b)=>assert.deepEqual(a.children.map(mesh),b.children.filter(m=>!matches(m.name)).map(mesh));
compare(prev.currentGroup,next.currentGroup);compare(prev.historicalGroup,next.historicalGroup);
for(const key of ['currentGroup','historicalGroup'])compare(old.sites['pantalan-maritimo'][key],current.sites['pantalan-maritimo'][key]);
assert.deepEqual(prev.plan,next.plan);assert.deepEqual(prev.cyclePath,next.cyclePath);
const parts=next.currentGroup.children.filter(m=>matches(m.name));
assert.equal(parts.length,1);
const [bin]=parts;
assert.equal(bin.userData.publicWalkingSurface,false);
const box=bin.geometry.boundingBox,vec=new THREE.Vector3();
assert.ok(box.getSize(vec).x<=.451&&vec.y<=.744&&vec.z<=.451);
assert.ok(box.min.z> -3.2,'No invade la tarima');
const localPaseo=s=>-1-(s+125)*2.1/592.29,localY=s=>5.6+(s-367.29)*3.2/100;
assert.ok(box.min.z-localPaseo(454.30)>.32,'Centro del paso nominal libre');
next.group.updateMatrixWorld(true);
const basePoint=(s,y,c)=>next.group.localToWorld(new THREE.Vector3(s,y,c));
const surfaces=next.currentGroup.children.filter(m=>m.userData.publicWalkingSurface);
const s=454.30,c=-2.43;
for(const [x,z] of [[s,c],[s-.18,c],[s+.18,c],[s,c-.18],[s,c+.18]]){
 const ray=new THREE.Raycaster(basePoint(x,16,z),new THREE.Vector3(0,-1,0));
 const ground=ray.intersectObjects(surfaces)[0];
 assert.ok(ground&&Math.abs(ground.point.y-localY(x))<.003,'Base sobre firmes existentes');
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
assert.deepEqual(w0.objects.map(o=>row(w0,o)),w1.objects.filter(o=>!matches(o.name)).map(o=>row(w1,o)));
const o=w1.objects.find(o=>matches(o.name));
assert.ok(o&&o.visibility===1);
const [attrs,idx]=row(w1,o).slice(-2);
assert.deepEqual(attrs,array(bin.geometry));
assert.deepEqual(idx,bin.geometry.index.array);
assert.deepEqual(w0.publicDeck,w1.publicDeck);
assert.deepEqual(w0.pavement,w1.pavement);
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(const k of ['claims','relief'])assert.deepEqual(w0[k],w1[k]);
assert.ok(w0.walkBarriers instanceof Float32Array&&w1.walkBarriers instanceof Float32Array);
console.log(useTerrain?'Paquete de terreno territorial':'Cuadrícula a cero','worker barriers',w0.walkBarriers.length/6,w1.walkBarriers.length/6,bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)));
const nativeModels=new URL('../dist/js/territory-heritage-models.js',import.meta.url),nativePrev=nativeModels.href+'?base-papelera-juegos';
const nativeSource=readFileSync(nativeModels,'utf8'),nativeDispatch="'pantalan':['coast-pier','createCoastPier',()=>import('./coast-pier.js')]";
assert.equal(nativeSource.split(nativeDispatch).length,2);
registerHooks({load(url,context,next){
 if(url===nativePrev)return {format:'module',source:nativeSource.replace(nativeDispatch,nativeDispatch.replace('./coast-pier.js','./coast-pier.js?base-papelera-juegos')),shortCircuit:true};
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
// Neither terrain fixture suppresses any obstacle. If section sampling
// registers the bin, keep and measure the local segments rather than dropping them.
const [a,b]=[w0.walkBarriers,w1.walkBarriers],extra=[];
const nearSection=(array,i,j)=>array.subarray(i,i+6).every((n,k)=>Object.is(n,b[j+k]));
let i=0;
for(let j=0;j<b.length;j+=6){
 if(i<a.length&&nearSection(a,i,j)){i+=6;continue;}
 extra.push([...b.subarray(j,j+6)]);
}
assert.equal(i,a.length,'No eliminar ni modificar colisiones previas');
const m=n1.group.getObjectByName(bin.name);
assert.ok(m);
m.updateWorldMatrix(true,false);
const at=(s,y,c)=>m.localToWorld(new THREE.Vector3(s,y,c));
const position=at(454.30,localY(454.3),-2.43);
for(const p of extra)for(let k=0;k<6;k+=3)
 assert.ok(Math.hypot(p[k]-position.x,p[k+1]-position.z)<.25,'Fuera de la huella no hay barreras nuevas');
const {createHeritageCollision}=await import('../dist/js/territory-collision-heritage.js');
const [breaksBefore,breaksAfter]=[a,b].map(lines=>createHeritageCollision({walkBarriers:[lines]}));
let points=0;
for(let station=450;station<=458;station+=.15)for(const offset of [0,-.55,1.08]){
 const p=at(station,localY(station),localPaseo(station)+offset);
 assert.equal(breaksBefore.safeToWalk(p.x,p.z,.32,p.y),breaksAfter.safeToWalk(p.x,p.z,.32,p.y),'No cambia paso en eje ni franjas de paso a ambos lados comprobadas');
 points++;
}
console.log('Papelera: una malla de',bin.geometry.index.count/3,'triángulos; ',extra.length,' segmentos nuevos limitados a su huella; ',points,' muestras de paso idénticas.');
releaseModel(n0.group);releaseModel(n1.group);old.dispose();current.dispose();
