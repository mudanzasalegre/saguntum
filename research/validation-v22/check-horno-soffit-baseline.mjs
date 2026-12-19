import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {registerThreeTestLoader} from '../three-test-loader.mjs';

registerThreeTestLoader();
const THREE=await import('three');
const {createCanvas,loadImage}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
const {createHornoContext}=await import('../../dist/js/horno-context.js');
const root=new URL('../..',import.meta.url);
const asset=id=>JSON.parse(fs.readFileSync(new URL('assets/data/'+id+'.json',new URL('dist/',root))));
const contextData=asset('horno-context'),visitData=asset('horno-visit');
const key='Horno · entorno · pavilion-floor · horno-entorno';
globalThis.document={createElement:()=>createCanvas(128,128)};
const native=createHornoContext({contextData,visitData,heightAt:()=>3});
let plane; native.group.traverse(o=>{if(o.isMesh&&o.name===key)plane=o.geometry.attributes.position.array.slice(0,18);});
assert.ok(plane);
native.dispose();

globalThis.self=globalThis;
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
globalThis.createImageBitmap=async img=>img instanceof Blob ? loadImage(Buffer.from(await img.arrayBuffer())) : img;
globalThis.fetch=async input=>{
 const url=new URL(String(input));assert.equal(url.protocol,'file:');
 const p=fileURLToPath(url);if(!fs.existsSync(p))return new Response('',{status:404});
 return new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'}});
};
await import('../../dist/js/territory-heritage-worker.js');
await self.onmessage({data:{grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
let result;self.postMessage=r=>{result=r;};
await self.onmessage({data:{id:'horno'}});
assert.ok(result&&!result.error,result?.error||'No worker serialization');
const object=result.objects.find(o=>o.name===key);
assert.ok(object);
assert.deepEqual(plane,result.geometries[object.geometry].attributes.position.array.slice(0,18));

const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(plane,3));
const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));
const [a,b,c,d]=contextData.pavilion.mainCoordinates.map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
const mix=(p,q,t)=>p.map((x,i)=>x+t*(q[i]-x));
const heights=[];
for(let j=1;j<=7;j++){
 const row=[];
 for(let i=1;i<=9;i++){
  const t=i/10,u=j/8,[x,z]=mix(mix(a,d,t),mix(b,c,t),u);
  const hits=new THREE.Raycaster(new THREE.Vector3(x,0,z),new THREE.Vector3(0,1,0)).intersectObject(mesh);
  assert.equal(hits.length,1);row.push(hits[0].point.y);
 }
 heights.push(row);
}
let maximumSecondDifferenceM=0;
for(const row of heights)for(let i=1;i+1<row.length;i++)
 maximumSecondDifferenceM=Math.max(maximumSecondDifferenceM,Math.abs(row[i-1]+row[i+1]-2*row[i]));
assert.ok(maximumSecondDifferenceM<.001);
console.log(JSON.stringify({key,noModelledUndersideBands:true,triangles:2,controls:63,maximumSecondDifferenceM,nativeAndWorkerExact:true},null,2));
