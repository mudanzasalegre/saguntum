import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL_11_PART} from '../../dist/js/sagunto-sector21-abril11-front.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===ABRIL_11_PART).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(v,i,A,B,S,H=()=>52,R=()=>58.1)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(ABRIL_11_PART,i,v),a:a(A),b:a(B),sign:S,
  groundAt:H,roofAt:R,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
test('Abril 11 is the courtyard-free 4.18m east face, not the nearby garage, upper roof or Abril 9',()=>{
 assert.equal(sector21Front(ABRIL_11_PART,3)?.key,'abril11');
 assert.equal(sector21Front(ABRIL_11_PART,4,'territory')?.key,'abril11');
 for(const i of [0,1,2,5])for(const v of ['atlas','territory'])assert.equal(sector21Front(ABRIL_11_PART,i,v),null);
 for(const id of ['cat-3459237YJ3935G_part1-0','cat-3459237YJ3935G_part2-0','cat-3459223YJ3935G_part2-0'])
  for(const v of ['atlas','territory'])for(const i of [3,4]){
   const exactAbril9=id==='cat-3459223YJ3935G_part2-0'&&v==='territory'&&i===4;
   if(exactAbril9)assert.equal(sector21Front(id,i,v)?.key,'abril9North');
   else assert.equal(sector21Front(id,i,v),null);
  }
});
test('stone arch rises above its masonry jambs; both meshes retain the original wall and safe extent',()=>{
 for(const [v,i,A,B,S] of [
  ['atlas',3,[3329.637798,-785.059445],[3328.142105,-781.158560],1],
  ['territory',4,ring[4],ring[0],sign]
 ]){
  const pp=draw(v,i,A,B,S);
  assert.ok(pp.length>100);
  const pts=pp.flatMap(({p})=>p);const l=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(const [x,y,z] of pts){
   const u=((x-A[0])*(B[0]-A[0])+(z-A[1])*(B[1]-A[1]))/l**2;
   assert.ok(u>0&&u<1&&y>=51.81&&y<58.1);
  }
  const dark=pp.find(p=>p.c==='#40382b');
  assert.ok(dark.p.length>20);
  assert.ok(Math.max(...dark.p.map(p=>p[1]))>54.415&&Math.max(...dark.p.map(p=>p[1]))<54.43);
  const blocks=pp.filter(p=>p.p.length===4&&p.p.every(([x,y,z])=>
   Math.abs((x-A[0])*(B[1]-A[1])-(z-A[1])*(B[0]-A[0]))/l>.051&&y>=53.63&&y<54.71));
  assert.ok(blocks.length>=11);
 }
});
test('unrelated geometry or missing height preserves the existing generic face',()=>{
 assert.deepEqual(draw('territory',4,ring[4],ring[0],-sign),[]);
 assert.deepEqual(draw('territory',4,[0,0],[1,1],sign),[]);
 assert.deepEqual(draw('territory',4,ring[4],ring[0],sign,()=>54,()=>58.1),[]);
 assert.deepEqual(draw('territory',4,ring[4],ring[0],sign,()=>NaN,()=>58.1),[]);
});
