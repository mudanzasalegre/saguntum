import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {project} from '../../dist/js/territory-coordinates.js';
import {giletFront,emitGiletFront} from '../../dist/js/sagunto-gilet-fronts.js';
const get=file=>readDocument(new URL('../../dist/assets/'+file,import.meta.url));
const refs=new Map([['2859510',63],['2859306',83],['2859307',81],['2859308',79],['2859309',77],['2859504',75],['2859505',73]]);
test('exactly one verified street-facing edge for each front and viewer',()=>{
 for(const [viewer,data] of Object.entries({atlas:get('data/cartography.json'),territory:get('territory/b/5_-2.json')})){
  for(const [ref,no] of refs){
   const id='cat-'+ref+'YJ3925H_part'+(no===63?3:2)+'-0',part=data.buildings.find(b=>b.id===id);
   assert.ok(part);
   const p=viewer==='atlas'?part.coordinates.slice(0,-1).map(w=>project(...w)):part.rings[0].map(([x,z])=>({x,z}));
   const sign=Math.sign(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z;},0));
   let targets=0;
   p.forEach((a,i)=>{
    const front=giletFront(id,i,viewer);if(!front)return;
    targets++;assert.equal(front.no,no);
    const b=p[(i+1)%p.length],L=Math.hypot(b.x-a.x,b.z-a.z);
    const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
    assert.ok(no===63?nx>.90:nz<-.84);
    const count=emitGiletFront({front,a,b,sign,roofAt:()=>65,groundAt:()=>58,emit:(points,c)=>{
     assert.equal(points.length,4);assert.match(c,/^#[a-f0-9]{6}$/i);
     for(const [x,y,z] of points){
      assert.ok([x,y,z].every(Number.isFinite));
      assert.ok(y>=57&&y<=65);
      const depth=(x-a.x)*nx+(z-a.z)*nz;
      assert.ok(depth>=.01&&depth<.4);
     }
    }});
    assert.ok(count>=12);
    if([73,75,77,79,83].includes(no))assert.ok(count>=19);
   });
   assert.equal(targets,1);
  }
 }
});
test('retains the rest of the block and rejects invalid roof or wrong orientation',()=>{
 for(let i=0;i<15;i++)for(const id of ['cat-2859510YJ3925H_part2-0','cat-2859504YJ3925H_part4-0']){
  assert.equal(giletFront(id,i),null);
  assert.equal(giletFront(id,i,'territory'),null);
 }
 for(const [sign,roof] of [[-1,65],[1,NaN],[1,57.5]])assert.equal(emitGiletFront({
  front:giletFront('cat-2859309YJ3925H_part2-0',3),
  a:{x:0,z:0},b:{x:9,z:0},sign,roofAt:()=>roof,groundAt:()=>57,emit:()=>assert.fail()
 }),0);
});

test('east frontage has the same composition with either ring winding',()=>{
 const front=giletFront('cat-2859510YJ3925H_part3-0',3);
 const a={x:0,z:0},b={x:0,z:7.3};
 const emit=(a,b,sign)=>{
  const geometry=[];
  const count=emitGiletFront({front,a,b,sign,roofAt:()=>65,groundAt:()=>58,emit:(v,c)=>geometry.push([v,c])});
  return {count,geometry};
 };
 const forward=emit(a,b,1),reverse=emit(b,a,-1);
 assert.ok(forward.count>40);
 assert.deepEqual(forward,reverse);
 assert.equal(emit(a,b,-1).count,0);
});
