// Run on Node 24, with the vendored Three.js from this checkout.
// Optional --baseline /absolute/old/santa-maria.js verifies unchanged geometry.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const ctx=new Proxy({}, {get(o,k){return o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{});},set(o,k,v){o[k]=v;return true;}});
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const record=read('landmarks.json').sites.find(s=>s.id==='santa-maria'), visitData=read('santa-maria-visit.json');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const args={record,visitData,project,heightAt:()=>45};
const model=createSantaMaria(args), visit=model.group.userData.visit;
const c=visit.qa.clockFace; assert.equal(c.dialCount,1); assert.equal(c.faceYaw,Math.PI/2);
assert.equal(c.ringCount,2); assert.equal(c.syntheticHands,true);
assert.deepEqual(c.hours,['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI']);
const onlyDial=o=>o.isMesh&&o.userData.component==='reloj';
const collect=m=>m.group.children.filter(onlyDial);
const target=collect(model);assert.deepEqual(target.map(o=>o.userData.materialKind).sort(),['esferaReloj','marcasReloj','metal','trim']);
const [x,y,z]=c.center;
const bounds=new THREE.Box3();
for(const o of target){const b=o.geometry.boundingBox;bounds.union(b);}
assert(bounds.min.x>x-.09&&bounds.max.x<x+.12,'Clock stays on a single near-planar front');
assert(Math.abs(bounds.max.z-bounds.min.z-c.outerDiameter)<.015);
assert(Math.abs(bounds.max.y-bounds.min.y-c.outerDiameter)<.015);
const marks=target.find(o=>o.userData.materialKind==='marcasReloj');
// All twelve radial positions have type, counted outside the two thin rule-lines.
const pos=marks.geometry.attributes.position;
const hits=Array(12).fill(0);
for(let i=0;i<pos.count;i+=3){
 const u=z-(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3,v=(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3-y,r=Math.hypot(u,v);
 if(.58<r&&r<.77){let a=(Math.atan2(u,v)+Math.PI*2)%(Math.PI*2);hits[Math.round(a*6/Math.PI)%12]++;}
}
assert(hits.every(x=>x>=6),String(hits));
const ray=new THREE.Raycaster(),outward=new THREE.Vector3(Math.cos(model.frame.yaw),0,-Math.sin(model.frame.yaw));
const a=2*Math.PI/3,r=c.outerDiameter/2.046;
const hour4Hit=column=>{
 const t=.235*r*.56*column,radial=.678*r,u=t*Math.cos(a)+radial*Math.sin(a),v=-t*Math.sin(a)+radial*Math.cos(a);
 ray.set(model.frame.localWorld(x+.13,y+v,z-u),outward.clone().negate());ray.far=.17;
 return !!ray.intersectObject(marks,false).length;
};
for(const column of [-1.5,-.5,.5,1.5])assert(hour4Hit(column),'all four I strokes exist');
for(const space of [-2,-1,0,1,2])assert(!hour4Hit(space),'the I strokes are independently legible');
const stop=visit.selectFocus('santa-maria-reloj');
assert(stop.components.includes('reloj')&&target.every(x=>x.visible));
assert.equal(visit.stats.stops,16);
visit.setSection(true);assert(target.every(x=>x.visible));visit.setSection(false);
const gallery=visitData.stops.find(s=>s.id==='santa-maria-campanario').gallery;
const photo=gallery.photos.find(x=>x.src.endsWith('campanar-cos-i-esfera-2011.webp'));
assert.equal(photo.license,'CC BY-SA 3.0');assert.equal(photo.author,'Joanbanjo');assert.deepEqual([photo.width,photo.height],[526,880]);
assert.equal(readFileSync(new URL('../dist/'+photo.src,import.meta.url)).subarray(8,12).toString(),'WEBP');
const beforeFile=process.argv.includes('--baseline')?process.argv[process.argv.indexOf('--baseline')+1]:null;
const hashSurroundings=m=>{
 const h=createHash('sha256');let n=0;
 for(const o of m.group.children)if(o.isMesh&&!onlyDial(o)){
  ++n;h.update(o.name);h.update(JSON.stringify(o.matrixWorld.toArray()));
  for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
 }
 return[n,h.digest('hex')];
};
let unchangedMeshes=null,before;
if(beforeFile){
 before=(await import(pathToFileURL(beforeFile).href)).createSantaMaria(args);const bv=before.group.userData.visit;
 assert.deepEqual(hashSurroundings(before),hashSurroundings(model));unchangedMeshes=hashSurroundings(model)[0];
 assert.deepEqual(bv.plan,visit.plan);assert.deepEqual(bv.qa.openings,visit.qa.openings);
 assert.deepEqual(before.patches,model.patches);assert.deepEqual(bv.focuses,visit.focuses);
 // The two perpendicular sets previously occupied different points on the tower.
 const old=collect(before);assert(old.some(o=>o.geometry.boundingBox.min.x<x-1.3));
}
const triangles=target.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0);
console.log(JSON.stringify({pass:true,hours:c.hours,clockFaces:c.dialCount,clockOrientation:c.faceYaw,unchangedMeshes,triangles,stops:visit.stats.stops}));
// Optional raw inspection triangles, not required for regression.
if(process.argv.includes('--triangles')){
 const f=process.argv[process.argv.indexOf('--triangles')+1];
 const dump=m=>collect(m).map(o=>({kind:o.userData.materialKind,positions:[...o.geometry.attributes.position.array],normals:[...o.geometry.attributes.normal.array]}));
 writeFileSync(f,JSON.stringify({center:c.center,before:before?dump(before):[],after:dump(model)}));
}
