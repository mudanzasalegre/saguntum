// Current upper seating: both runtime projections, intact axial gap and
// unchanged historic view. Run from the repository root with Node 24+.
// Optional comparison: --baseline /path/to/clean/baseline
// Optional targeted fallback export: --update-static-plan
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/assets/vendor/three.core.js';
import {project as simulator,terrainSampler} from '../dist/js/territory-coordinates.js';
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:new URL('../dist/assets/vendor/three.module.js',import.meta.url).href,shortCircuit:true}
 :next(s,c);}});
const canvasContext=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>canvasContext})};
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {createTheatre,OUTER_CAVEA_FACE}=await import('../dist/js/theatre.js');
const {createPreReformTheatre}=await import('../dist/js/theatre-pre-reform-assembly.js');
const basename=process.argv.indexOf('--baseline');
const importBase=name=>import(pathToFileURL(resolve(process.argv[basename+1],`dist/js/${name}`)).href);
const old=basename<0?null:(await importBase('theatre.js')).createTheatre;
const oldHistoric=basename<0?null:(await importBase('theatre-pre-reform-assembly.js')).createPreReformTheatre;
const file=name=>readFileSync(new URL('../dist/assets/'+name,import.meta.url));
const json=name=>JSON.parse(file(name));
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,file('territory/'+g.heights));
const world=json('territory/world.json'),sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const regional=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let y=0;y<regional.height;y++)for(let i=y*regional.width+1,end=(y+1)*regional.width;i<end;i++) regional.data[i]+=regional.data[i-1];
const simHeight=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional:[regional]});
const atlasHeight=createHeightSampler(json('data/elevation.json'));
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const visitData=json('data/theatre-visit.json'),data=json('data/cartography.json');
const target='portico-gradas-actuales';
const fallbackFile=new URL('../dist/assets/data/theatre-plan.json',import.meta.url);
const fallback=JSON.parse(readFileSync(fallbackFile));
const selected=y=>y.components.filter(c=>c.id===target);
const pos=(a,r,y)=>new T.Vector3(r*Math.cos(a*Math.PI/180),y,r*Math.sin(a*Math.PI/180));
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const round=v=>Math.round(v*1e6)/1e6;
const profiles=[35.17,36.16,37.13,37.98];
const levels=[17.8,18.6,19.4,20.2];
const degrees=OUTER_CAVEA_FACE.angles.map(p=>p.map(t=>round(t*180/Math.PI)));
assert.deepEqual(degrees,[[42,87.48],[92.52,124]]);
function geometryHash(root,exclude=()=>false){
 const h=createHash('sha256');root.traverse(o=>{
  if(!o.isMesh||exclude(o)) return;
  h.update(o.name);
  for(const a of Object.values(o.geometry.attributes)) h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
 });return h.digest('hex');
}
function tests(model){
 model.updateMatrixWorld(true);
 const candidate=model.children.filter(m=>m.isMesh&&m.userData.component==='portico');
 const upper=candidate.filter(m=>m.material.name.includes('caveaSlab')||m.material.name.includes('outerCaveaStone')||m.material.name.endsWith('· edge'));
 assert(upper.length>=3,`not upper seating ${candidate.map(m=>m.material.name)}`);
 const drop=(a,r)=>{ray.set(model.localToWorld(pos(a,r,24)),down);ray.far=11;
  const h=ray.intersectObjects(upper)[0];return h?round(h.point.y-model.position.y):null;};
 const front=(a,y)=>{const start=model.localToWorld(pos(a,41,y)),v=model.localToWorld(pos(a,37,y)).sub(start).normalize();ray.set(start,v);ray.far=4;
  const h=ray.intersectObjects(upper)[0];return h?round(model.worldToLocal(h.point).length()):null;};
 return {drop,front};
}
for(const [viewer,project,heightAt] of [['Atlas',atlas,atlasHeight],['Simulador',simulator,simHeight]]){
 const args={project,heightAt,visitData,data},model=createTheatre(args),m=tests(model);
 const expected=selected(model.userData.visit.plan);
 assert.equal(expected.length,2);
 if(viewer==='Atlas'&&process.argv.includes('--update-static-plan')){
  const patched=fallback.components.map(c=>c.id===target?expected.shift():c);
  assert.equal(patched.filter(c=>c.id===target).length,2);assert.equal(expected.length,0);
  writeFileSync(fallbackFile,JSON.stringify({...fallback,components:patched}));
 }else if(viewer==='Atlas')assert.deepEqual(selected(fallback),expected);
 const samples={newSeats:0,oldSeats:0,clear:0,face:0};
 const legacyModel=old?.(args),previous=legacyModel?tests(legacyModel):null;
 for(const a of [43,45,48,50,53,56,59,61,63,117,119,121,123]){
  for(const [j,r] of profiles.entries()){
   assert(Math.abs(m.drop(a,r)-levels[j])<.001,`${viewer} upper rows at ${a}/${r}: ${m.drop(a,r)}`);
   if(previous)assert.equal(previous.drop(a,r),null,`previous upper seats unexpectedly present at ${a}/${r}`);
   samples.newSeats++;
  }
  for(const y of [17.24,18.54,19.84,20.12]){const hit=m.front(a,y);assert(hit!==null,`${viewer} lacks exterior face at ${a}/${y}`);assert(Math.abs(Math.sqrt(hit*hit-y*y)-38.65)<.025);if(previous)assert.equal(previous.front(a,y),null);samples.face++;}
 }
 for(const a of [66,69,75,82,85,94,97,102,108,113])for(const [j,r] of profiles.entries()){
  assert(Math.abs(m.drop(a,r)-levels[j])<.001);if(previous)assert(Math.abs(m.drop(a,r)-previous.drop(a,r))<.001);
  samples.oldSeats++;
 }
 for(const a of [39,40,88.4,89.3,90,90.7,91.6,125.5,127]) for(const r of profiles){
  assert.equal(m.drop(a,r),null,`unverified fill in gap/outside seat bounds: ${a}/${r}`);if(previous)assert.equal(previous.drop(a,r),null);
  samples.clear++;
 }
 const v=model.userData.visit;
 assert.equal(v.stats.stops,16);
 for(const stop of visitData.stops){assert.equal(v.selectFocus(stop.id).id,stop.id);}
 assert.equal(v.selectFocus(null),null);
 const h=createPreReformTheatre({project,heightAt});
 const historic=geometryHash(h.sheet);
 if(oldHistoric)assert.equal(historic,geometryHash(oldHistoric({project,heightAt}).sheet));
 if(legacyModel){
  const ex=o=>o.userData.component==='portico';
  assert.equal(geometryHash(model,ex),geometryHash(legacyModel,ex));
  const original=legacyModel.userData.visit;
  assert.deepEqual(v.qa.openings,original.qa.openings);
  assert.equal(JSON.stringify(v.focuses),JSON.stringify(original.focuses));
  for(let a=0;a<181;a+=2){const p=model.localToWorld(pos(a,42,0));assert.equal(model.userData.surfaceHeight(p.x,p.z,heightAt(p.x,p.z)),legacyModel.userData.surfaceHeight(p.x,p.z,heightAt(p.x,p.z)));}
 }
 console.log(JSON.stringify({viewer,...samples,stops:v.stats.stops,historic,baseline:!!legacyModel}));
}
