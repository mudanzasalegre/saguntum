import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const [
 {Box3,Raycaster,Vector3},{createSantaMaria},{createSantaMariaContext},
 {createHeightSampler},{atlasProject:project},{createUrbanSurface}
]=await Promise.all([
 import('three'),import('../dist/js/santa-maria.js'),import('../dist/js/santa-maria-context.js'),
 import('../dist/js/terrain.js'),import('../dist/js/territory-heritage-catalog.js'),import('../dist/js/urban-surface.js')
]);
const mock=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>mock}),querySelector:()=>({checked:true})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url),'utf8'));
const landmarks=Object.fromEntries(read('landmarks').sites.map(s=>[s.id,s])),record=landmarks['santa-maria'];
const contextData=read('santa-maria-context'),visitData=read('santa-maria-visit'),data=read('cartography'),terrain=createHeightSampler(read('elevation'));
const base=process.argv[2]?(await import(pathToFileURL(process.argv[2]))).createSantaMariaContext:null;
const profile='Escalinata norte · pilastra baja oriental · stone';
const tally=group=>{const h=createHash('sha256');let n=0;group.updateMatrixWorld(true);
 group.traverse(o=>{if(!o.isMesh||o.name===profile)return;n++;h.update(o.name);h.update(JSON.stringify(o.matrixWorld.toArray()));
  for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
 });return [n,h.digest('hex')];};
const foci=m=>Object.fromEntries(Object.entries(m.focuses).map(([id,f])=>[id,[f.target.toArray(),f.offset,f.closeOffset]]));
const profiles=[['mdt',terrain],['inclinado-oeste',(x,z)=>56 + .017*x-.013*z],['inclinado-este',(x,z)=>56 + .017*x+.018*z]];
const sources=new Set(visitData.sources.map(s=>s.id)),stair=visitData.stops.find(s=>s.id==='santa-maria-escalinata');
const report=[];
for (const [label,heightAt] of profiles){
 const church=createSantaMaria({record,project,heightAt,visitData});
 const inputs={data,landmarks,project,contextData,churchFrame:church.frame,heightAt};
 const after=createSantaMariaContext(inputs),a=after.group.getObjectByName(profile),q=after.qa.northStairEastTerminal;
 assert(a?.isMesh&&Number.isFinite(q.top)&&q.top>q.datum);
 assert(q.sourceKeys.every(k=>sources.has(k)&&stair.sourceIds.includes(k)));
 assert.equal(a.userData.component,'santa-maria-escalinata');
 assert.equal(q.above,'no urn');
 assert.equal(after.qa.northStairFinial.count,1);
 const buf=a.geometry.attributes.position,p=[];
 for(let i=0;i<buf.count;i++)p.push({...after.frame.toLocal(buf.getX(i),buf.getZ(i)),y:buf.getY(i)});
 assert(p.every(v=>Number.isFinite(v.x+v.z+v.y)));
 const ext=key=>[Math.min(...p.map(v=>v[key])),Math.max(...p.map(v=>v[key]))];
 const [x0,x1]=ext('x'),[z0,z1]=ext('z'),[y0,y1]=ext('y');
 assert(x0>23.24&&x1<23.72,'only the original outer parapet band is detailed');
 assert(z0>10&&z1<10.55,'detail stays inside the original east-end exclusion');
 assert(Math.abs(y0-q.datum)<.001&&Math.abs(y1-q.top)<.001);
 const south=after.frame.toWorld(23.46,10.45),north=after.frame.toWorld(23.46,10.53);
 const ray=new Raycaster(new Vector3(north.x,q.datum+(q.top-q.datum)*.55,north.z),
  new Vector3(south.x-north.x,0,south.z-north.z).normalize(),0,.5);
 assert(ray.intersectObject(a).length>0,'low end face is visible from the plaza side');
 const top=after.qa.northStair.top;
 const clearance=[];for(const x of [19.9,21.4,22.95])for(const z of [8.7,9.3,10]){
  const probe=after.frame.toWorld(x,z);
  ray.set(new Vector3(probe.x,top+2,probe.z),new Vector3(0,-1,0));ray.far=30;
  clearance.push(ray.intersectObject(a).length===0);
 }
 assert(clearance.every(Boolean),'new stone remains out of the tread strip');
 assert.equal(after.selectFocus('santa-maria-escalinata').id,'santa-maria-escalinata');
 after.setReadingMode('periods');assert(a.visible);after.setReadingMode('materials');
 if(base){
  const before=base(inputs);
  assert.deepEqual(tally(after.group),tally(before.group));
  for (const k of ['northStair','northStairFinial','stairSurfaces','groundSamples'])assert.deepEqual(after.qa[k],before.qa[k]);
  for (const k of ['plan','patches','exclusions'])assert.deepEqual(after[k],before[k]);
  assert.deepEqual(foci(after),foci(before));
  before.dispose();
 }
 let terrainToeClearanceM=null;
 if(label==='mdt'){
  const ground=createUrbanSurface({data:{buildings:[],roads:[]},project,heightAt,exclusions:[],patches:[...church.patches,...after.patches]}).groundHeight;
  const foot=after.frame.toWorld(23.46,10.39);
  terrainToeClearanceM=q.datum-ground(foot.x,foot.z);
  assert(terrainToeClearanceM<.14&&terrainToeClearanceM>-.22,'foot is anchored to the existing edge without changing the grade');
  const box=new Box3().setFromObject(a);assert(!box.isEmpty());
 }
 report.push({label,treads:after.qa.stairSurfaces.length,unchangedMeshes:base?tally(after.group)[0]:null,triangles:buf.count/3,
  localExtents:{x:[x0,x1],z:[z0,z1]},terrainToeClearanceM,clearanceRays:clearance.length});
 after.dispose();for(const r of church.group.userData.ownedResources.geometries)r.dispose();
}
console.log(JSON.stringify({pass:true,models:report},null,2));
