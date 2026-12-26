import {readDocument} from '../site-pack/read.mjs';
// Source identity and real aperture regression for the previously opaque south front.
// node research/validation-plaza-sur/validate_southern_porticoes.mjs
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createPlazaMayor}=await import('../../dist/js/plaza-mayor.js');
const {createHeightSampler}=await import('../../dist/js/terrain.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const read=name=>readDocument('dist/assets/data/'+name+'.json');
const contextData=read('plaza-mayor-context'),churchContext=read('santa-maria-context'),visitData=read('plaza-mayor-visit');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const model=createPlazaMayor({project,heightAt:createHeightSampler(read('elevation')),contextData,visitData}),visit=model.group.userData.visit;
model.group.updateMatrixWorld(true);
const assert=(await import('node:assert/strict')).default;
const portal=visit.qa.portal,front=new THREE.Vector3(...portal.normal);
const side=new THREE.Vector3(front.z,0,-front.x),origin=new THREE.Vector3(...portal.target).addScaledVector(front,-.34);
const trim=model.group.getObjectByName('Plaça Major · almudin-portada · trim');
const stone=model.group.getObjectByName('Plaça Major · almudin-portada · stone');
const leaves=model.group.getObjectByName('Plaça Major · almudin-hojas · wood');
const shield=model.group.getObjectByName('Plaça Major · almudin-escudo · stone');
assert(trim&&stone&&leaves&&shield);
assert.equal(stone.material.color.getHexString(),'ac9b86');
assert.equal(trim.material.color.getHexString(),'b9a58d');
assert(stone.material.map===trim.material.map,'Masonry shares an authored finish');
assert(portal.address===17 && portal.widthM===2.12 && portal.heightM===2.76);
assert(visitData.stops.length===16 && Object.keys(visit.focuses).length===12);
assert(visit.qa.openings.some(o=>o.id==='almudin-doorway'));
const jambs=[-1,1].map(sideSign=>{
 const r=new THREE.Raycaster(origin,side.clone().multiplyScalar(sideSign),0,1.10);
 const hit=r.intersectObject(stone,false)[0];
 assert(hit&&Math.abs(hit.distance-1.048)<.00015,'Natural stone lines both sides of the visible opening');
 return hit.distance;
});
const y=trim.geometry.boundingBox.max.y+trim.parent.position.y;
assert(portal.beamBottomM-y>.08,'Dovetails clear the existing beams');
assert(model.group.getObjectByName('Almudín · número actual 17'));
const backing=model.group.getObjectByName('Plaça Major · soportal-17 · orange');
assert(backing);
const crownRay=(delta)=>new THREE.Raycaster(new THREE.Vector3(...portal.target).add(new THREE.Vector3(0,delta,0)),front.clone().negate(),0,.72).intersectObject(backing,false);
assert.equal(crownRay(1.15).length,0,'The high rear opening aligns with the stone');
assert(crownRay(1.24).length>0,'The backed wall remains above the portal');
console.log(JSON.stringify({jambs,beamClearanceM:portal.beamBottomM-y,trimTriangles:trim.geometry.attributes.position.count/3,
 fallbackLayers:['almudin-hojas','almudin-escudo'],catalogueStops:16}));
