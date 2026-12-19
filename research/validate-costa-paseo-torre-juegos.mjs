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
const baselineModel=model.href+'?base-torre-juegos',baselineWorker=worker.href+'?base-torre-juegos';
const workerDispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const distributed=readFileSync(worker,'utf8');
assert.equal(distributed.split(workerDispatch).length,2,'Un único dispatch vivo para Pantalán');
const baselineSource=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'});
registerThreeTestLoader();
registerHooks({load(url,context,next){
 if(url===baselineModel)return {format:'module',source:baselineSource,shortCircuit:true};
 if(url===baselineWorker)return {format:'module',source:distributed.replace(workerDispatch,workerDispatch.replace('./coast-pier.js','./coast-pier.js?base-torre-juegos')),shortCircuit:true};
 return next(url,context);
}});
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(readFileSync(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const options={project,heightAt:()=>0,data};
const [old,current]=await Promise.all([baselineModel,model.href].map(async url=>(await import(url)).createCoastPier(options)));
const prev=old.sites['pantalan-paseo'],next=current.sites['pantalan-paseo'];
const targets=m=>m.userData.component==='juegos'&&m.userData.materialKind==='steel';
const arrays=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const mesh=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,arrays(m.geometry),m.geometry.index.array];
const compare=(a,b,filter=()=>true)=>assert.deepEqual(a.children.filter(filter).map(mesh),b.children.filter(filter).map(mesh));
compare(prev.currentGroup,next.currentGroup,m=>!targets(m));
compare(prev.historicalGroup,next.historicalGroup);
for(const key of ['currentGroup','historicalGroup'])compare(old.sites['pantalan-maritimo'][key],current.sites['pantalan-maritimo'][key]);
assert.deepEqual(prev.plan,next.plan);
assert.deepEqual(prev.cyclePath,next.cyclePath);
const [a,b]=[prev,next].map(p=>p.currentGroup.children.find(targets));
assert.equal(b.userData.publicWalkingSurface,false);
const A=a.geometry,B=b.geometry;
const [oldVertices,newVertices]=[4*76,715], [oldTri,newTri]=[192,1200];
assert.equal(B.attributes.position.count-A.attributes.position.count,newVertices-oldVertices);
assert.equal((B.index.count-A.index.count)/3,newTri-oldTri);
const pA=A.attributes.position,pB=B.attributes.position;
const same=(i,j)=>pA.getX(i)===pB.getX(j)&&pA.getY(i)===pB.getY(j)&&pA.getZ(i)===pB.getZ(j);
let start=0;
while(start<pA.count&&same(start,start))start++;
const s0=A.index.array.findIndex(i=>i>=start);
assert.ok(s0>0);
for(const [kind,x] of Object.entries(arrays(A))){
 const y=arrays(B)[kind],size=A.attributes[kind].itemSize;
 assert.deepEqual(x.subarray(0,start*size),y.subarray(0,start*size),kind+' antes de los postes');
 assert.deepEqual(x.subarray((start+oldVertices)*size),y.subarray((start+newVertices)*size),kind+' tras los postes');
}
assert.deepEqual(A.index.array.subarray(0,s0),B.index.array.subarray(0,s0));
assert.deepEqual(A.index.array.subarray(s0+3*oldTri).map(i=>i+newVertices-oldVertices),B.index.array.subarray(s0+3*newTri));
const span=(position,count)=>{
 const box=new THREE.Box3();
 for(let i=0;i<count;i++)box.expandByPoint(new THREE.Vector3().fromBufferAttribute(position,start+i));
 return box;
};
assert.ok(span(pA,oldVertices).containsBox(span(pB,newVertices)),'La envolvente de los postes no aumenta');
const ring=(j,i)=>{
 const p=new THREE.Vector3();
 for(let k=0;k<12;k++)p.add(new THREE.Vector3().fromBufferAttribute(pB,start+j*143+i*13+k));
 return p.multiplyScalar(1/12);
};
const rel=(v)=>new THREE.Vector2(v.x-211.528160609725,v.z+8.429889073475);
const feet=[];
for(let j=0;j<5;j++){
 const foot=ring(j,0),mid=ring(j,5),top=ring(j,10);feet.push(foot);
 assert.ok(Math.abs(foot.y-5.6)<.00001);
 if(j<4){
  const turn=(2*j+1)*Math.PI/4;
  assert.ok(rel(foot).distanceTo(new THREE.Vector2(1.75*Math.cos(turn),1.75*Math.sin(turn)))<.00002,'Pies existentes conservados');
 }else assert.ok(rel(foot).distanceTo(new THREE.Vector2(1.23,0))<.00002,'Quinto pie interpretativo dentro del mismo recinto');
 assert.ok(rel(mid).distanceTo(rel(foot).lerp(rel(top),.5))>(j<4?.20:.08),'Eje curvo, no cilindro recto');
 assert.ok(Math.abs(top.y-10.947)<.00001);
 for(const [h,r] of [[3.06,1.12],[5.05,1.10]]){
  const samples=Array.from({length:11},(_,i)=>ring(j,i)),n=samples.findIndex(q=>q.y>=5.6+h);
  const c=samples[n-1].lerp(samples[n],(5.6+h-samples[n-1].y)/(samples[n].y-samples[n-1].y));
  assert.ok(Math.abs(rel(c).length()-r)<.04,'Llega al anillo sin desplazar plataforma ni cubierta');
 }
}
assert.equal(new Set(feet.map(q=>q.toArray().map(n=>n.toFixed(2)).join('/'))).size,5);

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
assert.deepEqual(w0.objects.filter(o=>o.name!==b.name).map(o=>row(w0,o)),w1.objects.filter(o=>o.name!==b.name).map(o=>row(w1,o)));
const o=w1.objects.find(o=>o.name===b.name);
assert.ok(o&&o.visibility===1);
const [attrs,idx]=row(w1,o).slice(-2);
assert.deepEqual(attrs,arrays(B));
assert.deepEqual(idx,B.index.array);
assert.deepEqual(w0.publicDeck,w1.publicDeck);
assert.deepEqual(w0.pavement,w1.pavement);
const bytes=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
for(const k of ['claims','relief'])assert.deepEqual(w0[k],w1[k]);
assert.ok(w0.walkBarriers instanceof Float32Array&&w1.walkBarriers instanceof Float32Array);
console.log(useTerrain?'Paquete de terreno territorial':'Cuadrícula a cero','worker barriers',w0.walkBarriers.length/6,w1.walkBarriers.length/6,bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)));
const nativeModels=new URL('../dist/js/territory-heritage-models.js',import.meta.url),nativePrev=nativeModels.href+'?base-torre-juegos';
const nativeSource=readFileSync(nativeModels,'utf8'),nativeDispatch="'pantalan':['coast-pier','createCoastPier',()=>import('./coast-pier.js')]";
assert.equal(nativeSource.split(nativeDispatch).length,2);
registerHooks({load(url,context,next){
 if(url===nativePrev)return {format:'module',source:nativeSource.replace(nativeDispatch,nativeDispatch.replace('./coast-pier.js','./coast-pier.js?base-torre-juegos')),shortCircuit:true};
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
assert.ok(bytes(w0.walkBarriers).equals(bytes(w1.walkBarriers)),'Cambio de las colisiones transitables en worker y nativo');
releaseModel(n0.group);releaseModel(n1.group);
old.dispose();current.dispose();
console.log('Pantalán 31 · torre: cuatro pies retenidos y cinco postes curvos; +1.008 triángulos. Misma envolvente, anillos, resto de mallas y plano/ruta. Worker y modelo nativo con idénticos buffers.');
