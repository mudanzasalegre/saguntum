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
const n=visit.qa.facades.find(f=>f.address===16),p='Plaça Major · fachada-16 · ';
assert.equal(n.id,'core-3459612YJ3935G');
assert.equal(n.cataloguePage,134);
assert.equal(n.heightM,10.85);
assert(n.frontWidthM>2.1);
assert.deepEqual(n.openingAxes,[.5,.5,.5]);
assert.equal(visitData.stops.length,16);
assert.equal(Object.keys(visit.focuses).length,12);
const [x,z]=n.front.midpoint,[nx,nz]=n.front.normal,b=n.front.baseM,front=new THREE.Vector3(nx,0,nz);
const ray=(y,object,u=0)=>{
 const o=new THREE.Vector3(x+u*nz,b+y,z-u*nx).addScaledVector(front,.6);
 return new THREE.Raycaster(o,front.clone().negate(),0,.9).intersectObject(object,false);
};
const glass=group.getObjectByName(p+'glass'),wood=group.getObjectByName(p+'honeyWood'),wall=group.getObjectByName(p+'limewhite'),metal=group.getObjectByName(p+'metal');
assert(glass&&wood&&wall&&metal);
assert.equal(wood.material.color.getHexString(),'9a613d');
assert(!group.getObjectByName(p+'darkWood'));
assert(ray(4.7,glass).length && ray(7.2,glass).length && ray(10.08,glass).length);
assert(!ray(4.7,wall).length && !ray(7.2,wall).length && !ray(10.08,wall).length);
assert(ray(9.43,wall).length && !ray(9.43,glass).length,'Former bottom of third door is now real wall');
assert(ray(10.08,wood).length,'High opening has a physical wooden mullion');
assert(ray(10.08,wall,.42).length,'Small eaves opening has bounded width');
const g=metal.geometry.boundingBox;
assert(g.max.y<8 && g.min.y>3.9,'Only the two real balcony levels have grilles');
const portico=visit.qa.openings.find(o=>o.id==='soportal-16-0');
assert(portico && visit.qa.openings.some(o=>o.id==='arco-transversal-16'));
const passage=new THREE.Raycaster(new THREE.Vector3(...portico.origin),new THREE.Vector3(...portico.direction),0,portico.distance)
 .intersectObject(group,true).filter(h=>h.object.userData.component==='soportal-16');
assert(!passage.length,'Eye-height front gallery opening remains passable');
let unchanged=null;
if(process.argv[2]){
 const before=(await import(new URL('../../../dist/js/'+process.argv[2],import.meta.url))).createPlazaMayor(params);
 before.group.updateMatrixWorld(true);
 const signatures=grp=>{
  const out=[];
  grp.traverse(o=>{
   if(!o.isMesh||o.userData.component==='fachada-16')return;
   const h=createHash('sha256');for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
   if(o.geometry.index)h.update(Buffer.from(o.geometry.index.array.buffer,o.geometry.index.array.byteOffset,o.geometry.index.array.byteLength));
   out.push([o.name,h.digest('hex'),o.material.color.getHexString(),o.matrixWorld.toArray()]);
  });return out;
 };
 const previous=signatures(before.group); assert.deepEqual(signatures(group),previous);
 assert.deepEqual(visit.qa.openings,before.group.userData.visit.qa.openings);
 assert.deepEqual(visit.focuses,before.group.userData.visit.focuses);
 unchanged=previous.length;
}
console.log(JSON.stringify({pass:true,source:n.id,front:n.front,frontWidthM:n.frontWidthM,woodTriangles:wood.geometry.attributes.position.count/3,
 shortOpeningM:.72,accessAndViewsUnchanged:unchanged!==null,meshesOutsideFacadeUnchanged:unchanged,catalogueStops:16},null,2));
