// Run from the repository root:
// node research/santa-maria-v48/validate-mediodia-brass.mjs
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [{createSantaMaria},{createHeightSampler}]=await Promise.all([
 import('../../dist/js/santa-maria.js'),import('../../dist/js/terrain.js')
]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(read(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const site=data('landmarks').sites.find(s=>s.id==='santa-maria');
const model=createSantaMaria({record:site,project,heightAt:createHeightSampler(data('elevation')),visitData:data('santa-maria-visit')});
const brass=model.group.getObjectByName('Santa María · portada-sur · brass');
assert(brass?.isMesh);
const attr=brass.geometry.getAttribute('position'),box=brass.geometry.boundingBox;
assert.equal(attr.count/3,7668);
const round=v=>Math.round(v*1e4)/1e4;
assert.deepEqual(box.min.toArray().map(round),[-21.8175,.12,-1.285]);
assert.deepEqual(box.max.toArray().map(round),[-21.62,4.77,1.985]);
// The relief uses underlying lip, convex shoulders and the highest folded
// part. All its added blade geometry is between the old studs and backing.
const faceXs=[-21.762,-21.775,-21.776],found=new Set(),counts=[0,0];
for(let i=0;i<attr.count;i++){
 if(!faceXs.some(v=>Math.abs(attr.getX(i)-v)<.00015))continue;
 const y=attr.getY(i),z=attr.getZ(i);
 assert(y>.12+4.65*.67&&y<.12+4.65*.957,'Scales stay in the upper field only');
 found.add(round(attr.getX(i)));
 counts[z<.35?0:1]++;
}
assert.equal(found.size,3);
assert(counts.every(n=>n>5000));
assert.equal(Object.keys(model.group.userData.visit.focuses).length,16);
console.log(JSON.stringify({triangles:attr.count/3,reliefDepths:[...found].sort(),reliefVerticesPerLeaf:counts,stops:16}));
