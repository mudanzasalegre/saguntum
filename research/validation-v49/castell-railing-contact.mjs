// Atlas emitted street versus modeled mount, not a survey of the real road.
// Node 24 + @napi-rs/canvas (as used by the adjacent theatre-scene fixture).
import assert from 'node:assert/strict';
import {buildTheatreScene} from './theatre-scene.mjs';
import {castellMountSampler} from '../../dist/js/theatre-castell-paving.js';
const plane=castellMountSampler([[[0,110,0],[1,111,0],[0,110,1]]]);
assert.deepEqual(plane(.3,.3),{height:110.3,distance:0});
assert.deepEqual(plane(1.81,0),null);
assert(Math.abs(plane(-.12,.4).distance-.12)<1e-8);
const {theatre:g,THREE:T,terrain,city}=await buildTheatreScene({context:true,rasterTextures:true});
const environs=g.userData.environs,{parts}=environs.qa.castellRailing,mounts=[],staticMeshes=[],changed=[];
g.traverse(m=>{
 if(!m.isMesh)return;
 if(m.userData.component==='entorno-castell-barandilla'&&m.userData.materialKind==='rail')mounts.push(m);
 if(['entorno-castell-barandilla','entorno-contencion'].includes(m.userData.component))changed.push(m);
 else staticMeshes.push(m);
});
city.roads.traverse(m=>{if(m.isMesh)staticMeshes.push(m);});
const snapshot=meshes=>meshes.map(m=>m.geometry.attributes.position.array.slice());
const staticBefore=snapshot(staticMeshes),mountBefore=snapshot(changed);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),points=[];
for(const {p,q,length:l} of parts){
 const dx=(q[0]-p[0])/l,dz=(q[1]-p[1])/l,nx=-dz,nz=dx;
 for(const t of [0,l-.067,l-.04,l-.021])for(const offset of [.08,.12,.17,.19]){
  const x=p[0]+t*dx+offset*nx,z=p[1]+t*dz+offset*nz;
  const w=g.localToWorld(new T.Vector3(x,27,z)),road=city.castellMountHeight(w.x,w.z);
  if(!road||road.distance>.002)continue;
  ray.set(w,down);const b=ray.intersectObjects(mounts)[0];if(!b)continue;
  points.push({w,road:road.height,before:b.point.y-road.height});
 }
}
assert.equal(points.length,136);
environs.bindGround(g,terrain.meshHeightAt,city.castellMountHeight);
const adjusted=environs.qa.rebinding.castellMountedVertices;
for(const p of points){ray.set(p.w,down);p.after=ray.intersectObjects(mounts)[0]?.point.y-p.road;}
const fixed=points.filter(p=>p.before<-.08),magnitude=p=>Math.sqrt(points.reduce((sum,o)=>sum+o[p]**2,0)/points.length);
assert(fixed.length>=90);
assert(points.every(p=>p.after>.018&&p.after<.038));
assert.equal(adjusted,11084);
assert.deepEqual(snapshot(staticMeshes),staticBefore,'do not move any architectural or pavement surface outside the mount');
const once=snapshot(changed);
for(let m=0;m<once.length;m++)for(let j=0;j<once[m].length;j+=3){
 assert.equal(once[m][j],mountBefore[m][j]);
 assert.equal(once[m][j+2],mountBefore[m][j+2]);
}
environs.bindGround(g,terrain.meshHeightAt,city.castellMountHeight);
assert.deepEqual(snapshot(changed),once,'not cumulative');
environs.bindGround(g,terrain.meshHeightAt);
assert.deepEqual(snapshot(changed),mountBefore,'without the Atlas road the previous positions are retained exactly');
const extrema=p=>[Math.min(...points.map(o=>o[p])),Math.max(...points.map(o=>o[p]))];
console.log(JSON.stringify({points:points.length,beforeRMS:magnitude('before'),afterRMS:magnitude('after'),buried:fixed.length,extremaBefore:extrema('before'),extremaAfter:extrema('after'),adjusted,noStreetChanges:true,noLateralShift:true,noCumulativeShift:true}));
