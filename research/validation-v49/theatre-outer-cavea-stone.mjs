import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {createTheatre,OUTER_CAVEA_FACE as F} from '../../dist/js/theatre.js';
const ctx=new Proxy({}, {get:(target,key)=>target[key]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const g=createTheatre();g.updateMatrixWorld(true);
const face=g.getObjectByName('Teatro · portico · outerCaveaStone'),limestone=g.getObjectByName('Teatro · portico · limestone'),edge=g.getObjectByName('Teatro · portico · edge');
assert(face&&limestone&&edge&&face.material.map&&face.material.bumpMap===face.material.map);
const rays=(a,y,meshes)=>{
 const origin=g.localToWorld(new T.Vector3((F.radius+1)*Math.cos(a),y,(F.radius+1)*Math.sin(a)));
 const v=new T.Vector3(-Math.cos(a),0,-Math.sin(a)).transformDirection(g.matrixWorld);
 return new T.Raycaster(origin,v,0,1.55).intersectObjects(meshes);
};
const s=face.geometry.attributes.position,U=face.geometry.attributes.uv;
assert.equal(s.count,312);
for(let i=0;i<s.count;i++){
 const x=s.getX(i),z=s.getZ(i),y=s.getY(i);
 assert(Math.abs(Math.hypot(x,z)-F.radius)<.00001);
 assert(Math.abs(U.getX(i)-Math.atan2(z,x)*F.radius/3.2)<.00001);
 assert(Math.abs(U.getY(i)-y/2.1)<.00001);
}
for(const [a,b]of F.angles)for(let k=0;k<12;k++){
 const angle=a+(b-a)*(k+.5)/12;
 for(const y of[17.17,18.3,20])assert.equal(rays(angle,y,[face,limestone]).filter(x=>x.distance<1.005).length,1);
 assert.equal(rays(angle,20.13,[face,edge])[0]?.object,edge);
}
assert.equal(rays(Math.PI*.5,19.1,[face,limestone]).length,0,'Axial interruption remains open');
assert.equal(g.userData.visit.stats.stops,16);
assert.equal(g.userData.visit.qa.rehabilitation.upperCaveaCrown,20.20);
console.log('PASS continuous exposed masonry in two extents, pale coping, fixed radius/height, open central break, 16 stops');
