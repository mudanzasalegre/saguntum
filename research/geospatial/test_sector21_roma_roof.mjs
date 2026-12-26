import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {ShapeUtils,Vector2} from '../../dist/assets/vendor/three.core.js';
import {project} from '../../dist/js/territory-coordinates.js';
import {ROMA_ROOF_PARTS,romaRoof} from '../../dist/js/sagunto-sector21-roma-roof.js';
const get=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const sim=new Map(get('territory/b/6_-2.json').buildings.map(b=>[b.id,b.rings[0]]));
const atlas=new Map(get('data/cartography.json').buildings.filter(b=>ROMA_ROOF_PARTS.includes(b.id)).map(b=>[b.id,b.coordinates.slice(0,-1).map(ll=>{
 const {x,z}=project(...ll);return [x,z];
})]));
const area=poly=>{
 const [x0,z0]=poly[0];return .5*Math.abs(poly.reduce((s,[x,z],i)=>{
  const [u,v]=poly[(i+1)%poly.length];return s+(x-x0)*(v-z0)-(u-x0)*(z-z0);
 },0));
};
test('Five exact cadastral parts match both render rings; the courtyards, adjacent roofs, and mismatched versions are not guessed',()=>{
 assert.equal(ROMA_ROOF_PARTS.length,5);
 for(const id of ROMA_ROOF_PARTS)for(const r of [sim.get(id),atlas.get(id)]){
  assert.ok(romaRoof(id,[r],48,65),id);
  assert.equal(romaRoof(id,[r,r.slice(0,4)],48,65),null);
  assert.equal(romaRoof(id,[r],75,65),null);
  assert.equal(romaRoof(id,[r],48,69),null);
  assert.equal(romaRoof(id,[r.map(([x,z])=>[x-.31,z])],48,65),null);
  assert.equal(romaRoof(id,[r],48,65,()=>({x:NaN,z:0})),null);
 }
 const leave='cat-3261201YJ3936A_part7-0';
 assert.equal(romaRoof(leave,[sim.get(leave)],48,65),null);
});
test('Measured planes tile the exact original exterior in both engines, without bridging the U courtyard',()=>{
 for(const id of ROMA_ROOF_PARTS)for(const r of [sim.get(id),atlas.get(id)]){
  const q=romaRoof(id,[r],48,65);assert.ok(q,id);
  const tris=ShapeUtils.triangulateShape(r.map(x=>new Vector2(...x)),[]).map(t=>t.map(i=>r[i]));
  let sum=0,count=0;
  q.emit(tris,(p,h,kind)=>{
   assert.equal(kind,'tile');sum+=area(p);count++;
   assert.ok(h.every(y=>Number.isFinite(y)&&y>=63&&y<67));
   const mid=p.reduce(([x,z],[a,b])=>[x+a/p.length,z+b/p.length],[0,0]);
   assert.ok(Math.abs(q.at(mid)-h.reduce((a,b)=>a+b,0)/h.length)<1e-5);
   if(id.startsWith('cat-3161601'))assert.ok(!(mid[0]>3075&&mid[0]<3085&&mid[1]>-963&&mid[1]<-948),'courtyard covered');
  });
  assert.ok(count>3&&Math.abs(sum-area(r))<1e-5,[id,sum,area(r)]);
 }
});
test('The three U ridges and four parallel gables increase from their eaves without a fictitious level change',()=>{
 const id=ROMA_ROOF_PARTS[0], q=romaRoof(id,[sim.get(id)],48,64);
 assert.ok(q.at([3080,-969.78])-q.at([3080,-973])>1.0);
 assert.ok(q.at([3091,-953])-q.at([3095,-953])>1);
 assert.ok(q.at([3069.1,-957])-q.at([3066,-957])>.85);
 for(const [id,p,q] of [
  ['cat-3261201YJ3936A_part1-0',[3109.8,-930],[3104.8,-930]],
  ['cat-3261201YJ3936A_part5-0',[3130.75,-949],[3134.7,-949]],
  ['cat-3261201YJ3936A_part6-0',[3130,-930],[3133.6,-930]],
  ['cat-3261201YJ3936A_part9-0',[3110,-952],[3106,-952]],
 ]){
  const a=romaRoof(id,[atlas.get(id)],48,65),b=romaRoof(id,[sim.get(id)],48,66);
  assert.ok(a.at(p)-a.at(q)>.50);assert.equal(a.at(p),b.at(p));
  const cuts=a.cuts(p,q);
  assert.ok(cuts.length<=1&&cuts.every(t=>t>0&&t<1));
 }
});

import {isRomaAtlasParentRoof,remainingRomaAtlasRoof,ROMA_ATLAS_PARENT_CHILDREN} from '../../dist/js/sagunto-sector21-roma-parent-roof.js';
test('The legacy Atlas sheet is clipped only after the four overlaps render, retaining the rest of the parent',()=>{
 const parent=get('data/cartography.json').buildings.find(b=>b.id==='845525957');
 assert.ok(isRomaAtlasParentRoof(parent));
 assert.equal(remainingRomaAtlasRoof(parent,new Set(ROMA_ATLAS_PARENT_CHILDREN.slice(1))),null);
 assert.equal(remainingRomaAtlasRoof({...parent,surfaceHeightEstimate:18},new Set(ROMA_ATLAS_PARENT_CHILDREN)),null);
 const sloped=new Set(ROMA_ATLAS_PARENT_CHILDREN);
 const m=ring=>ring.slice(0,-1).map(ll=>{const {x,z}=project(...ll);return [x,z];});
 const fragments=remainingRomaAtlasRoof(parent,sloped);assert.ok(fragments.length);
 const old=area(m(parent.coordinates));
 const kept=fragments.reduce((sum,[outer,...holes])=>sum+area(m(outer))-holes.reduce((v,r)=>v+area(m(r)),0),0);
 assert.ok(old>2039&&old<2042&&kept>1518&&kept<1522,[old,kept]);
 fragments[0][0][0][0]=42;
 assert.notEqual(remainingRomaAtlasRoof(parent,sloped)[0][0][0][0],42);
});
