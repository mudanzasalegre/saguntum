import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {ABRIL9} from '../../dist/js/sagunto-sector21-abril9-front.js';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===ABRIL9).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=([viewer,i,A,B,S],groundAt=()=>52,roofAt=()=>62)=>{
 const ps=[];
 const count=emitSector21Front({front:sector21Front(ABRIL9,i,viewer),a:a(A),b:a(B),sign:S,groundAt,roofAt,emit:(p,c)=>ps.push({p,c})});
 assert.equal(count,ps.length);
 return ps;
};
const ar=[
 ['atlas',1,[3331.332034,-769.966610],[3334.076265,-779.971964],1],
 ['atlas',2,[3334.076265,-779.971964],[3348.137843,-779.165318],1],
 ...[4,5,6].map(i=>['territory',i,ring[i],ring[i+1],sign])
];
test('Abril 9 only selects the north front and west return of the exact part',()=>{
 assert.equal(sector21Front(ABRIL9,1)?.key,'abril9Return');
 assert.equal(sector21Front(ABRIL9,2)?.key,'abril9North');
 assert.equal(sector21Front(ABRIL9,6,'territory')?.key,'abril9Return');
 assert.equal(sector21Front(ABRIL9,4,'territory')?.key,'abril9North');
 assert.equal(sector21Front(ABRIL9,5,'territory')?.key,'abril9North');
 assert.equal(sector21Front(ABRIL9,4,'territory').u0,sector21Front(ABRIL9,5,'territory').u1);
 for(const i of [0,3,4,5])assert.equal(sector21Front(ABRIL9,i,'atlas'),null);
 for(const i of [0,1,2,3,7,8])assert.equal(sector21Front(ABRIL9,i,'territory'),null);
 assert.equal(sector21Front(ABRIL9,4,'overview'),null);
 for(const id of [ABRIL9.replace('part2','part1'),'cat-3459222YJ3935G_part1-0'])
  for(const [v,i] of ar)assert.ok(!sector21Front(id,i,v)?.key.startsWith('abril9'));
});
test('north front and west masonry stay within their original edges and vertical bounds',()=>{
 for(const row of ar){
  const [v,i,A,B]=row,dx=B[0]-A[0],dz=B[1]-A[1],L=Math.hypot(dx,dz),ps=draw(row);
  assert.ok(ps.length>200,{v,i,polygons:ps.length});
  const west=(v==='atlas'?i===1:i===6);
  for(const {p,c} of ps)for(const [x,y,z] of p){
   const u=((x-A[0])*dx+(z-A[1])*dz)/L**2;
   const d=Math.abs((x-A[0])*dz-(z-A[1])*dx)/L;
   assert.ok(u>0&&u<1&&y>=51.889&&y<62&&d<(west?.078:.433),{v,i,u,d,y,c});
  }
  assert.equal(ps.filter(p=>p.c==='#765639').length,west||i===5?0:21);
  assert.equal(ps.some(p=>p.c==='#887b69'),west);
  assert.equal(ps.some(p=>p.c==='#a38a73'),!west&&i!==5);
  assert.equal(ps.some(p=>p.c==='#ac8a69'),!west);
 }
});
test('invalid length, reversed normal, nonfinite ground and loss of usable height are left alone',()=>{
 for(const [v,i,A,B,S] of ar){
  assert.deepEqual(draw([v,i,A,B,-S]),[]);
  assert.deepEqual(draw([v,i,A,A,S]),[]);
  assert.deepEqual(draw([v,i,A,B,S],()=>NaN),[]);
  assert.deepEqual(draw([v,i,A,B,S],()=>58),[]);
 }
});

test('the Atlas keeps the registered context footprint as sole owner',()=>{
 const context=JSON.parse(readFileSync(new URL('../../dist/assets/data/plaza-mayor-context.json',import.meta.url)));
 const base=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
 const local=context.buildings.filter(b=>b.id===ABRIL9),original=base.buildings.find(b=>b.id===ABRIL9);
 assert.equal(local.length,1);
 assert.ok(context.excludedBuildingIds.includes(ABRIL9));
 assert.deepEqual(local[0].coordinates,original.coordinates);
 assert.deepEqual(local[0].holes,original.holes);
 assert.equal(local[0].surfaceHeightEstimate,original.surfaceHeightEstimate);
 const xy=local[0].coordinates.map(([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320]);
 const s=Math.sign(xy.slice(0,-1).reduce((s,[x,z],i)=>{const [u,v]=xy[i+1];return s+x*v-z*u;},0));
 for(const i of [1,2])assert.ok(draw(['atlas',i,xy[i],xy[i+1],s]).length>200);

});
