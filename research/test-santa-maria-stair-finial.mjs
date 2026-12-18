// Node 24, vendored Three; --baseline optionally compares all unrelated geometry.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const {createSantaMariaContext}=await import('../dist/js/santa-maria-context.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>({checked:true})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const landmarks=Object.fromEntries(read('landmarks.json').sites.map(s=>[s.id,s])),record=landmarks['santa-maria'];
const data=read('cartography.json'),contextData=read('santa-maria-context.json'),visitData=read('santa-maria-visit.json');
const input={data,landmarks,project,contextData};
const budgets=[];
const baselinePath=process.argv.includes('--baseline')?process.argv[process.argv.indexOf('--baseline')+1]:null;
const old=baselinePath?(await import(pathToFileURL(baselinePath))).createSantaMariaContext:null;
const hitGroup='Escalinata norte · remate conservado · stone';
const mesh=(g)=>g.getObjectByName(hitGroup);
const digest=(group)=>{const h=createHash('sha256');let n=0;group.updateMatrixWorld(true);
 group.traverse(o=>{if(!o.isMesh||o.name===hitGroup)return;++n;h.update(o.name);h.update(JSON.stringify(o.matrixWorld.toArray()));for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));});return[n,h.digest('hex')];};
for(const slope of [-.013,.018]){
 const heightAt=(x,z)=>56+.017*x+slope*z;
 const church=createSantaMaria({record,project,heightAt,visitData});
 const originalPosition=church.frame.toWorld(19.42,.35);
 const attrs={...input,churchFrame:church.frame,heightAt};
 const model=createSantaMariaContext(attrs),finial=mesh(model.group),q=model.qa.northStairFinial;
 assert.equal(q.count,1);assert.equal(q.viewFromCavallers,'right');assert(finial?.isMesh&&Number.isFinite(q.local[1]));
 assert(q.local[0]>23.6&&q.local[2]<-2.0);
 const buf=finial.geometry.attributes.position;
 const domain=Array.from({length:buf.count},(_,i)=>({...model.frame.toLocal(buf.getX(i),buf.getZ(i)),y:buf.getY(i)}));
 const [fx,fy,fz]=q.local;const lower=(key)=>Math.min(...domain.map(p=>p[key])),upper=(key)=>Math.max(...domain.map(p=>p[key]));
 assert(Math.abs(lower('y')-fy)<.00001&&Math.abs(upper('y')-(fy+q.height))<.00001);
 assert(Math.abs(lower('z')-(fz-q.diameter/2))<.0001&&Math.abs(upper('z')-(fz+q.diameter/2))<.0001);
 assert(lower('x')>23.44,'ornament stays on the cap, outside the 19.7 to 23.2 m stair tread strip');
 // The surviving value is consistently to the observer's right (negative Z).
 const ray=new THREE.Raycaster(),outward=new THREE.Vector3(Math.cos(model.frame.yaw),0,-Math.sin(model.frame.yaw));
 const reach=(x,y,z)=>{const p=model.frame.toWorld(x,z);ray.set(new THREE.Vector3(p.x,y,p.z),outward.clone().negate());ray.far=2;return ray.intersectObject(finial,false).length>0;};
 for(const dy of [.036,.158,.325,.45])assert(reach(25.1,fy+dy,fz));
 for(const dy of [.036,.158,.325,.45])assert(!reach(25.1,fy+dy,.35+2.05+.36),'opposite pier remains empty');
 const focuses=Object.keys(model.focuses);assert(focuses.includes('santa-maria-escalinata'));assert.equal(model.selectFocus('santa-maria-escalinata').id,'santa-maria-escalinata');
 model.setReadingMode('periods');assert(finial.visible);model.setReadingMode('materials');
 let unchanged=null;
 if(old){
  const base=old(attrs);const inspectGroup=o=>Object.fromEntries(Object.entries(o.focuses).map(([id,f])=>[id,[f.target.toArray(),f.offset,f.closeOffset]]));
  unchanged=digest(model.group)[0];assert.deepEqual(digest(model.group),digest(base.group));assert.deepEqual(inspectGroup(model),inspectGroup(base));
  for(const key of ['northStair','stairSurfaces','groundSamples'])assert.deepEqual(model.qa[key],base.qa[key]);
  for(const key of ['plan','patches','exclusions'])assert.deepEqual(model[key],base[key]);
  base.dispose();
 }
 assert(q.local.every(Number.isFinite)&&Number.isFinite(originalPosition.x));
 budgets.push({slope,onlyAddedFinial:true,clearThreshold:true,unchangedMeshes:unchanged,triangles:buf.count/3,treads:model.qa.stairSurfaces.length});
 if(process.argv.includes('--triangles')&&slope<0){const out=process.argv[process.argv.indexOf('--triangles')+1];writeFileSync(out,JSON.stringify({xyz:q.local,points:domain}));}
 model.dispose();
}
console.log(JSON.stringify({pass:true,models:budgets}));
