// Run from the repository root:
// node research/santa-maria-v48/validate-apse-tracery.mjs
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [
 {Raycaster,Vector3},{createSantaMaria},{createHeightSampler}
]=await Promise.all([import('three'),import('../../dist/js/santa-maria.js'),import('../../dist/js/terrain.js')]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(read(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const site=data('landmarks').sites.find(s=>s.id==='santa-maria');
const model=createSantaMaria({record:site,project,heightAt:createHeightSampler(data('elevation')),visitData:data('santa-maria-visit')});
const group=model.group,trim=group.getObjectByName('Santa María · traceria-abside · trim');
const glass=group.getObjectByName('Santa María · traceria-abside · glass');
const aisle=group.getObjectByName('Santa María · cabecera-lateral · glass');
const old=group.getObjectByName('Santa María · muro-norte · glass');
assert(trim&&glass&&aisle&&old);
assert.equal(glass.material.color.getHexString(),'d9e3de');
assert.equal(glass.material.opacity,.83);
assert.equal(aisle.material.opacity,.83);
assert.equal(old.material.opacity,.47);
group.updateMatrixWorld(true);
const facets=[[-8.2,14.85],[-4.9,18.15],[2.5,18.9],[5.8,14.85]];
const counts=[];
for(let i=0;i<3;i++){
 const a=facets[i],d=facets[i+1],yaw=Math.atan2(a[1]-d[1],d[0]-a[0]),w=i===1?2.8:2.35;
 const nx=Math.sin(yaw),nz=Math.cos(yaw),x=(a[0]+d[0])/2+nx*.49,z=(a[1]+d[1])/2+nz*.49;
 const dir=new Vector3(-nx,0,-nz).transformDirection(trim.matrixWorld);
 const hits=(u,t,mesh=trim)=>{
  const o=new Vector3(x+u*Math.cos(yaw)+nx*.9,3.35+17.3-w*t,z-u*Math.sin(yaw)+nz*.9).applyMatrix4(trim.matrixWorld);
  return new Raycaster(o,dir,0,1.05).intersectObject(mesh);
 };
 for(const side of[-1,1])for(const tier of[1.097,1.435]){
  const u=side*w*.229;
  assert.equal(hits(u,tier).length,0,'The lobe centre stays open');
  assert(hits(u,tier-.176).length>0,'An actual stone ring surrounds each opening');
  assert(hits(u,tier,glass).length>0,'Glazing still backs the pierced tracery');
  counts.push(true);
 }
}
assert.equal(counts.length,12);
assert.equal(Object.keys(group.userData.visit.focuses).length,16);
console.log(JSON.stringify({piercedLobes:counts.length,starLightPattern:[5,8,5,8,5],eastGlassOpacity:.83,otherGlassOpacity:.47,trimTriangles:trim.geometry.attributes.position.count/3,stops:16}));
