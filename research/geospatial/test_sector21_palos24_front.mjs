import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {palos24Front,emitPalos24Front} from '../../dist/js/sagunto-sector21-palos24-front.js';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
const read=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=read('data/cartography.json').buildings,tile=read('territory/b/6_-2.json').buildings;
const id='cat-3162604YJ3936A_part2-0';
function world(v){
 const k=v==='atlas'?1:13,p=v==='atlas'?city.find(r=>r.id===id).coordinates.slice(0,-1).map(([lon,lat])=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320})):
  tile.find(r=>r.id===id).rings[0].map(([x,z])=>({x,z}));
 const a=p[k],b=p[(k+1)%p.length],L=Math.hypot(b.x-a.x,b.z-a.z),tx=(b.x-a.x)/L,tz=(b.z-a.z)/L;
 const sign=Math.sign(p.reduce((s,v,i)=>{const u=p[(i+1)%p.length];return s+v.x*u.z-u.x*v.z},0));
 const depth=(x,z)=>((x-a.x)*tz-(z-a.z)*tx)*sign;
 const along=(x,z)=>((x-a.x)*tx+(z-a.z)*tz)/L;
 return {a,b,L,sign,along,depth,groundAt:(x,z)=>51.1+along(x,z)*.52,roofAt:()=>67.7};
}
test('Only the avenue face on its exact civic part is selected',()=>{
 for(const [v,k] of [['atlas',1],['territory',13]]){
   const f=palos24Front(id,k,v);
   assert.ok(f);
   assert.equal(f,sector21Front(id,k,v));
   assert.deepEqual(Array.from({length:24},(_,i)=>i).filter(i=>palos24Front(id,i,v)),[k]);
   assert.equal(palos24Front('cat-3162604YJ3936A_part1-0',k,v),null);
   assert.equal(palos24Front('cat-3162907YJ3936A_part2-0',k,v),null);
   assert.equal(palos24Front(id,k,'berenguer'),null);
 }
});
test('Stone skin, actual curved projection, and recessed glazing remain edge- and roof-bounded',()=>{
 for(const [v,k] of [['atlas',1],['territory',13]]){
   const f=world(v),front=palos24Front(id,k,v),polys=[];
   assert.ok(emitSector21Front({...f,front,emit:(p,c)=>polys.push({p,c})})>700);
   const max=f.roofAt(),recessed=polys.filter(o=>o.c==='#667474');
   assert.ok(recessed.length>=35);
   for(const {p,c} of polys){
    assert.equal(p.length,4);assert.match(c,/^#[a-f0-9]{6}$/);
    for(const [x,y,z] of p){
      const u=f.along(x,z),d=f.depth(x,z);
      assert.ok(u>.0005&&u<.9995,[v,c,u]);
      assert.ok(d>.020&&d<1.53,[v,c,d]);
      assert.ok(y>=f.groundAt(x,z)-.10&&y<max,[v,c,y]);
    }
   }
   const plinth=polys.filter(o=>o.c==='#9b968b');
   assert.equal(plinth.length,2);
   for(const {p} of plinth){
     const u=p.map(([x,_,z])=>f.along(x,z));
     assert.ok(Math.max(...u)<.435||Math.min(...u)>.565);
   }
   for(const {p} of recessed)assert.ok(p.every(([x,y,z])=>Math.abs(f.depth(x,z)-.049)<1e-8));
   const projecting=polys.flatMap(o=>o.p.filter(([x,y,z])=>f.depth(x,z)>1.05).map(p=>p[1]));
   assert.ok(projecting.some(y=>y>58&&y<61));
   assert.ok(projecting.some(y=>y>62&&y<65));
   assert.ok(!projecting.some(y=>y>61&&y<62));
 }
});
test('Altered normals, width, or invalid topography retain the ordinary exterior',()=>{
 const f=world('territory'),front=palos24Front(id,13,'territory');
 for(const extra of [{sign:-f.sign},{b:f.a},{roofAt:()=>62},{roofAt:()=>NaN},{groundAt:()=>60},{groundAt:(x,z)=>48+4*f.along(x,z)}]){
  assert.equal(emitPalos24Front({...f,front,...extra,emit:()=>assert.fail('wrong front')}),0);
 }
});
