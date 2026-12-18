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
const target='cubierta',path=new URL('../dist/assets/data/theatre-plan.json',import.meta.url),fallback=JSON.parse(readFileSync(path));
const {THEATRE_CANOPY_ENVELOPE:E}=await import('../dist/js/theatre.js');
assert.deepEqual([E.width,E.frontZ,E.backZ,E.crown],[46.1,-4.55,-18.7,20.2]);
const positions={inside:[],flanks:[],sky:[],wall:[]};
for(const x of [-22.9,-21.3,-17,-12.75,-8.5,-4.25,0,4.25,8.5,12.75,17,21.3,22.9])for(const z of [-4.7,-5.5,-7,-9,-11,-13,-15,-17,-18.5]) positions.inside.push([x,z]);
for(const x of [-25.6,-24.4,-23.4,23.4,24.4,25.6])for(const z of [-5.5,-7.5,-9,-11.5,-14,-16.5,-18.4]) positions.flanks.push([x,z]);
for(const x of [-20,-16,-12,-8,-4,0,4,8,12,16,20])for(const z of [-19.05,-19.45,-20.4,-21.05,-21.7,-22.05]) positions.sky.push([x,z]);
for(const x of [-20,-16,-12,-8,-4,0,4,8,12,16,20])positions.wall.push([x,-22.77]);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
const roof=m=>m.children.filter(o=>o.isMesh&&o.userData.component===target);
function digest(root,exclude=()=>false){
 const h=createHash('sha256');root.traverse(o=>{
  if(!o.isMesh||exclude(o)) return;h.update(o.name);
  for(const a of Object.values(o.geometry.attributes)) h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
 });return h.digest('hex');
}
function top(m,objects,[x,z]){
 ray.set(m.localToWorld(new T.Vector3(x,27,z)),down);ray.far=14;
 const h=ray.intersectObjects(objects)[0];return h?h.point.y-m.position.y:null;
}
for(const [viewer,project,heightAt] of [['Atlas',atlas,atlasHeight],['Simulador',simulator,simHeight]]){
 const args={project,heightAt,data,visitData},m=createTheatre(args),prior=old?.(args);m.updateMatrixWorld(true);prior?.updateMatrixWorld(true);
 const R=roof(m),oldR=prior?roof(prior):null,all=m.children.filter(o=>o.isMesh),localMax=R.reduce((a,t)=>{
  const p=t.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   assert(Math.abs(p.getX(i))<=E.width/2+.001,`elemento de cubierta fuera del ancho: ${t.name}`);
   assert(p.getZ(i)>=E.backZ-.02&&p.getZ(i)<=E.frontZ+.02,`elemento fuera del largo: ${t.name}`);
   a=Math.max(a,p.getY(i));
  }return a;
 },0);assert(Math.abs(localMax-20.2)<.066,`coronacion ${localMax}`);
 for(const a of positions.inside){const y=top(m,R,a);assert(y!==null,`${viewer} tiene un agujero bajo faldón en ${a}`);const expected=E.crown+(a[1]-E.frontZ)*E.slope;assert(Math.abs(y-expected)<.065,`${viewer} desviacion ${y-expected} en ${a}`);}
 for(const a of positions.flanks){assert.equal(top(m,R,a),null,`${viewer} tiene un vuelo no documentado en ${a}`);if(prior)assert.notEqual(top(prior,oldR,a),null);}
 for(const a of positions.sky){assert.equal(top(m,R,a),null,`${viewer} cubre la franja trasera en ${a}`);if(prior)assert.notEqual(top(prior,oldR,a),null);const y=top(m,all,a);assert(y!==null&&y<18.9&&y>16.36,`${viewer} pierde el nivel existente de la banda: ${a}/${y}`);}
 for(const a of positions.wall){const y=top(m,all,a);assert(y!==null&&Math.abs(y-E.crown)<.005,`${viewer} mueve el muro trasero en ${a}`);}
 const v=m.userData.visit;
 assert.equal(v.stats.stops,16);
 for(const s of visitData.stops){assert.equal(v.selectFocus(s.id)?.id,s.id);}v.selectFocus(null);
 const names=(style,id)=>all.filter(x=>x.userData.component===id).every(e=>e.visible===style);
 assert.equal(names(true,target),true);v.setSection(true);assert.equal(names(false,target),true);v.setSection(false);assert.equal(names(true,target),true);
 const histor=createPreReformTheatre({project,heightAt});const historic=digest(histor.sheet);
 if(prior){
  assert.equal(digest(m,o=>o.userData.component===target),digest(prior,o=>o.userData.component===target));
  assert.deepEqual(v.qa.openings,prior.userData.visit.qa.openings);
  assert.equal(JSON.stringify(v.focuses),JSON.stringify(prior.userData.visit.focuses));
  assert.equal(historic,digest(oldHistoric({project,heightAt}).sheet));
 }
 if(viewer==='Atlas'){
  const item=v.plan.components.find(c=>c.id===target);assert(item);
  if(process.argv.includes('--update-static-plan'))writeFileSync(path,JSON.stringify({...fallback,components:fallback.components.map(c=>c.id===target?item:c)}));
  else assert.deepEqual(fallback.components.find(c=>c.id===target),item);
 }
 console.log(JSON.stringify({viewer,inside:positions.inside.length,flanks:positions.flanks.length,rearSky:positions.sky.length,rearWall:positions.wall.length,stops:v.stats.stops,historic}));
}
