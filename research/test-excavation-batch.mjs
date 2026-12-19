import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {openPermanentExcavations}=await import('../dist/js/excavation.js');
const {excavationTriangles}=await import('../dist/js/polygon-excavation.js');

const windows=[
 {outline:[[-5.122,-1.23],[-.26,-1.22],[-.5,1.14],[-2,1.08],[-2.15,3.83],[-5,3.24]]},
 {center:{x:1.027,z:-.015},width:5.63,depth:2.22,yaw:.71},
 {outline:[[1.385,1.446],[1.624,4.52],[3.91,.73],[2.726,-.8]]},
 {center:{x:-2.7,z:3.31},width:1.6,depth:4.71,yaw:-.58}
];
const pieces=windows.flatMap(w=>w.outline?excavationTriangles(w).map(outline=>({outline})):[w]);
for(const indexed of [true,false]){
 const source=new T.PlaneGeometry(29,24,71,55).rotateX(-Math.PI/2);
 const position=source.getAttribute('position'),bytes=new Uint8Array(position.count*3);
 for(let i=0;i<position.count;i++){
  const x=position.getX(i),z=position.getZ(i);
  position.setY(i,Math.sin(.21*x)+z*.27);
  bytes.set([i%256,(i*19+37)%256,(i*151+71)%256],3*i);
 }
 source.setAttribute('color',new T.BufferAttribute(bytes,3,true));
 const uv=Uint16Array.from(source.attributes.uv.array,x=>Math.round(x*65535));
 source.setAttribute('uv',new T.BufferAttribute(uv,2,true));
 const material=new T.MeshBasicMaterial();
 function make(){
  const m=new T.Mesh(indexed?source.clone():source.toNonIndexed(),material);
  m.position.set(-1.5,50,2.1);m.scale.set(1.5,.9,1.1);m.rotation.set(.05,.4,.03);
  return m;
 }
 const whole=make(),step=make();
 let disposals=0;
 whole.geometry.addEventListener('dispose',()=>disposals++);
 const stats=openPermanentExcavations([whole,whole],windows);
 assert.equal(disposals,1);
 let added=0,removed=0;
 // Do not retriangulate individual ears. Their starting corner sets the
 // order in which the clipping planes visit an intersecting triangle.
 for(const cut of windows){
  const one=openPermanentExcavations([step],[cut]);
  added+=one.addedTriangles;removed+=one.removedTriangles;
 }
 assert.deepEqual([removed,added],[673,663]);
 assert.equal(stats.removedTriangles,removed);
 assert.equal(stats.addedTriangles,added);
 assert.deepEqual(whole.geometry.index.array,step.geometry.index.array);
 for(const [name,attr] of Object.entries(whole.geometry.attributes)){
  assert.equal(attr.normalized,source.attributes[name].normalized);
  assert.deepEqual(attr.array,step.geometry.attributes[name].array,name);
 }
 const last=whole.geometry;
 assert.equal(openPermanentExcavations([whole],[{center:{x:82,z:65},width:5,depth:5}]).meshes,0);
 assert.equal(whole.geometry,last);
 console.log('PASS',indexed?'indexed':'unindexed',pieces.length,'cuts and a single replacement per modified mesh');
 for(const g of [whole.geometry,step.geometry,source])g.dispose();
 material.dispose();
}
