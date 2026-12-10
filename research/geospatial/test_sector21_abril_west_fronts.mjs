import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL15,ABRIL19} from '../../dist/js/sagunto-sector21-abril-west-fronts.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ref={
 [ABRIL15]: {atlas:[3,[3302.391,-787.777],[3308.269,-786.467]],territory:4},
 [ABRIL19]: {atlas:[2,[3288.458,-790.866],[3299.271,-788.471]],territory:3}
};
const x=([x,z])=>({x,z});
const ring=id=>tile.buildings.find(b=>b.id===id).rings[0];
function draw(id,v,A,B,S,H=()=>52,R=()=>61){
 const ps=[],k=v==='atlas'?ref[id].atlas[0]:ref[id].territory;
 const n=emitSector21Front({front:sector21Front(id,k,v),a:x(A),b:x(B),sign:S,groundAt:H,roofAt:R,
  emit:(p,c)=>ps.push({p,c})});
 assert.equal(n,ps.length);
 return ps;
}
function coords(id,v){
 if(v==='atlas')return [...ref[id].atlas.slice(1),1];
 const q=ring(id),i=ref[id].territory;
 const sign=Math.sign(q.reduce((s,[x,z],i)=>{
  const [u,v]=q[(i+1)%q.length];return s+x*v-z*u;
 },0));
 return [q[i],q[(i+1)%q.length],sign];
}
test('only the two exact documented north-facing front edges are selected',()=>{
 for(const id of [ABRIL15,ABRIL19])for(const v of ['atlas','territory']){
  const k=v==='atlas'?ref[id].atlas[0]:ref[id].territory;
  assert.equal(sector21Front(id,k,v)?.key,id===ABRIL15?'abril15':'abril19');
  for(const i of [k-1,k+1])assert.notEqual(sector21Front(id,i,v)?.key,id===ABRIL15?'abril15':'abril19');
  for(const wrong of ['cat-3459215YJ3935G_part2-0','cat-3459213YJ3935G_part1-0','cat-3460801YJ3936A_part2-0'])
   assert.equal(sector21Front(wrong,k,v),null);
 }
});
test('both renderers reproduce distinct timber and iron treatments without spanning the recess',()=>{
 for(const v of ['atlas','territory'])for(const [id,colors,min,max] of [
  [ABRIL15,['#996841','#79523a','#b7a792'],3302.29,3308.34],
  [ABRIL19,['#a59985','#48453d','#d0c3b0'],3288.40,3299.36]
 ]){
  const pp=draw(id,v,...coords(id,v));
  assert.ok(pp.length>85);
  assert.ok(colors.every(c=>pp.some(p=>p.c===c)));
  for(const {p} of pp)for(const [x,y,z] of p){
   assert.ok(x>min&&x<max,[v,id,x]);
   assert.ok(y>51.81&&y<61&&Number.isFinite(z));
  }
 }
});
test('wrong face, invalid height and unrelated edge preserve original assets',()=>{
 for(const id of [ABRIL15,ABRIL19]){
  const [a,b,s]=coords(id,'territory');
  assert.deepEqual(draw(id,'territory',a,b,-s),[]);
  assert.deepEqual(draw(id,'territory',a,b,s,()=>58,()=>61),[]);
  assert.deepEqual(draw(id,'territory',[0,0],[1,1],s),[]);
  assert.deepEqual(draw(id,'territory',a,b,s,()=>NaN,()=>61),[]);
 }
});
