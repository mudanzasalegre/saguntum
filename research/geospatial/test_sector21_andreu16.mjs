import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const get=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=get('data/cartography.json'),church=get('data/santa-maria-context.json'),plaza=get('data/plaza-mayor-context.json'),tile=get('territory/b/6_-2.json');
const a='cat-3459230YJ3935G_part1-0',b='cat-3459231YJ3935G_part1-0';
const atlasRing=(record)=>record.coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
const ring=(data,id)=>data.buildings.find(r=>r.id===id);
const cases=[
 ['atlas',3,atlasRing(ring(church,b)),b,'andreu16'],
 ['territory',1,ring(tile,b).rings[0],b,'andreu16'],
];
const sign=r=>Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;},0));
function render([viewer,i,ring,id],args={}){
 const toPoint=([x,z])=>({x,z}),ps=[];
 const front=sector21Front(id,i,viewer);
 const [x0,z0]=ring[i];
 const n=emitSector21Front({front,a:toPoint(ring[i]),b:toPoint(ring[(i+1)%ring.length]),
   groundAt:(_x,z)=>56+(z-z0)*.05,roofAt:()=>65,sign:sign(ring),...args,emit:(p,c)=>ps.push({p,c})});
 assert.equal(n,ps.length);
 return ps;
}
test('Andreu 16 keeps its single Santa Maria context, street face, and near-only scope',()=>{
 assert.ok(church.excludedBuildingIds.includes(b));
 assert.ok(!church.excludedBuildingIds.includes(a));
 assert.ok(!plaza.excludedBuildingIds.includes(a)&&!plaza.excludedBuildingIds.includes(b));
 assert.deepEqual(ring(church,b).coordinates,ring(city,b).coordinates);
 for(const [v,i,ring,id,key] of cases){
  for(let j=0;j<ring.length;j++)assert.equal(sector21Front(id,j,v)?.key??null,j===i?key:null);
  assert.equal(sector21Front(id,i,'overview'),null);
  assert.equal(sector21Front('cat-3459229YJ3935G_part2-0',i,v),null);
  for(const candidate of [0,5])assert.equal(sector21Front(a,candidate,v)?.key??null,v==='territory'&&candidate===0?'andreu14':null);
 }
});
test('only the documented closed portal, plinth and projecting balcony are applied to 16',()=>{
 for(const item of cases){
  const ps=render(item);
  assert.ok(ps.length>60);
  assert.equal(ps.filter(p=>p.c==='#755838').length,0);
  assert.equal(ps.filter(p=>p.c==='#9b9182').length,0);
  assert.equal(ps.filter(p=>p.c==='#695343').length,1);
  assert.equal(ps.filter(p=>p.c==='#9b9990').length,1);
  assert.equal(ps.filter(p=>p.c==='#504b43').length,13);
 }
});
test('surfaces stay on the original exterior and fail closed at invalid grade or length',()=>{
 for(const item of cases){
  const [,i,ring]=item,A=ring[i],B=ring[(i+1)%ring.length],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  for(const {p,c} of render(item))for(const [x,y,z] of p){
   const f=((x-A[0])*dx+(z-A[1])*dz)/L**2,d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(f>0&&f<1&&y<65&&y>55.55&&d<.317,JSON.stringify({f,y,d,c}));
  }
  for(const override of [{sign:-sign(ring)},{roofAt:()=>60.5},{groundAt:()=>NaN},{b:{x:A[0],z:A[1]}}])assert.deepEqual(render(item,override),[]);
 }
});
