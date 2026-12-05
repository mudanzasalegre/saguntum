import assert from 'node:assert/strict';
import {test} from 'node:test';
import * as T from '../../dist/assets/vendor/three.core.js';
import {SANTS_RING,createSantsRing,replacesSantsRing,santsApproachAsphalt} from '../../dist/js/sagunto-sants-ring.js';

const at=(x,z)=>({x,z});
const surface=(x,z)=>30+.14*Math.sin(x)+z*.005;
const grade=(x,z)=>surface(x,z)-.35;

test('the ring is continuous over uneven grade without covering the island',()=>{
 const group=createSantsRing({T,projectUtm:at,heightAt:surface,gradeAt:grade});
 group.updateMatrixWorld(true);
 assert.equal(group.userData.triangles,1536);
 const {x,z,innerX,innerZ,outerX,outerZ}=SANTS_RING;
 const hit=(px,pz,object=group.children[0])=>new T.Raycaster(new T.Vector3(px,60,pz),new T.Vector3(0,-1,0)).intersectObject(object,true)[0];
 for(let i=0;i<48;i++){
  const theta=i*Math.PI/24,c=Math.cos(theta),s=Math.sin(theta);
  const px=x+(innerX+outerX)*.5*c,pz=z+(innerZ+outerZ)*.5*s;
  const h=hit(px,pz);
  assert.ok(h&&h.point.y>surface(px,pz)+.04);
  assert.equal(hit(x+(innerX-1)*c,z+(innerZ-1)*s),undefined);
  assert.equal(hit(x+(outerX+1)*c,z+(outerZ+1)*s),undefined);
 }
 assert.equal(hit(x,z,group),undefined);
 assert.ok(hit(2856.6,-988.15,group.children[1]));
 assert.equal(hit(2853,-988.15,group.children[1]),undefined);
});

test('missing terrain makes the caller retain existing pavement',()=>{
 const group=createSantsRing({T,projectUtm:at,heightAt:()=>NaN,gradeAt:grade});
 assert.equal(group.children.length,0);
});

test('only the roundabout and known paved approaches are selected',()=>{
 assert.ok(replacesSantsRing({id:'way/1291000557:1'}));
 assert.ok(replacesSantsRing({id:'1167134226'}));
 for(const id of ['22922668','974109157','1093754832','87554149','1504176715','1422472083'])assert.equal(replacesSantsRing({id}),false);
 assert.ok(santsApproachAsphalt({osmId:22922668}));
 assert.ok(!santsApproachAsphalt({osmId:1504176715}));
 assert.ok(!santsApproachAsphalt({osmId:1093754832}));
});
