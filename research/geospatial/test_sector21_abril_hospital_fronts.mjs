import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL21,ABRIL23} from '../../dist/js/sagunto-sector21-abril-hospital-fronts.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const targets=[
 {id:ABRIL21,key:'abril21',sim:6,atlas:[[3280.460,-795.001],[3288.536,-793.668]]},
 {id:ABRIL23,key:'abril23',sim:12,atlas:[[3262.956,-797.759],[3274.826,-795.896]]}
];
const a=([x,z])=>({x,z});
const draw=(id,v,i,A,B,S,H=()=>52,R=()=>61)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(id,i,v),a:a(A),b:a(B),sign:S,
  groundAt:H,roofAt:R,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
test('only the two street-facing walls receive frontage near the Hospital',()=>{
 for(const t of targets){
  assert.equal(sector21Front(t.id,3)?.key,t.key);
  assert.equal(sector21Front(t.id,t.sim,'territory')?.key,t.key);
  assert.equal(sector21Front(t.id,t.sim,'overview'),null);
  for(let i=0;i<20;i++){
   if(i!==3)assert.equal(sector21Front(t.id,i),null);
   if(i!==t.sim)assert.equal(sector21Front(t.id,i,'territory'),null);
  }
 }
 for(const id of ['cat-3459212YJ3936A_part2-0','cat-3459212YJ3936A_part4-0','cat-3360811YJ3936A_part1-0']){
  assert.ok(!['abril21','abril23'].includes(sector21Front(id,3)?.key));
 }
});
test('both visors emit the documented geometry and leave the occluded western lower n23 unaltered',()=>{
 for(const t of targets){
  const ring=tile.buildings.find(b=>b.id===t.id).rings[0];
  const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
  },0));
  for(const [v,i,A,B,S] of [['atlas',3,...t.atlas,1],['territory',t.sim,ring[t.sim],ring[(t.sim+1)%ring.length],sign]]){
   const ps=draw(t.id,v,i,A,B,S);
   assert.ok(ps.length>35, t.key+' '+v);
   const pts=ps.flatMap(r=>r.p),lx=B[0]-A[0],lz=B[1]-A[1],l=Math.hypot(lx,lz);
   for(const [x,y,z] of pts){
    const u=((x-A[0])*lx+(z-A[1])*lz)/l**2;
    const d=Math.abs((x-A[0])*lz-(z-A[1])*lx)/l;
    assert.ok(u>0&&u<1&&y<61&&d<.374);
    assert.ok(y>=(t.id===ABRIL23?51.87:51.9));
    if(t.id===ABRIL23&&y<55.1)assert.ok((lx>0?1-u:u)<.52);
   }
   assert.deepEqual(draw(t.id,v,i,A,B,-S),[]);
   assert.deepEqual(draw(t.id,v,i,A,B,S,()=>52,()=>58),[]);
   assert.deepEqual(draw(t.id,v,i,A,B,S,()=>52,()=>NaN),[]);
  }
 }
});
