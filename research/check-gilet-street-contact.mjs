import test from 'node:test';
import assert from 'node:assert/strict';
import {giletContactWeight,drapeGiletContact} from '../dist/js/sagunto-gilet-contact.js';

const anchor={x:0,z:0};
test('level correction is local to the mapped Gilet road and fades to zero',()=>{
 assert.equal(giletContactWeight({id:22922669},0,0,anchor),1);
 assert.ok(Math.abs(giletContactWeight({osmId:'way/22922669:0'},12,0,anchor)-.896)<1e-9);
 assert.equal(giletContactWeight({id:22922669},16,0,anchor),0);
 assert.equal(giletContactWeight({id:1},0,0,anchor),0);
});
test('refinement follows a crease without widening or breaking the road footprint',()=>{
 const terrain=(x,z)=>Math.max(0, .8*(x-z-.27));
 const source=[[0,.12,0],[0,.12,2],[2,.12,0]];
 let area=0,n=0;
 drapeGiletContact(source,terrain,()=>1,(...vertices)=>{
  n++;
  const [a,b,c]=vertices;
  area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))/2;
  for(const [x,y,z] of vertices){
    assert.ok(x>=0&&z>=0&&x+z<=2);
    assert.ok(Math.abs(y-terrain(x,z)-.07)<1e-8);
  }
  const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3,h=(a[1]+b[1]+c[1])/3;
  assert.ok(Math.abs(h-terrain(x,z)-.07)<=.0180001);
 });
 assert.ok(n>1&&n<1024);
 assert.equal(area,2);
});
