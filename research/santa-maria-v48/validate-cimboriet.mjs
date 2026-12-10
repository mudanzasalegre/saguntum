import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {createSantaMaria} from '../../dist/js/santa-maria.js';
import {createHeightSampler} from '../../dist/js/terrain.js';
const context=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>context})};
const data=n=>JSON.parse(read(new URL('../../dist/assets/data/'+n+'.json',import.meta.url)));
const record=data('landmarks').sites.find(s=>s.id==='santa-maria');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const visitData=data('santa-maria-visit');
const {group,frame}=createSantaMaria({record,project,heightAt:createHeightSampler(data('elevation')),visitData});
const visit=group.userData.visit,tower=visit.qa.tower;
const {x,z}=project(...record.towerCoordinate),towerLocal=frame.toLocal(x,z);
let diameter=0,count=0;
for(const mesh of group.children){
 if(mesh.userData.component!=='campanas'||mesh.userData.materialKind!=='bronze')continue;
 const attr=mesh.geometry.attributes.position;
 for(let i=0;i<attr.count;i++){
  const y=attr.getY(i)+frame.base;
  if(y<tower.base+48)continue;
  count++;
  diameter=Math.max(diameter,2*Math.hypot(attr.getX(i)-towerLocal.x,attr.getZ(i)-towerLocal.z));
 }
}
assert.ok(count>0);
assert.ok(Math.abs(diameter-.29)<.00001,diameter);
assert.equal(tower.overallHeight,58);
assert.equal(Object.keys(visit.focuses).length,16);
console.log(JSON.stringify({diameterM:diameter,vertices:count,overallHeight:tower.overallHeight,stops:Object.keys(visit.focuses).length}));
