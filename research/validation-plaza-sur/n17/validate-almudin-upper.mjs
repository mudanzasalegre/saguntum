import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createPlazaMayor}=await import('../../../dist/js/plaza-mayor.js');
const {createHeightSampler}=await import('../../../dist/js/terrain.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const read=name=>JSON.parse(fs.readFileSync('dist/assets/data/'+name+'.json','utf8'));
const contextData=read('plaza-mayor-context'),visitData=read('plaza-mayor-visit');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const params={project,heightAt:createHeightSampler(read('elevation')),contextData,visitData};
const {group}=createPlazaMayor(params),visit=group.userData.visit;
group.updateMatrixWorld(true);
const n=visit.qa.facades.find(f=>f.address===17),p='Plaça Major · fachada-17 · ';
assert.equal(n.id,'core-3459611YJ3935H');assert.equal(n.cataloguePage,133);assert.equal(n.heightM,11.05);
assert.deepEqual(n.openingAxes,[.5,.5,.5]);
assert.equal(visitData.stops.length,16);
assert.equal(Object.keys(visit.focuses).length,12);
assert(visit.qa.portal.address===17&&visit.qa.portal.widthM===2.12&&visit.qa.portal.heightM===2.76);
const [x,z]=n.front.midpoint,[nx,nz]=n.front.normal,b=n.front.baseM,front=new THREE.Vector3(nx,0,nz);
const ray=(y,object,u=0)=>{
 const o=new THREE.Vector3(x+u*nz,b+y,z-u*nx).addScaledVector(front,.6);
 return new THREE.Raycaster(o,front.clone().negate(),0,.9).intersectObject(object,false);
};
const glass=group.getObjectByName(p+'glass'),wood=group.getObjectByName(p+'wood'),wall=group.getObjectByName(p+'almudinRender'),metal=group.getObjectByName(p+'metal'),trim=group.getObjectByName(p+'trim');
assert(glass&&wood&&wall&&metal&&trim);
assert.equal(wall.material.color.getHexString(),'bf7c63');
assert(ray(4.63,glass).length&&ray(7.23,glass).length&&ray(10.24,glass).length);
assert(!ray(4.63,wall).length&&!ray(7.23,wall).length&&!ray(10.24,wall).length);
assert(ray(9.47,wall).length&&!ray(9.47,glass).length);
assert(ray(10.24,wall,.39).length);
const frameDepth=m=>{
 const pos=m.geometry.attributes.position;
 let max=-Infinity;for(let i=0;i<pos.count;i++)max=Math.max(max,(pos.getX(i)-x)*nx+(pos.getZ(i)-z)*nz);
 return max;
};
assert(frameDepth(metal)>.25&&frameDepth(metal)<.32,'The guards are close to the facade, not projected balcony slabs');
assert(metal.geometry.boundingBox.max.y<7.7&&metal.geometry.boundingBox.min.y>4.30);
assert(visit.qa.openings.some(o=>o.id==='almudin-doorway'));
let unchanged=null;
if(process.argv[2]){
 const before=(await import(new URL('../../../dist/js/'+process.argv[2],import.meta.url))).createPlazaMayor(params);
 before.group.updateMatrixWorld(true);
 const signatures=grp=>{
  const out=[];
  grp.traverse(o=>{
   if(!o.isMesh||o.userData.component==='fachada-17')return;
   const h=createHash('sha256');for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
   if(o.geometry.index)h.update(Buffer.from(o.geometry.index.array.buffer,o.geometry.index.array.byteOffset,o.geometry.index.array.byteLength));
   out.push([o.name,h.digest('hex'),o.material.color.getHexString(),o.matrixWorld.toArray()]);
  });return out;
 };
 const previous=signatures(before.group); assert.deepEqual(signatures(group),previous);
 assert.deepEqual(visit.qa.openings,before.group.userData.visit.qa.openings);
 assert.deepEqual(visit.qa.portal,before.group.userData.visit.qa.portal);
 assert.deepEqual(visit.focuses,before.group.userData.visit.focuses);
 unchanged=previous.length;
}
console.log(JSON.stringify({pass:true,source:n.id,frontM:n.frontWidthM,guardDepthM:frameDepth(metal),frames:wood.geometry.attributes.position.count/3,
 eavesOpeningHeightM:.82,meshesOutsideFacadeUnchanged:unchanged,portalAndStopCount:[17,16]},null,2));
