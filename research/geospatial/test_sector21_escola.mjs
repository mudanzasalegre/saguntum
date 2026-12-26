import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {escolaFront,emitEscolaFront} from '../../dist/js/sagunto-darrere-escola-fronts.js';

const read=path=>readDocument(new URL('../../dist/assets/'+path,import.meta.url));
const atlas=read('data/cartography.json').buildings,sim=read('territory/b/6_-2.json').buildings;
const rows=[
 ['3457706YJ3935E_part1-0',3,2,4.8,1],
 ['3457705YJ3935E_part3-0',2,8,6,3],
 ['3457704YJ3935E_part3-0',2,1,6.1,5],
 ['3457911YJ3935G_part1-0',0,5,7,4],
];
const ll=([lon,lat])=>({x:(lon+.279)*85700,z:(39.677-lat)*111000});
for(const [part,atlasIndex,simIndex,height,key] of rows)test(`Darrere l’Escola ${key}: documented outside face only`,()=>{
 for(const [viewer,set,edge] of [['atlas',atlas,atlasIndex],['territory',sim,simIndex]]){
  const id='cat-'+part, data=set.find(d=>d.id===id);
  const pts=viewer==='atlas'?data.coordinates.slice(0,-1).map(ll):data.rings[0].map(([x,z])=>({x,z}));
  assert.deepEqual(pts.flatMap((_,i)=>escolaFront(id,i,viewer)?[i]:[]),[edge]);
  const sign=Math.sign(pts.reduce((s,a,i)=>{const b=pts[(i+1)%pts.length];return s+a.x*b.z-b.x*a.z;},0));
  const result=[];
  const opts={front:escolaFront(id,edge,viewer),a:pts[edge],b:pts[(edge+1)%pts.length],sign,groundAt:()=>56,roofAt:()=>56+height,emit:(ps,c)=>result.push({ps,c})};
  assert.ok(emitEscolaFront(opts)>25);
  assert.ok(result.every(({ps})=>ps.flat().every(Number.isFinite)));
  assert.equal(emitEscolaFront({...opts,sign:-sign}),0);
  assert.equal(emitEscolaFront({...opts,roofAt:()=>NaN}),0);
  assert.equal(result.some(({ps})=>ps.length===9),key===4||key===5);
 }
});

test('No. 2 registers the east return, not the unverified south faces or the next property',()=>{
 const id='cat-3457910YJ3935E_part2-0';
 for(const [viewer,set,edges] of [['atlas',atlas,[5]],['territory',sim,[1,2,3]]]){
  const row=set.find(d=>d.id===id);
  const pts=viewer==='atlas'?row.coordinates.slice(0,-1).map(ll):row.rings[0].map(([x,z])=>({x,z}));
  assert.deepEqual(pts.flatMap((_,i)=>escolaFront(id,i,viewer)?[i]:[]),edges);
  const sign=Math.sign(pts.reduce((s,a,i)=>{const b=pts[(i+1)%pts.length];return s+a.x*b.z-b.x*a.z;},0));
  const results=[];
  for(const i of edges){
   const a=pts[i],b=pts[(i+1)%pts.length],out=[];
   const opts={a,b,sign,front:escolaFront(id,i,viewer),groundAt:()=>70,roofAt:()=>79,emit:(ps,c)=>out.push({ps,c})};
   assert.ok(emitEscolaFront(opts)>3);
   assert.equal(emitEscolaFront({...opts,sign:-sign}),0);
   assert.equal(emitEscolaFront({...opts,roofAt:()=>72}),0);
   for(const {ps} of out)for(const [x,y,z] of ps){
    const u=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/((b.x-a.x)**2+(b.z-a.z)**2);
    assert.ok(u>0&&u<1&&y>69.8&&y<79.01);
   }
   results.push(out);
  }
  if(viewer==='atlas'){
   const [a,b]=[pts[5],pts[6]];
   const fit=emitEscolaFront({a,b,sign,front:escolaFront(id,5,viewer),
    groundAt:(x,z)=>z===a.z?74.1821:77.8620,roofAt:()=>82.56615,emit:()=>{}});
   assert.ok(fit>25);
  }
  assert.equal(results.filter(out=>out.some(x=>x.c==='#9b8261')).length,1);
  assert.ok(results.at(-1).some(x=>x.c==='#9b8261'));
  if(viewer==='territory')assert.deepEqual(edges.map(edge=>escolaFront(id,edge,viewer).span),[[0,.4069],[.4069,.59],[.59,1]]);
  for(let i=0;i<20;i++)for(const p of ['cat-3457910YJ3935E_part1-0','cat-3457910YJ3935E_part3-0','cat-3457912YJ3935G_part1-0'])
   assert.equal(escolaFront(p,i,viewer),null);
 }
});
