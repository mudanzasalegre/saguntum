import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {escolaFront,emitEscolaFront} from '../../dist/js/sagunto-darrere-escola-fronts.js';

const read=path=>JSON.parse(readFileSync(new URL('../../dist/assets/'+path,import.meta.url)));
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
test('No blanket treatment of Darrere l’Escola 2',()=>{
 for(const viewer of ['atlas','territory'])for(let i=0;i<20;i++)for(const p of [1,2,3])
  assert.equal(escolaFront(`cat-3457910YJ3935E_part${p}-0`,i,viewer),null);
});
