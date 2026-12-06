import {test} from 'node:test';
import assert from 'node:assert/strict';
import {project} from '../../dist/js/territory-coordinates.js';
import {CRIST_REI_LINKS,cristReiLinkSurface,pedresBlavesUpperFlight} from '../../dist/js/sagunto-pedres-blaves.js';
const source=CRIST_REI_LINKS.find(link=>link.id==='12040724');
const heightAt=(x,z)=>56.8+(z+771.72)*.287+(x-2729.48)*.055;
test('upper stair follows the ICV axis without altering the landing and approach',()=>{
 const s=cristReiLinkSurface({link:source,project,heightAt});
 const a=pedresBlavesUpperFlight(s);
 assert.ok(a);
 assert.equal(a.first,1);
 assert.equal(a.last,s.rows.length-6);
 assert.ok(a.treads.at(-1).top>a.treads[0].top+7);
 assert.equal(a.colors.length*3,a.positions.length);
 const vertices=new Set(s.rows.flatMap(row=>[row[0],row[2]].map(p=>p[0]+';'+p[2])));
 for(let i=0;i<a.positions.length;i+=3){
  const [x,y,z]=a.positions.slice(i,i+3);
  assert.ok([x,y,z].every(Number.isFinite));
  assert.ok(vertices.has(x+';'+z));
  assert.ok(z<-739.7&&z>-771.9);
 }
 for(const {top,bottom} of a.treads)assert.ok(top>=bottom&&top-bottom<=.39);
});
test('nonmatching and adverse terrain falls back to unchanged passage geometry',()=>{
 for(const link of CRIST_REI_LINKS.filter(l=>l!==source)){
  assert.equal(pedresBlavesUpperFlight(cristReiLinkSurface({link,project,heightAt})),null);
 }
 const invalid=cristReiLinkSurface({link:source,project,heightAt:(x,z)=>100-4*(z+771.72)});
 assert.equal(pedresBlavesUpperFlight(invalid),null);
 assert.equal(pedresBlavesUpperFlight(null),null);
});
