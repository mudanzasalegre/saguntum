import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'5d4c48b80eb9791869a2809c91ee928f64e83fb8';
const cfg=process.env.HORNO_GAS_COLLAR_OVERLAY?JSON.parse(process.env.HORNO_GAS_COLLAR_OVERLAY):null;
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
const KEY='Alto Horno · tubos-pantalon · silver';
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
   assert.equal(next.length-orig.length,1152*item);
   assert.deepEqual(orig,next.slice(0,orig.length),'Original beam attributes altered');
  }
 }
 return {unchanged,attrs:b.groups[KEY][0],initial:a.groups[KEY][0]};
}
const n=audit(await native('before'),await native('after')),w=audit(await worker('before'),await worker('after'));
assert.deepEqual(n.attrs,w.attrs);
const p=n.attrs.position.slice(n.initial.position.length);
function mesh(a){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
}
const m0=mesh(n.initial.position),m1=mesh(n.attrs.position),added=mesh(p);
const points=(s,z)=>[[s*2.72,27.2,z],[s*4.25,30.5,z],[s*4.25,44.2,z],[s*3.55,47.2,z],[0,50.85,z]];
function frame(s,z){
 const c=new T.CatmullRomCurve3(points(s,z).map(p=>new T.Vector3(...p)),false,'centripetal');
 const t=.89,tangent=c.getTangent(t),axisA=new T.Vector3(0,0,1),axisB=axisA.clone().cross(tangent).normalize();
 return {centre:c.getPoint(t),tangent,axisA,axisB};
}
function scan(m,b,angle,h=0,far=.24){
 const radial=b.axisA.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b.axisB,Math.sin(angle));
 const origin=b.centre.clone().addScaledVector(b.tangent,h).addScaledVector(radial,.78);
 return new T.Raycaster(origin,radial.negate(),0,far).intersectObject(m).map(x=>x.distance);
}
let addedVisible=0,noInterference=0,joined=0;
for(const sign of [-1,1]){
 const near=frame(sign,2),far=frame(sign,-2);
 for(let i=0;i<12;i++){
  const theta=(i+.17)*Math.PI/6,a=scan(m0,near,theta),b=scan(added,near,theta),c=scan(m1,near,theta);
  assert.ok(a.length&&b.length>=2&&c.length);
  assert.ok(c[0]<a[0]-.025,'Ring does not protrude outside tube');addedVisible++;
  if(b[0]<a[0]&&a[0]<b.at(-1)+1e-4)joined++;
  for(const z of [-.11,.11]){
   assert.equal(scan(added,near,theta,z).length,0,'Collar extends outside the joint');
   noInterference++;
  }
  assert.equal(scan(added,far,theta).length,0,'Other fork geometry changed');
 }
}
assert.ok(joined>=18,'Schematic collar is visibly separated from tube');
const centres=[frame(-1,2),frame(1,2)].map(b=>b.centre.toArray());
console.log(JSON.stringify({base,triangleAddition:p.length/9,nativeUnchangedMeshes:n.unchanged,workerUnchangedMeshes:w.unchanged,
 exactAttrsAcross:true,routePlanCollisionAndDeckUnchanged:true,noGasAxesMoved:true,addedVisible,noInterference,joined,
 oppositeForkUnchanged:24,centres},null,2));
