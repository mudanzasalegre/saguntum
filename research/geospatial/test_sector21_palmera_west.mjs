import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {PALMERA_WEST_PART} from '../../dist/js/sagunto-sector21-palmera-west.js';

const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===PALMERA_WEST_PART).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(viewer,aa,bb,sgn,g=()=>52,r=()=>60)=>{
 const polygons=[];
 const count=emitSector21Front({front:sector21Front(PALMERA_WEST_PART,3,viewer),
  a:a(aa),b:a(bb),sign:sgn,groundAt:g,roofAt:r,emit:(p,c)=>polygons.push({p,c})});
 assert.equal(count,polygons.length);
 return polygons;
};
test('only the exposed Palmera west face is replaced, not the party wall or cul-de-sac end',()=>{
 for(const viewer of ['atlas','territory']){
  assert.equal(sector21Front(PALMERA_WEST_PART,3,viewer)?.key,'palmeraWest');
  for(const i of [0,1,2,4,5,6,7])assert.equal(sector21Front(PALMERA_WEST_PART,i,viewer),null);
  for(const id of ['cat-3459219YJ3935G_part3-0','cat-3459220YJ3935G_part2-0','cat-3459221YJ3935G_part1-0']){
   for(const i of [0,1,2,3,6,10])assert.notEqual(sector21Front(id,i,viewer)?.key,'palmeraWest');
  }
 }
 assert.equal(sector21Front(PALMERA_WEST_PART,3,'overview'),null);
});
test('same conservative measured-GIS face and opening sequence in both visors',()=>{
 for(const [name,A,B,S] of [
  ['territory',ring[3],ring[0],sign],
  ['atlas',[3323.577,-761.565],[3322.522,-754.466],1]
 ]){
  const g=(_x,z)=>52+(z+758)*.048;
  const r=(_x,z)=>60+(z+758)*.038;
  const pp=draw(name,A,B,S,g,r);
  assert.ok(pp.length>100);
  const a=A[1]>B[1]?A:B,b=a===A?B:A,dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  const local=([x,y,z])=>{const X=x-a[0],Z=z-a[1];return [(X*dx+Z*dz)/(l*l),(-X*dz+Z*dx)/l,y];};
  for(const {p} of pp)for(const point of p){
   const [u,d,h]=local(point);
   assert.ok(u>0&&u<1&&d>.023&&d<.100,[name,u,d]);
   const zz=a[1]+u*dz;
   assert.ok(h>=g(0,zz)-.221&&h<r(0,zz),[name,h]);
  }
  const spans=c=>pp.find(p=>p.c===c).p.map(local).map(a=>a[0]);
  assert.ok(Math.max(...spans('#767569'))<Math.min(...spans('#46433a')));
  const keys=['#46443f','#6d6c61','#c5bdac','#514e45'];
  assert.ok(keys.every(c=>pp.some(p=>p.c===c)));
 }
});
test('wrong face, reversed normal, missing data or low eaves leave original generation alone',()=>{
 assert.deepEqual(draw('territory',ring[3],ring[0],-sign),[]);
 assert.deepEqual(draw('territory',[0,0],[0,2],sign),[]);
 assert.deepEqual(draw('territory',[0,0],[0,7.18],sign),[]);
 assert.deepEqual(draw('territory',ring[3],ring[0],sign,()=>NaN),[]);
 assert.deepEqual(draw('territory',ring[3],ring[0],sign,()=>52,()=>55),[]);
});
