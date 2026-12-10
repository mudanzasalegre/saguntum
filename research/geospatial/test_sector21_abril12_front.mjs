import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL12} from '../../dist/js/sagunto-sector21-abril12-front.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===ABRIL12).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(v,i,A,B,S,H=()=>52,R=()=>64)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(ABRIL12,i,v),a:a(A),b:a(B),sign:S,
  groundAt:H,roofAt:R,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
const atlas=[[3333.010562,-790.195046],[3314.638968,-793.837579]];
const edges=[1,0,8,7];
test('Abril 12 is one facade in the Atlas and one with exactly four pieces in the Simulator',()=>{
 assert.equal(sector21Front(ABRIL12,0)?.key,'abril12');
 for(const i of [1,2,3,4,5,6,7,8])assert.equal(sector21Front(ABRIL12,i),null);
 for(const i of [2,3,4,5,6])assert.equal(sector21Front(ABRIL12,i,'territory'),null);
 for(const id of ['cat-3460818YJ3936A_part2-0','cat-3460801YJ3936A_part2-0']) for(const i of edges)
  assert.notEqual(sector21Front(id,i,'territory')?.key,'abril12');
 for(const v of ['foo','overview'])assert.equal(sector21Front(ABRIL12,0,v),null);
 const parts=edges.map(i=>sector21Front(ABRIL12,i,'territory'));
 assert.ok(parts.every(s=>s.key==='abril12'));
 for(let i=1;i<parts.length;i++)assert.equal(parts[i-1].right,parts[i].left);
});
test('joinery, grille and balcony tiles stay clipped to the original front',()=>{
 const rows=[['atlas',0,...atlas,1],...edges.map(i=>['territory',i,ring[i],ring[(i+1)%ring.length],sign])];
 for(const [v,i,A,B,S] of rows){
  const pp=draw(v,i,A,B,S);
  assert.ok(pp.length>5);
  const pts=pp.flatMap(({p})=>p);const l=Math.hypot(B[0]-A[0],B[1]-A[1]);
  for(const [x,y,z] of pts){
   const u=((x-A[0])*(B[0]-A[0])+(z-A[1])*(B[1]-A[1]))/l**2;
   const d=Math.abs((x-A[0])*(B[1]-A[1])-(z-A[1])*(B[0]-A[0]))/l;
   assert.ok(u>0&&u<1&&y>=51.87&&y<64&&d<.402);
  }
  assert.ok(pts.every(p=>p.every(Number.isFinite)));
  if(v==='atlas'||i===7){
   assert.equal(pp.filter(p=>p.c==='#64492f').length,2);
   assert.equal(pp.filter(p=>p.c==='#4b4337').length,1);
   assert.equal(pp.filter(p=>p.c==='#b19273').length,3);
  }
 }
});
test('unexpected wall orientation, height, length or nonfinite ground are left unchanged',()=>{
 assert.deepEqual(draw('territory',7,ring[7],ring[8],-sign),[]);
 assert.deepEqual(draw('territory',7,[0,0],[1,1],sign),[]);
 assert.deepEqual(draw('territory',7,ring[7],ring[8],sign,()=>59,()=>65),[]);
 assert.deepEqual(draw('territory',7,ring[7],ring[8],sign,()=>NaN,()=>65),[]);
});
