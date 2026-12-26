import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {sector21Front,emitSector21Front}=await import('../../dist/js/sagunto-sector21-fronts.js');
const {project}=await import('../../dist/js/territory-coordinates.js');
const read=f=>readDocument(new URL('../../dist/assets/'+f,import.meta.url));
const part='cat-3261601YJ3936A_part5-0';
const a=read('data/cartography.json').buildings.find(x=>x.id===part);
const t=read('territory/b/6_-2.json').buildings.find(x=>x.id===part);
const open=r=>r[0].every((v,i)=>v===r.at(-1)[i])?r.slice(0,-1):r;
const data={atlas:{n:3,p:open(a.coordinates).map(ll=>project(...ll))},
            territory:{n:2,p:open(t.rings[0]).map(([x,z])=>({x,z}))}};
function geometry(viewer,fix={}){
 const {n,p}=data[viewer];const l=p.length;
 const sign=Math.sign(p.reduce((s,u,i)=>{const v=p[(i+1)%l];return s+u.x*v.z-u.z*v.x;},0));
 const out=[];
 const count=emitSector21Front({front:sector21Front(part,n,viewer),a:p[n],b:p[(n+1)%l],sign,
  roofAt:()=>56.4,groundAt:()=>48.2,emit:(p,c)=>out.push([p,c]),...fix});
 return {count,out};
}
test('Public pool decoration binds the exact northern face only',()=>{
 for(const [v,{n,p}] of Object.entries(data)){
  for(let i=0;i<p.length;i++)assert.equal(Boolean(sector21Front(part,i,v)),i===n);
  assert.equal(sector21Front('cat-3261601YJ3936A_part3-0',n,v),null);
  assert.equal(sector21Front(part,n,'overview'),null);
  assert.equal(geometry(v,{roofAt:()=>56.4,groundAt:()=>42}).count,0);
  assert.equal(geometry(v,{roofAt:()=>NaN}).count,0);
  assert.equal(geometry(v,{sign:0}).count,0);
  assert.equal(geometry(v,{a:p[n],b:p[(n+2)%p.length]}).count,0);
 }
});
test('Five window bands and stone/metal layers stay inside the sampled wall elevation',()=>{
 for(const v of Object.keys(data)){
  const {count,out}=geometry(v);assert.equal(count,out.length);
  assert.ok(count>400&&count<520,count);
  const pts=out.flatMap(([p])=>p);
  assert.ok(pts.flat().every(Number.isFinite));
  assert.ok(pts.every(p=>p[1]>=48.13999&&p[1]<56.4));
  const select=c=>out.filter(([,tint])=>tint===c);
  assert.equal(select('#55584a').length,5);
  assert.equal(select('#a6a99a').length,5);
  assert.equal(['#a05b5d','#995658','#a96160'].reduce((s,c)=>s+select(c).length,0),101);
  assert.ok(select('#766e63').every(([p])=>Math.max(...p.map(v=>v[1]))<49.3));
  assert.ok(select('#824448').every(([p])=>Math.min(...p.map(v=>v[1]))>54.8));
 }
});
