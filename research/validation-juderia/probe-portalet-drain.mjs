import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createJuderia}=await import('../../dist/js/juderia.js');
const {project}=await import('../../dist/js/territory-coordinates.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
import {readDocument} from '../site-pack/read.mjs';
const read=name=>readDocument('dist/assets/data/'+name+'.json');
const record=read('landmarks').sites.find(o=>o.id==='juderia'),visitData=read('juderia-visit'),contextData=read('juderia-context');
assert(record&&visitData.stops.length===16);
const p=project(...record.coordinate),heightAt=(x,z)=>61-.085*(x-p.x)+.03*(z-p.z),m=createJuderia({record,project,heightAt,visitData,contextData}),g=m.group,visit=g.userData.visit;
// Native Worker can serialize this model without calling bindGround again.
g.updateMatrixWorld(true);
const portal=g.getObjectByName('Portalet de la Sang · acceso conservado');
const stone=portal.getObjectByName('Judería · portalet-dovelas · stone'),jamb=portal.getObjectByName('Judería · portalet-jambas · stone');
assert(stone&&jamb&&stone.userData.component==='portalet-dovelas'&&jamb.userData.component==='portalet-jambas');
assert([...visit.focuses['juderia-portalet'].components,...visit.focuses['juderia-dovelas'].components].filter(k=>k==='portalet-dovelas').length===2);
assert.equal(visit.qa.gates.length,3);assert.equal(visit.qa.portal.osmId,'733421700');
assert.equal(visit.qa.portal.archType,'round');assert.equal(visit.qa.portal.openingHeightM,3.55);
assert.equal(visit.qa.portal.openingWidthM,2.48);assert.equal(visit.qa.documented.synagogueInteriorModelled,false);assert.equal(visit.qa.documented.ritualBathModelled,false);
const origin=visit.qa.openings.find(o=>o.id==='portalet'),n=new THREE.Vector3(...origin.direction),side=new THREE.Vector3(-n.z,0,n.x),ray=(o,d,far)=>new THREE.Raycaster(o,d,0,far);
for(const y of [.6,1.05,1.7,2.58,3.17])for(const x of[-.70,0,.70]){
 const o=new THREE.Vector3(...origin.origin).addScaledVector(side,x);o.y+=y-1.70;
 assert.equal(ray(o,n,origin.distance).intersectObject(portal,true).length,0,'Preserve the aperture from the public street through the actual Portalet');
 const rev=o.clone().addScaledVector(n,origin.distance);
 assert.equal(ray(rev,n.clone().negate(),origin.distance).intersectObject(portal,true).length,0,'The reverse path through the same gate is not blocked');
}
const frontRange=new Map(),vertices=new Map();
for(const obj of [stone,jamb]){
 const pos=obj.geometry.attributes.position,arr=pos.array,color=obj.geometry.attributes.color.array;
 assert(arr.every(Number.isFinite)&&color.every(Number.isFinite),'Finite stone mesh');
 const count=pos.count/3;
 let min=Infinity,max=-Infinity;
 for(let i=0;i<pos.count;i++){
  const d=new THREE.Vector3().fromBufferAttribute(pos,i).dot(n);min=Math.min(min,d);max=Math.max(max,d);
 }
 assert(count>150&&max-min>.05&&max-min<.14,'The surface has local relief without a second projecting arch');
 assert(new Set(color).size>10,'Stone tones vary by band and block');frontRange.set(obj.name,max-min);vertices.set(obj.name,count);
}
for(const id of ['Arco frente al Museo · acceso actual','Portillo meridional · camino hacia el castillo']){
 const o=g.getObjectByName(id);assert(o&&!o.getObjectByName(stone.name)&&!o.getObjectByName(jamb.name));
}
const drain=portal.children.filter(o=>o.userData.component==='portalet-umbral');
assert(drain.length===2);
const counts=[];
for(const o of drain){const pos=o.geometry.attributes.position,top=[];for(let i=0;i<pos.count;i++){
 const v=new THREE.Vector3().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);top.push(v.y-heightAt(v.x,v.z));
}counts.push({name:o.name,faces:pos.count/3,maxAboveGround:Math.max(...top),minAboveGround:Math.min(...top)});}
assert(counts.every(q=>q.maxAboveGround>=.112&&q.maxAboveGround<=.125),JSON.stringify(counts));
console.log(JSON.stringify({pass:true,drain:counts,clearanceRays:30,testTerrain:'Sloped test surface; measured heights are relative to the test grade only'}));
