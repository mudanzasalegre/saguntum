import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/assets/vendor/three.core.js';
import {project} from '../dist/js/territory-coordinates.js';
import {CRIST_REI_LINKS,PEDRES_BLAVES_LOWER,cristReiLinkSurface,createCristReiLinks} from '../dist/js/sagunto-pedres-blaves.js';

const heightAt=(x,z)=>52+(z+789.35)*.226+(x-2732.5)*.021;

test('upper Pedres joins existing stairs; west reaches are kept separate',()=>{
 const [upper,north,south]=CRIST_REI_LINKS;
 assert.deepEqual(upper.points[0],PEDRES_BLAVES_LOWER[1]);
 assert.deepEqual([upper.id,north.id,south.id],['12040724','12037849','12039704']);
 assert.equal(north.points.length,3); // unmodeled, encroaching first leg
 const top=project(...upper.points.at(-1));
 assert.ok(Math.abs(top.x-2724)<.15&&Math.abs(top.z+738.02)<.15);
 const group=createCristReiLinks({T,project,heightAt});
 assert.deepEqual(group.children.filter(m=>!m.userData.interpretedTreads).map(m=>m.name),[upper.id,north.id,south.id]);
 assert.equal(group.children.filter(m=>m.userData.interpretedTreads>0).length,1);
 assert.ok(group.children.every(m=>m.isMesh&&m.userData.visualOnly));
});

test('each surface drapes and tapers; no invalid heights or off-site geometry',()=>{
 for(const link of CRIST_REI_LINKS){
  const m=cristReiLinkSurface({link,project,heightAt});
  assert.ok(m.rows.length>35);
  for(const [x,y,z] of m.rows.flat())assert.equal(y,heightAt(x,z)+.08);
  assert.ok(m.positions.every(Number.isFinite));
  assert.deepEqual(m.rows.at(-1)[0],m.rows.at(-1)[2]);
  if(link.id==='12040724')assert.ok(Math.abs(Math.hypot(m.rows[0][2][0]-m.rows[0][0][0],m.rows[0][2][2]-m.rows[0][0][2])-1.81)<.001);
  else assert.deepEqual(m.rows[0][0],m.rows[0][2]);
  assert.equal(cristReiLinkSurface({link,project,heightAt:()=>NaN}),null);
  assert.equal(cristReiLinkSurface({link,project:()=>({x:0,z:0}),heightAt}),null);
 }
});
