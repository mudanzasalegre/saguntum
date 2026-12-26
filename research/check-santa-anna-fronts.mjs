import {readDocument} from './site-pack/read.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {santaAnnaFront,emitSantaAnnaFront} from '../dist/js/sagunto-santa-anna.js';
const buildings=readDocument(new URL('../dist/assets/data/cartography.json',import.meta.url)).buildings;
const project=([lon,lat])=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const expected=[['cat-3059414YJ3935G_part2-0',5,'wing'],['cat-3059414YJ3935G_part5-0',3,'church']];
test('only two physically east-facing cadastral edges are overridden',()=>{
 const matched=[];
 for(const p of buildings){
  for(let i=0;i<p.coordinates.length-1;i++){
   const k=santaAnnaFront(p.id,i);
   if(!k)continue;
   matched.push([p.id,i,k]);
   const ring=p.coordinates.slice(0,-1).map(project);
   const area=ring.reduce((s,a,j)=>{const b=ring[(j+1)%ring.length];return s+a.x*b.z-a.z*b.x},0);
   const a=ring[i],b=ring[(i+1)%ring.length];
   assert.ok((b.z-a.z)*Math.sign(area)/Math.hypot(b.x-a.x,b.z-a.z)>.99);
  }
 }
 assert.deepEqual(matched,expected);
});
test('belfry has positive thickness while leaving its lower opening clear',()=>{
 const shapes=[];
 const a={x:0,z:0},b={x:0,z:10};const emit=(poly)=>shapes.push(poly);
 const n=emitSantaAnnaFront({kind:'church',a,b,sign:1,roofY:14,groundAt:()=>0,emit});
 assert.equal(n,shapes.length);
 assert.ok(n>35);
 assert.ok(shapes.every(poly=>poly.flat().every(Number.isFinite)));
 const upper=shapes.filter(poly=>poly.every(([,y])=>y>14.1));
 assert.ok(upper.some(poly=>poly.some(([x])=>x<-.37)&&poly.some(([x])=>x>.18)));
 assert.ok(!upper.some(poly=>poly.some(([,y])=>y<14.4)&&poly.some(([,y])=>y>14.4)&&
   Math.min(...poly.map(p=>p[2]))<1.10&&Math.max(...poly.map(p=>p[2]))>1.10));
});
