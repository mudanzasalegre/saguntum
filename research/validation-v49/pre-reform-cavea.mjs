import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {createPreReformTheatreCavea} from '../../dist/js/theatre-pre-reform-cavea.js';
const g=createPreReformTheatreCavea();g.updateMatrixWorld(true);
const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,43,z),new T.Vector3(0,-1,0)).intersectObjects(g.children);
let last=-.2,n=0;
for(let r=9.18;r<=33.5;r+=.4){
 const a=1.38,h=ray(Math.cos(a)*r,Math.sin(a)*r);
 assert(h.length>0,`missing at ${r}`);
 assert(h[0].point.y>=last-.01,`risers reverse at ${r}`);
 last=h[0].point.y;n++;
}
assert(last>13&&last<16);
for(const [x,z]of[[0,-10],[3,0],[-45,3],[2,43]])assert.equal(ray(x,z).length,0);
console.log(JSON.stringify({pass:true,ringChecks:n,observedPlanStations:g.userData.seatingStations,provisional:g.userData.provisional}))
