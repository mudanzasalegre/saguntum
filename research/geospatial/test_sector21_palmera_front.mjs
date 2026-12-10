import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sector21Front,emitSector21Front} from '../../dist/js/sagunto-sector21-fronts.js';
import {PALMERA_END_PART} from '../../dist/js/sagunto-sector21-palmera-front.js';

const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const ring=tile.buildings.find(b=>b.id===PALMERA_END_PART).rings[0];
const sign=Math.sign(ring.reduce((s,[x,z],i)=>{
 const [u,v]=ring[(i+1)%ring.length];return s+x*v-z*u;
},0));
const a=([x,z])=>({x,z});
const draw=(viewer,idx,aa,bb,sgn,y=52)=> {
 const polygons=[];
 const count=emitSector21Front({front:sector21Front(PALMERA_END_PART,idx,viewer),a:a(aa),b:a(bb),sign:sgn,
 groundAt:()=>y,roofAt:()=>62,emit:(p,c)=>polygons.push({p,c})});
 assert.equal(count,polygons.length);
 return polygons;
};
test('Palmera front selects only the two actual near-mesh edges and one Atlas edge',()=>{
 assert.deepEqual(ring.flatMap((_,i)=>sector21Front(PALMERA_END_PART,i,'territory')?[i]:[]),[5,6]);
 assert.equal(sector21Front(PALMERA_END_PART,7)?.key,'palmeraEnd');
 assert.equal(sector21Front(PALMERA_END_PART,8),null);
 for(const id of ['cat-3459234YJ3935G_part3-0','cat-3459227YJ3935G_part1-0','cat-3459230YJ3935G_part1-0','733325336']){
  for(const viewer of ['atlas','territory'])for(const i of [5,6,7])assert.equal(sector21Front(id,i,viewer),null);
 }
});
test('Palmera geometry remains between the end-wall wings and does not go through the party wall',()=>{
 const first=draw('territory',5,ring[5],ring[6],sign),second=draw('territory',6,ring[6],ring[7],sign);
 const atlas=draw('atlas',7,[3319.774,-747.972],[3324.14,-747.249],1);
 for(const xs of [first,second,atlas]){
  assert.ok(xs.length>60);
  assert.ok(xs.flatMap(x=>x.p).every(([x,y,z])=>[x,y,z].every(Number.isFinite)&&x>3321.44&&x<3324.17&&y>=51.85&&y<=57.151&&z< -747.18&&z> -747.80));
 }
 for(const [a,b] of [[first,second]]){
  assert.ok(a.flatMap(x=>x.p).some(([x])=>Math.abs(x-3323)<.016));
  assert.ok(b.flatMap(x=>x.p).some(([x])=>Math.abs(x-3323)<.016));
 }
 assert.ok(first.some(x=>x.c==='#473a30')&&second.some(x=>x.c==='#473a30'));
});
test('Palmera rejects a too short edge, a backward normal and a missing wall height',()=>{
 assert.deepEqual(draw('territory',5,[0,0],[.5,0],sign),[]);
 assert.deepEqual(draw('territory',5,ring[5],ring[6],-sign),[]);
 assert.deepEqual(draw('territory',5,ring[5],ring[6],sign,60),[]);
});
