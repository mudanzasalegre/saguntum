import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath,pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'b58a08606f486671b1ed14d111db13c93299b4ec';
const cfg=process.env.HORNO_CUBA_RAILS_OVERLAY?JSON.parse(process.env.HORNO_CUBA_RAILS_OVERLAY):null;
const nativePath='dist/js/horno.js',workerPath='dist/js/territory-heritage-worker.js';
const read=p=>fs.readFileSync(url(p),'utf8'),git=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const oldN=git(nativePath),oldW=git(workerPath);
function replace(src,a,b){assert.equal(src.split(a).length,2,'Anchor missing or ambiguous');return src.replace(a,b);}
const newN=cfg?['nd','nb','nc'].reduce((t,k)=>replace(t,cfg[k+'Old'],cfg[k+'New']),oldN):read(nativePath);
const newW=cfg?['wd','wb','wc'].reduce((t,k)=>replace(t,cfg[k+'Old'],cfg[k+'New']),oldW):read(workerPath);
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
const {gunzipSync}=await import('node:zlib');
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
const KEY='Alto Horno · barandillas-plataformas · red';
const real=process.env.REAL==='1';
const j=p=>JSON.parse(read('dist/assets/'+p)),world=j('territory/world.json').terrain;
function arr(buf){return new Int16Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength));}
const load=g=>({...g,data:arr(fs.readFileSync(url('dist/assets/territory/'+g.heights)))});
const reg=j('territory/atlas-relief/index.json').filter(row=>row.region==='puerto').map(g=>{
 const a=arr(gunzipSync(fs.readFileSync(url('dist/assets/territory/'+g.file))));
 for(let j=0;j<a.length;j+=g.width)for(let k=j+1;k<j+g.width;k++)a[k]+=a[k-1];
 return {...g,data:a};
});
const grids={base:load(world),detail:load(world.detail),regional:reg};
const SECTIONS=['claims','relief','pavement','publicDeck','walkBarriers'];
async function native(stage){
 const {createHorno}=await import(url(nativePath+'?'+stage));
 const model=createHorno({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups={};model.group.traverse(o=>{if(o.isMesh)(groups[o.name]||=[]).push(A(o.geometry.attributes));});
 return {groups,state:{br: model.visit.qa.bridges,plan:model.visit.plan,doors:model.visit.qa.doors,walk:model.visit.qa.walkway,
  bounds:model.visit.bounds,platforms:model.visit.qa.platforms,poses:Object.values(model.visit.focuses).map(o=>[o.target,o.offset,o.closeOffset]),patches:model.patches,
  exclusions:model.exclusions}};
}
async function worker(stage){
 await import(url(workerPath+'?'+stage));
 await self.onmessage({data:{grids:real?grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
 let res;self.postMessage=r=>{res=r;};await self.onmessage({data:{id:'horno'}});
 assert.ok(res&&!res.error,res?.error);
 const groups={};for(const o of res.objects)(groups[o.name]||=[]).push(A(res.geometries[o.geometry].attributes));
 return {groups,count:res.objects.length,state:Object.fromEntries(SECTIONS.map(k=>[k,res[k]]))};
}

const n0=await native('before'),n1=await native('after'),w0=await worker('before'),w1=await worker('after');
function tBase(verts,i){return [verts[i+1],verts[i+4],verts[i+7]];}
const nearH=(v,y,eps=.028)=>v.every(a=>Math.abs(a-y)<eps);
function slices(a,accept){
 const out=Object.fromEntries(Object.keys(a).map(k=>[k,[]]));
 for(let i=0;i<a.position.length;i+=9)if(accept(tBase(a.position,i)))
  for(const [k,v] of Object.entries(a)){const stride=k==="uv"?6:9;out[k].push(...v.slice(i/9*stride,i/9*stride+stride));}
 return out;
}
const ys=[24.9,28.4];
function verify(a,b){
 assert.deepEqual(a.state,b.state);
 assert.deepEqual(Object.keys(a.groups),Object.keys(b.groups));assert.equal(a.count,b.count);
 let unchanged=0,replaced=0,added=0;
 for(const [k,g] of Object.entries(a.groups)){
  const after=b.groups[k];
  if(k!==KEY){assert.deepEqual(g,after,k);unchanged++;continue;}
  assert.equal(g.length,2);assert.equal(after.length,2);
  for(let i=0;i<2;i++){
   const G=g[i],H=after[i];
   const cut0=v=>ys.some(y=>nearH(v,y+.52)),cut1=v=>ys.some(y=>[.35,.70].some(h=>nearH(v,y+h)));
   assert.deepEqual(slices(G,v=>!cut0(v)),slices(H,v=>!cut1(v)),'upper rails, posts or lower tiers changed');
   replaced+=slices(G,cut0).position.length/9;added+=slices(H,cut1).position.length/9;
  }
 }
 assert.equal(added,replaced*2);
 return {unchanged,replaced,added,barrierFloats:a.state.walkBarriers?.length};
}
const n=verify(n0,n1),w=verify(w0,w1);
assert.deepEqual(n1.groups[KEY],w1.groups[KEY]);
assert.equal(n.replaced,64*24);
const mesh=(g)=>{const a=g.flatMap(b=>Array.from(b.position)),p=new T.BufferGeometry();p.setAttribute('position',new T.Float32BufferAttribute(a,3));return new T.Mesh(p,new T.MeshBasicMaterial({side:T.DoubleSide}));};
const before=mesh(n0.groups[KEY]),after=mesh(n1.groups[KEY]);
const yaw=Math.PI*2;
const test=(model,x,z,y,d)=>new T.Raycaster(new T.Vector3(x+d.x*.1,y,z+d.z*.1),d.clone().negate(),0,.2).intersectObject(model).length>0;
let plus=0,gaps=0,oldVoids=0,top=0,lowOther=0;
for(const {y,outerRadius:r} of n0.state.platforms){
 const selected=ys.includes(y);
 for(let j=0;j<32;j++){
  const a=j*yaw/32,b=(j+1)*yaw/32,aa=(a+b)/2,d=new T.Vector3(Math.sin(aa),0,Math.cos(aa));
  const x=(Math.sin(a)+Math.sin(b))*r/2,z=(Math.cos(a)+Math.cos(b))*r/2;
  for(const h of [.35,.70]){assert.equal(test(before,x,z,y+h,d),false);assert.equal(test(after,x,z,y+h,d),selected);if(selected)plus++;else lowOther++;}
  assert.ok(test(before,x,z,y+1.04,d)&&test(after,x,z,y+1.04,d));top++;
  assert.equal(test(after,x,z,y+.52,d),!selected);if(selected)oldVoids++;
  for(const h of [.17,.85]){assert.equal(test(after,x,z,y+h,d),false);gaps++;}
 }
}
console.log(JSON.stringify({base,real,n,w,moreTriangles:n.added-n.replaced,plus,gaps,oldVoids,top,lowOther,workerObjects:w1.count,
  workerPavementAndBarriersExact:true,nativeWorkerExact:true},null,2));
