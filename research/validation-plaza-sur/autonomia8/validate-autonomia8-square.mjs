import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createPlazaMayorContext}=await import('../../../dist/js/plaza-mayor-context.js');
const {project}=await import('../../../dist/js/territory-coordinates.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const contextData=JSON.parse(fs.readFileSync('dist/assets/data/plaza-mayor-context.json','utf8')),p=project(...contextData.coordinate);
const grade=(x,z)=>51+(x-p.x)*.02+(z-p.z)*.015;
const m=createPlazaMayorContext({contextData,project,heightAt:grade}),model=m.group;
model.updateMatrixWorld(true);
const get=name=>model.getObjectByName('Pavimento · '+name+' · setts');
const a=get('autonomia-8-encuentro'),side=get('autonomia-8-lateral'),square=get('pavimento');
assert(a&&side&&square&&a.userData.baseMap===square.userData.baseMap);
assert(a.userData.materialKind==='paving'&&!a.castShadow);
const surfaces=[];model.traverse(o=>{if(o.isMesh&&o.userData.materialKind==='paving')surfaces.push(o);});
const ray=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,110,z),new THREE.Vector3(0,-1,0),0,100).intersectObjects(surfaces,false);
const sample=[];let continuitySamples=0;
for(const [part,i] of [[6,4],[4,1]]){
 const r=contextData.buildings.find(o=>o.id===`cat-3459610YJ3935H_part${part}-0`),v=r.coordinates.map(q=>project(...q));
 const l=v[i],r0=v[i+1],w=Math.hypot(r0.x-l.x,r0.z-l.z),nx=(r0.z-l.z)/w,nz=(l.x-r0.x)/w;
 for(const t of [.12,.50,.88]){
  const x=l.x+(r0.x-l.x)*t,z=l.z+(r0.z-l.z)*t,stages=new Set();
  for(let step=0;step<18;step++){
   const dist=.22+step*.4,X=x+nx*dist,Z=z+nz*dist,h=ray(X,Z),n=new Set(h.map(q=>q.object));
   assert(h.length&&n.size===1,'Continuous single paving across the public apron');
   assert(Math.abs(h[0].point.y-grade(X,Z)-.105)<.00015);
   stages.add(h[0].object);continuitySamples++;
   if(t===.5&&dist>=.60)sample.push([X,Z]);
  }
  assert(stages.has(a)&&stages.has(square),'Reach the original paved square from the new apron');
 }
}
const tip=contextData.buildings.find(o=>o.id==='cat-3459610YJ3935H_part4-0').coordinates[1],turn=project(...tip),turnStages=new Set();
const bend=[];
for(let i=0;i<9;i++){
 const t=-.24+i*.247,x=turn.x+1.35*Math.cos(t),z=turn.z+1.35*Math.sin(t),h=ray(x,z),owners=new Set(h.map(q=>q.object));
 assert(h.length&&owners.size===1,'The pavement turns the corner without a bare strip or overlapping floor');
 assert(Math.abs(h[0].point.y-grade(x,z)-.105)<.00015);
 turnStages.add(h[0].object);bend.push([x,z]);
}
assert(turnStages.has(a)&&turnStages.has(side),'Round the corner from the east approach to the square apron');
const vertices=a.geometry.attributes.position,U=a.geometry.attributes.uv;
let triangles=0,area=0;
for(let i=0;i<vertices.count;i+=3){
 const t=[i,i+1,i+2].map(j=>new THREE.Vector3().fromBufferAttribute(vertices,j));
 const [l,c,r]=t,ar=Math.abs((c.x-l.x)*(r.z-l.z)-(r.x-l.x)*(c.z-l.z))*.5;
 if(ar<.000002)continue;
 const h=ray((l.x+r.x+c.x)/3,(l.z+r.z+c.z)/3),objects=new Set(h.map(q=>q.object));
 assert(h.length&&objects.size===1&&objects.has(a),'The added mesh is outside the road, gallery and original area layers');
 for(let j=0;j<3;j++)assert(Math.abs(U.getX(i+j)-t[j].x/1.8)<.0004&&Math.abs(U.getY(i+j)-t[j].z/1.8)<.00014,'World-aligned setts carry through the seam');
 area+=ar;triangles++;
}
assert(area>18&&area<72);
assert.equal(m.qa.galleries.length,2);
assert.equal(m.qa.southFronts.length,2);
console.log(JSON.stringify({pass:true,continuitySamples,nonOverlappingPatchTriangles:triangles,areaM2:area,turnSamples:bend.length,simCoordinates:[...sample,...bend]}));
m.dispose();
