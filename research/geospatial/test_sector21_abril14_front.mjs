import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL14} from '../../dist/js/sagunto-sector21-abril14-front.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===ABRIL14).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(v,i,A,B,S,H=()=>52,R=()=>65)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(ABRIL14,i,v),a:a(A),b:a(B),sign:S,
  groundAt:H,roofAt:R,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
test('Abril 14 selects the exact street wall, not Abril 12, the return or the patio',()=>{
 assert.equal(sector21Front(ABRIL14,0)?.key,'abril14');
 assert.equal(sector21Front(ABRIL14,11,'territory')?.key,'abril14');
 for(const i of [1,2,4,5,7,9,10])for(const v of ['atlas','territory'])assert.equal(sector21Front(ABRIL14,i,v),null);
 for(const id of ['cat-3460801YJ3936A_part1-0','cat-3460818YJ3936A_part4-0']){
  assert.notEqual(sector21Front(id,0)?.key,'abril14');
  assert.notEqual(sector21Front(id,11,'territory')?.key,'abril14');
 }
});
test('the three documented arcs and brick course respect the retained 15.8m wall',()=>{
 for(const [v,i,A,B,S] of [
  ['atlas',0,[3314.638968,-793.837579],[3299.199224,-797.057995],1],
  ['territory',11,ring[11],ring[12],sign],
 ]){
  const pp=draw(v,i,A,B,S);
  assert.ok(pp.length>700&&pp.length<1000);
  const pts=pp.flatMap(({p})=>p);const l=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(const [x,y,z] of pts){
   const u=((x-A[0])*(B[0]-A[0])+(z-A[1])*(B[1]-A[1]))/l**2;
   const d=Math.abs((x-A[0])*(B[1]-A[1])-(z-A[1])*(B[0]-A[0]))/l;
   assert.ok(u>0&&u<1&&y>=51.83&&y<65&&d<.102);
  }
  for(const [c,upper] of [['#514533',55.17],['#51483c',54.76],['#7b5738',54.92]]){
   const p=pp.find(pol=>pol.c===c)?.p;
   assert.equal(p?.length,21);
   assert.ok(Math.abs(Math.max(...p.map(a=>a[1]))-upper)<.00001);
  }
 }
});
test('guard leaves unexpected orientation, height or frontage unmodified',()=>{
 assert.deepEqual(draw('territory',11,ring[11],ring[12],-sign),[]);
 assert.deepEqual(draw('territory',11,[0,0],[1,1],sign),[]);
 assert.deepEqual(draw('territory',11,ring[11],ring[12],sign,()=>59,()=>65),[]);
 assert.deepEqual(draw('territory',11,ring[11],ring[12],sign,()=>NaN,()=>65),[]);
});
