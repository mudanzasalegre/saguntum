// Exercise the registered scene and its exported fallback files against the
// same metre-grid transformation and stop-camera adapter used in the simulator.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {project}=await import('../../dist/js/territory-coordinates.js');
const {loadHeritageCatalog,registerFrame}=await import('../../dist/js/territory-heritage-catalog.js');
const {instantiateAtlasVisit}=await import('../../dist/js/territory-heritage-registry.js');
const {buildHeritageModel}=await import('../../dist/js/territory-heritage-models.js');
const {stopCamera}=await import('../../dist/js/territory-visit-frames.js');
const root='dist/assets/',read=file=>fs.readFileSync(root+file),json=file=>JSON.parse(read(file));
globalThis.fetch=async url=>new Response(read(String(url).split('/assets/').pop()));
const dummyGradient={addColorStop(){}};
const context=new Proxy({measureText:s=>({width:String(s).length*8}),createLinearGradient:()=>dummyGradient,createRadialGradient:()=>dummyGradient},
 {get:(target,key)=>target[key]??(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>context}),querySelector:()=>({checked:true})};
const inventory=await loadHeritageCatalog(project),places=json('mobile/places.json');
const id='ayuntamiento',record=inventory.records[id],guide=record.guide,place=inventory.places.find(p=>p.id===id),entry=places.find(p=>p.id===id);
assert.equal(inventory.issues.length,0);
assert.deepEqual(places.map(p=>p.id),inventory.places.map(p=>p.id));
assert.equal(places.length,new Set(places.map(p=>p.id)).size);
const lastSagunto=places.findLastIndex(p=>p.region==='sagunto');
assert(places.slice(0,lastSagunto+1).every(p=>p.region==='sagunto'));
const {loadElevation,makeSampler}=await import('../../dist/js/territory-ground.js');
const {heightOnPavement}=await import('../../dist/js/territory-heritage-paving.js');
const terrainHeight=makeSampler(await loadElevation(json('territory/world.json').terrain));
const hill=(x,z)=>terrainHeight(x,z)+3;
const native=await buildHeritageModel(id,{...inventory,heightAt:hill,project,needed:()=>true});
const built=await instantiateAtlasVisit(record,{project,heightAt:hill});
const basis=registerFrame(place,project);
const frames=json('territory/visit-cameras.json')[id],index=json('territory/visit-stops.json')[id];
assert.deepEqual(index.stops.map(s=>s.id),guide.stops.map(s=>s.id));
let interiorChecks=0;
for(const stop of guide.stops){
 const camera=frames[stop.id],result=native.setVisitStop(id,stop.id,camera.presentation),focus=built.site.focuses[stop.id];
 assert.deepEqual(result.interior,!!stop.interiorView);
 assert.equal(!!focus.interiorView,result.interior);
 // Confirm camera offsets survive the local-to-territory conversion under a
 // different terrain elevation. Small differences in absolute ground are expected.
 const target=basis.world(focus.target.x,focus.target.z);
 const eye=focus.target.clone().add(new T.Vector3(...focus.offset)),expected=basis.world(eye.x,eye.z);
 for(const aspect of [390/844,1,1.6]){
  const pose=stopCamera(stop,place,{heightAt:hill,project,aspect,frame:camera});
  assert(Math.hypot(pose.target.x-target.x,pose.target.z-target.z)<.025);
  assert(Math.hypot(pose.eye.x-expected.x,pose.eye.z-expected.z)<.025);
  assert(Math.abs((pose.eye.y-pose.target.y)-focus.offset[1])<.025);
  assert(pose.fov>=25&&pose.fov<=93);
 }
 if(stop.interiorView){
  const key=entry.sheetByStop[stop.id],sheet=entry.sheets[key];
  assert(sheet?.interior&&sheet.radius>2&&sheet.radius<25);
  assert(native.publicDeck?.coverage>50,'El interior debe ofrecer suelo transitable: '+stop.id);
  const floor=heightOnPavement(native.publicDeck,expected.x,expected.z);
  assert(floor!==null&&eye.y>floor&&eye.y-floor<4,'Cámara sobre el suelo interior: '+stop.id);
  interiorChecks++;
 }
}
const faces={};
for(const key of ['',...Object.keys(entry.sheets)]){
 const stem='mobile/'+id+(key?'-'+key:''),mesh=read(stem+'.mesh'),nv=mesh.readUInt16LE(4),nf=mesh.readUInt16LE(6);
 assert(nf>=60&&nf<=(key?4000:1050),stem+' triangle count');assert.equal(mesh.length,8+6*nv+9*nf+578);
 const colors=new Set();
 for(let i=0;i<nf;i++)colors.add(mesh.readUIntBE(8+6*nv+i*9+6,3));
 assert(colors.size>4,stem+' contains distinct materials');
 assert.equal(read(stem+'.webp').subarray(8,12).toString(),'WEBP');
 faces[key||'exterior']=nf;
}
assert(interiorChecks>=3);
assert.equal(native.setVisitStop(id,null),null);
assert(native.claims[0].ids.length>=1&&native.claims[0].rings.length>=1);
console.log(JSON.stringify({places:places.length,stops:guide.stops.length,interiorChecks,faces,claimedBuildings:native.claims[0].ids.length}));
