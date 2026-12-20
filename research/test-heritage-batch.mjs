import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {HeritageBatch}=await import('../dist/js/heritage-batch.js');

// Keep the unbatched projection here as an independent reference. Test
// indexed, raw, flat and smooth faces, including several capacity changes.
for(const scale of [1.4,1.97,3.1]){
 const batch=new HeritageBatch(scale);
 const attributes={position:[],normal:[],uv:[],color:[]};
 const cube=new T.BoxGeometry(),flat=new T.CylinderGeometry(.6,.9,1,7);
 flat.deleteAttribute('normal');
 const parts=[cube,new T.PlaneGeometry().toNonIndexed(),flat,new T.SphereGeometry(3,14,9),cube];
 for(const [i,geometry] of parts.entries()){
  const source=geometry.index?geometry.toNonIndexed():geometry;
  if(!source.attributes.normal)source.computeVertexNormals();
  const matrix=new T.Matrix4().makeRotationFromEuler(new T.Euler(.1*i,.7*i,-.8*i))
      .scale(new T.Vector3(1+i,.3,2)).setPosition(.013*i,2+i,-7);
  const tint=.72+i*.053,nm=new T.Matrix3().getNormalMatrix(matrix);
  const p=new T.Vector3(),n=new T.Vector3();
  for(let j=0;j<source.attributes.position.count;j++){
   p.fromBufferAttribute(source.attributes.position,j).applyMatrix4(matrix);
   n.fromBufferAttribute(source.attributes.normal,j).applyMatrix3(nm).normalize();
   attributes.position.push(p.x,p.y,p.z);
   attributes.normal.push(n.x,n.y,n.z);
   const ax=Math.abs(n.x),ay=Math.abs(n.y),az=Math.abs(n.z);
   attributes.uv.push((ay>ax&&ay>az?p.x:ax>az?p.z:p.x)/scale,(ay>ax&&ay>az?p.z:p.y)/scale);
   attributes.color.push(tint,tint,tint);
  }
  batch.append(geometry,matrix,tint);
  if(source!==geometry)source.dispose();
 }
 const out=batch.geometry();
 assert.equal(out.index,null);
 assert(!flat.attributes.normal);
 assert(out.boundingBox&&out.boundingSphere.radius>0);
 for(const [name,values] of Object.entries(attributes)){
  const a=out.attributes[name];
  assert.equal(a.itemSize,name==='uv'?2:3);
  assert.equal(a.array.buffer.byteLength,a.array.byteLength);
  assert.deepEqual(a.array,Float32Array.from(values));
 }
 out.dispose();
 for(const part of new Set(parts))part.dispose();
}
console.log('PASS exact heritage vertices, normals, texture coordinates, colours and packed ranges');
