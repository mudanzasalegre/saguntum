import test from 'node:test';
import assert from 'node:assert/strict';
import {giletContactWeight,drapeGiletContact,giletJunctionWeight,drapeGiletJunction} from '../dist/js/sagunto-gilet-contact.js';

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

test('junction repair affects only the two adjoining ways and fades locally',()=>{
 for(const id of ['162957593','163061732']){
  assert.equal(giletJunctionWeight({id},0,0,anchor),1);
  assert.ok(giletJunctionWeight({osmId:'way/'+id+':0'},6,0,anchor)>0);
  assert.equal(giletJunctionWeight({id},8,0,anchor),0);
 }
 for(const id of ['22922669','733182269','1421545163','163061722'])
  assert.equal(giletJunctionWeight({id},0,0,anchor),0);
});

test('junction lifts the submerged pavement but preserves the raised edge and its plan area',()=>{
 const source=[[0,.2,0],[0,.2,2],[2,.2,0]];
 const terrain=(x,z)=>.4*x-.08*z;
 let area=0,above=0,lifted=0;
 drapeGiletJunction(source,terrain,()=>1,(...v)=>{
  area+=Math.abs((v[1][0]-v[0][0])*(v[2][2]-v[0][2])-(v[1][2]-v[0][2])*(v[2][0]-v[0][0]))/2;
  for(const [x,y,z] of v){
   assert.ok(x>=0&&z>=0&&x+z<=2);
   assert.ok(Math.abs(y-Math.max(.2,terrain(x,z)+.07))<1e-8);
   if(y>.2001)lifted++;else above++;
  }
 });
 assert.ok(lifted>0&&above>0);
 assert.equal(area,2);
});
