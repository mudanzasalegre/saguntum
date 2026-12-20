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
const f=visit.qa.documented.castellNorth;assert(f&&f.edge===7&&f.widthM>7.38&&f.widthM<7.50&&f.balconies===3&&f.doors===2&&f.grilles===2,f);
const facade=g.getObjectByName('Judería · portalet-castell-nord · castellLime');assert(facade&&facade.geometry.attributes.position.count>100);
const sang=visit.qa.documented.sangVella;assert.equal(sang?.length,3);
const reg=Object.fromEntries(sang.map(f=>[f.sourceFace,f]));
assert.equal(reg.house3.edge,2);assert.equal(reg.house3.apertures.length,6);assert.equal(reg.portalWall.edge,4);assert.equal(reg.portalWall.apertures.length,2);assert.equal(reg.return.edge,3);assert.equal(reg.return.apertures.length,1);
for(const key of Object.keys(reg)){
 const facade=g.getObjectByName('Judería · sang-vella-'+key+' · castellLime');
 assert(facade&&facade.geometry.attributes.position.count>70);
}
assert.deepEqual(visit.qa.facades.filter(o=>['cat-3557906YJ3935H_part1-0','cat-3557907YJ3935H_part2-0'].includes(o.id)).map(f=>f.levels).sort(),[2,3]);
const subj=g.getObjectByName('Arco frente al Museo · acceso actual'),plaque=subj?.getObjectByName('Placeta de la Jueria · placa de calle');
assert(subj&&plaque&&!portal.getObjectByName(plaque.name));
const art=subj.getObjectByName('Judería · arco-museo-frente · placetaLime');assert(art&&art.geometry.attributes.position.count/3>=86);
const g2=visit.qa.gates.find(q=>q.id==='arco-museo'),pass=visit.qa.openings.find(q=>q.id==='arco-museo'),n2=new THREE.Vector3(...pass.direction),s2=new THREE.Vector3(-n2.z,0,n2.x),open0=new THREE.Vector3(...pass.origin);
assert(g2.osmId==='1303697035'&&g2.archType==='pointed'&&!g2.authentic);
let tested=0;
for(const y of [.35,1.05,1.72,2.1])for(const x of [-.40,0,.40]){
 const o=open0.clone().addScaledVector(s2,x);o.y+=y-1.70;
 assert.equal(ray(o,n2,pass.distance).intersectObject(subj,true).length,0,'Preserve the aperture through the museum arch');
 const rev=o.clone().addScaledVector(n2,pass.distance);
 assert.equal(ray(rev,n2.clone().negate(),pass.distance).intersectObject(subj,true).length,0,'Preserve the same reverse route');
 tested+=2;
}
assert.equal(tested,24);
const front={widthM:g2.openingWidthM,heightM:g2.openingHeightM,normal:g2.normal,target:g2.target,capFaces:art.geometry.attributes.position.count/3,apertureRays:tested};
console.log(JSON.stringify({museumArch:front}));
const font=portal.getObjectByName('Judería · portalet-font · tileWhite');
const ring=portal.getObjectByName('Judería · portalet-font-base · fountainStone');
const marker=portal.getObjectByName('Judería · portalet-bronce · bronze');
const patina=portal.getObjectByName('Judería · portalet-bronce · bronzePatina');
assert(font&&ring&&marker&&patina);
assert.equal(font.geometry.attributes.position.count/3,20,'20 diagonal glazed tiles');
assert.equal(ring.geometry.attributes.position.count/3,180,'18 sections of a shallow half-basin, not a solid block');
const mean=(array,axis)=>array.filter((_,i)=>i%3===axis).reduce((s,v)=>s+v,0)/(array.length/3);
const coords=marker.geometry.attributes.position,array=Array.from(coords.array),centre=new THREE.Vector3(mean(array,0),0,mean(array,2));
const along=point=>point.clone().dot(n.clone().negate()),maxOuter=Math.max(...drain.flatMap(o=>{const p=o.geometry.attributes.position;return [...Array(p.count).keys()].map(i=>along(new THREE.Vector3().fromBufferAttribute(p,i)));}));
assert(along(centre)-maxOuter>.16&&along(centre)-maxOuter<.22,'Marker goes toward Castell beyond the drain, not inside Sang Vella');
for(let i=0;i<coords.count;i++){
 const v=new THREE.Vector3().fromBufferAttribute(coords,i).applyMatrix4(marker.matrixWorld),offset=v.y-heightAt(v.x,v.z);
 assert(offset>.113&&offset<.118, 'Ground finish follows the test slope');
}
const shellBox=new THREE.Box3().setFromObject(ring),aperture=new THREE.Vector3(...origin.origin);
assert(Math.abs(new THREE.Vector3().subVectors(shellBox.getCenter(new THREE.Vector3()),aperture).dot(side))>1.45,'Fountain basin remains clear of the arch opening');
console.log(JSON.stringify({pass:true,drain:counts,clearanceRays:30,tiles:20,basinFaces:180,markerFaces:coords.count/3,markerCentreBeyondGrate:along(centre)-maxOuter,testTerrain:'Sloped test surface; visual estimates, not field measurements'}));
