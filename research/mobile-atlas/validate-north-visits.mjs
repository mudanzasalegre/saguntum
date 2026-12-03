import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {project}=await import('../../dist/js/territory-coordinates.js');
const {loadHeritageCatalog}=await import('../../dist/js/territory-heritage-catalog.js');
const {instantiateAtlasVisit}=await import('../../dist/js/territory-heritage-registry.js');
const {buildHeritageModel}=await import('../../dist/js/territory-heritage-models.js');
const {loadElevation,makeSampler}=await import('../../dist/js/territory-ground.js');
const {northAtlasTerrain}=await import('../../dist/js/sagunto-north-terrain.js');
const {stopCamera}=await import('../../dist/js/territory-visit-frames.js');
const read=f=>fs.readFileSync('dist/assets/'+f),json=f=>JSON.parse(read(f));
globalThis.fetch=async url=>new Response(read(String(url).split('/assets/').pop()));
const inventory=await loadHeritageCatalog(project),mobile=json('mobile/places.json');
assert.deepEqual(inventory.issues,[]);
assert.deepEqual(inventory.places.map(p=>p.id),mobile.map(p=>p.id));
const heightAt=makeSampler(await loadElevation(json('territory/world.json').terrain));
const legacy=json('data/elevation.json'),extended=await northAtlasTerrain(legacy,()=>42);
assert(extended.photo);
assert.equal(extended.heightAt(0,0),42,'Old terrain sample is unmodified in the center');
const {bounds}=extended.data,{cx,cz,rx,rz}=extended.shape;
assert(Math.abs(extended.heightAt(300,-850.01)-extended.heightAt(300,-849.99))<.2,'No artificial height cliff at blend seam');
let count=0;
for(const [id,n] of [['trinquet-municipal',19],['ermita-sant-cristofol',20],['alqueria-aigua-fresca',21]]){
 const record=inventory.records[id],place=inventory.places.find(p=>p.id===id);
 assert.equal(place.number,n);
 const [lo,la]=record.coordinate,localX=(lo+.278)*111320*Math.cos(39.679*Math.PI/180),localZ=(39.679-la)*111320;
 assert(((localX-cx)/rx)**2+((localZ-cz)/rz)**2<1,'New site must lie on the Atlas terrain');
 assert(localX>bounds.minX&&localX<bounds.maxX&&localZ>bounds.minZ&&localZ<bounds.maxZ);
 const urban=await instantiateAtlasVisit(record,{project,heightAt});
 let faces=0;
 urban.group.traverse(o=>{
  if(!o.isMesh)return;
  assert(o.geometry.attributes.position.array.every(Number.isFinite));
  assert(o.geometry.attributes.normal.array.every(Number.isFinite));
  faces+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
 });
 assert(faces>=30&&faces<3500);
 const model=await buildHeritageModel(id,{...inventory,heightAt,project,needed:()=>true});
 assert.equal(model.claims[0].ids.length,1);
 assert.equal(model.claims[0].rings.length,1);
 const cams=json('territory/visit-cameras.json')[id], stops=json('territory/visit-stops.json')[id];
 assert.deepEqual(stops.stops.map(s=>s.id),record.guide.stops.map(s=>s.id));
 for(const stop of record.guide.stops){
  assert(stop.sourceIds.every(key=>record.sources.some(s=>s.id===key)));
  const pose=stopCamera(stop,place,{heightAt,project,aspect:390/844,frame:cams[stop.id]});
  assert(pose.eye.distanceTo(pose.target)>1);
  assert(pose.eye.y>heightAt(pose.eye.x,pose.eye.z));
  assert.equal(model.setVisitStop(id,stop.id).interior,false);
  count++;
 }
 const mesh=read('mobile/'+id+'.mesh'),nv=mesh.readUInt16LE(4),nf=mesh.readUInt16LE(6);
 assert(nf>=30&&nf<=1050);
 assert.equal(mesh.length,8+6*nv+9*nf+578);
 assert.equal(read('mobile/'+id+'.webp').subarray(8,12).toString(),'WEBP');
 model.disposeVisit();urban.site.dispose();
}
console.log('37 places, 10 new linked stops, 3 geographic meshes, matching mobile catalogue and terrain blend.');
assert.equal(count,10);
