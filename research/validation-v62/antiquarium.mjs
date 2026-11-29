// Exercise the actual meshes on the rendered Saguntum terrain, including
// physical openings, camera sight lines and the shared mobile texture format.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {THREE,buildCastleScene,project} from '../validation-v54/castle-scene.mjs';

const atlas=await buildCastleScene(),qa=atlas.visit.qa.antiquarium;
const ray=new THREE.Raycaster();
const meshes=atlas.castle.children.filter(m=>m.isMesh&&m.userData.component?.startsWith('antiquarium'));
const ids=['antiquarium','antiquarium-sala','antiquarium-tumulos'];
assert.deepEqual(atlas.guide.stops.filter(s=>ids.includes(s.id)).map(s=>s.id),ids);
assert(qa.length>41&&qa.length<42);
assert.equal(qa.exhibits.length,7);
const plates=meshes.filter(m=>m.userData.materialKind==='inscription-photo');
assert.equal(plates.length,2);
for(const m of plates){
 const {map}=m.material;
 assert(map.isDataTexture);
 assert(map.image.data.some((n,i)=>i%4===3&&n===0));
 assert(map.image.data.some((n,i)=>i%4===3&&n===255));
}
for(const m of meshes)for(const attr of ['position','normal']){
 const values=m.geometry.getAttribute(attr).array;
 assert(values.every(Number.isFinite),m.name+' '+attr);
}
assert(meshes.some(m=>m.userData.period==='medieval'));
assert(meshes.some(m=>m.userData.publicWalkingSurface));
const facade=project(-.2790687,39.6755699);
const west=project(-.2792406,39.6755293),east=project(-.2787769,39.6756389);
const inward=new THREE.Vector3(west.z-east.z,0,east.x-west.x).normalize();
const wallMeshes=meshes.filter(m=>m.userData.component==='antiquarium');
for(const height of [.24,1.65]){
 const eye=new THREE.Vector3(facade.x,qa.floor+height,facade.z).addScaledVector(inward,-.55);
 ray.set(eye,inward);ray.far=1.45;
 assert.equal(ray.intersectObjects(wallMeshes).length,0,'The entrance is open at height '+height);
}
for(const id of ids){
 const f=atlas.visit.focuses[id];assert.equal(f.fitBounds,false);
 for(const near of [false,true]){
  const target=(near&&f.closeTarget||f.target),eye=target.clone().add(new THREE.Vector3(...(near?f.closeOffset:f.offset)));
  assert(eye.y-atlas.terrain.meshHeightAt(eye.x,eye.z)>1.55,id+' clears the camera floor');
  const d=target.clone().sub(eye);
  ray.set(eye,d.clone().normalize());ray.far=d.length()-.12;
  assert.equal(ray.intersectObject(atlas.terrainMesh).length,0,id+' clears the terrain');
  if(id==='antiquarium-sala'){
   if(near){
    ray.far=d.length()+.12;
    assert(ray.intersectObjects(plates).some(h=>h.object.name.includes('veranus')),'Close camera points at the real inscribed face');
   }else assert.equal(ray.intersectObjects(wallMeshes).length,0,'Axial camera looks through the vestibule arch');
  }
 }
}
const gallery=atlas.guide.stops.filter(s=>s.id.startsWith('antiquarium-')).flatMap(s=>s.gallery.photos);
assert(gallery.length===4);
for(const image of gallery)assert(fs.existsSync(new URL('../../dist/'+image.src.replace(/^\.\//,''),import.meta.url)),image.src);
console.log('Antiquarium: three camera stops, doorway, open arch sightline, two photo textures, dated lapidary and gallery verified.');
