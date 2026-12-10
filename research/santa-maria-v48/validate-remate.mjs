// Run from the repository root with research/validate_loader.mjs.
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {Box3, Raycaster} from 'three';
import {createSantaMaria} from '../../dist/js/santa-maria.js';
import {createHeightSampler} from '../../dist/js/terrain.js';
const context=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>context})};
const data=n=>JSON.parse(read(new URL('../../dist/assets/data/'+n+'.json',import.meta.url)));
const record=data('landmarks').sites.find(s=>s.id==='santa-maria');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const {group,frame}=createSantaMaria({record,project,heightAt:createHeightSampler(data('elevation')),visitData:data('santa-maria-visit')});
group.updateMatrixWorld(true);
const {qa,focuses}=group.userData.visit;
const {base,top}=qa.tower;
const {x,z}=project(...record.towerCoordinate);
const loc=frame.toLocal(x,z);
const p=(r,a,y)=>frame.localWorld(loc.x+r*Math.cos(a),base-frame.base+y,loc.z+r*Math.sin(a));
const crown=group.getObjectByName('Santa María · corona-hierro · metal');
const bell=group.getObjectByName('Santa María · campanas · bronze');
const raycast=(from,to,object)=>{
 const delta=to.clone().sub(from);
 return new Raycaster(from,delta.clone().normalize(),0,delta.length()).intersectObject(object,false);
};
assert(crown&&bell);
assert(Math.abs(new Box3().setFromObject(crown,true).max.y-top)<.00001);
assert.equal(qa.tower.overallHeight,58);
assert.equal(Object.keys(focuses).length,16);
const a=Math.PI/4,bells=bell.geometry.getAttribute('position');
for(const a of[0,Math.PI/4,Math.PI/2,Math.PI]){
 const h=raycast(p(.38,a,53.42),p(.38,a,51.25),crown)[0];
 assert(h&&h.point.y-base>51.8&&h.point.y-base<52.80,'Closed faceted cap has continuous sloping cover');
}
assert.equal(raycast(p(1.75,a,49.12),p(.30,a,49.12),crown).length,0,'Opening remains clear between columns');
const orb=raycast(p(.64,a,53.42),p(.08,a,53.42),crown)[0];
assert(orb&&orb.distance>.30&&orb.distance<.45,'Ball visible above the canopy');
const count=crown.geometry.getAttribute('position').count/3;
assert(count>9000&&count<12500,'Bounded decorative detail budget');
let d=0,points=0,lowest=Infinity,highest=-Infinity;
for(let i=0;i<bells.count;i++){
 const y=bells.getY(i)+frame.base-base;
 if(y<48)continue;
 d=Math.max(d,2*Math.hypot(bells.getX(i)-loc.x,bells.getZ(i)-loc.z));
 points++;lowest=Math.min(lowest,y);highest=Math.max(highest,y);
}
assert.equal(points,744);
assert(Math.abs(d-.29)<.00001);
assert(lowest>49.45&&highest<50.35,'Cimboriet is inside the open lantern, not in the iron cap');
console.log(JSON.stringify({topM:top-base,capRays:4,openingClear:true,orb:true,crownTriangles:count,diameterM:d,bellRangeM:[lowest,highest],stops:Object.keys(focuses).length},null,2));
