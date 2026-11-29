// Run from the root with Node. Checks the actual triangles with two terrain spacings.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createCalvario}=await import('../../dist/js/calvario.js');
const {createUrbanSurface}=await import('../../dist/js/urban-surface.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../../dist/js/terrain.js');
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.document={createElement:()=>createCanvas(256,256)};
const read=name=>JSON.parse(fs.readFileSync('dist/assets/data/'+name+'.json'));
const elevation=read('elevation'),heightAt=createHeightSampler(elevation);
const record=read('landmarks').sites.find(s=>s.id==='calvario');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const model=createCalvario({record,project,heightAt,visitData:read('calvario-visit')});
const visit=model.group.userData.visit,entries=[];
model.group.traverse(o=>{if(o.isMesh&&o.userData.component==='acceso')entries.push(o);});
const {gate,landing,threshold,rows}=visit.qa.plaza;
const point=(u,y,v)=>new THREE.Vector3(gate.x+u*Math.cos(gate.yaw)+v*Math.sin(gate.yaw),y,gate.z-u*Math.sin(gate.yaw)+v*Math.cos(gate.yaw));
const forward=new THREE.Vector3(Math.sin(gate.yaw),0,Math.cos(gate.yaw));
const ray=new THREE.Raycaster();
const down=new THREE.Vector3(0,-1,0);
const patch=model.patches.find(p=>p.id==='calvario-plaza-acceso');
const urban=createUrbanSurface({data:read('cartography'),project,heightAt,patches:model.patches});
let probes=0;
for(const spacing of [2.5,9]){
 const terrain=buildTerrainGeometry(elevation,urban.groundHeight,model.patches,{coreStep:spacing});
 visit.bindGround(terrain.meshHeightAt);
 for(let i=1;i<rows.length;i++)for(const t of [.12,.48,.86]){
  const r=rows[i-1].map((v,j)=>v+(rows[i][j]-v)*t);
  for(const [u,kind] of [[(r[1]+r[2]-1.775)/2,'pebbleField'],[r[2],'redSetts'],[(r[3]+r[2]+1.775)/2,'pebbleField']]){
   const p=point(u,landing+4,r[0]);
   ray.set(p,down);ray.far=12;
   const hit=ray.intersectObjects(entries).find(h=>h.object.userData.materialKind===kind);
   assert(hit,'missing plaza surface at '+[u,r[0]]);
   assert(hit.point.y>terrain.meshHeightAt(p.x,p.z)+.04,'terrain above paving');
   assert(Math.abs(hit.point.y-patch.heightAt(p.x,p.z)-.18)<.005,'broken pavement plane');probes++;
  }
 }
 for(const [v,expected] of [[-.77,landing],[0,threshold],[.40,threshold]]){
  ray.set(point(0,landing+1,v),down);ray.far=1.1;
  assert(Math.abs(ray.intersectObjects(entries)[0].point.y-expected)<.005,'threshold step');probes++;
 }
 ray.set(point(0,threshold+1.50,-1.2),forward);ray.far=2;
 assert.equal(ray.intersectObjects(entries).length,0,'blocked central passage');
 for(const [u,y] of [[-2.61,2.99],[0,5.48],[2.61,2.99]]){
  ray.set(point(u,landing+y,-1.0),forward);ray.far=2;
  const face=ray.intersectObjects(entries)[0];
  assert(face.distance>.86&&face.distance<1.0,'depth of the street-side niche');
  ray.set(point(u,landing+y,.9),forward.clone().negate());
  const back=ray.intersectObjects(entries)[0];
  assert.equal(back.object.userData.materialKind,'lime','unfinished rear wall');probes+=2;
 }
 terrain.geometry.dispose();
}
console.log('Plaza, umbral, arco y reverso verificados en dos mallas de terreno. Muestras:',probes);
