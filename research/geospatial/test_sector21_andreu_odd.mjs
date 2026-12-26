import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';

const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const context=asset('data/plaza-mayor-context.json'),city=asset('data/cartography.json'),tile=asset('territory/b/6_-2.json');
const main='cat-3459601YJ3935G_part1-0',joint='cat-3459601YJ3935G_part4-0',corner='cat-3459602YJ3935G_part1-0',bend='cat-3459603YJ3935G_part1-0';
const parts=[
 [main,'south',1,19], [main,'north',5,15], [joint,'core',1,1], [corner,'red',1,6],[corner,'redReturn',0,7],[bend,'bend',1,3],
];
const ringFor=(id,viewer)=>viewer==='atlas'
 ?context.buildings.find(r=>r.id===id).coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320])
 :tile.buildings.find(r=>r.id===id).rings[0];
function faces(){
 return parts.flatMap(([id,kind,ax,sim])=>[['atlas',ax],['territory',sim]].map(([v,i])=>({id,kind,v,i,ring:ringFor(id,v)})));
}
const sign=r=>Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;},0));
function render({id,v,i,ring},args={}){
 const toPoint=([x,z])=>({x,z}),ps=[];
 const front=sector21Front(id,i,v),[,z0]=ring[i];
 const n=emitSector21Front({front,a:toPoint(ring[i]),b:toPoint(ring[(i+1)%ring.length]),
   groundAt:(_x,z)=>52+(z-z0)*.023,roofAt:()=>63,sign:sign(ring),...args,emit:(p,c)=>ps.push({p,c})});
 assert.equal(n,ps.length);
 return ps;
}
test('Andreu 5, 7 and 9 attach only to six corresponding cadastral outer edges in the existing meshes',()=>{
 for(const id of [main,joint,corner,bend]){
  const ar=context.buildings.filter(r=>r.id===id),br=city.buildings.filter(r=>r.id===id);
  assert.equal(ar.length,1);assert.equal(br.length,1);
  assert.ok(context.excludedBuildingIds.includes(id));
  assert.deepEqual(ar[0].coordinates,br[0].coordinates);
  assert.deepEqual(ar[0].holes,br[0].holes);
  for(const [viewer,k] of [['atlas',2],['territory',3]]){
   const ring=ringFor(id,viewer);
   const expected=new Map(parts.filter(r=>r[0]===id).map(r=>[r[k],r[1]]));
   for(let j=0;j<ring.length;j++){const f=sector21Front(id,j,viewer);assert.equal(f?.kind,expected.get(j));}
   assert.equal(sector21Front('cat-3459604YJ3935G_part4-0',1,viewer),null);
  }
  assert.equal(sector21Front(id,1,'overview'),null);
 }
});
test('Two double balcony banks, the independent central entry and No. 7 have different features',()=>{
 for(const item of faces()){
  const {kind}=item,ps=render(item),count=c=>ps.filter(p=>p.c===c).length;
  assert.ok(ps.length>40,kind);
  assert.equal(count('#cbbba3'),kind==='south'||kind==='north'?2:kind==='bend'?1:0,kind);
  assert.equal(count('#785a48'),kind==='red'?1:0,kind);
  assert.equal(count('#b18d70'),kind==='red'||kind==='redReturn'||kind==='bend'||kind==='redReturn'?0:1,kind);
  assert.equal(count('#a6734c'),kind==='bend'||kind==='redReturn'?0:1,kind);
  assert.equal(count('#b9a68b'),kind==='core'?3:0,kind);
 }
});
test('Andreu odd facade bounds stay on the selected face and below its existing roof',()=>{
 for(const f of faces()){
  const {ring,i,kind}=f,A=ring[i],B=ring[(i+1)%ring.length],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  for(const {p,c} of render(f))for(const [x,y,z] of p){
   const u=((x-A[0])*dx+(z-A[1])*dz)/L**2,d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(u>0&&u<1&&y<63&&y>51.5&&d<.55,JSON.stringify({kind,u,y,d,c}));
  }
  for(const override of [{sign:-sign(ring)},{roofAt:()=>56},{groundAt:()=>NaN},{b:{x:A[0],z:A[1]}}])assert.deepEqual(render(f,override),[],kind);
 }
});

test('Andreu 5 retains one broad closed shutter and one iron balcony without borrowing the street lamp',()=>{
 for(const item of faces().filter(r=>r.id===bend)){
  const ps=render(item);
  assert.equal(ps.filter(p=>p.c==='#756a58').length,1);
  assert.equal(ps.filter(p=>p.c==='#8f806b'||p.c==='#6d6353').length,21);
  assert.equal(ps.filter(p=>p.c==='#cbbba3').length,1);
 }
});

test('Andreu 7 south return keeps three vertically arranged openings without a second projecting balcony',()=>{
 for(const item of faces().filter(r=>r.kind==='redReturn')){
  const ps=render(item);
  assert.equal(ps.filter(p=>p.c==='#513f32').length,3);
  assert.equal(ps.filter(p=>p.c==='#41352f').length,8);
  assert.equal(ps.filter(p=>p.c==='#785a48'||p.c==='#cbbba3').length,0);
  assert.equal(ps.filter(p=>p.c==='#a74f39').length,1);
 }
});
