import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const [{createPlazaMayorContext},{createPlazaMayor},{project}]=await Promise.all([
 import('../../../dist/js/plaza-mayor-context.js'),import('../../../dist/js/plaza-mayor.js'),import('../../../dist/js/territory-coordinates.js')]);
const ctx=new Proxy({},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:256,height:256,getContext:()=>ctx})};
const read=name=>JSON.parse(fs.readFileSync('dist/assets/data/'+name+'.json','utf8'));
const contextData=read('plaza-mayor-context'),visitData=read('plaza-mayor-visit'),p=project(...contextData.coordinate);
const grade=(x,z)=>51+(x-p.x)*.02+(z-p.z)*.015;
const m=createPlazaMayorContext({contextData,project,heightAt:grade}),model=m.group;
const plaza=createPlazaMayor({record:{coordinate:contextData.coordinate},contextData,visitData,project,heightAt:grade});
model.updateMatrixWorld(true);plaza.group.updateMatrixWorld(true);
const patch='Pavimento · almudin-oeste · setts',surfaces=[];
model.traverse(o=>{if(o.isMesh&&o.userData.materialKind==='paving')surfaces.push(o);});
for(const address of [14,15,16,17]){const mesh=plaza.group.getObjectByName(`Plaça Major · soportal-${address} · paving`); if(!mesh)throw Error('Missing portico pavement '+address);surfaces.push(mesh);}
const ray=(x,z)=>new THREE.Raycaster(new THREE.Vector3(x,110,z),new THREE.Vector3(0,-1,0),0,100).intersectObjects(surfaces,false);
const samples=[];
for(const r of plaza.group.userData.visit.qa.openings.filter(o=>/^soportal-(14|15|16|17)-/.test(o.id))){
 const [a,,c]=r.origin,[dx,,dz]=r.direction,list=[];
 for(let t=-1.85;t<=4.2;t+=.16){
  const x=a-dx*t,z=c-dz*t,hit=ray(x,z),owners=[...new Set(hit.map(q=>q.object.name))];
  list.push({fromGateM:+(t+.85).toFixed(2),x,z,h:hit[0]?.point.y??null,surfaces:owners});
 }
 samples.push({opening:r.id,list});
}
const geo=model.getObjectByName(patch)?.geometry,overlaps=[];
let n=0,area=0;
if(geo){const p=geo.attributes.position; for(let i=0;i<p.count;i+=3){const[l,c,r]=[i,i+1,i+2].map(j=>new THREE.Vector3().fromBufferAttribute(p,j));
 const ar=.5*Math.abs((c.x-l.x)*(r.z-l.z)-(r.x-l.x)*(c.z-l.z));if(ar<.000002)continue;
 const x=(l.x+c.x+r.x)/3,z=(l.z+c.z+r.z)/3,h=ray(x,z),names=[...new Set(h.map(q=>q.object.name))];
 if(names.length!==1||names[0]!==patch)overlaps.push({x,z,names}); n++;area+=ar;
}}
assert(samples.length===5&&samples.every(o=>o.list.every(s=>s.surfaces.length===1)),'Walk between the plaza and the four existing porticoes');
const n15=samples.filter(o=>o.opening.startsWith('soportal-15-')).flatMap(o=>o.list);
assert(n15.some(o=>o.surfaces[0]===patch)&&n15.some(o=>o.surfaces[0]==='Plaça Major · soportal-15 · paving'),'The outer strip stays distinct from the original slab');
assert(n15.filter(o=>o.surfaces[0]===patch).every(o=>Math.abs(o.h-grade(o.x,o.z)-.105)<.00015),'No new curb on the plaza grade');
assert(n>=120&&area>7&&area<20&&overlaps.length===0,'A narrow strip with no coincident faces');
console.log(JSON.stringify({pass:true,paths:samples,nondegenerate:n,overlapCount:overlaps.length,areaM2:area}));
m.dispose();
