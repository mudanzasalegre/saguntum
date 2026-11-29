import assert from 'node:assert/strict';
import fs from 'node:fs';
import {buildCastleScene,THREE,project,root} from '../validation-v54/castle-scene.mjs';
import {drawCastleMap} from '../../dist/js/castle-map.js';
import {createHeritageCollision,sampleHeritageBarriers} from '../../dist/js/territory-collision-heritage.js';

const {castle,visit,guide,geo,terrain,terrainMesh}=await buildCastleScene();
const q=visit.qa.refectorio,door=visit.qa.refectorioSideDoor;
const meshes=castle.children.filter(m=>m.isMesh);
const sector=meshes.filter(m=>['puerta-san-fernando','torre-moneda'].includes(m.userData.component)||m.userData.component.startsWith('refectorio-'));
assert.equal(q.merlons,20);
assert.equal(q.stepFlights,3);
assert(q.wallSlots>=8);
assert.equal(door.width,1.75);assert.equal(door.height,2.50);
assert.equal(visit.qa.buildings.find(b=>b.id==='733215254').component,'refectorio-nave');
const foot=p=>terrain.meshHeightAt(p.x,p.z);
for(const mesh of sector){
 for(const attr of ['position','normal','uv']){
  assert(mesh.geometry.getAttribute(attr).array.every(Number.isFinite),mesh.name+' '+attr);
 }
}
const collision=createHeritageCollision({walkBarriers:[sampleHeritageBarriers(castle,terrain.meshHeightAt)]});
const ray=new THREE.Raycaster();
const a=q.gateAxis.point(0,-4),b=q.gateAxis.point(0,4);
const dir=new THREE.Vector3(b.x-a.x,0,b.z-a.z).normalize();
for(const sign of [-1,1]){
 const origin=sign===1?a:b;
 for(const u of [-.54,0,.54])for(let v=-3;v<=3;v+=.4){
  const p=q.gateAxis.point(u,v);
  assert(collision.safeToWalk(p.x,p.z,.29,foot(p)),'Passage clear along its full depth');
 }
 for(const head of [.65,1.7,2.12]){
  ray.set(new THREE.Vector3(origin.x,q.gateBase+head,origin.z),dir.clone().multiplyScalar(sign));ray.far=8;
  assert.equal(ray.intersectObjects([...meshes,terrainMesh]).length,0,'Real gate opening at '+head);
 }
}
const portalMeshes=sector.filter(m=>m.userData.component==='puerta-san-fernando');
ray.set(new THREE.Vector3(a.x,q.gateBase+q.gateHead+.45,a.z),dir);ray.far=8;
assert(ray.intersectObjects(portalMeshes).length>0,'Arch supports masonry above the opening');
const highGround=project(-.27843,39.67563),pass=project(-.2780262,39.6759438);
assert(foot(highGround)>foot(pass)+3,'Raised interior yard');
const stub=new Proxy({}, {get:()=>()=>{}}),canvas={width:900,height:500,getContext:()=>stub,setAttribute(){}};
for(const id of ['puerta-san-fernando','torre-moneda']){
 const stop=guide.stops.find(s=>s.id===id),f=visit.focuses[id];
 assert(stop.sourceIds.every(k=>guide.sources.some(s=>s.id===k)));
 for(const photo of stop.gallery?.photos||[])assert(fs.existsSync(root+'dist/'+photo.src.replace(/^\.\//,'')));
 const map=drawCastleMap(canvas,geo,guide,{selected:id});
 assert.equal(map.mapScope,'refectorio');assert(map.featureIds.includes('refectorio-nave'));
 const pin=map.targets.find(t=>t.id===id);assert.equal(map.hitTarget(pin.x,pin.y),id);
 for(const near of [false,true]){
  const target=near?f.closeTarget:f.target;
  const eye=target.clone().add(new THREE.Vector3(...(near?f.closeOffset:f.offset)));
  assert(eye.y>foot(eye)+1.5,'Camera above the terrain');
  const d=target.clone().sub(eye);ray.set(eye,d.clone().normalize());ray.far=d.length()-.15;
  assert.equal(ray.intersectObject(terrainMesh).length,0,'Unobstructed terrain sightline');
 }
}
assert.equal(guide.stops.filter(s=>s.regionId==='san-fernando').length,6);
console.log(JSON.stringify({stops:guide.stops.length,sectorMeshes:sector.length,triangles:sector.reduce((s,m)=>s+m.geometry.attributes.position.count/3,0),gateClearM:q.gateHead,wallWalkFlights:q.stepFlights,restoredCurtainSlots:q.wallSlots,gateElevationM:foot(pass),yardElevationM:foot(highGround),testedWalkingDirections:2},null,2));
