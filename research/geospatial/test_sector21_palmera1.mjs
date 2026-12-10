import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {PALMERA1} from '../../dist/js/sagunto-sector21-palmera1.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===PALMERA1).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(v,i,A,B,S,H=()=>52,R=()=>58.1)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(PALMERA1,i,v),a:a(A),b:a(B),sign:S,
  groundAt:H,roofAt:R,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
test('Palmera 1 matches only the exact west face, not the patio or adjoining Palmera 3',()=>{
 assert.equal(sector21Front(PALMERA1,1)?.key,'palmera1');
 assert.equal(sector21Front(PALMERA1,2,'territory')?.key,'palmera1');
 for(const i of [0,2,3,4,5,6])assert.equal(sector21Front(PALMERA1,i),null);
 for(const i of [0,1,3,4,5,6])assert.equal(sector21Front(PALMERA1,i,'territory'),null);
 for(const id of ['cat-3459222YJ3935G_part3-0','cat-3459221YJ3935G_part1-0']){
  assert.notEqual(sector21Front(id,1)?.key,'palmera1');
  assert.notEqual(sector21Front(id,2,'territory')?.key,'palmera1');
 }
});
test('door, grille, double gate and balcony stay on that facade in both visors',()=>{
 const rows=[['atlas',1,[3329.767,-762.975],[3331.332,-769.967],1],['territory',2,ring[2],ring[3],sign]];
 for(const [v,i,A,B,S] of rows){
  const pp=draw(v,i,A,B,S),dx=B[0]-A[0],dz=B[1]-A[1],l=Math.hypot(dx,dz);
  assert.ok(pp.length>85);
  for(const [x,y,z] of pp.flatMap(r=>r.p)){
   const u=((x-A[0])*dx+(z-A[1])*dz)/l**2;
   const d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/l;
   assert.ok(u>0&&u<1&&y>=51.86&&y<58.1&&d<.361);
  }
  assert.equal(pp.filter(r=>r.c==='#655039').length,1);
  assert.equal(pp.filter(r=>r.c==='#5f5545').length,1);
  assert.equal(pp.filter(r=>r.c==='#7c5235').length,1);
  assert.equal(pp.filter(r=>r.c==='#b59d7b').length,1);
  assert.deepEqual(draw(v,i,A,B,-S),[]);
  assert.deepEqual(draw(v,i,A,B,S,()=>52,()=>57),[]);
 }
});
