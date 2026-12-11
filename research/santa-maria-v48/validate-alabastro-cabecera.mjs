// Run from the repository root with Node 24.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const [T,{createSantaMaria},{createHeightSampler}]=await Promise.all([
 import('three'),import('../../dist/js/santa-maria.js'),import('../../dist/js/terrain.js')
]);
const grad={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>grad},{get:(target,key)=>target[key]??(()=>{}),set:(target,key,v)=>(target[key]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const data=id=>JSON.parse(fs.readFileSync(new URL('../../dist/assets/data/'+id+'.json',import.meta.url)));
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const site=data('landmarks').sites.find(s=>s.id==='santa-maria');
const {group:g}=createSantaMaria({record:site,project,heightAt:createHeightSampler(data('elevation')),visitData:data('santa-maria-visit')});
const v=g.userData.visit;g.updateMatrixWorld(true);
for(const [component,faces] of [['traceria-abside',456],['cabecera-lateral',304]]){
 const pane=(kind)=>g.getObjectByName('Santa María · '+component+' · '+kind);
 const outer=pane('glass'),inner=pane('vidrioInterior');
 assert.ok(outer&&inner,component);
 assert.equal(outer.geometry.attributes.position.count+inner.geometry.attributes.position.count,faces*3);
 assert.equal(outer.material.side,T.FrontSide);assert.equal(inner.material.side,T.FrontSide);
 assert.equal(outer.material.color.getHexString(),'d9e3de');
 assert.equal(outer.material.opacity,.83);
 assert.equal(inner.material.map.name,'Santa María · alabastro veteado, cara de nave');
 const p=inner.geometry.attributes.position,n=inner.geometry.attributes.normal,i=9,nv=new T.Vector3().fromBufferAttribute(n,i).transformDirection(inner.matrixWorld),w=new T.Vector3();
 for(let j=i;j<i+3;j++)w.add(new T.Vector3().fromBufferAttribute(p,j));
 w.divideScalar(3).applyMatrix4(inner.matrixWorld);
 const hit=dt=>new T.Raycaster(w.clone().addScaledVector(nv,dt),nv.clone().multiplyScalar(-Math.sign(dt)),0,1.3).intersectObjects([outer,inner],false)[0]?.object;
 assert.ok(hit(.8)===inner&&hit(-.8)===outer,component+' visible sides');
 v.selectFocus('santa-maria-naves');const texture=inner.material.map;
 assert.equal(inner.material.emissiveMap,texture);
 v.setReadingMode('periods');
 assert.equal(inner.material.map,null);assert.equal(inner.material.emissiveMap,null);
 v.setReadingMode('materials');
 assert.equal(inner.material.map,texture);assert.equal(inner.material.emissiveMap,texture);
 v.setSection(true);assert.equal(inner.visible,true);v.setSection(false);
}
assert.equal(v.stats.stops,16);
assert.equal(v.qa.openings.length,25);
assert.equal(g.children.find(o=>o.userData?.component==='pilares').material.emissive.getHexString(),'766d60');
console.log('Santa María: 5 head lights, fixed apertures, independent faces, reading and section verified.');
