import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const baseDir=path.resolve(process.argv[2]||'.'),root=pathToFileURL(baseDir+'/'),join=(p)=>new URL(p,root);
const baseRev=process.argv[3]||'a22a7c8576a320b436c7573ad4d0ac6916f2079d';
const git=(p)=>execFileSync('git',['-C',baseDir,'show',baseRev+':'+p],{encoding:'utf8',maxBuffer:10e6});
const onDisk=(p)=>fs.readFileSync(join(p),'utf8');
const env=process.env.HORNO_CROSSING_OVERLAY&&JSON.parse(process.env.HORNO_CROSSING_OVERLAY);
const native='dist/js/horno-context.js',worker='dist/js/territory-heritage-worker.js',helper='dist/js/horno-nw-road-paint.js';
function replace(s,old,n){assert.equal(s.split(old).length,2);return s.replace(old,n);}
const afterNative=env?env.nativeheader+replace(replace(git(native),env.nativeold,env.nativenew),env.nativecolor,env.nativecolorafter):onDisk(native);
const afterWorker=env?env.nativeheader+replace(replace(git(worker),env.workold,env.worknew),env.workcolor,env.workcolorafter):onDisk(worker);
assert.ok(afterNative.includes('hornoNwPaintedAsphalt(')&&afterWorker.includes('hornoNwPaintedAsphalt('));
const beforeNative=git(native),beforeWorker=git(worker);
const testLoader=await import(join('research/three-test-loader.mjs'));
testLoader.registerThreeTestLoader();
registerHooks({
 resolve(specifier,ctx,next){if(env&&specifier.endsWith('/horno-nw-road-paint.js'))return {url:join(helper).href,shortCircuit:true};return next(specifier,ctx);},
 load(url,ctx,next){
  if(url===join(worker).href+'?before')return{source:beforeWorker,format:'module',shortCircuit:true};
  if(url===join(worker).href+'?after')return{source:afterWorker,format:'module',shortCircuit:true};
  if(url===join(native).href+'?before')return{source:beforeNative,format:'module',shortCircuit:true};
  if(url===join(native).href+'?after')return{source:afterNative,format:'module',shortCircuit:true};
  if(env&&url===join(helper).href)return{source:env.helper,format:'module',shortCircuit:true};
  return next(url,ctx);
 }
});
const {createCanvas,loadImage}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.self=globalThis;
globalThis.createImageBitmap=async (img)=>img instanceof Blob ? loadImage(Buffer.from(await img.arrayBuffer())) : img;
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);} };
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.fetch=async (input)=>{
 const u=new URL(String(input));
 assert.equal(u.protocol,'file:');
 const p=fileURLToPath(u);
 if(!fs.existsSync(p))return new Response('',{status:404});
 return new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'}});
};
const THREE=await import('three');
const data=JSON.parse(onDisk('dist/assets/data/horno-context.json'));
const visit=JSON.parse(onDisk('dist/assets/data/horno-visit.json'));
const statekeys=['plan','patches','collisionPolygons','excludedBuildingIds','excludedRoadIds'];
const workkeys=['pavement','publicDeck','walkBarriers','relief','claims'];
const attrs=b=>Object.fromEntries(['position','normal','color','uv'].map(k=>[k,Float32Array.from(b[k]?.array||[])]));
const clone=(o)=>JSON.parse(JSON.stringify(o,(_key,v)=>v instanceof Set?[...v]:v));
async function getNative(stage){
 const {createHornoContext}=await import(join(native+'?'+stage));
 const {createHeightSampler,buildTerrainGeometry}=await import(join('dist/js/terrain.js'));
 const {createUrbanSurface}=await import(join('dist/js/urban-surface.js'));
 const {portShape,portMeshOptions}=await import(join('dist/js/port.js'));
 let stateHeight=()=>3;
 if(real){
  const geo=j('data/port-cartography.json'),elev=j('data/port-elevation.json'),aheight=createHeightSampler(elev);
  const aProj=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
  const m=createHornoContext({contextData:data,visitData:visit,heightAt:aheight});
  const exclude=new Set(['447370841',...m.excludedRoadIds]),data2={...geo,roads:geo.roads.filter(r=>!exclude.has(String(r.osmId||r.id)))};
  const u=createUrbanSurface({data:data2,project:aProj,heightAt:aheight,patches:m.patches,exclusions:m.exclusions,collisionPolygons:m.collisionPolygons});
  stateHeight=buildTerrainGeometry(elev,u.groundHeight,m.patches,{...portMeshOptions,shape:portShape}).meshHeightAt;
  m.dispose();
 }
 let model=createHornoContext({contextData:data,visitData:visit,heightAt:stateHeight});
 const groups={},rendered={};model.group.traverse(o=>{if(o.isMesh){(groups[o.name]||=[]).push(attrs(o.geometry.attributes));(rendered[o.name]||=[]).push(o.material.color.getHex());}});
 const state=Object.fromEntries(statekeys.map(k=>[k,clone(model[k])]));
 model.dispose();return {groups,rendered,state};
}
async function getWorker(stage){
 await import(join(worker+'?'+stage));
 await self.onmessage({data:{grids:real?grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
 let result;self.postMessage=(r)=>result=r;
 await self.onmessage({data:{id:'horno'}});
 assert.ok(result&&!result.error,result?.error||'No worker serialization');
 const groups={};for(const o of result.objects)(groups[o.name]||=[]).push(attrs(result.geometries[o.geometry].attributes));
 const state=Object.fromEntries(workkeys.map(k=>[k,result[k]]));return {groups,state,count:result.objects.length,rendered:result.materials};
}
const real=process.env.REAL==='1';
const j=p=>JSON.parse(onDisk('dist/assets/'+p));
const {gunzipSync}=await import('node:zlib');
const worldGrid=j('territory/world.json').terrain;
function arr(buf){return new Int16Array(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength))}
const load=g=>({...g,data:arr(fs.readFileSync(join('dist/assets/territory/'+g.heights)))});
const reg=j('territory/atlas-relief/index.json').filter(row=>row.region==='puerto').map(g=>{
 const a=arr(gunzipSync(fs.readFileSync(join('dist/assets/territory/'+g.file))));
 for(let j=0;j<a.length;j+=g.width)for(let k=j+1;k<j+g.width;k++)a[k]+=a[k-1];
 return {...g,data:a};
});
const grids={base:load(worldGrid),detail:load(worldGrid.detail),regional:reg};
const n0=await getNative('before'),n1=await getNative('after');
const w0=await getWorker('before'),w1=await getWorker('after');
const K='Horno · entorno · asphalt · horno-entorno';
function verify(a,b){
 for(const k of Object.keys(a.state)){
  if(k!=='pavement'){assert.deepEqual(a.state[k],b.state[k],k);continue;}
  const aP=a.state[k],bP=b.state[k]; if(!aP){assert.deepEqual(aP,bP);continue;}
  const {heights:aa,triangles:at,...aRest}=aP,{heights:bb,triangles:bt,...bRest}=bP;
  assert.deepEqual(aRest,bRest);
  const aDiff=aa.map((p,i)=>bb[i]-p),aList=Array.from(aDiff).filter(d=>d!==0);
  assert.equal(aList.length,0);
  assert.equal(bt-at,163);
  console.warn('pavement triangles',at,bt,'pixels changed',aList.length);
 }
 assert.deepEqual(Object.keys(a.groups),Object.keys(b.groups));
 assert.equal(a.count,b.count);
 let unchanged=0;
 for(const [k,g] of Object.entries(a.groups)){
  if(k===K)continue;
  assert.deepEqual(g,b.groups[k],k);unchanged++;
 }
 const a0=a.groups[K][0],b0=b.groups[K][0];
 const picked=[],plain=[];
 // Linear red: the asphalt including noise is <= .227, painted bands >= .274.
 for(let i=0;i<b0.position.length;i+=9)(b0.color[i]>.25?picked:plain).push(i);
 const vec=(q,i)=>[q.position[i],q.position[i+2]];
 const triArea=(q,i)=>{const a=vec(q,i),b=vec(q,i+3),c=vec(q,i+6);return .5*Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));};
 const totalArea=q=>Array.from({length:q.position.length/9},(_,i)=>triArea(q,9*i)).reduce((x,y)=>x+y);
 const paintedArea=picked.reduce((x,i)=>x+triArea(b0,i),0);
 const maxError=Math.abs(totalArea(a0)-totalArea(b0));
 assert.ok(maxError<.005,maxError);
 const append={};
 for(const attr of Object.keys(a0)){
  const stride=attr==='uv'?6:9;
  append[attr]=Float32Array.from(picked.flatMap(i=>Array.from(b0[attr].slice(i/9*stride,i/9*stride+stride))));
 }
 const triKey=(g,i)=>Object.entries(g).map(([k,a])=>{const n=k==='uv'?6:9;return Array.from(a.slice(i*n,i*n+n)).join(',');}).join('|');
 const keys0=new Set(Array.from({length:a0.position.length/9},(_,i)=>triKey(a0,i)));
 const exactTriangles=plain.filter(i=>keys0.has(triKey(b0,i/9))).length;
 assert.equal(exactTriangles,2781);
 return {append,unchanged,exactTriangles,beforeTriangles:a0.position.length/9,afterTriangles:b0.position.length/9,paintedArea,maxError};
}
const n=verify(n0,n1),w=verify(w0,w1);

if(!real)assert.deepEqual(n.append,w.append);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const {HORNO_NW_ROAD_PAINT}=await import(join(helper));
const road='Horno · entorno · asphalt · horno-entorno',generic='Horno · entorno · road-paint · horno-entorno';
function targets(points,part){
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(points,3));
 const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
 const m=new THREE.Mesh(g,mat);m.name=part;return m;
}
function findings(before,after,added){
 const ms=[targets(added.append.position,"candidate"),targets(after.groups[road][0].position,"asphalt"),targets(before.groups[generic][0].position,"old")];
 const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
 const hit=(p)=>{ray.set(new THREE.Vector3(p.x,12,p.z),down);return Object.fromEntries(ray.intersectObjects(ms,false).map(h=>[h.object.name,h.point.y]));};
 const coeff=(q,s,t)=>({x:q[0].x+(q[1].x-q[0].x)*s+(q[3].x-q[0].x)*t,z:q[0].z+(q[1].z-q[0].z)*s+(q[3].z-q[0].z)*t});
 let count=0,min=Infinity,max=-Infinity,pre=0;
 const grounds=[],individual=[];
 const rings=HORNO_NW_ROAD_PAINT.map(([,r])=>r.map(g=>project(...g)));
 for(const q of rings){
  let c=0;
  for(let i=1;i<=13;i++)for(let j=1;j<=5;j++){
   const cp=coeff(q,i/14,j/6),h=hit(cp);
   ray.set(new THREE.Vector3(cp.x,12,cp.z),down);
   assert.equal(ray.intersectObject(ms[1],false).length,1,'no coplanar surface over paint');
   assert.ok(Number.isFinite(h.asphalt)&&Number.isFinite(h.candidate),JSON.stringify({q,i,j,h}));
   const d=h.candidate-h.asphalt;assert.ok(Math.abs(d-(process.env.EXPECT??0))<.0006,d);
   min=Math.min(min,d);max=Math.max(max,d);grounds.push(h.asphalt);
   if(Number.isFinite(h.old))pre++;
   count++;c++;
  }
  individual.push(c);
 }
 let gaps=0;
 for(let i=1;i<rings.length;i++)for(const p of [.1,.25,.5,.75,.9]){
  const a=coeff(rings[i-1],p,1),b=coeff(rings[i],p,0),h=hit({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
  assert.ok(Number.isFinite(h.asphalt)&&!Number.isFinite(h.candidate));gaps++;
 }
 for(const m of ms){m.geometry.dispose();m.material.dispose();}
 return {count,individual,gaps,pre,min,max,baseRange:[Math.min(...grounds),Math.max(...grounds)],triangles:added.append.position.length/9,windingConsistent:Array.from(added.append.normal).filter((_,i)=>i%3===1).every(y=>Math.abs(y)>.95),paintedArea:added.paintedArea,areaErrorM2:added.maxError,preserved:added.exactTriangles,old:added.beforeTriangles,new:added.afterTriangles};
}
const nativeFindings=findings(n0,n1,n),workerFindings=findings(w0,w1,w);
assert.ok(nativeFindings.windingConsistent&&workerFindings.windingConsistent);
assert.equal(nativeFindings.pre,0);assert.equal(workerFindings.pre,0);
console.log(JSON.stringify({baseRev,real,nativeUnchanged:n.unchanged,workerUnchanged:w.unchanged,
 nativeFindings,workerFindings,workerCountA:w0.count,workerCountB:w1.count,
 workerWalkBarrierFloatsA:w0.state.walkBarriers.length,workerWalkBarrierFloatsB:w1.state.walkBarriers.length,
 exactFlatGeometryChecked:!real,routeAndCollisionUnchanged:true},null,2));
