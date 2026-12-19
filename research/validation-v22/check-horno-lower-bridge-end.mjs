import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'77e8b7594b589976b3b5facc621721eb8c26ff10';
const cfg=process.env.HORNO_BRIDGE_OVERLAY?JSON.parse(process.env.HORNO_BRIDGE_OVERLAY):null;
const nativePath='dist/js/horno.js',workerPath='dist/js/territory-heritage-worker.js';
const read=p=>fs.readFileSync(url(p),'utf8'),git=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const oldN=git(nativePath),oldW=git(workerPath);
function replace(src,a,b){assert.equal(src.split(a).length,2,'Anchor missing or ambiguous');return src.replace(a,b);}
const newN=cfg?replace(oldN,cfg.nativeold,cfg.nativenew):read(nativePath);
const newW=cfg?replace(oldW,cfg.workold,cfg.worknew):read(workerPath);
assert.notEqual(oldN,newN);assert.notEqual(oldW,newW);
(await import(url('research/three-test-loader.mjs'))).registerThreeTestLoader();
registerHooks({load(u,c,next){
 for(const [name,old,neu] of [[nativePath,oldN,newN],[workerPath,oldW,newW]]){
  if(u===url(name).href+'?before')return{source:old,format:'module',shortCircuit:true};
  if(u===url(name).href+'?after')return{source:neu,format:'module',shortCircuit:true};
 }
 return next(u,c);
}});
const T=await import('three');
const {createCanvas,loadImage}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
globalThis.createImageBitmap=async img=>img instanceof Blob ? loadImage(Buffer.from(await img.arrayBuffer())) : img;
globalThis.fetch=async input=>{
 const u=new URL(String(input));assert.equal(u.protocol,'file:');
 const p=fileURLToPath(u);if(!fs.existsSync(p))return new Response('',{status:404});
 return new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'}});
};
const v=JSON.parse(read('dist/assets/data/horno-visit.json')),ctx=JSON.parse(read('dist/assets/data/horno-context.json'));
const A=g=>Object.fromEntries(['position','normal','uv','color'].map(k=>[k,g[k].array]));
const KEY='Alto Horno · puente42 · frame';
const SECTIONS=['claims','relief','pavement','publicDeck','walkBarriers'];
async function native(stage){
 const {createHorno}=await import(url(nativePath+'?'+stage));
 const model=createHorno({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups={};model.group.traverse(o=>{if(o.isMesh)(groups[o.name]||=[]).push(A(o.geometry.attributes));});
 return {groups,state:{br: model.visit.qa.bridges,plan:model.visit.plan,doors:model.visit.qa.doors,walk:model.visit.qa.walkway,
  bounds:model.visit.bounds,poses:Object.values(model.visit.focuses).map(o=>[o.target,o.offset,o.closeOffset]),patches:model.patches,
  exclusions:model.exclusions}};
}
async function worker(stage){
 await import(url(workerPath+'?'+stage));
 await self.onmessage({data:{grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
 let res;self.postMessage=r=>{res=r;};await self.onmessage({data:{id:'horno'}});
 assert.ok(res&&!res.error,res?.error);
 const groups={};for(const o of res.objects)(groups[o.name]||=[]).push(A(res.geometries[o.geometry].attributes));
 return {groups,count:res.objects.length,state:Object.fromEntries(SECTIONS.map(k=>[k,res[k]]))};
}
function audit(a,b){
 assert.deepEqual(a.state,b.state);
 assert.deepEqual(Object.keys(a.groups),Object.keys(b.groups));
 assert.equal(a.count,b.count);
 let unchanged=0;
 for(const [name,x] of Object.entries(a.groups)){
  const y=b.groups[name];
  if(name!==KEY){assert.deepEqual(x,y,name);unchanged++;continue;}
  assert.equal(x.length,1);assert.equal(y.length,1);
  for(const [attr,orig] of Object.entries(x[0])){
   const next=y[0][attr],item=attr==='uv'?2:3;
   assert.equal(next.length-orig.length,36*item);
   assert.deepEqual(orig,next.slice(0,orig.length),'Original beam attributes altered');
  }
 }
 return {unchanged,attrs:b.groups[KEY][0],initial:a.groups[KEY][0]};
}
const n=audit(await native('before'),await native('after')),w=audit(await worker('before'),await worker('after'));
assert.deepEqual(n.attrs,w.attrs);
const p=n.attrs.position.slice(n.initial.position.length);
function bounds(a){
 const b=new T.Box3();for(let i=0;i<a.length;i+=3)b.expandByPoint(new T.Vector3(a[i],a[i+1],a[i+2]));return b;
}
const oldB=bounds(n.initial.position),newB=bounds(p);
assert.ok(oldB.containsBox(newB),'New web escapes prior bridge envelope');
function mesh(a){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
}
const m0=mesh(n.initial.position),m1=mesh(n.attrs.position),added=mesh(p);
const hits=(m,x,y,z,dx,dy,dz,far)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(dx,dy,dz),0,far).intersectObject(m);
let addedSolid=0,noInterference=0,contacts=0;
for(const z of [-3.6,-2.7,-1.8,-.9,0,.9,1.8,2.7,3.6])for(const y of [41.57,41.69,41.88]){
 assert.equal(hits(m0,16.75,y,z,-1,0,0,.63).length,0);
 assert.ok(hits(m1,16.75,y,z,-1,0,0,.63).length);
 addedSolid++;
}
for(const z of [-3.3,-1.3,1.3,3.3])for(const y of [41.42,42.06]){
 assert.equal(hits(added,16.75,y,z,-1,0,0,.75).length,0);
 noInterference++;
}
for(const z of [-4.02,4.02]){
 // These rays enter both solids along the same line, proving a nonempty
 // interval of overlap in the modeled side flange, not a slight optical gap.
 const x=16.27,hr=(m)=>hits(m,x,42.2,z,0,-1,0,1.0).map(h=>h.point.y);
 const a=hr(m0),b=hr(added);
 assert.ok(a.length&&b.length&&Math.min(a[0],b[0])-Math.max(a.at(-1),b.at(-1))>.04,'Disconnected end');
 contacts++;
}
console.log(JSON.stringify({base,triangleAddition:p.length/9,nativeUnchangedMeshes:n.unchanged,workerUnchangedMeshes:w.unchanged,
 exactAttrsAcross:true,routePlanCollisionAndDeckUnchanged:true,addedSolid,noInterference,contacts,
 bounds:{min:newB.min.toArray(),max:newB.max.toArray()}},null,2));
