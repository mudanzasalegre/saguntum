import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/assets/vendor/three.core.js';
import {project} from '../dist/js/territory-coordinates.js';
import {PEDRES_BLAVES_LOWER,pedresBlavesLowerProfile,createPedresBlavesLower} from '../dist/js/sagunto-pedres-blaves.js';

test('lower staircase is confined to the ICV axis and not the Gilet sector seam',()=>{
 const pts=PEDRES_BLAVES_LOWER.map(p=>project(...p));
 assert.ok(Math.abs(pts[0].x-2732.5)<.2&&Math.abs(pts[0].z+789.35)<.2);
 assert.ok(Math.abs(pts[1].x-2729.48)<.2&&Math.abs(pts[1].z+771.72)<.2);
 const heightAt=(_x,z)=>52.3+(z+789.35)*.226;
 const m=pedresBlavesLowerProfile(project,heightAt);
 assert.ok(m.length>17&&m.length<19);
 assert.equal(m.runs[6].top,m.runs[6].bottom);
 for(const [i,t] of m.runs.entries()){
  assert.ok(t.top>=t.bottom&&t.e>t.s);
  if(i)assert.equal(t.s,m.runs[i-1].e);
 }
 const mesh=createPedresBlavesLower({T,project,heightAt});
 assert.equal(mesh.userData.treads,m.runs.length);
 assert.ok(mesh.children[0].geometry.attributes.position.count>100);
 assert.ok(mesh.children.every(o=>o.isMesh));
});
test('flat or invalid terrain never creates disconnected stairs',()=>{
 assert.equal(pedresBlavesLowerProfile(project,()=>50),null);
 assert.equal(pedresBlavesLowerProfile(project,()=>NaN),null);
});
