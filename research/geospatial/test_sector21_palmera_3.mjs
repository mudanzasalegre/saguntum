import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {PALMERA_3_PART} from '../../dist/js/sagunto-sector21-palmera-3.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===PALMERA_3_PART).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(viewer,idx,aa,bb,sgn,g=()=>52,r=()=>58)=>{
 const polys=[];
 const n=emitSector21Front({front:sector21Front(PALMERA_3_PART,idx,viewer),a:a(aa),b:a(bb),sign:sgn,
  groundAt:g,roofAt:r,emit:(p,c)=>polys.push({p,c})});
 assert.equal(n,polys.length);return polys;
};
test('street-facing No. 3 selects only the correct edge in each viewer',()=>{
 assert.equal(sector21Front(PALMERA_3_PART,2)?.key,'palmera3');
 assert.equal(sector21Front(PALMERA_3_PART,9,'territory')?.key,'palmera3');
 for(const i of [1,3,7,8,10])for(const v of ['atlas','territory'])assert.equal(sector21Front(PALMERA_3_PART,i,v),null);
 for(const id of ['cat-3459222YJ3935G_part1-0','cat-3459221YJ3935G_part2-0','cat-3459221YJ3935G_part3-0']){
  for(const v of ['atlas','territory'])for(const i of [2,8,9,10]){
   const exactPalmera1=id==='cat-3459222YJ3935G_part1-0'&&v==='territory'&&i===2;
   if(exactPalmera1)assert.equal(sector21Front(id,i,v)?.key,'palmera1');
   else assert.equal(sector21Front(id,i,v),null);
  }
 }
});
test('protruding balcony, number and gate stay within the exposed 2.55 m front',()=>{
 for(const [v,i,A,B,S] of [
  ['atlas',2,[3327.270924,-763.465699],[3331.459305,-762.659459],1],
  ['territory',9,ring[9],ring[10],sign]
 ]){
  const pp=draw(v,i,A,B,S);
  assert.ok(pp.length>55);
  const x=pp.flatMap(({p})=>p.map(([x])=>x));
  assert.ok(Math.min(...x)>3327.24&&Math.max(...x)<3329.83,{v,min:Math.min(...x),max:Math.max(...x)});
  assert.ok(pp.flatMap(({p})=>p).every((p)=>p.every(Number.isFinite)&&p[1]>=51.83&&p[1]<58));
  for(const c of ['#302f30','#383635','#765739','#c7c1af'])assert.ok(pp.some(p=>p.c===c),c);
  assert.ok(pp.some(p=>p.c==='#c5b39a'&&new Set(p.p.map(v=>v[2])).size>=3));
 }
});
test('changes to geometry or extreme grades do not apply the historical facade blindly',()=>{
 assert.deepEqual(draw('territory',9,ring[9],ring[10],-sign),[]);
 assert.deepEqual(draw('territory',9,[0,0],[1,1],sign),[]);
 assert.deepEqual(draw('territory',9,ring[9],ring[10],sign,()=>54,()=>58),[]);
 assert.deepEqual(draw('territory',9,ring[9],ring[10],sign,()=>NaN,()=>58),[]);
});
