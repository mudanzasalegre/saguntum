import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'cf3827d0ffdf2720167cde9a02f2f8916695db2f';
const nativePath='dist/js/horno.js',workerPath='dist/js/territory-heritage-worker.js';
const read=p=>fs.readFileSync(url(p),'utf8'),git=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const oldN=git(nativePath),oldW=git(workerPath);
(await import(url('research/three-test-loader.mjs'))).registerThreeTestLoader();
registerHooks({load(u,c,next){
 for(const [name,old] of [[nativePath,oldN],[workerPath,oldW]])
  if(u===url(name).href+'?before')return{source:old,format:'module',shortCircuit:true};
 return next(u,c);
}});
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
async function native(stage){
 const {createHorno}=await import(url(nativePath+'?'+stage));
 const model=createHorno({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups={};model.group.traverse(o=>{if(o.isMesh)(groups[o.name]||=[]).push(A(o.geometry.attributes));});
 return {groups,plan:model.visit.plan};
}
async function worker(stage){
 await import(url(workerPath+'?'+stage));
 await self.onmessage({data:{grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
 let res;self.postMessage=r=>{res=r;};await self.onmessage({data:{id:'horno'}});
 assert.ok(res&&!res.error,res?.error);
 const groups={};for(const o of res.objects)(groups[o.name]||=[]).push(A(res.geometries[o.geometry].attributes));
 return {groups,count:res.objects.length};
}

const n=await native('before'),w=await worker('before');
const keys=['plataformas-valvulas','barandillas-valvulas'];
const out=[];
for(const group of keys){
 const names=Object.keys(n.groups).filter(k=>k.split(' · ')[1]===group);
 assert.ok(names.length>0,group);
 for(const key of names){
  assert.deepEqual(n.groups[key],w.groups[key],key);
  for(const a of n.groups[key]){
   const coords=[0,1,2].map(j=>Array.from(a.position).filter((_,i)=>i%3===j));
   out.push({key,triangles:a.position.length/9,bounds:coords.map(c=>[Math.min(...c),Math.max(...c)]),uniqueY:[...new Set(coords[1].map(y=>+y.toFixed(5)))].sort((a,b)=>a-b)});
  }
 }
}
const plan=n.plan.levels.filter(l=>l.id==='valvulas');
assert.equal(plan.length,1);
assert.ok(out.filter(x=>x.key.includes('plataformas-valvulas')).every(x=>x.bounds[1][0]>60 && x.bounds[1][1]<61));
console.log(JSON.stringify({base,checks:'exact vertices, normals, UVs and colors, same local frame',valvePlan:plan,out,workerObjects:w.count},null,2));
