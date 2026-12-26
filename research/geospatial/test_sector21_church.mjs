import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {churchFront,emitChurchFront} from '../../dist/js/sagunto-bon-succes-church.js';
const id='cat-3161602YJ3936A_part5-0';
for(const [viewer,file,expected] of [
 ['atlas','data/cartography.json',[0,1,2]],
 ['territory','territory/b/6_-2.json',[7,8,9,10,11]]
])test('Bon Succés: exact south frontage in '+viewer,()=>{
 const f=readDocument(new URL('../../dist/assets/'+file,import.meta.url)).buildings.find(x=>x.id===id);
 const ll=([lon,lat])=>({x:(lon+.2823)*85700,z:(39.681-lat)*111000});
 const p=f.coordinates?f.coordinates.slice(0,-1).map(ll):f.rings[0].map(([x,z])=>({x,z}));
 const sign=Math.sign(p.reduce((a,b,i)=>{const c=p[(i+1)%p.length];return a+b.x*c.z-b.z*c.x;},0));
 assert.deepEqual(p.flatMap((_,i)=>churchFront(id,i,viewer)?[i]:[]),expected);
 const recorded=[];
 for(const i of expected){
  const front=churchFront(id,i,viewer),a=p[i],b=p[(i+1)%p.length];
  const options={front,a,b,sign,roofAt:()=>56,groundAt:()=>40,emit:(ps,c)=>recorded.push({ps,c})};
  const n=emitChurchFront(options);
  assert.ok(n>(front.kind==='bay'?10:2),`${viewer} edge ${i} count ${n}`);
  assert.equal(emitChurchFront({...options,sign:-sign}),0);
  assert.equal(emitChurchFront({...options,roofAt:()=>44}),0);
 }
 assert.equal(recorded.filter(v=>v.ps.length===11).length,8);
 assert.equal(recorded.filter(v=>v.ps.length===20).length,2);
 assert.ok(recorded.every(({ps})=>ps.flat().every(Number.isFinite)));
 assert.equal(churchFront(id.replace('part5','part6'),expected[0],viewer),null);
});
