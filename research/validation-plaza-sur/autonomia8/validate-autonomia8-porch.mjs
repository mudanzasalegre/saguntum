import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createPlazaMayorContext}=await import('../../../dist/js/plaza-mayor-context.js');
const {project}=await import('../../../dist/js/territory-coordinates.js');
const {sampleHeritageBarriers,createHeritageCollision}=await import('../../../dist/js/territory-collision-heritage.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const contextData=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-context.json','utf8')),p=project(...contextData.coordinate);
const ground=(x,z)=>52+(x-p.x)*.028+(z-p.z)*.01;
const model=createPlazaMayorContext({contextData,project,heightAt:ground});
const front=model.qa.authoredFronts;
assert.equal(model.qa.galleries.length,2);
assert.equal(front[0].soffitM,front[1].soffitM);
model.group.updateMatrixWorld(true);
const mesh=(id,k)=>model.group.getObjectByName('Caserío · '+id+' · '+k);
const physical=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,110,z),new THREE.Vector3(0,-1,0),0,100);
const support=[],path=[];
const allFloor=model.qa.galleries.map(g=>mesh(g.id,'paving'));
const claim=[];
for(const g of model.qa.galleries){
 const f=front.find(f=>f.id===g.id),[x,,z]=f.p,[a,b]=f.normal;
 assert(allFloor[0]&&allFloor[1]&&mesh(g.id,'stone'));
 for(const d of[.62,.90,1.15]){
  const X=x-d*a,Z=z-d*b,h=physical(X,Z).intersectObjects(allFloor,false)[0];
  assert(h&&Math.abs(h.point.y-ground(X,Z)-.105)<.0008);
  support.push(h.point.y);path.push([X,Z]);
 }
 assert(physical(x-.86*a,z-.86*b).intersectObject(mesh(g.id,'wood'),false).some(hit=>Math.abs(hit.point.y-g.soffitM)<.001),'Covered floor, not just an open wall');
 claim.push(model.excludedBuildingIds.has(g.part));
}
const g=model.qa.galleries[0],j=g.joint,a=g.footprint[j],b=g.footprint[(j+1)%g.footprint.length];
assert((claim.every(Boolean)));
for(const h of[.42,.51,.60])path.push([(1-h)*a[0]+h*b[0],(1-h)*a[1]+h*b[1]]);
const barriers=sampleHeritageBarriers(model.group,ground),collision=createHeritageCollision({walkBarriers:[barriers]});
for(const [x,z] of path)assert(collision.safeToWalk(x,z,.27,ground(x,z)+.105),'Physical path stays open across all floor samples');
for(const [x,z] of model.qa.galleries.map(g=>g.column))assert(!collision.safeToWalk(x,z,.27,ground(x,z)+.105),'Stone columns retain physical collision');
console.log(JSON.stringify({pass:true,paths:path,walkSamples:path.length,columns:2,supportSamples:support.length,spanM:front.reduce((x,p)=>x+p.widthM,0),catalogueCount:16},null,2));
model.dispose();
