import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {registerPreReformTheatre} from '../../dist/js/theatre-pre-reform-registration.js';
import {historicalTerrainUv,preReformTerritoryGround,PRE_REFORM_GROUND_RIM,PRE_REFORM_GROUND_HALO} from '../../dist/js/theatre-pre-reform-sim-ground.js';
const p=(lon,lat)=>({x:3459+(lon+.277976444994)*111132*Math.cos(39.677*Math.PI/180),z:-436.62+(39.676875026571-lat)*111132});
const sheet=new T.Group(),root=registerPreReformTheatre(sheet,p);root.updateMatrixWorld(true);
const v=preReformTerritoryGround({sheet,surfaceHeight:(x,z,y)=>y+3},()=>70);
const c=sheet.localToWorld(new T.Vector3());
assert(v.contains(c.x,c.z)&&!v.contains(c.x+150,c.z+150));
assert.deepEqual(historicalTerrainUv(3360,-536),[0,1]);
assert.deepEqual(historicalTerrainUv(3560,-336),[1,0]);
const centerUv=historicalTerrainUv(c.x,c.z);
assert(Math.abs(centerUv[0]-.495)<1e-8&&Math.abs(centerUv[1]-.5031)<1e-8);
const probe=(x,z)=>new T.Raycaster(new T.Vector3(x,120,z),new T.Vector3(0,-1,0)).intersectObject(v.mesh);
let count=0;
for(let z=-48.76;z<47;z+=7)for(let x=-45.67;x<47;x+=7){
 const p=sheet.localToWorld(new T.Vector3(x,0,z)),hits=probe(p.x,p.z);
 assert.equal(!!hits.length,v.contains(p.x,p.z),[x,z,p.x,p.z]);
 count++;
}
const h=probe(c.x,c.z);
assert(h.length>0&&Math.abs(h[0].point.y-73)<.001);
const pos=v.mesh.geometry.attributes.position,y=pos.getY(0);
assert(Math.abs(y-70)<.001);
assert(v.mesh.geometry.attributes.normal.getY(0)>.5);
assert(v.relief.cuts.length===0&&v.relief.triangleCuts.length===PRE_REFORM_GROUND_RIM.length-2);
assert.equal(v.relief.triangleCuts,v.contextCut.triangles);
const bounded=new T.Box3().setFromObject(v.mesh);
assert(bounded.min.x>3360&&bounded.max.x<3560&&bounded.min.z>-536&&bounded.max.z<-336);
console.log(JSON.stringify({pass:true,shapeProbes:count,triangles:v.relief.triangleCuts.length,vertices:pos.count,unchangedEdgeY:y,centerUv}));
const historical={sheet,surfaceHeight:(x,z,y)=>y+3};
const map=new T.Texture(),expanded=preReformTerritoryGround(historical,()=>70,{map});
assert.equal(expanded.relief.triangleCuts.length,PRE_REFORM_GROUND_HALO.length-2);
assert.deepEqual(expanded.contextCut,v.contextCut);
for(const [x,z]of [[-61,-2.5],[-63,1.2],[-64,4],[-62.5,7.7],[-60.8,13],[-58.3,18.7],[-56.7,23.6]]){
 const q=sheet.localToWorld(new T.Vector3(x,0,z));
 assert(expanded.contains(q.x,q.z)&&!v.contains(q.x,q.z));
}
expanded.dispose();v.dispose();
