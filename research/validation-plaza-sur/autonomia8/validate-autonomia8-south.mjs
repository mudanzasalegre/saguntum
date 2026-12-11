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
const m=createPlazaMayorContext({contextData,project,heightAt:(x,z)=>51+(x-p.x)*.02+(z-p.z)*.015});
const group=m.group;group.updateMatrixWorld(true);
const f=m.qa.southFronts;
assert.equal(m.qa.galleries.length,2);
assert.equal(m.qa.authoredFronts.length,2);
assert.equal(f.length,2,JSON.stringify(f));
assert.deepEqual(f.map(o=>[o.body,o.openings.length,o.openings.filter(k=>k.flushGuard).length]),[
 ['cat-3459610YJ3935H_part6-0',3,2],['cat-3459610YJ3935H_part2-0',4,0],
].sort((a,b)=>f.findIndex(x=>x.body===a[0])-f.findIndex(x=>x.body===b[0])));
const probe=[];
for(const o of f){
 const across=new THREE.Vector3(-o.normal[1],0,o.normal[0]);
 const normal=new THREE.Vector3(o.normal[0],0,o.normal[1]);
 const g=group.getObjectByName('Caserío · '+o.id);
 assert(g,JSON.stringify(group.children.map(q=>q.name)));
 const ray=(y,u)=>new THREE.Raycaster(new THREE.Vector3(o.p[0],y,o.p[2]).addScaledVector(normal,.65).addScaledVector(across,u),normal.clone().negate(),0,.9);
 for(const a of o.openings){
  for(const s of [-1,1]){
   const within=ray(a.baseM+a.heightM*.54,s*a.widthM*.18).intersectObject(g,true);
   assert(within.length&&within[0].distance>.60&&!within[0].object.name.endsWith('plaster'),'Opening must be cut, not painted on the front plane '+o.id);
  }
  const wall=ray(a.baseM+a.heightM*.51,a.widthM*.51+.048).intersectObject(g,true);
  assert(wall.length&&Math.abs(wall[0].distance-.65)<.002&&wall[0].object.name.endsWith('plaster'),'Nearby wall stays on the cadastral plane '+o.id);
  probe.push({part:o.body,opening:a});
 }
 const iron=g.children.find(c=>c.name.endsWith('iron'));
 if(iron){iron.geometry.computeBoundingBox();const dots=[];const a=iron.geometry.attributes.position;for(let i=0;i<a.count;i++)dots.push(new THREE.Vector3().fromBufferAttribute(a,i).sub(new THREE.Vector3(...o.p)).dot(normal));assert(Math.max(...dots)<.043,'No projecting balcony slab or rail');}
}
console.log(JSON.stringify({pass:true,checks:probe.length*3,axis:f.map(z=>({id:z.id,width:z.widthM,center:z.p,normal:z.normal})),probe}));
m.dispose();
