import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {ShapeUtils,Vector2} from '../../dist/assets/vendor/three.core.js';
import {project} from '../../dist/js/territory-coordinates.js';
import {PALOS24_PART,palos24Roof} from '../../dist/js/sagunto-sector21-palos24-roof.js';
const read=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const sim=read('territory/b/6_-2.json').buildings.find(b=>b.id===PALOS24_PART).rings[0];
const atlas=read('data/cartography.json').buildings.find(b=>b.id===PALOS24_PART).coordinates.slice(0,-1).map(ll=>{
 const {x,z}=project(...ll);return [x,z];
});
const area=p=>Math.abs(p.reduce((a,[x,z],i)=>{
 const [u,v]=p[(i+1)%p.length]; return a+(x-p[0][0])*(v-p[0][1])-(u-p[0][0])*(z-p[0][1]);
},0))*.5;
function pieces(r,stock,deck=stock){
 const q=palos24Roof(PALOS24_PART,[r],48,stock,undefined,deck);
 assert.ok(q);
 const tris=ShapeUtils.triangulateShape(r.map(x=>new Vector2(...x)),[]).map(t=>t.map(i=>r[i]));
 const parts=[];
 q.emit(tris,(p,h,kind)=>parts.push({p,h,kind}));
 return {q,parts};
}
test('Both source rings match; other buildings, shifted polygon, or unsuitable heights stay on native roofing',()=>{
 for(const r of [sim,atlas]){
  assert.ok(palos24Roof(PALOS24_PART,[r],48,65));
  assert.equal(palos24Roof('cat-3162604YJ3936A_part3-0',[r],48,65),null);
  assert.equal(palos24Roof(PALOS24_PART,[r],48,67),null);
  assert.equal(palos24Roof(PALOS24_PART,[r],85,65),null);
  assert.equal(palos24Roof(PALOS24_PART,[r.map(([x,z])=>[x+.2,z])],48,65),null);
  assert.equal(palos24Roof(PALOS24_PART,[r,r.slice(0,4)],48,65),null);
 }
});
test('Three sloping planes and the retained rear tile the exact original ring',()=>{
 for(const [r,stock] of [[sim,65],[atlas,64]]){
  const deck=stock===64?64.08:64.66;
  const {q,parts}=pieces(r,stock,deck);
  const sum=parts.reduce((s,p)=>s+area(p.p),0);
  assert.ok(Math.abs(sum-area(r))<1e-6,[sum,area(r)]);
  const kinds={};
  for(const {p,h,kind} of parts){
   kinds[kind]=(kinds[kind]??0)+area(p);
   assert.ok(h.every(y=>Number.isFinite(y)&&y>=64&&y<66.6));
   if(kind==='rear')assert.ok(h.every(y=>y===deck));
   else if(kind!=='step')assert.ok(h.every((y,i)=>Math.abs(y-q.front(p[i]))<1e-7));
  }
  for(const kind of ['rear','slope','east','west'])assert.ok(kinds[kind]>14,[kind,kinds]);
  assert.ok(parts.some(p=>p.kind==='step'));
 }
});
test('Measured fall and hips agree at the two render projections while the rear remains stock',()=>{
 const {q:a}=pieces(atlas,64),{q:b}=pieces(sim,65);
 for(const [x,z] of [[3080,-992],[3070,-993],[3094,-992],[3087,-994.6]]){
  assert.ok(a.inside([x,z])&&b.inside([x,z]));
  assert.equal(a.at([x,z]),b.at([x,z]));
 }
 assert.ok(a.at([3080,-994.7])-a.at([3080,-989.7])>.92);
 assert.ok(a.at([3093,-993])>a.at([3095,-993])+.32);
 assert.ok(a.at([3070,-993])>a.at([3067,-993])+.42);
 assert.equal(a.at([3082,-998]),64);
 assert.equal(b.at([3082,-998]),65);
 const cuts=a.cuts([3066,-995],[3096,-995]);
 assert.ok(cuts.length>2&&cuts.every((x,i)=>x>0&&x<1&&(!i||x>cuts[i-1])));
});
