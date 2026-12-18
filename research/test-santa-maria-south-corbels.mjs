// Compare the Mediodía corbels with the state immediately before this change.
// Run with Node 24, optionally --baseline /absolute/old/santa-maria.js.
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
const trim=m=>m.isMesh&&m.userData.component==='portada-sur'&&m.userData.materialKind==='trim';
const parts=model.group.children.filter(trim);
assert.equal(parts.length,2);
const corbel=parts.find(m=>m.userData.period==='mixed'), surround=parts.find(m=>m.userData.period==='medieval');
assert(corbel&&surround);
const p=corbel.geometry.attributes.position, bbox=new THREE.Box3().setFromBufferAttribute(p);
assert.equal(p.count,2*14*(2*5+2)*3);
assert(bbox.max.x< -22.30&&bbox.min.x> -22.62);
assert(bbox.min.y>3.36&&bbox.max.y<3.89);
assert(bbox.min.z< -2.40&&bbox.max.z>3.10);
const half=p.count/2;
const relativeProfile=start=>Array.from({length:half},(_,i)=>[p.getX(start+i).toFixed(4),p.getY(start+i).toFixed(4),(p.getZ(start+i)-(start===0?-2.32:3.02)).toFixed(4)]);
assert.notDeepEqual(relativeProfile(0),relativeProfile(half),'the two archaeological profiles must not be cloned');
model.group.updateMatrixWorld(true);
const ray=new THREE.Raycaster(), inward=new THREE.Vector3(Math.cos(model.frame.yaw),0,-Math.sin(model.frame.yaw));
const hit=(y,z,m)=>{ray.set(model.frame.localWorld(-24,y,z),inward);ray.far=3;return ray.intersectObject(m,false)[0]??null;};
for(const z of [-2.32,3.02]){
 assert(hit(3.64,z,corbel),'both sides have relief');
 assert(hit(3.84,z,surround),'each relief must line up with the retained outer archivolt');
}
for(const y of [.12,.4,1.3,2.1,3.8,4.7])for(const z of [-1.0,0,.7,1.5])assert(!hit(y,z,corbel),'the door aperture remains clear of corbels');
const focus=visit.selectFocus('santa-maria-portada-sur');
assert(focus.components.includes('portada-sur')&&corbel.visible);
assert.equal(visit.stats.stops,16);
assert.equal(visit.setSection(true),true);assert(corbel.visible,'the Mediodía is on the retained south enclosure');
assert.equal(visit.setSection(false),false);
const gallery=visitData.stops.find(x=>x.id==='santa-maria-portada-sur').gallery;
const photo=gallery.photos.find(x=>x.src.endsWith('portada-mediodia-mensula.webp'));
assert(photo?.license==='CC BY-SA 3.0'&&photo.width===660&&photo.height===880);
const photoBytes=readFileSync(new URL('../dist/'+photo.src,import.meta.url));
assert(photoBytes.toString('ascii',0,4)==='RIFF'&&photoBytes.toString('ascii',8,12)==='WEBP');
assert(gallery.archiveLinks.some(x=>x.url.endsWith('/2022/03/03/a-la-moda/')));
assert(visitData.stops.every(x=>x.gallery.photos.length>0));
function meshDigest(group){
 const hash=createHash('sha256');let n=0;
 for(const m of group.children){
  if(!m.isMesh||trim(m))continue;
  ++n;
  for(const name of ['position','normal','uv','color']){
   hash.update(m.name);hash.update(m.userData.period??'');
   const a=m.geometry.attributes[name]?.array;
   if(a)hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
  }
 }
 return [hash.digest('hex'),n];
}
let unchangedMeshes=null;
if(process.argv[2]==='--baseline'){
 const baseline=(await import(pathToFileURL(process.argv[3]).href)).createSantaMaria(inputs),bv=baseline.group.userData.visit;
 assert.deepEqual(meshDigest(baseline.group),meshDigest(model.group));
 unchangedMeshes=meshDigest(model.group)[1];
 const oldTrim=baseline.group.children.find(trim);
 assert(oldTrim);
 for(const name of ['position','normal','uv','color']){
  const a=oldTrim.geometry.attributes[name].array,b=surround.geometry.attributes[name].array;
  assert.equal(a.length-b.length,2*36*surround.geometry.attributes[name].itemSize,'exactly the old pair of boxes was removed');
  assert.deepEqual(b,a.subarray(0,b.length),'archivolts and shafts remain identical');
 }
 for(const key of ['openings','floorSamples'])assert.deepEqual(visit.qa[key],bv.qa[key]);
 assert.deepEqual(visit.plan,bv.plan);
 assert.deepEqual(model.patches,baseline.patches);
}
console.log(JSON.stringify({sculptedCorbels:2,triangles:p.count/3,otherMeshesIdentical:unchangedMeshes,archivoltAndShaftsIdentical:true,doorApertureRays:24,stops:visit.stats.stops}));
