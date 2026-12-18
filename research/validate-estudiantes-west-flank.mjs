// Node 24, no browser or network. Optional argument: an untouched native checkout.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('../dist/assets/vendor/three.module.js');
const {createCastle}=await import('../dist/js/castle.js');
const {createCastleGround}=await import('../dist/js/castle-ground.js');
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const read=f=>JSON.parse(fs.readFileSync(new URL('../dist/assets/data/'+f+'.json',import.meta.url)));
const data=read('cartography'),visitData=read('castle-visit'),terrain=read('elevation');
const heightAt=createCastleGround({project,heightAt:createHeightSampler(terrain)}).sample;
const component='estudiantes-flanco-interior-oeste';
const old=process.argv[2]?(await import(pathToFileURL(path.resolve(process.argv[2],'dist/js/castle.js')).href)).createCastle:null;
function state(make,detail){
 const model=make({project,heightAt,data,visitData,detail});
 model.updateMatrixWorld(true);
 const qa=model.userData.visit.qa;
 const rest=[],added=[],detailedPath=[];
 for(const m of model.children.filter(m=>m.isMesh&&m.userData.castleFabric)){
  const g=m.geometry,name=m.userData.component;
  if(name===component){added.push(m);continue;}
  const digest=createHash('sha256');
  for(const a of Object.values(g.attributes))digest.update(a.array);
  if(g.index)digest.update(g.index.array);
  (name==='caminos'?detailedPath:rest).push([m.name,digest.digest('hex')]);
 }
 return {model,added,rest,detailedPath,qa};
}
function distanceTo(a,c,d){
 const u=(d.x-c.x)**2+(d.z-c.z)**2,t=u?Math.max(0,Math.min(1,((a.x-c.x)*(d.x-c.x)+(a.z-c.z)*(d.z-c.z))/u)):0;
 return Math.hypot(a.x-c.x-(d.x-c.x)*t,a.z-c.z-(d.z-c.z)*t);
}
const paths=data.roads.map(r=>r.coordinates.map(c=>project(...c)));
for(const detail of ['context','full']){
 const after=state(createCastle,detail),fact=after.qa.estudiantesWestFlank;
 assert.equal(after.added.length,2);
 assert.equal(fact.walkable,false);
 assert.equal(fact.triangles,188);
 assert(Math.abs(fact.finish-fact.start-9.7)<1e-8);
 assert(fact.stations.every(p=>p.foot<Math.min(p.outside,p.inside)-.30));
 const probes=[];
 for(let j=1;j<fact.stations.length;j++){
  const [a,b]=fact.stations.slice(j-1,j+1);
  const c={x:(a.x+b.x)*.5,z:(a.z+b.z)*.5},eye=new THREE.Vector3(c.x,Math.max(a.cap,b.cap)+4,c.z);
  const hits=new THREE.Raycaster(eye,new THREE.Vector3(0,-1,0)).intersectObjects(after.added,false);
  assert(hits.length&&hits[0].point.y>=heightAt(c.x,c.z)-.04);
  const nearest=Math.min(...paths.flatMap(poly=>poly.slice(1).map((b,j)=>distanceTo(c,poly[j],b))));
  probes.push({raise:hits[0].point.y-heightAt(c.x,c.z),nearest});
 }
 const raise=Math.max(...probes.map(p=>p.raise)),dist=Math.min(...probes.map(p=>p.nearest));
 assert(raise>2&&raise<2.5);
 assert(dist>9);
 if(old){
  const before=state(old,detail);
  assert.equal(before.added.length,0);
  assert.deepEqual(after.rest,before.rest);
  assert.deepEqual(after.detailedPath,before.detailedPath);
  assert.deepEqual(after.qa.routes,before.qa.routes);
  assert.deepEqual(Object.keys(after.model.userData.visit.focuses),Object.keys(before.model.userData.visit.focuses));
 }
 console.log(JSON.stringify({detail,probes:probes.length,raise,dist,otherMeshes:after.rest.length,pathMeshes:after.detailedPath.length,baseline:!!old}));
}
