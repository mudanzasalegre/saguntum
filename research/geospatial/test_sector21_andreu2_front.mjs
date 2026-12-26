import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {ANDREU2} from '../../dist/js/sagunto-sector21-andreu2-front.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';

const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const context=asset('data/plaza-mayor-context.json');
const city=asset('data/cartography.json');
const tile=asset('territory/b/6_-2.json');
const ring=tile.buildings.find(b=>b.id===ANDREU2).rings[0];
const parts=context.buildings.filter(b=>b.id===ANDREU2);
const xy=parts[0].coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
const sign=r=>Math.sign(r.reduce((s,[x,z],i)=>{const [u,v]=r[(i+1)%r.length];return s+x*v-z*u;},0));
const fixtures=[['atlas',5,xy[5],xy[0],sign(xy)],['territory',0,ring[0],ring[1],sign(ring)]];
function draw([viewer,i,A,B,s],groundAt=()=>51.5,roofAt=()=>58.30){
 const ps=[];
 const count=emitSector21Front({front:sector21Front(ANDREU2,i,viewer),a:{x:A[0],z:A[1]},b:{x:B[0],z:B[1]},sign:s,groundAt,roofAt,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
}

test('the exact east facade keeps the existing Plaça Major context as sole Atlas owner',()=>{
 assert.equal(parts.length,1);
 assert.ok(context.excludedBuildingIds.includes(ANDREU2));
 const original=city.buildings.find(b=>b.id===ANDREU2);
 for(const k of ['coordinates','holes','levels','surfaceHeightEstimate']) assert.deepEqual(parts[0][k],original[k]);
 for(const [v,i] of fixtures){
  const n=v==='atlas'?xy.length:ring.length;
  for(let j=0;j<n;j++){
   assert.equal(sector21Front(ANDREU2,j,v)?.key??null,j===i?'andreu2':null);
   assert.notEqual(sector21Front('cat-3459223YJ3935G_part1-0',j,v)?.key,'andreu2');
   assert.notEqual(sector21Front('cat-3459225YJ3935G_part2-0',j,v)?.key,'andreu2');
  }
 }
 assert.equal(sector21Front(ANDREU2,0,'overview'),null);
});

test('one flat front with two separate asymmetric grilles, a central narrow door and three upper recesses',()=>{
 for(const r of fixtures){
  const ps=draw(r);
  assert.ok(ps.length>78&&ps.length<130,ps.length);
  assert.equal(ps.filter(p=>p.c==='#625f55').length,16);
  assert.equal(ps.filter(p=>p.c==='#574d40').length,1);
  assert.equal(ps.filter(p=>p.c==='#877b69').length,3);
  const mid=p=>p.reduce((s,v)=>s+v[2],0)/p.length;
  const zs=ps.filter(p=>p.c==='#625f55').map(p=>mid(p.p));
  const door=mid(ps.find(p=>p.c==='#574d40').p);
  assert.equal(zs.filter(z=>z>door).length,6);
  assert.equal(zs.filter(z=>z<door).length,10);
 }
});

test('the documented planes stay inside both true edges and below their original eaves',()=>{
 for(const r of fixtures){
  const [, ,A,B]=r,dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz);
  const ground=(x,z)=>51.5+(z-A[1])*.04,roof=()=>58.3;
  for(const {p,c} of draw(r,ground,roof))for(const [x,y,z] of p){
   const u=((x-A[0])*dx+(z-A[1])*dz)/L**2;
   const d=((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(u>0&&u<1&&y>=ground(x,z)-.13&&y<roof()&&Math.abs(d)<.09,{u,d,y,c});
  }
 }
});

test('no geometry attaches to an invalid edge or missing, inverted or implausible base',()=>{
 for(const [v,i,a,b,s] of fixtures){
  assert.deepEqual(draw([v,i,a,b,-s]),[]);
  assert.deepEqual(draw([v,i,a,a,s]),[]);
  assert.deepEqual(draw([v,i,a,[NaN,0],s]),[]);
  assert.deepEqual(draw([v,i,a,b,s],()=>NaN),[]);
  assert.deepEqual(draw([v,i,a,b,s],()=>53),[]);
 }
});
