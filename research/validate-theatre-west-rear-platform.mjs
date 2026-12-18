// Registered low west approach: footprint, retaining contact and unchanged
// historic geometry. Run from root with Node 24, --baseline for regression,
// or --update-static-plan to refresh only the single new fallback footprint.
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
const {createTheatre}=await import('../dist/js/theatre.js');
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
const oldPlan=basename<0?null:JSON.parse(readFileSync(resolve(process.argv[basename+1],'dist/assets/data/theatre-plan.json')));
const {WEST_REAR_PLATFORM:R}=await import('../dist/js/theatre-west-rear-platform.js');
const {theatreEnvironsSourceData}=await import('../dist/js/theatre-environs.js');
const {sampleHeritageBarriers,createHeritageCollision}=await import('../dist/js/territory-collision-heritage.js');
const target='entorno-zocalo-poniente',id='zocalo-poniente-plataforma';
const path=new URL('../dist/assets/data/theatre-plan.json',import.meta.url),fallback=JSON.parse(readFileSync(path));
const ray=new T.Raycaster();
const d=(a,b,t)=>T.MathUtils.lerp(a,b,t);
const coords=(a,b,n)=>Array.from({length:n},(_,i)=>d(a,b,(i+.5)/n));
const inside=coords(R.minX,R.maxX,15).flatMap(x=>coords(R.north,R.south,10).map(z=>[x,z]));
const outside=[...coords(R.minX,R.maxX,12).map(x=>[x,R.north-.12]),...coords(R.north,R.south,12).flatMap(z=>[[R.minX-.12,z],[R.maxX+.12,z]])];
function digest(m,exclude=()=>false){
 const h=createHash('sha256');m.traverse(o=>{
  if(!o.isMesh||exclude(o))return;
  h.update(o.name);
  for(const a of Object.values(o.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index?.array;if(i)h.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
 });return h.digest('hex');
}
for(const [viewer,project,heightAt]of[['Atlas',atlas,atlasHeight],['Simulador',simulator,simHeight]]){
 const args={project,heightAt,data,visitData},m=createTheatre(args),v=m.userData.visit,prev=old?.(args),hist=createPreReformTheatre({project,heightAt});
 m.updateMatrixWorld(true);prev?.updateMatrixWorld(true);
 const newParts=m.children.filter(o=>o.isMesh&&o.userData.component===target),all=m.children.filter(o=>o.isMesh);
 const hit=(parts,x,y,z,axis=new T.Vector3(0,-1,0),far=28)=>{
  ray.set(m.localToWorld(new T.Vector3(x,y,z)),axis.clone().transformDirection(m.matrixWorld));ray.far=far;
  const h=ray.intersectObjects(parts)[0];
  return h?m.worldToLocal(h.point):null;
 };
 assert.equal(newParts.length,2);
 for(const [x,z]of inside){
  const y=hit(newParts,x,16,z)?.y;
  assert(Math.abs(y-R.top)<2e-6,`unfilled deck: ${viewer} ${x} ${z} ${y}`);
  const world=m.localToWorld(new T.Vector3(x,0,z)),raw=heightAt(world.x,world.z);
  assert(heightAt(world.x,world.z)<m.position.y+R.top-.40);
  if(prev){
   assert.equal(m.userData.surfaceHeight(world.x,world.z,raw),prev.userData.surfaceHeight(world.x,world.z,raw));
   const hh=hit(prev.children.filter(o=>o.isMesh),x,2.0,z)?.y;
   assert(!Number.isFinite(hh)||hh<R.top-.10,`pre-existing mesh at ${x} ${z} ${hh}`);
  }
 }
 for(const [x,z]of outside)assert.equal(hit(newParts,x,16,z),null,`wall/roof extends beyond trace ${x} ${z}`);
 let clearance=Infinity,wallChecks=0;
 const edges=[
  [R.minX,R.maxX,t=>[t,R.north],[0,0,1],[0,-.7]],
  [R.north,R.south,t=>[R.minX,t],[1,0,0],[-.7,0]],
  [R.north,R.south,t=>[R.maxX,t],[-1,0,0],[.7,0]]
 ];
 for(const [a,b,map,dir,delta] of edges)for(const t of coords(a,b,13)){
  const [x,z]=map(t),p=m.localToWorld(new T.Vector3(x,0,z)),raw=heightAt(p.x,p.z);
  const surface=m.userData.surfaceHeight(p.x,p.z,raw),g=surface-m.position.y;
  for(const n of [g-.22,g+.18,.79]){
   const h=hit(newParts,x+delta[0],n,z+delta[1],new T.Vector3(...dir),1.2);
   assert(h&&Math.hypot(h.x-x,h.z-z)<2e-5,`floating/unclosed wall: ${viewer} ${x} ${z} ${n}`);wallChecks++;
  }
  clearance=Math.min(clearance,R.top-g);
  if(prev)assert.equal(m.userData.surfaceHeight(p.x,p.z,raw),prev.userData.surfaceHeight(p.x,p.z,raw));
 }
 // Continuous surface across the shared edge and no interception at the
 // lower rear aisle or the mapped steps on the opposite side.
 for(const x of coords(R.minX,R.maxX,18)){
  for(const dz of [-.018,.018])assert(Math.abs(hit(all,x,2.0,R.south+dz)?.y-R.top)<2e-6,`poor join ${x} ${dz}`);
 }
 const road=v.qa.environs.paths.find(p=>p.id==='180732340');
 assert(road.segments>0);const mappedPoints=m.userData.environs.qa.sourceWayIds;
 const floor=(x,z)=>m.userData.surfaceHeight(x,z,heightAt(x,z));
 const barriers=sampleHeritageBarriers(m,floor,mesh=>newParts.includes(mesh));
 assert(barriers.length>0,'the added retaining wall must not be walk-through');
 const collision=createHeritageCollision({walkBarriers:[barriers]});
 let pathSamples=0;
 for(const {points,width} of [...theatreEnvironsSourceData.paths,...theatreEnvironsSourceData.adjacentRoads]){
  for(let i=1;i<points.length;i++){
   const [x0,z0]=points[i-1],[x1,z1]=points[i],L=Math.hypot(x1-x0,z1-z0),m0=-(z1-z0)/L,m1=(x1-x0)/L;
   for(const at of coords(0,1,Math.ceil(L/.65)))for(const side of [-.5,0,.5]){
    const x=d(x0,x1,at)+m0*width*side,z=d(z0,z1,at)+m1*width*side;
    const p=m.localToWorld(new T.Vector3(x,0,z));
    assert(collision.safeToWalk(p.x,p.z,.32,floor(p.x,p.z)),`retaining wall blocks existing path at ${x} ${z}`);
    pathSamples++;
   }
  }
 }
 if(prev){
  assert.deepEqual(v.qa.openings,prev.userData.visit.qa.openings);
  assert.deepEqual(v.qa.environs.paths,prev.userData.visit.qa.environs.paths);
  assert.deepEqual(m.userData.environs.roadIds,prev.userData.environs.roadIds);
  assert.equal(digest(m,o=>o.userData.component===target),digest(prev));
  assert.equal(digest(hist.sheet),digest(oldHistoric({project,heightAt}).sheet));
  assert.equal(JSON.stringify(v.focuses),JSON.stringify(prev.userData.visit.focuses));
 }
 for(const stop of visitData.stops)assert.equal(v.selectFocus(stop.id)?.id,stop.id);
 assert.equal(v.stats.stops,16);
 const candidate=v.plan.components.find(c=>c.id===id);
 if(viewer==='Atlas'){
  if(process.argv.includes('--update-static-plan')){
   writeFileSync(path,JSON.stringify({...fallback,components:[...fallback.components.filter(c=>c.id!==id),candidate]}));
  }else assert.deepEqual(fallback.components.find(c=>c.id===id),candidate);
  if(basename>=0)assert.deepEqual(fallback.components.filter(c=>c.id!==id),oldPlan.components.filter(c=>c.id!==id));
 }
 if(viewer==='Atlas'&&process.env.DUMP_WEST_PLATFORM){
  const geometry=g=>g.children.filter(o=>o.isMesh).map(o=>{
   const geo=o.geometry,c=o.material.color,a=geo.attributes.position.array,k=geo.attributes.color?.array;
   return{mesh:o.name,color:[c.r,c.g,c.b],triangles:Buffer.from(a.buffer,a.byteOffset,a.byteLength).toString('base64'),
    colors:k?Buffer.from(k.buffer,k.byteOffset,k.byteLength).toString('base64'):null};
  });
  assert(prev);
  const heights=new Map(),positions=[];
  function localGround(x,z){
   const k=x+':'+z;if(heights.has(k))return heights.get(k);
   const p=m.localToWorld(new T.Vector3(x,0,z)),y=m.userData.surfaceHeight(p.x,p.z,heightAt(p.x,p.z))-m.position.y;
   const q=[x,y,z];heights.set(k,q);return q;
  }
  for(let x=-84;x<72;x+=1.2)for(let z=-85;z<80;z+=1.2){
   const a=localGround(x,z),b=localGround(x,z+1.2),c=localGround(x+1.2,z+1.2),d=localGround(x+1.2,z);
   positions.push(...a,...b,...c,...a,...c,...d);
  }
  const relief={mesh:'Terreno local del Atlas · muestreo de la superficie efectiva',color:[.20,.183,.126],
   triangles:Buffer.from(new Float32Array(positions).buffer).toString('base64'),colors:null};
  writeFileSync(resolve(process.env.DUMP_WEST_PLATFORM,'antes.json'),JSON.stringify([...geometry(prev),relief]));
  writeFileSync(resolve(process.env.DUMP_WEST_PLATFORM,'despues.json'),JSON.stringify([...geometry(m),relief]));
 }
 console.log(JSON.stringify({viewer,deck:inside.length,outside:outside.length,wallChecks,join:36,
  minClearanceM:+clearance.toFixed(3),pathSamples,barrierSegments:barriers.length/6,wallTriangles:v.qa.rehabilitation.westRearPlatform.triangles,
  stops:v.stats.stops,wayIds:mappedPoints.length,historic:digest(hist.sheet)}));
}
