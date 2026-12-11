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
const floor=(x,z)=>51+(x-p.x)*.02+(z-p.z)*.015;
const m=createPlazaMayorContext({contextData,project,heightAt:floor}),group=m.group;
group.updateMatrixWorld(true);
const side=group.getObjectByName('Pavimento · autonomia-8-lateral · setts');
assert(side&&side.userData.materialKind==='paving'&&!side.castShadow);
const surfaces=[];
group.traverse(q=>{if(q.isMesh&&q.userData.materialKind==='paving')surfaces.push(q);});
const ray=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,110,z),new THREE.Vector3(0,-1,0),0,100);
const count=new Set(),poses=[];
for(const f of m.qa.authoredFronts){
 const [x,,z]=f.p,[nx,nz]=f.normal;
 const center=[];
 for(const dist of[-.70,.20,.63,1.3,1.9,2.4,3.0,3.5,4.0,4.5,5.0,5.5]){
   const X=x+dist*nx,Z=z+dist*nz,r=ray(X,Z).intersectObjects(surfaces,false);
   const ids=[...new Set(r.map(h=>h.object.name))];
   center.push({d:dist,ids});
   assert(r[0],`No bare terrain along the test path: ${f.id} ${dist}`);
   assert(Math.abs(r[0].point.y-floor(X,Z)-.105)<.00015,'Paving follows the inherited grade');
   assert(ids.length===1,'The approach is not stacked on another paved surface');
   count.add(ids[0]);poses.push([X,Z]);
 }
 console.log(f.id,center);
}
assert(count.has(side.name)&&[...count].some(n=>n.includes('vila')));
const pos=side.geometry.attributes.position;
let area=0,probes=0;
for(let i=0;i<pos.count;i+=3){
 const a=new THREE.Vector3().fromBufferAttribute(pos,i),b=new THREE.Vector3().fromBufferAttribute(pos,i+1),c=new THREE.Vector3().fromBufferAttribute(pos,i+2);
 const ar=Math.abs((b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z))*.5;
 area+=ar;if(ar<.000001)continue;
 const r=ray((a.x+b.x+c.x)/3,(a.z+b.z+c.z)/3).intersectObjects(surfaces,false);
 assert(r.length&&[...new Set(r.map(h=>h.object.name))].join('')===side.name,'No double paving at patch triangle centres');
 probes++;
}
assert(area>18&&area<45,'Scoped to two cadastral fronts');
console.log(JSON.stringify({pass:true,continuitySamples:poses.length,nonOverlappingPatchTriangles:probes,areaM2:area,stages:[...count],positions:poses}));
m.dispose();
