// Run from the repository root:
// node research/santa-maria-v48/validate-west-capitals.mjs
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
const group=model.group,trim=group.getObjectByName('Santa María · portada-principal · trim');
group.updateMatrixWorld(true);
const dir=new Vector3(0,0,1).transformDirection(trim.matrixWorld);
const sample=(x,y)=>new Raycaster(new Vector3(x,y,-29.4).applyMatrix4(trim.matrixWorld),dir,0,1.3).intersectObject(trim)[0]?.distance;
const orders=[
 {distances:[-4.15,-2.85,2.85,4.15],base:6.64,scale:()=>1},
 {distances:[-3.2,-2.0,2.0,3.2],base:11.67,scale:s=>Math.abs(s)<3?.83:.79}
];
const heads=orders.flatMap(({distances,base,scale})=>distances.map(s=>{
 const x=-1.1+s,k=scale(s);
 const v=Array.from({length:9},(_,i)=>[-1,1].flatMap(a=>Array.from({length:9},(_,j)=>
  sample(x+a*k*(.19+j*.020),base+k*(.35+i*.023))))).flat().filter(Number.isFinite);
 assert(v.length>50,'Both sides of every capital have a carved profile');
 assert(Math.max(...v)-Math.min(...v)>.09*k,'The decorated front is not coplanar');
 return v.length;
}));
const front=sample(-1.1,13.87);
assert(front>.6&&front<.95,'The crown has a stone profile seated above the niche');
assert(model.frame.westThreshold.y===model.frame.base+.12);
assert.equal(Object.keys(group.userData.visit.focuses).length,16);
console.log(JSON.stringify({capitalCount:heads.length,testedHits:heads,crownDistance:front,westThresholdUnchanged:true,stops:16}));
