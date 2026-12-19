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
const baselineModel=model.href+'?base-arena-deporte',baselineWorker=worker.href+'?base-arena-deporte';
const workerDispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const distributed=readFileSync(worker,'utf8');
assert.equal(distributed.split(workerDispatch).length,2,'Un único dispatch vivo para Pantalán');
const baselineSource=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
registerThreeTestLoader();
registerHooks({load(url,context,next){
 if(url===baselineModel)return {format:'module',source:baselineSource,shortCircuit:true};
 if(url===baselineWorker)return {format:'module',source:distributed.replace(workerDispatch,workerDispatch.replace('./coast-pier.js','./coast-pier.js?base-arena-deporte')),shortCircuit:true};
 return next(url,context);
}});
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const options={project,heightAt:()=>0,data};
const [old,current]=await Promise.all([baselineModel,model.href].map(async url=>(await import(url)).createCoastPier(options)));
const prev=old.sites['pantalan-paseo'],next=current.sites['pantalan-paseo'];
const matches=name=>name==='Paseo construido · 2024 · escollera · rock';
const array=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const mesh=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,array(m.geometry),m.geometry.index.array];
const compare=(a,b)=>assert.deepEqual(a.children.filter(m=>!matches(m.name)).map(mesh),b.children.filter(m=>!matches(m.name)).map(mesh));
compare(prev.currentGroup,next.currentGroup);compare(prev.historicalGroup,next.historicalGroup);
for(const k of ['currentGroup','historicalGroup'])compare(old.sites['pantalan-maritimo'][k],current.sites['pantalan-maritimo'][k]);
assert.deepEqual(prev.plan,next.plan);assert.deepEqual(prev.cyclePath,next.cyclePath);
const [a,b]=[prev,next].map(p=>p.currentGroup.children.find(m=>matches(m.name)));
assert.ok(a&&b&&b.userData.publicWalkingSurface===false);
const [g0,g1]=[a.geometry,b.geometry],n=240;
const p0=g0.attributes.position,keep=[];
assert.equal(p0.count%n,0);
for(let head=0;head<p0.count;head+=n){
 const box=new THREE.Box3();
 for(let i=0;i<n;i++)box.expandByPoint(new THREE.Vector3().fromBufferAttribute(p0,head+i));
 const center=box.getCenter(new THREE.Vector3());
 keep.push(!(center.x>=8&&center.x<=32&&center.z>=-24&&center.z<=-14.5));
}
const count=keep.filter(x=>!x).length;
assert.equal(count,37);
assert.equal(p0.count-g1.attributes.position.count,count*n);
assert.equal((g0.index.count-g1.index.count)/3,count*n/3);
for(const [k,buffer] of Object.entries(array(g0))){
 const size=g0.attributes[k].itemSize;
 assert.deepEqual(array(g1)[k],buffer.filter((_,i)=>keep[Math.floor(i/(size*n))]));
}
assert.deepEqual(g1.index.array,g1.index.array.map((_,i)=>i));
let n0Rays=0,n1Rays=0,core=0;
for(const p of [prev,next])p.group.updateMatrixWorld(true);
for(let s=8;s<32;s+=.5)for(let c=-22;c<=-15;c+=.5){
 const pose=prev.group.localToWorld(new THREE.Vector3(s,15,c));
 const ray=new THREE.Raycaster(pose,new THREE.Vector3(0,-1,0));
 if(ray.intersectObject(a,false).length)n0Rays++;
 if(ray.intersectObject(b,false).length){
  n1Rays++;
  if(s>=10.5&&s<=29.5&&c>=-21.5&&c<=-17)core++;
 }
}
assert.equal(n0Rays,418);assert.equal(core,0);
console.log('Rayos con roca de 720:',n0Rays,n1Rays,'núcleo:',core);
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
assert.deepEqual(w0.publicDeck,w1.publicDeck);
assert.deepEqual(w0.pavement,w1.pavement);
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(const k of ['claims','relief'])assert.deepEqual(w0[k],w1[k]);
assert.ok(w0.walkBarriers instanceof Float32Array&&w1.walkBarriers instanceof Float32Array);
console.log(useTerrain?'Paquete de terreno territorial':'Cuadrícula a cero','worker barriers',w0.walkBarriers.length/6,w1.walkBarriers.length/6,bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)));
const nativeModels=new URL('../dist/js/territory-heritage-models.js',import.meta.url),nativePrev=nativeModels.href+'?base-arena-deporte';
const nativeSource=readFileSync(nativeModels,'utf8'),nativeDispatch="'pantalan':['coast-pier','createCoastPier',()=>import('./coast-pier.js')]";
assert.equal(nativeSource.split(nativeDispatch).length,2);
registerHooks({load(url,context,next){
 if(url===nativePrev)return {format:'module',source:nativeSource.replace(nativeDispatch,nativeDispatch.replace('./coast-pier.js','./coast-pier.js?base-arena-deporte')),shortCircuit:true};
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
const target=n1.group.getObjectByName(b.name);
assert.ok(target);target.updateWorldMatrix(true,false);
const payload=w1.objects.find(o=>matches(o.name));
assert.equal(payload?.visibility,1);
const [atlasAttr,atlasIndex]=row(w1,payload).slice(-2);
assert.deepEqual(atlasAttr,array(target.geometry));assert.deepEqual(atlasIndex,target.geometry.index.array);
const full=w0.walkBarriers,subset=w1.walkBarriers;
const baselines=[],toLocal=(xx,zz,yy)=>target.worldToLocal(new THREE.Vector3(xx,yy,zz));
let end=0;
for(let i=0;i<full.length;i+=6){
 if(end<subset.length&&full.subarray(i,i+6).every((x,j)=>Object.is(x,subset[end+j]))){end+=6;continue;}
 baselines.push([...full.subarray(i,i+6)]);
}
assert.equal(end,subset.length,'Sin nuevas barreras ni cambio de extremos fuera de arena');
let maxC=-Infinity;
for(const change of baselines)for(const j of [0,3]){
 const p=toLocal(change[j],change[j+1],change[j+2]);
 assert.ok(p.x>5.6&&p.x<34.4&&p.z>=-26&&p.z< -14.5,'Sin afectar fuera del núcleo y radios de roca');
 maxC=Math.max(p.z,maxC);
}
assert.equal(baselines.length,useTerrain?166:164);
const {createHeritageCollision}=await import('../dist/js/territory-collision-heritage.js');
const [beforeNav,afterNav]=[full,subset].map(lines=>createHeritageCollision({walkBarriers:[lines]}));
let walkSamples=0;
for(let s=5;s<=35;s+=.25)for(const d of [0,-5,-11.75]){
 const c=-1-(s+125)*2.1/592.29+d,p=target.localToWorld(new THREE.Vector3(s,5.6,c));
 assert.equal(beforeNav.safeToWalk(p.x,p.z,.32,p.y),afterNav.safeToWalk(p.x,p.z,.32,p.y),'Conservar eje y lado de escollera del firme');
 walkSamples++;
}
console.log('Sólo se retiran',baselines.length,'segmentos de roca; c máximo:',maxC,'; tránsito sin cambios en',walkSamples,'muestras.');

releaseModel(n0.group);releaseModel(n1.group);old.dispose();current.dispose();
