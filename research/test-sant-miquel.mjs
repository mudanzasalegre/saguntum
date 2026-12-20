// Run from the repository root using the Three build in dist/.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {readSector,sectorHash,sectors,sectorPose} from '../dist/js/atlas-sectors.js';
import {atlasPlaceIds} from '../dist/js/atlas-order.js';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const T=await import('three');
const {createSantMiquel,santMiquelPart,santMiquelFrame}=await import('../dist/js/sagunto-sant-miquel.js');
const {utmToAtlas,atlasToUtm}=await import('../dist/js/sagunto-urban-extension.js');
const territory=(x,z)=>({x,z}),atlas=(x,z)=>atlasProject(...utmToAtlas(x,z));
const file=path=>JSON.parse(readFileSync('dist/assets/'+path+'.json','utf8'));
const sameParcel=b=>b.id===santMiquelPart;
const atlasRows=file('data/cartography').buildings.filter(sameParcel);
const streetRows=file('territory/b/7_-2').buildings.filter(sameParcel);
assert.equal(atlasRows.length,1);
assert.equal(streetRows.length,1);
assert.equal(sectors.filter(s=>s.id==='carrer-major').length,1);
assert.equal(sectors.length,45);
assert.equal(new Set(sectors.map(s=>s.id)).size,sectors.length);
for(const {id,region} of sectors)for(const sim of [false,true])for(const aerial of [false,true]){
 const hash=(sim?'#simulador/':'#')+'sector/'+id+(aerial?'/aerea':'');
 const view=readSector(hash);
 assert.equal(view.region,region);
 assert.equal(view.aerial,aerial);
 assert.equal(sectorHash(view,sim),hash);
}
assert.equal(atlasPlaceIds.length,37);
assert.ok(!atlasPlaceIds.some(id=>/miquel|miguel/.test(id)));
assert.equal(readSector('#sector/santa-anna/oeste'),null);
assert.equal(readSector('#sector/carrer-major/aerea/oeste'),null);
for(const sim of [false,true])for(const west of [false,true])for(const high of [false,true]){
 const hash=(sim?'#simulador/':'#')+'sector/carrer-major'+(west?'/oeste':'')+(high?'/aerea':'');
 const view=readSector(hash);
 assert.equal(!!view.west,west);
 assert.equal(view.aerial,high);
 assert.equal(sectorHash(view,sim),hash);
 assert.equal(view.key,'7_-2');
}
const heightAt=(x,z)=>47+.089*(z%10)+.02*(x%10);
const half=Math.hypot(7,3.3)/2;
const xyz=v=>new T.Vector3(...v);
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
for(const projectUtm of [territory,atlas])for(const compact of [false,true]){
 const frame=santMiquelFrame(projectUtm,heightAt);
 const plan=projectUtm===atlas?atlasRows[0].coordinates.map(ll=>atlasProject(...ll)):streetRows[0].rings[0].map(pair=>territory(...pair));
 for(const side of [-half,half]){
  const [x,z]=frame.at(side,0),p=projectUtm===atlas?atlasToUtm(x,z):{x,z};
  assert.ok(Math.hypot(p.x-(side>0?3615.43:3622.43),p.z-(side>0?-680.59:-677.29))<.002);
  assert.ok(plan.some(q=>Math.hypot(q.x-x,q.z-z)<.065),'Street wall coincides with the two cadastral corners');
 }
 const mesh=createSantMiquel({projectUtm,compact,heightAt,pavedStreet:projectUtm===territory});
 const {parts,level}=mesh.userData;
 const {position,normal,color,uv}=mesh.geometry.attributes;
 assert.equal(Object.values(parts).reduce((a,b)=>a+b),position.count/3);
 for(const key of ['fachada','acceso','muros','cupula','espadaña'])assert.ok(parts[key]>200,key);
 assert.equal(parts.pavimento>0,projectUtm===atlas);
 assert.ok(position.count/3<(compact?12000:24000));
 for(const attr of [position,normal,color,uv]){
  assert.equal(attr.count,position.count);
  assert.ok(attr.array.every(Number.isFinite));
 }
 for(let i=0;i<position.count;i+=3){
  a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,i+1);c.fromBufferAttribute(position,i+2);
  assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-16,'Zero-area face '+i/3);
 }
 mesh.geometry.computeBoundingBox();
 assert.ok(Math.abs(mesh.geometry.boundingBox.max.y-level-10.913)<.01,'Cross');
 const [x,z]=frame.at(0,0);
 for(const ratio of [.46,1,1.6])for(const high of [false,true]){
  const view=readSector('#sector/carrer-major/oeste'+(high?'/aerea':''));
  const pose=sectorPose(view,T,projectUtm,heightAt,ratio);
  const target=xyz([x,level+4.1,z]);
  const hits=new T.Raycaster(pose.position,target.sub(pose.position).normalize()).intersectObject(mesh);
  assert.ok(hits.length&&hits[0].distance>3,'Main view intersects the building');
 }
 mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();
 console.log(projectUtm.name,compact?'mobile':'full',position.count/3,'triangles');
}
console.log('PASS Sant Miquel · cadastral alignment, geometry, views and routes');
