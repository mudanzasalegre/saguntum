import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
import {project} from '../dist/js/territory-coordinates.js';
import {shelterFrame,shelterFor} from '../dist/js/marjal-shelters.js';
const source=new URL('../dist/assets/data/marjal-cartography.json',import.meta.url);
let raw;
try{raw=readFileSync(source);}catch(e){if(e.code!=='ENOENT')throw e;raw=gunzipSync(readFileSync(new URL(source.href+'.gz')));}
const {buildings}=JSON.parse(raw);
const footprintArea=p=>Math.abs(p.reduce((a,v,i)=>a+v.x*p[(i+1)%p.length].z-v.z*p[(i+1)%p.length].x,0))/2;
test('The three shelter roofs keep their own supports and height without claiming other roofs',()=>{
 const ids=[];
 for(const b of buildings){
   if(b.kind!=='roof')continue;
   const p=b.coordinates.slice(0,-1).map(pair=>project(...pair)),area=footprintArea(p),hut=shelterFor(b,p,area);
   if(!hut)continue;
   ids.push(hut.key);
   assert.equal(shelterFor({...b,id:'9'},p,area),null);
   assert.equal(shelterFor({...b,kind:'house'},p,area),null);
   assert.equal(shelterFor(b,p,200),null);
   const triangles=[],quads=[];
   shelterFrame(p,hut,()=>9,(a,b,c)=>triangles.push([a,b,c]),(a,b,c,d)=>quads.push([a,b,c,d]));
   assert.equal(triangles.length,p.length);
   for(const t of triangles)for(const v of t)assert.ok(Math.abs(v[1]-9-hut.height)<1e-6);
   for(const face of quads){
     const x=face.map(v=>v[0]),y=face.map(v=>v[1]),z=face.map(v=>v[2]);
     const span=a=>Math.max(...a)-Math.min(...a);
     assert.ok(span(y)<.15||Math.hypot(span(x),span(z))<.2);
     assert.ok(span(y)<4.35);
   }
 }
 assert.deepEqual(ids.sort(),['era','fotges','senillar']);
});
