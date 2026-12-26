import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const context=asset('data/plaza-mayor-context.json'),city=asset('data/cartography.json'),tile=asset('territory/b/6_-2.json');
const specs=[
 ['cat-3459225YJ3935G_part2-0','andreu4',3,0],
 ['cat-3459226YJ3935G_part1-0','andreu6',5,0]
];
const sign=r=>Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;},0));
const fixtures=specs.flatMap(([id,key,ai,si])=>{
 const atlas=context.buildings.find(b=>b.id===id).coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
 const sim=tile.buildings.find(b=>b.id===id).rings[0];
 return [['atlas',ai,atlas,id,key],['territory',si,sim,id,key]];
});
function draw(row,override={}){
 const [viewer,i,ring,id]=row;
 const point=([x,z])=>({x,z}),ps=[];
 const got=emitSector21Front({front:sector21Front(id,i,viewer),a:point(ring[i]),b:point(ring[(i+1)%ring.length]),
  groundAt:(x,z)=>50+(z-ring[i][1])*.04,roofAt:()=>57,sign:sign(ring),...override,emit:(p,c)=>ps.push({p,c})});
 assert.equal(got,ps.length);
 return ps;
}
test('Andreu 4 and 6 keep their sole Atlas context and only exact east rings are selected',()=>{
 for(const [id] of specs){
  const o=city.buildings.find(r=>r.id===id);
  const c=context.buildings.filter(r=>r.id===id);
  assert.equal(c.length,1);
  assert.ok(context.excludedBuildingIds.includes(id));
  assert.deepEqual(c[0].coordinates,o.coordinates);
  assert.deepEqual(c[0].holes,o.holes);
 }
 for(const [v,i,ring,id,key] of fixtures){
  for(let j=0;j<ring.length;j++)
   assert.equal(sector21Front(id,j,v)?.key??null,j===i?key:null);
  assert.equal(sector21Front(id,i,'overview'),null);
  const adjacent=id==='cat-3459225YJ3935G_part2-0'
   ?'cat-3459225YJ3935G_part1-0':'cat-3459604YJ3935G_part5-0';
  assert.equal(sector21Front(adjacent,i,v),null);
 }
});
test('only number 4 gets the balcony and distinct second entrance',()=>{
 for(const row of fixtures){
  const ps=draw(row);
  const fourth=row[4]==='andreu4';
  assert.ok(ps.length>29,JSON.stringify(row.slice(3)));
  assert.equal(ps.filter(p=>p.c==='#74614c').length,fourth?1:0);
  assert.equal(ps.filter(p=>p.c==='#7b664f').length,1);
  assert.equal(ps.filter(p=>p.c==='#5d594f').length,fourth?15:0);
  assert.equal(ps.filter(p=>p.c==='#897962').length,fourth?0:1);
 }
});
test('both elevations stay within their original walls and invalid geometry remains untouched',()=>{
 for(const row of fixtures){
  const [,i,ring]=row,A=ring[i],B=ring[(i+1)%ring.length],dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  for(const {p,c} of draw(row))for(const [x,y,z] of p){
   const f=((x-A[0])*dx+(z-A[1])*dz)/L**2,d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(f>0&&f<1&&y<57&&y>49.65&&d<(row[4]==='andreu4'?.325:.080),{f,y,d,c,id:row[3]});
  }
  assert.deepEqual(draw(row,{sign:-sign(ring)}),[]);
  assert.deepEqual(draw(row,{roofAt:()=>49}),[]);
  assert.deepEqual(draw(row,{groundAt:()=>NaN}),[]);
  assert.deepEqual(draw(row,{b:{x:A[0],z:A[1]}}),[]);
 }
});
