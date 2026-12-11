import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_CROWN,createPreReformTheatreCrown,legacyCrownGap} from '../../dist/js/theatre-pre-reform-crown.js';
import {preReformCaveaProfile} from '../../dist/js/theatre-pre-reform-cavea.js';
const g=createPreReformTheatreCrown({grade:preReformCaveaProfile});g.updateMatrixWorld(true);
const ys=[];
assert(g.userData.physicalAccess===false&&g.children.length===3);
const {treads}=PRE_REFORM_CROWN;
for(let i=1;i<treads.length;i++){
 const y=(treads[i]+treads[i-1])/2;
 const hit=new T.Raycaster(new T.Vector3(-1.35,40,y),new T.Vector3(0,-1,0)).intersectObjects(g.children);
 assert(hit.length>0&&hit[0].object.name.includes('escalones'));
 assert(Math.abs(hit[0].point.y-preReformCaveaProfile(y)-.16)<.00001);
 ys.push(hit[0].point.y);
 const other=new T.Raycaster(new T.Vector3(1.45,40,y),new T.Vector3(0,-1,0)).intersectObjects(g.children);
 assert(other.length>0&&other[0].object.name.includes('banda opuesta'));
}
assert(ys.every((y,i)=>i===0||y>ys[i-1]));
assert(legacyCrownGap(25)===null&&legacyCrownGap(31)[0]<Math.PI/2&&legacyCrownGap(31)[1]>Math.PI/2);
console.log(JSON.stringify({pass:true,modellingChecks:ys.length*2,physicalAccess:false,minimum:ys[0],maximum:ys.at(-1)}));
