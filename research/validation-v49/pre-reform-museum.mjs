import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_MUSEUM as m,createPreReformTheatreMuseum} from '../../dist/js/theatre-pre-reform-museum.js';
const g=createPreReformTheatreMuseum();g.updateMatrixWorld(true);
const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,16,z),new T.Vector3(0,-1,0)).intersectObjects(g.children);
for(const [x,z]of[[-15,-37],[-20,-41],[-33,-39],[-17,-35]]){
 const q=ray(x,z);assert(q.length&&Math.abs(q[0].point.y-m.approximateRoof)<1e-5);
}
for(const [x,z]of[[-25,-36],[-26.5,-35.3],[-1,-35],[-16,-24]])assert.equal(ray(x,z).length,0);
assert.strictEqual(g.userData.exactElevation,false);
console.log(JSON.stringify({pass:true,roofHits:4,clearCourtyardAndOutside:4}))
