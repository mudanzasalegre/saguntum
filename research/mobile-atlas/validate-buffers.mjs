import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {packVisitBuffers}=await import('../../dist/js/atlas-visit-buffers.js');
const make=()=>{
 const g=new T.PlaneGeometry(10,12,48,42).toNonIndexed(),p=g.attributes.position;
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3).fill(.4821),3));
 // One UV seam, one hard normal and one change of tint at shared positions.
 g.attributes.uv.setX(3,.365);
 g.attributes.normal.setXYZ(9,0,-.8,.6);
 g.attributes.color.setX(15,.399);
 return g;
};
const src=make(),g=src.clone(),hdr=make(),moving=make();
hdr.attributes.color.setX(0,2);
moving.attributes.position.setUsage(T.DynamicDrawUsage);
const scene=new T.Group();
scene.add(...[g,g,hdr,moving].map(geo=>new T.Mesh(geo)));
packVisitBuffers([scene]);
assert.equal(g.index.count,src.attributes.position.count);
assert(g.attributes.position.count<.8*g.index.count);
const restored=g.toNonIndexed();
for(const name of ['position','uv'])assert.deepEqual(restored.attributes[name].array,src.attributes[name].array);
for(const name of ['normal','color']){
 const a=src.attributes[name],b=restored.attributes[name];
 assert(b.normalized);
 for(let i=0;i<a.count;i++)for(let k=0;k<3;k++)
  assert(Math.abs(a.getComponent(i,k)-b.getComponent(i,k))<.000016);
}
assert.equal(hdr.attributes.color.getX(0),2);
assert.equal(moving.index,null);
assert.equal(moving.attributes.color.normalized,false);
console.log('PASS: visit buffers, triangle order, positions, UVs, hard edges, tint seams, HDR and dynamic geometry.');
