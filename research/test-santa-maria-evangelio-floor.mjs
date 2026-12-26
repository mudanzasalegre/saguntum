import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>({checked:true})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const visitData=read('santa-maria-visit'),record=read('landmarks').sites.find(s=>s.id==='santa-maria');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const heightAt=()=>51.24;
const church=createSantaMaria({record,visitData,project,heightAt});
const visit=church.group.userData.visit,q=visit.qa.evangelioChapelEntrance;
assert.equal(visitData.stops.length,16);
const stop=visitData.stops[9];assert.equal(stop.id,'santa-maria-capillas');
assert(stop.interiorView&&!stop.requiresSection&&q.sourceKeys.every(id=>stop.sourceIds.includes(id)));
assert(stop.gallery.archiveLinks.some(p=>p.label==='Ver las capillas del Evangelio y de la Epístola'));
assert.equal(q.levels.length,3);assert.equal(q.lowStepMotifs,3);assert(q.smallTiles>140);
const [x0,z0,x1,z1]=q.outline,[floor,low,high]=q.levels;
const floorMesh=m=>m.userData.component===q.id;
const newMeshes=church.group.children.filter(floorMesh);
assert.equal(newMeshes.length,2);
for(const m of newMeshes){
 const g=m.geometry,positions=g.attributes.position;
 for(let i=0;i<positions.count;i++){
  const [x,y,z]=[positions.getX(i),positions.getY(i),positions.getZ(i)];
  assert(x>=x0-1e-5&&x<=x1+1e-5&&z>=z0-1e-5&&z<=z1+1e-5,'stays inside the documented precinct');
  assert(y>=floor-1e-5&&y<=high+1e-5);
 }
}
const ray=new T.Raycaster(),from=(x,y,z)=>church.frame.localWorld(x,y,z);
const hits=[];church.group.updateMatrixWorld(true);
function near(a,b){return Number.isFinite(a)&&Math.abs(a-b)<.00001;}
function vertical(x,z){ray.set(from(x,.65,z),new T.Vector3(0,-1,0));ray.far=.62;return ray.intersectObjects(church.group.children.filter(m=>m.visible),false)[0];}
function horizontal(x,y,z,length){const origin=from(x,y,z),target=from(x+length,y,z);ray.set(origin,target.sub(origin).normalize());ray.far=length;return ray.intersectObjects(church.group.children.filter(m=>m.visible),false)[0];}
for(const [a,b,y,changed]of [[13.45,13.66,floor,false],[14.04,15.07,low,true],[15.2,18.96,high,true]]){
 for(let i=0;i<=10;i++)for(let j=0;j<=12;j++){
  const x=a+(b-a)*i/10,z=3.35+(6.92-3.35)*j/12,v=vertical(x,z);
  assert(v&&near(v.point.y-church.frame.base,y)&&floorMesh(v.object)===changed,`${x},${z} at ${y}`);
  hits.push([x,z,y]);
 }
}
for(const [x,y]of [[x0,.185],[q.split,.31]])for(let i=1;i<13;i++){
 const z=3.29+(6.92-3.29)*i/13,v=horizontal(x-.06,y,z,.17),clear=horizontal(x-.06,.51,z,.17);
 assert(v&&floorMesh(v.object)&&near(v.distance,.06)&&!clear,JSON.stringify({rule:"two genuine risers and open sight above",x,y,z,hit:v?.object.name,d:v?.distance,clearedBy:clear?.object.name}));
}
for(const [x,z]of [[15.8,-6.2],[15.8,0],[15.8,10.5],[11.3,5.6],[-15.,5.6]]){
 const v=vertical(x,z);assert(v&&near(v.point.y-church.frame.base,floor)&&!floorMesh(v.object),'aisle, portal and adjacent chapels remain unaltered');
}
visit.setSection(true);assert(newMeshes.every(m=>m.visible));assert(near(vertical(16.2,6).point.y-church.frame.base,high));
visit.setSection(false);assert(newMeshes.every(m=>m.visible));
function meshDigest(m){const h=createHash('sha256');for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));return [m.name,h.digest('hex')];}
let unchanged=null,removedOverlapTriangles=null;
// The only exception to exact mesh identity is the two old horizontal
// capilla-base triangles lying in the new doorway and on the global floor.
function duplicateMasonryFloor(v,i){
 return [i,i+1,i+2].every(j=>near(v.getY(j),floor)&&v.getX(j)>13.75&&v.getX(j)<14.45&&v.getZ(j)>3.20&&v.getZ(j)<8.26);
}
if(process.argv[2]){
 const old=await import(pathToFileURL(process.argv[2]));
 const oldData=process.argv[3]?JSON.parse(readFileSync(process.argv[3])):visitData;
 assert.deepEqual(visitData.stops.filter(s=>s.id!==stop.id),oldData.stops.filter(s=>s.id!==stop.id));
 assert.deepEqual(stop.gallery.photos,oldData.stops[9].gallery.photos);
 assert.equal(stop.gallery.constructiveStudy,oldData.stops[9].gallery.constructiveStudy);
 const before=old.createSantaMaria({record,visitData:oldData,project,heightAt}),bv=before.group.userData.visit;
 const edited=m=>m.name==='Santa María · capillas · sillarNaves'&&m.userData.period==='medieval',afterOld=church.group.children.filter(m=>!floorMesh(m)),prev=before.group.children;
 assert.deepEqual(afterOld.filter(m=>!edited(m)).map(meshDigest),prev.filter(m=>!edited(m)).map(meshDigest));
 const a=prev.find(edited).geometry.attributes,b=afterOld.find(edited).geometry.attributes;
 const keep=[];removedOverlapTriangles=0;
 for(let i=0;i<a.position.count;i+=3){if(duplicateMasonryFloor(a.position,i))removedOverlapTriangles++;else keep.push(i,i+1,i+2);}
 assert.equal(removedOverlapTriangles,2);
 for(const [name,v]of Object.entries(a))assert.deepEqual(Array.from(b[name].array),keep.flatMap(i=>Array.from(v.array.subarray(i*v.itemSize,(i+1)*v.itemSize))),name);
 assert.deepEqual(visit.qa.openings,bv.qa.openings);assert.deepEqual(visit.plan,bv.plan);
 assert.deepEqual(church.patches,before.patches);assert.deepEqual(visit.focuses,bv.focuses);
 unchanged=before.group.children.length-1;
}
console.log(JSON.stringify({profile:'CPU, native Santa María geometry and the 16-stop static record',localLevels:q.levels,
 riseRays:24,levelRays:hits.length,floorsUntouchedAt:5,sectionRetainsChapelFloor:true,
 chapelFloorMeshes:newMeshes.length,chapelFloorTriangles:newMeshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),smallTiles:q.smallTiles,unchangedMeshes:unchanged,removedOverlapTriangles,positionsNotSurveyed:true},null,2));
