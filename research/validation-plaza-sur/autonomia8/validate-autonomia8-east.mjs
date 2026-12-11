import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createPlazaMayorContext}=await import('../../../dist/js/plaza-mayor-context.js');
const {project:projectUtm}=await import('../../../dist/js/territory-coordinates.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const contextData=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-context.json','utf8'));
const projectAtlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const expected=['cat-3459610YJ3935H_part3-0','cat-3459610YJ3935H_part4-0'];
function scope(project){
 const anchor=project(...contextData.coordinate),ground=(x,z)=>52+(x-anchor.x)*.02+(z-anchor.z)*.035;
 const model=createPlazaMayorContext({contextData,project,heightAt:ground}),f=model.qa.authoredFronts;
 assert.deepEqual(f.map(v=>v.body).sort(),expected);
 assert.deepEqual(f[0].openings.map(o=>o.baseM),f[1].openings.map(o=>o.baseM),'The join maintains each continuous floor datum');
 assert(f.every(x=>x.corniceUnchanged&&x.widthM>3.75&&x.widthM<4.0));
 model.group.updateMatrixWorld(true);
 let rays=0;
 for(const {id,p:[x,base,z],normal:[nx,nz],openings} of f){
  const prefix='Caserío · '+id+' · ';
  const w=model.group.getObjectByName(prefix+'plaster'),g=model.group.getObjectByName(prefix+'glass'),iron=model.group.getObjectByName(prefix+'iron');
  assert(w&&g&&iron);
  const objectRay=(y,o,u=0)=>{
   const front=new THREE.Vector3(nx,0,nz),p=new THREE.Vector3(x+u*nz,y,z-u*nx).addScaledVector(front,.75);
   return new THREE.Raycaster(p,front.negate(),0,.9).intersectObject(o,false);
  };
  for(const {baseM,heightM,widthM} of openings){
   assert(!objectRay(baseM+heightM*.63,w).length&&objectRay(baseM+heightM*.63,g).length,'Each timber door is an actual aperture');
   assert(objectRay(baseM+heightM*.55,w,widthM*.7).length,'Solid wall around aperture');
   rays+=3;
  }
  assert(objectRay(base+1.50,w).length,'No undocumented opening in the ground floor in this upper-only change');
  rays++;
 }
 const ids=model.qa.sourcePreservation.map(x=>x.id);
 assert(expected.every(id=>ids.includes(id)&&model.excludedBuildingIds.has(id)), 'Single context owner for each cadastral part');
 const stopCount=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-visit.json','utf8')).stops.length;
 assert.equal(stopCount,16);
 model.dispose();
 return {rays,fronts:f.map(({body,widthM,openings})=>[body,widthM,openings.length]),planStops:stopCount};
}
console.log(JSON.stringify({pass:true,atlas:scope(projectAtlas),sim:scope(projectUtm)},null,2));
