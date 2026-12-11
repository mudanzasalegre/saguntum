import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {PRE_REFORM_STAGE as s,createPreReformTheatreStage} from '../../dist/js/theatre-pre-reform.js';
const g=createPreReformTheatreStage();g.updateMatrixWorld(true);
const ray=(x,z)=>new T.Raycaster(new T.Vector3(x,21,z),new T.Vector3(0,-1,0)).intersectObjects(g.children);
let count=0;
for(let i=0;i<18;i++)for(let j=0;j<7;j++){
 const x=-17+i*2,z=-10.15-j*1.17,h=ray(x,z);
 assert(h.length>0&&Math.abs(h[0].point.y-s.deckY)<.00001);
 assert(h.every(o=>o.object.userData.component==='tablero de hormigón de 1970'));
 count++;
}
for(const [x,z]of[[0,-7],[-19.1,-13],[19.1,-13],[-5.25,-8.6],[5.75,-8.6],[0,-18.1]])assert.equal(ray(x,z).length,0);
for(let i=0;i<s.stairs.treads;i++){
 const z=s.stairs.front-(i+.5)*(s.stairs.front-s.stairs.back)/s.stairs.treads;
 const r=ray(.5,z);
 assert(r.length&&Math.abs(r[0].point.y-(i+1)*s.deckY/s.stairs.treads)<.00001);
}
const box=new T.Box3().setFromObject(g);
assert(Math.abs(box.min.x+18.59)<.001);assert(Math.abs(box.max.x-18.49)<.001);
assert.equal(g.userData.foundationsExposed,false);
assert.equal(s.removal,1990);
console.log(JSON.stringify({pass:true,deckRays:count,stairRays:s.stairs.treads,outsideRays:6,scope:g.userData.scope}));
