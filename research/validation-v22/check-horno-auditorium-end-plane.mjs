import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'7fd73850738d5f4f5fc3db2d704231324535cd5b';
const source=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const classic='dist/js/horno-context.js',worker='dist/js/territory-heritage-worker.js';
const {registerThreeTestLoader}=await import(url('research/three-test-loader.mjs'));

registerThreeTestLoader();
const pinned=Object.fromEntries([classic,worker].map(p=>[url(p).href,source(p)]));
registerHooks({load(u,c,next){if(pinned[u])return {source:pinned[u],format:'module',shortCircuit:true};return next(u,c);}});
const canvas=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ? pathToFileURL(path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'@napi-rs/canvas/index.js')).href
 : '@napi-rs/canvas';
const {createCanvas,loadImage}=await import(canvas);
const {createHornoContext}=await import(url(classic));
const asset=id=>JSON.parse(source('dist/assets/data/'+id+'.json'));
const contextData=asset('horno-context'),visitData=asset('horno-visit');
const key='Horno · entorno · pavilion-panel · horno-entorno';
const attributes=['position','normal','uv','color'];
const panel=a=>Object.fromEntries(attributes.map(k=>[k,a[k].array.slice(0,20*6*(k==='uv'?2:3))]));
globalThis.document={createElement:()=>createCanvas(128,128)};
const native=createHornoContext({contextData,visitData,heightAt:()=>3});
let plane; native.group.traverse(o=>{if(o.isMesh&&o.name===key)plane=panel(o.geometry.attributes);});
assert.ok(plane);
native.dispose();

globalThis.self=globalThis;
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
globalThis.createImageBitmap=async img=>img instanceof Blob ? loadImage(Buffer.from(await img.arrayBuffer())) : img;
globalThis.fetch=async input=>{
 const url=new URL(String(input));assert.equal(url.protocol,'file:');
 if(url.pathname.endsWith('/horno-context.json'))return new Response(JSON.stringify(contextData),{headers:{'Content-Type':'application/json'}});
 if(url.pathname.endsWith('/horno-visit.json'))return new Response(JSON.stringify(visitData),{headers:{'Content-Type':'application/json'}});
 const p=fileURLToPath(url);if(!fs.existsSync(p))return new Response('',{status:404});
 return new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'}});
};
await import(url(worker));
await self.onmessage({data:{grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
let result;self.postMessage=r=>{result=r;};
await self.onmessage({data:{id:'horno'}});
assert.ok(result&&!result.error,result?.error||'No worker serialization');
const object=result.objects.find(o=>o.name===key);
assert.ok(object);
assert.deepEqual(plane,panel(result.geometries[object.geometry].attributes));
const [a,b]=contextData.pavilion.mainCoordinates.map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
const [dx,dz]=[b[0]-a[0],b[1]-a[1]],length=Math.hypot(dx,dz),n=[dz/length,-dx/length];
let minY=Infinity,maxY=-Infinity,maxDist=0,minOff=Infinity,maxOff=-Infinity;
for(let i=0;i<plane.position.length;i+=3){
 const [x,y,z]=plane.position.slice(i,i+3),d=(x-a[0])*n[0]+(z-a[1])*n[1];
 minY=Math.min(minY,y);maxY=Math.max(maxY,y);maxDist=Math.max(maxDist,Math.abs(d));
 minOff=Math.min(minOff,d);maxOff=Math.max(maxOff,d);
}
assert.equal(plane.position.length/9,40);
assert.ok(maxY-minY>6&&maxDist<.001);
console.log(JSON.stringify({base,key,panels:20,triangles:40,planeResidualSpreadM:maxOff-minOff,maximumDepartureM:maxDist,
 minY,maxY,modelFaceHeightM:maxY-minY,actualConstructedDimension:false,exactNativeAndWorker:true,
 scope:'Panel model audit; simplified ground frame for worker, no change to GPU, paths or model.'},null,2));
