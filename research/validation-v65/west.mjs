import assert from 'node:assert/strict';
import {THREE,buildCastleScene,project} from '../validation-v54/castle-scene.mjs';
import {drawCastleMap} from '../../dist/js/castle-map.js';

const atlas=await buildCastleScene();
const {ciudadela,sanFernandoWest,westRock}=atlas.visit.qa;
const visible=atlas.castle.children.filter(o=>o.isMesh);
const western=visible.filter(o=>/^(ciudadela-|san-fernando-)/.test(o.userData.component));
for(const mesh of western){
 for(const attribute of ['position','normal'])assert(mesh.geometry.getAttribute(attribute).array.every(Number.isFinite),mesh.name);
}
assert.equal(sanFernandoWest.threshold.osmNode,'6864432255');
assert(sanFernandoWest.loopholes>0&&sanFernandoWest.openEmbrasures>0);
assert(sanFernandoWest.perimeterM>200&&sanFernandoWest.railLengthM>70&&sanFernandoWest.stairTreads>5);
assert(westRock.outcrops>0&&westRock.triangles<1200);
assert.equal(ciudadela.magazineOpenings.length,2);
const ray=new THREE.Raycaster();
for(const opening of ciudadela.magazineOpenings){
 const eye=new THREE.Vector3(...opening.eye),direction=new THREE.Vector3(...opening.center).sub(eye);
 direction.y=0;direction.normalize();
 for(const height of [1,2.78]){
  eye.y=opening.threshold+height;ray.set(eye,direction);ray.far=12;
  const hit=ray.intersectObjects([atlas.terrainMesh,...western])[0];
  assert.equal(hit?.object.userData.component,'ciudadela-almacenes');
  assert(hit.distance>Math.hypot(opening.eye[0]-opening.center[0],opening.eye[2]-opening.center[2])+2);
 }
}
const plot=new Proxy({}, {get:()=>()=>{}});
const canvas={width:800,height:540,getContext:()=>plot,setAttribute(){}};
for(const id of ['san-fernando','ciudadela']){
 const view=atlas.visit.focuses[id];
 const eye=view.closeTarget.clone().add(new THREE.Vector3(...view.closeOffset));
 assert(eye.y>atlas.terrain.meshHeightAt(eye.x,eye.z)+1.55,'Eye above the path: '+id);
 const towards=view.closeTarget.clone().sub(eye);ray.set(eye,towards.clone().normalize());ray.far=towards.length()-.15;
 assert.equal(ray.intersectObject(atlas.terrainMesh).length,0,'Close camera terrain sightline: '+id);
 const map=drawCastleMap(canvas,atlas.geo,atlas.guide,{selected:id,large:true});
 assert.equal(map.mapScope,'west');assert.equal(map.scaleMetres,50);assert(map.featureIds.includes('platform-west-north'));
 const pin=map.targets.find(t=>t.id===id);assert.equal(map.hitTarget(pin.x,pin.y),id);
}
assert.equal(drawCastleMap(canvas,atlas.geo,atlas.guide,{selected:'almenara'}).mapScope,'east');
const summit=project(-.282108,39.676411),y=atlas.terrain.meshHeightAt(summit.x,summit.z);
assert(y>169&&y<175,'Western summit has a plausible orthometric elevation');
const triangles=western.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0);
console.log(JSON.stringify({westernTriangles:triangles,westCurtainMetres:Math.round(sanFernandoWest.perimeterM),rampRailMetres:Math.round(sanFernandoWest.railLengthM),accessSteps:sanFernandoWest.stairTreads,magazineDoorways:ciudadela.magazineOpenings.length,rockOutcrops:westRock.outcrops,westernSummitM:y},null,2));
