import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from '../three-test-loader.mjs';

registerThreeTestLoader();
const {gridSampler}=await import('../../dist/js/territory-coordinates.js');
const {streetGeometry}=await import('../../dist/js/territory-street-surfaces.js');
const assets=new URL('../../dist/assets/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,assets)));
const tile=json('network/3_-1.json');
const road=tile.roads.find(r=>r.id==='163560134:0');
const coarse={...road,id:'baseline:0'};
const g0=json('territory/atlas-relief/index.json').find(r=>r.region==='sagunto');
const bytes=gunzipSync(readFileSync(new URL('territory/'+g0.file,assets)));
const data=new Int16Array(g0.width*g0.height);
assert.equal(bytes.length,data.length*2);
for(let i=0;i<data.length;i++)data[i]=bytes.readInt16LE(i*2)+(i%g0.width?data[i-1]:0);
const raw=gridSampler(g0,data);
const [ox,oz]=json('territory/world.json').terrain.bounds;
const near=(x,z)=>{
 const a=ox+4*Math.floor((x-ox)/4),b=oz+4*Math.floor((z-oz)/4);
 const u=(x-a)/4,v=(z-b)/4;
 const q=raw(a,b),r=raw(a+4,b),s=raw(a,b+4),t=raw(a+4,b+4);
 return u+v<=1?q+u*(r-q)+v*(s-q):t+(1-u)*(s-t)+(1-v)*(r-t);
};
const mesh=(...roads)=>streetGeometry({roads},raw);
const attr=(g,name)=>Array.from(g.getAttribute(name).array);
const vertex=(pos,i)=>pos.slice(i*3,i*3+3);

test('Darrere l’Escola refines only the existing bend and preserves both old edges and joins',()=>{
 const before=mesh(coarse),after=mesh(road);
 const original=attr(before,'position'),pos=attr(after,'position');
 assert.equal(original.length/3,46);
 assert.equal(pos.length/3,59);
 for(const key of ['position','uv','streetProfile']){
   const was=attr(before,key);assert.deepEqual(attr(after,key).slice(0,was.length),was);
 }
 // The triangles in the entry and exit sections are still identical.
 assert.deepEqual(after.index.array.slice(0,30),before.index.array.slice(0,30));
 assert.deepEqual(after.index.array.slice(-6),before.index.array.slice(-6));
 for(let k=46;k<59;k++){
   const [x,y,z]=vertex(pos,k);assert.ok(x>=3340&&x<=3357);
   assert.ok(Math.abs(y-(raw(x,z)+.20))<.0002);
   assert.ok(original.some((_,i)=>i%6===0&&Math.abs((original[i]+original[i+3])/2-x)<.0003&&
     Math.abs((original[i+2]+original[i+5])/2-z)<.0003));
 }
 assert.equal(road.width,4);assert.equal(road.foot,true);assert.equal(road.deck,undefined);
 before.dispose();after.dispose();
});

test('The bend does not create new samples on steps, a relocated lane or another road',()=>{
 for(const r of [{...road,kind:'steps'},{...road,points:road.points.map(([x,z])=>[x,z+.75])},
    tile.roads.find(r=>r.id==='163061718:0')]){
   const a=mesh(r),b=mesh({...r,id:'control:0'});
   assert.deepEqual(attr(a,'position'),attr(b,'position'));
   assert.deepEqual(a.index.array,b.index.array);
   a.dispose();b.dispose();
 }
});

test('The corrected bend clears the real 4 m display mesh without a grade or width override',()=>{
 function sample(geom){
  const pos=attr(geom,'position'),ids=geom.index.array,values=[];
  for(let i=0;i<ids.length;i+=3){
   const ps=[0,1,2].map(j=>vertex(pos,ids[i+j]));
   for(let a=0;a<=16;a++)for(let b=0;b<=16-a;b++){
    const u=a/16,v=b/16,w=1-u-v;
    const [x,y,z]=[0,1,2].map(k=>u*ps[0][k]+v*ps[1][k]+w*ps[2][k]);
    values.push(y-near(x,z));
   }
  }
  assert.ok(values.length>=6000);return Math.min(...values);
 }
 const before=mesh(coarse),after=mesh(road);
 assert.ok(sample(before)<-.15);
 assert.ok(sample(after)>.018);
 before.dispose();after.dispose();
});
