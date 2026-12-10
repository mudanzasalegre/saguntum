// Run from the repository root:
// node research/santa-maria-v48/validate-west-cartouche.mjs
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
const group=model.group,trim=group.getObjectByName('Santa María · portada-principal · trim'),
 field=group.getObjectByName('Santa María · portada-principal · cartouche');
assert(trim&&field);
group.updateMatrixWorld(true);
const toWorld=(x,y,z)=>new Vector3(x,y,z).applyMatrix4(field.matrixWorld);
const dir=new Vector3(0,0,1).transformDirection(field.matrixWorld);
function rays(x,y,on){
 const ray=new Raycaster(toWorld(-1.1+x,6.44+y,-29.4),dir,0,1.3);
 return ray.intersectObjects(on,false);
}
const centre=rays(0,0,[field,trim])[0],rim=rays(.72,0,[field,trim])[0],
 bare=rays(0,0,[field]);
assert(centre&&rim&&bare.length>0&&centre.object===field&&rim.object===trim,'The existing surround contains a real recessed stone field');
assert(centre.distance-rim.distance>.12&&centre.distance-rim.distance<.30);
assert.equal(field.geometry.getAttribute('position').count/3,80);
const bounds=field.geometry.boundingBox;
assert(Math.abs(bounds.getCenter(new Vector3()).x+1.1)<.00001);
assert(Math.abs(bounds.getCenter(new Vector3()).y-6.44)<.015);
assert(Object.keys(group.userData.visit.focuses).length===16);
assert(model.frame.westThreshold.y===model.frame.base+.12);
console.log(JSON.stringify({cartoucheTriangles:80,depthM:centre.distance-rim.distance,westThresholdUnchanged:true,stops:16}));
