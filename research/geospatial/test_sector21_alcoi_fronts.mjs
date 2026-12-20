import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readDocument} from '../site-pack/read.mjs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {alcoi7Front} from '../../dist/js/sagunto-sector21-alcoi7-front.js';
const asset=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const city=asset('data/cartography.json'),context=asset('data/calvario-context.json'),tile=asset('territory/b/6_-2.json');
const a9='cat-3457102YJ3935E_part3-0',a7='cat-3457103YJ3935E_part3-0';
const cases=[[a9,'atlas',1],[a9,'territory',1],[a7,'calvario',1],[a7,'territory',5]];
function ring(id,v){
 if(v==='territory')return tile.buildings.find(r=>r.id===id).rings[0];
 return (v==='calvario'?context:city).buildings.find(r=>r.id===id).coordinates.slice(0,-1).map(([lon,lat])=>[(lon+.2795)*111320*Math.cos(39.67756*Math.PI/180),(39.67756-lat)*111320]);
}
function model(id,v,i,overrides={}){
 const r=ring(id,v),point=([x,z])=>({x,z}),a=r[i],b=r[(i+1)%r.length];
 const sign=Math.sign(r.reduce((s,[x,z],k)=>{const [u,v]=r[(k+1)%r.length];return s+x*v-z*u;},0));
 const out=[],groundAt=(x,z)=>75.6+(z-a[1])*.021+(x-a[0])*.009;
 const n=emitSector21Front({front:sector21Front(id,i,v),a:point(a),b:point(b),sign,roofAt:()=>81,
   groundAt,...overrides,emit:(p,c)=>out.push({p,c})});
 assert.equal(n,out.length);
 return out;
}
test('Alcoi nos. 7 and 9 document distinct exact west-facing edges, without replacing Calvario or Escola neighbors',()=>{
 for(const [id,v,i] of cases){
  const r=ring(id,v);
  assert.deepEqual(r.flatMap((_p,j)=>sector21Front(id,j,v)?[j]:[]),[i]);
 }
 assert.ok(context.excludedBuildingIds.includes(a7));
 assert.equal(context.excludedBuildingIds.includes(a9),false);
 assert.equal(alcoi7Front(a7,1,'atlas'),null);
 for(const id of ['cat-3457102YJ3935E_part1-0','cat-3457102YJ3935E_part2-0','cat-3457103YJ3935E_part2-0']){
  for(const v of ['atlas','calvario','territory'])for(let i=0;i<8;i++)assert.equal(sector21Front(id,i,v),null);
 }
});
test('The number 9 keeps two timber leaves and narrower high apertures; no. 7 has its own railings and stone plinth',()=>{
 for(const [id,v,i] of cases){
  const p=model(id,v,i);
  assert.ok(p.length>70);
  const c=color=>p.filter(x=>x.c===color).length;
  if(id===a9){
   assert.equal(c('#a27e5c'),2);
   assert.equal(c('#88765c'),2);
   assert.equal(c('#5c5044'),0);
  }else{
   assert.equal(c('#a27e5c'),0);
   assert.ok(c('#5c5044')>=40);
   assert.ok(c('#b3a183')>=28);
  }
 }
});
test('No undocumented face, bad surface sample or wrong normal is emitted',()=>{
 for(const [id,v,i] of cases){
  const r=ring(id,v),[a,b]=[r[i],r[(i+1)%r.length]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);
  for(const {p,c} of model(id,v,i))for(const [x,y,z] of p){
   const u=((x-a[0])*dx+(z-a[1])*dz)/L**2,d=Math.abs((x-a[0])*dz-(z-a[1])*dx)/L;
   assert.ok(u>0&&u<1&&y>74.9&&y<81&&d<.13,JSON.stringify({id,v,i,u,y,d,c}));
  }
  for(const change of [{sign:0},{groundAt:()=>NaN},{roofAt:()=>79},{b:{x:a[0],z:a[1]}}])assert.deepEqual(model(id,v,i,change),[]);
 }
});
