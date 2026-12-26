import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const context=asset('data/plaza-mayor-context.json'),city=asset('data/cartography.json'),tile=asset('territory/b/6_-2.json');
const id='cat-3459228YJ3935G_part1-0';
const a=context.buildings.find(r=>r.id===id);
const cases=[
 ['atlas',5,a.coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320])],
 ['territory',6,tile.buildings.find(r=>r.id===id).rings[0]],
];
const sign=r=>Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;},0));
function render([viewer,i,ring],args={}){
 const toPoint=([x,z])=>({x,z}),ps=[];
 const front=sector21Front(id,i,viewer);
 const [x0,z0]=ring[i];
 const n=emitSector21Front({front,a:toPoint(ring[i]),b:toPoint(ring[(i+1)%ring.length]),
   groundAt:(_x,z)=>52+(z-z0)*.023,roofAt:()=>63,sign:sign(ring),...args,emit:(p,c)=>ps.push({p,c})});
 assert.equal(n,ps.length);
 return ps;
}
test('Andreu 10 attaches only to the same east face of the existing cadastral context and tile',()=>{
 const orig=city.buildings.find(r=>r.id===id);
 assert.equal(1,context.buildings.filter(r=>r.id===id).length);
 assert.ok(context.excludedBuildingIds.includes(id));
 assert.deepEqual(a.coordinates,orig.coordinates);
 assert.deepEqual(a.holes,orig.holes);
 for(const [v,i,ring] of cases){
  for(let j=0;j<ring.length;j++)assert.equal(sector21Front(id,j,v)?.key??null,j===i?'andreu10':null);
  for(const other of ['cat-3459228YJ3935G_part5-0','cat-3459227YJ3935G_part1-0'])assert.equal(sector21Front(other,i,v),null);
  assert.equal(sector21Front(id,i,'overview'),null);
 }
});
test('four upper bays by level and lower shutter, timber and grille remain distinct',()=>{
 for(const item of cases){
  const ps=render(item);
  assert.equal(ps.filter(p=>p.c==='#b19162').length,1);
  assert.equal(ps.filter(p=>p.c==='#918879').length,1);
  assert.equal(ps.filter(p=>p.c==='#4e4b42').length,9);
  assert.equal(ps.filter(p=>p.c==='#aa9476').length,8);
  assert.equal(ps.filter(p=>p.c==='#9e8a70').length,160);
  for(const {p,c} of ps)if(c==='#aa9476'||c==='#cfbda2')assert.equal(new Set(p.map(v=>v[1])).size,2,'keep lintels level across the street grade');
 }
});
test('decoration never changes width, shell, or applies to an inward edge or invalid heights',()=>{
 for(const item of cases){
  const [,i,ring]=item,A=ring[i],B=ring[(i+1)%ring.length],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  for(const {p,c} of render(item))for(const [x,y,z] of p){
   const f=((x-A[0])*dx+(z-A[1])*dz)/L**2,d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(f>0&&f<1&&y<63&&y>51.5&&d<.168,JSON.stringify({f,y,d,c}));
  }
  for(const override of [{sign:-sign(ring)},{roofAt:()=>59},{groundAt:()=>NaN},{b:{x:A[0],z:A[1]}}])assert.deepEqual(render(item,override),[]);
 }
});
