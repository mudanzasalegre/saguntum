import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync as read} from 'node:fs';
import {ESCOLA28_UPPER_PART as id,escola28Roof} from '../../dist/js/sagunto-sector21-escola28-roof.js';
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';
import {roofFabric} from '../../dist/js/territory-building-roof.js';

const assets=new URL('../../dist/assets/',import.meta.url);
const atlas=JSON.parse(read(new URL('data/cartography.json',assets))).buildings;
const sim=JSON.parse(read(new URL('territory/b/6_-2.json',assets))).buildings;
const atlasRing=key=>atlas.find(b=>b.id===key).coordinates.slice(0,-1);
const toScene=(lon,lat)=>({x:(lon+.2795)*85680,z:(39.6776-lat)*111100});
const part1='cat-3457102YJ3935E_part1-0',adjacent='cat-3457103YJ3935E_part2-0';
const a=atlasRing(id).map(v=>toScene(...v));
const p=a.map(({x,z})=>[x,z]);
const r=sim.find(b=>b.id===id).rings[0];

test('the two exact native outlines recover the same measured plane, in either winding',()=>{
 for(const [ring,fn] of [[r,null],[p,toScene]])for(const isReversed of [false,true]){
  const reordered=[...ring.slice(2),...ring.slice(0,2)];
  if(isReversed)reordered.reverse();
  const fitted=escola28Roof(id,[reordered],72.8,fn);
  assert.equal(fitted.peak,78.25);
  assert.ok(reordered.every(v=>fitted.at(v)===78.25));
 }
});
test('refuse any change of the identified body, clipping, hole or adverse levels',()=>{
 assert.equal(escola28Roof(part1,[r],72.8),null);
 assert.equal(escola28Roof(adjacent,[r],72.8),null);
 assert.equal(escola28Roof(id,[r,r.slice(0,3)],72.8),null);
 assert.equal(escola28Roof(id,[r.slice(1)],72.8),null);
 const shifted=r.map(([x,z],i)=>[x+(i===0?.04:0),z]);
 assert.equal(escola28Roof(id,[shifted],72.8),null);
 for(const ground of [78,58,NaN])assert.equal(escola28Roof(id,[r],ground),null);
});
test('release from the Atlas mask only the exact observed heritage contact',()=>{
 const n=atlasRing(adjacent).map(v=>toScene(...v));
 assert.equal(isSector21MeasuredContact(id,a,n,toScene),true);
 assert.equal(isSector21MeasuredContact(part1,atlasRing(part1).map(v=>toScene(...v)),n,toScene),true);
 assert.equal(isSector21MeasuredContact(id,a,n.map((v,i)=>({...v,x:v.x+(i===0?.004:0)})),toScene),false);
 assert.equal(isSector21MeasuredContact(id,a.map((v,i)=>({...v,z:v.z+(i===0?.004:0)})),n,toScene),false);
});
test('the plane spans only the original ring, at the same elevation with no invented rim',()=>{
 const plane=escola28Roof(id,[r],72.8);
 const faces=[], mesh=roofFabric({rings:[r],roof:plane.peak,height:6.1,groundHigh:72.8,
  style:{family:1},lid:{r:.74,g:.71},absolutePlane:plane.at,
  face:(xy,ys,kind)=>faces.push({xy,ys,kind})});
 assert.equal(mesh.rim,false);
 assert.equal(mesh.crest,null);
 assert.equal(mesh.deck,78.25);
 let emitted=0;
 for(const f of faces){
  assert.deepEqual(f.ys,[78.25,78.25,78.25]);
  assert.equal(f.kind,4);
  const [[ax,az],[bx,bz],[cx,cz]]=f.xy;
  emitted+=Math.abs((bx-ax)*(cz-az)-(bz-az)*(cx-ax))*.5;
 }
 const sourceArea=Math.abs(r.reduce((s,[x,z],i)=>{
  const [a,b]=r[(i+1)%r.length];return s+x*b-z*a;
 },0))*.5;
 assert.ok(Math.abs(emitted-sourceArea)<1e-8);
});
