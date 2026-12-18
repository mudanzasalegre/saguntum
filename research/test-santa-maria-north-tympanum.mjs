// Lightweight geometry regression. Run with Node 24 (ships the project's Three.js).
// Optional --baseline /absolute/old/santa-maria.js verifies non-target buffers.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const context=new Proxy({},{
 get(o,k){return o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{});},
 set(o,k,v){o[k]=v;return true;}
});
globalThis.document={createElement:()=>({getContext:()=>context})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const record=read('landmarks.json').sites.find(S=>S.id==='santa-maria'), visitData=read('santa-maria-visit.json');
assert(record);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const inputs={record,visitData,project,heightAt:()=>45};
const model=createSantaMaria(inputs);const visit=model.group.userData.visit;
const isRelief=m=>m.isMesh&&m.userData.component==='portada-norte'&&m.userData.materialKind==='trim'&&m.userData.period==='mixed';
const detail=model.group.children.filter(isRelief);
assert.equal(detail.length,1);
model.group.updateMatrixWorld(true);
const relief=detail[0], attr=relief.geometry.attributes.position;
assert(attr.count>360&&attr.count<=720);
const box=new THREE.Box3().setFromBufferAttribute(attr);
assert(box.min.y>4.82&&box.max.y<7.45);
assert(box.min.x>20.04&&box.max.x<=20.36);
assert(box.min.z> -1.20&&box.max.z<1.90);
const samples=[[-.239*3.45,0],[0,0],[.224*3.45,0]];
const ray=new THREE.Raycaster(), outward=new THREE.Vector3(Math.cos(model.frame.yaw),0,-Math.sin(model.frame.yaw));
const hit=(y,z)=>{
 ray.set(model.frame.localWorld(22,y,z),outward.clone().negate());ray.far=3;
 return ray.intersectObject(relief,false)[0]??null;
};
const shelf=.12+4.7+(7.45-4.7)*.225;
for(const [u] of samples)assert(hit(shelf+.086,.35-u),'all three empty plinths are modeled');
assert(hit(.12+4.7+(7.45-4.7)*.844,.35),'the canopy is on the centre of the north tympanum');
for(const y of [.12,.4,1.3,2.1,3.8,4.7])for(const z of [-1.0,0,.7,1.5])assert(!hit(y,z),'no added geometry in the gate opening');
const stop=visit.selectFocus('santa-maria-portada-norte');
assert(stop.components.includes('portada-norte')&&relief.visible);
assert.equal(visit.stats.stops,16);
assert.equal(visit.setSection(true),true);assert(!relief.visible,'cutaway removes the portal with its additions');
assert.equal(visit.setSection(false),false);assert(relief.visible);
const gallery=visitData.stops.find(s=>s.id==='santa-maria-portada-norte').gallery;
assert(gallery.archiveLinks.some(x=>x.url.endsWith('Arse_58-74-89.pdf#page=2')));
assert(gallery.archiveLinks.some(x=>x.url.includes('Timp%C3%A0_de_la_portalada_nord')));
assert(visitData.stops.every(x=>x.gallery.photos.length>0));
function meshDigest(group){
 const hash=createHash('sha256');let n=0;
 for(const m of group.children){
  if(!m.isMesh||isRelief(m))continue;
  ++n;
  for(const name of ['position','normal','uv','color']){
   hash.update(m.name);hash.update(m.userData.period??'');
   const a=m.geometry.attributes[name]?.array;
   if(a)hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
  }
 }
 return [hash.digest('hex'),n];
}
let unrelatedMeshes=null;
if(process.argv[2]==='--baseline'){
 const baseline=(await import(pathToFileURL(process.argv[3]).href)).createSantaMaria(inputs),bv=baseline.group.userData.visit;
 assert.deepEqual(meshDigest(baseline.group),meshDigest(model.group));
 unrelatedMeshes=meshDigest(model.group)[1];
 assert.deepEqual(visit.qa.openings,bv.qa.openings);
 assert.deepEqual(visit.qa.floorSamples,bv.qa.floorSamples);
 assert.deepEqual(visit.plan,bv.plan);
 assert.deepEqual(model.patches,baseline.patches);
}
console.log(JSON.stringify({addedTriangles:attr.count/3,masonryPoseRetained:true,threePlinths:true,gateRaysUnobstructed:24,unchangedMeshes:unrelatedMeshes,stops:visit.stats.stops}));
