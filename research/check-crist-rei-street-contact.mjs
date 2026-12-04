import test from 'node:test';
import assert from 'node:assert/strict';
import {CRIST_REI_CONTACTS,cristReiContactWeight,drapeCristReiContact} from '../dist/js/sagunto-crist-rei-contact.js';

test('contact is local to the mapped Mestre and Crist Rei streets',()=>{
 const contacts=CRIST_REI_CONTACTS.map(({anchor,...spec},i)=>({...spec,x:i*100,z:0}));
 for(const {id,x,z,radius} of contacts){
  assert.equal(cristReiContactWeight({id:'way/'+id+':0'},x,z,contacts),1);
  assert.equal(cristReiContactWeight({id},x+radius,z,contacts),0);
  assert.ok(Math.abs(cristReiContactWeight({id},x+radius-3,z,contacts)-.5)<1e-10);
  for(const other of ['163061728','163061727','733046158','22922669']){
   assert.equal(cristReiContactWeight({id:other},x,z,contacts),0);
  }
 }
});

test('visible slope contact excludes horizontal movement and keeps original unweighted elevations',()=>{
 const source=[[0,8,0],[4,9,0],[0,8,4]],out=[];const ground=(x,z)=>12+x*.15-z*.2;
 drapeCristReiContact(source,ground,(x)=>x/4,(...face)=>out.push(...face));
 assert.ok(out.length>3);
 for(const [x,y,z] of out){
  assert.ok(x>=0&&z>=0&&x+z<=4);
  const old=8+x/4;
  assert.ok(Math.abs(y-(old+(ground(x,z)+.07-old)*x/4))<1e-9);
 }
});
