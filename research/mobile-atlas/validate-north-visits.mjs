import assert from 'node:assert/strict';
import fs from 'node:fs';
import {readDocument} from '../site-pack/read.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {project}=await import('../../dist/js/territory-coordinates.js');
const {loadHeritageCatalog}=await import('../../dist/js/territory-heritage-catalog.js');
const {instantiateAtlasVisit}=await import('../../dist/js/territory-heritage-registry.js');
const {buildHeritageModel}=await import('../../dist/js/territory-heritage-models.js');
const {loadElevation,makeSampler}=await import('../../dist/js/territory-ground.js');
const {northAtlasTerrain}=await import('../../dist/js/sagunto-north-terrain.js');
const {stopCamera}=await import('../../dist/js/territory-visit-frames.js');
const {heightOnPavement}=await import('../../dist/js/territory-heritage-paving.js');
const {nearestSheet}=await import('../../dist/js/territory-surface-photo.js');
const {visitSheets}=await import('../../dist/js/sector-sheets.js');
const read=f=>fs.readFileSync('dist/assets/'+f),json=f=>readDocument('dist/assets/'+f);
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
 let faces=0,meshes=0;
 urban.group.traverse(o=>{
  if(!o.isMesh)return;
  meshes++;
  assert(o.geometry.attributes.position.array.every(Number.isFinite));
  assert(o.geometry.attributes.normal.array.every(Number.isFinite));
  if(o.geometry.attributes.uv){
   assert(o.geometry.attributes.uv.array.every(Number.isFinite));
   assert.equal(o.geometry.attributes.uv.count,o.geometry.attributes.position.count);
  }
  faces+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;
 });
 const sc=id==='ermita-sant-cristofol',al=id==='alqueria-aigua-fresca';
 const [least,budget]=sc?[15000,30000]:al?[24000,44000]:[2800,6400];
 assert(faces>=least&&faces<budget,id+' has '+faces+' facets');
 assert(meshes<94,id+' has '+meshes+' meshes');
 assert.equal(urban.site.group.userData.evidencedOpenings,sc?10:al?35:26);
 console.log(id,faces,'triangles in',meshes,'batches');
 const model=await buildHeritageModel(id,{...inventory,heightAt,project,needed:()=>true});
 assert.equal(model.claims[0].ids.length,1);
 assert.equal(model.claims[0].rings.length,1);
 if(!sc&&!al){
  const [a,b]=record.model.parts[0].ring.slice(8,10).map(ll=>project(...ll));
  const L=Math.hypot(b.x-a.x,b.z-a.z),c=(b.x-a.x)/L,s=(b.z-a.z)/L;
  const point=(u,y,r)=>new T.Vector3(a.x+u*c-r*s,y,a.z+u*s+r*c);
  const detail=urban.site.group.children,ref=project(...record.coordinate);
  const h=heightAt(ref.x,ref.z);
  const hit=(p,q)=>new T.Raycaster(p,q.clone().sub(p).normalize()).intersectObjects(detail,false)[0];
  const measured=hit(point(34,h+21,-7.76),point(34,h,-7.76));
  assert.ok(Math.abs(measured.point.y-h-15.66)<.19,'the roof follows the high ridge');
  for(let i=0;i<11;i++){
   const x=L*(.1175+i*.0765);
   const recess=hit(point(x,h+4.57,2),point(x,h+4.57,0));
   const pier=hit(point(x-2.58,h+4.57,2),point(x-2.58,h+4.57,0));
   assert.ok(recess.distance-pier.distance>1.8,'recessed bay '+i);
  }
  const stair=hit(point(76,h+2.17,-7.62),point(68,h+2.17,-7.62));
  const wall=hit(point(76,h+2.17,-4.76),point(68,h+2.17,-4.76));
  assert.ok(stair.distance-wall.distance>1.1,'setback of the principal door');
  const portable=await instantiateAtlasVisit(record,{project,heightAt,renderer:{northPortable:true}});
  const count=portable.site.group.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
  assert.ok(count<=1050,'handheld roof and gable '+count);
  portable.site.dispose();
 }
 if(sc||al){
  assert.equal(nearestSheet(place.x,place.z,150),id);
  assert.equal(nearestSheet(place.x,place.z,500),null,'no close sheet on atlas overview');
  assert.equal(model.claims[0].green.length,record.model.planting.length);
  const [x,z,w,h]=visitSheets[id];
  for(const part of record.model.parts)for(const ll of part.ring){
   const p=project(...ll);
   assert(p.x>x&&p.x<x+w&&p.z>z&&p.z<z+h,'ICV sheet contains '+part.label);
  }
  const detail=urban.site.group.children;
  assert(detail.some(m=>m.userData.materialKind==='foliage'));
  const slot=record.model.parts[sc?1:2],a=project(...slot.ring[0]),b=project(...slot.ring[1]);
  const L=Math.hypot(b.x-a.x,b.z-a.z),c=(b.x-a.x)/L,s=(b.z-a.z)/L;
  const v=(u,y,r)=>new T.Vector3(a.x+u*c-r*s,y,a.z+u*s+r*c);
  const ray=(from,to,select=()=>true)=>{
   const dir=to.clone().sub(from);
   return new T.Raycaster(from,dir.clone().normalize(),0,dir.length()).intersectObjects(detail.filter(select),false);
  };
  if(sc){
   const p=project(...record.model.parts[4].ring[0]);
   const floor=heightOnPavement(model.publicDeck,p.x+5*c+3*s,p.z+5*s-3*c);
   assert(Number.isFinite(floor),'the summit landing is walkable');
   const cross=(u,y,select)=>ray(v(u,floor+y,.36),v(u,floor+y,-.8),select);
   const shell=m=>m.name.includes('espadaña');
   assert.equal(cross(L/2,5.34,shell).length,0,'true opening through the belfry');
   assert(cross(L/2+.38,5.34,shell).length&&cross(L/2,6.35,shell).length,'jamb and arched head');
   assert(cross(L/2,5.227,m=>m.name.includes('bronce')).length,'the bronze is inside the opening');
   const [q,r]=record.model.paths[0].slice(3,5).map(ll=>project(...ll));
   assert(Number.isFinite(heightOnPavement(model.publicDeck,(q.x+r.x)/2,(q.z+r.z)/2)),'last uphill approach');
  }else{
   const inner=v(L*.44,0,-1.7),floor=heightAt(inner.x,inner.z)+.143;
   for(const z of [-1.77,-5.43]){
    const hit=ray(v(L+2,floor+1.41,z),v(L-.52,floor+1.41,z))[0];
    assert(hit?.object.name.includes('casa del aljibe'),hit?.object.name);
    assert(hit.distance>2&&hit.distance<2.26,'visible recess, clear of the long wall');
   }
   const q=v(L*.43,floor+6,-9.41);
   assert(ray(q,q.clone().setY(floor))[0]?.object.name.includes('abovedado'),'annex behind the gable');
  }
  const portable=await instantiateAtlasVisit(record,{project,heightAt,renderer:{northPortable:true}});
  const source=portable.site.group.children.reduce((sum,o)=>sum+o.geometry.attributes.position.count/3,0);
  assert(source<=1050,[id,source]);portable.site.dispose();
 }
 const cams=json('territory/visit-cameras.json')[id], stops=json('territory/visit-stops.json')[id];
 assert.deepEqual(stops.stops.map(s=>s.id),record.guide.stops.map(s=>s.id));
 for(const stop of record.guide.stops){
  assert(stop.sourceIds.every(key=>record.sources.some(s=>s.id===key)));
  const row=stops.stops.find(s=>s.id===stop.id);
  assert.deepEqual(row.coordinate,stop.coordinate);
  assert.equal(row.title,stop.title);assert.equal(row.intro,stop.intro);
  const current=urban.site.focuses[stop.id];
  assert(current.target.distanceTo(new T.Vector3(...cams[stop.id].target))<.001);
  assert(current.target.clone().add(new T.Vector3(...current.offset)).distanceTo(new T.Vector3(...cams[stop.id].wide.eye))<.001);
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
console.log('37 places, 10 linked stops, 3 geographic meshes, matching mobile catalogue and terrain blend.');
assert.equal(count,10);
