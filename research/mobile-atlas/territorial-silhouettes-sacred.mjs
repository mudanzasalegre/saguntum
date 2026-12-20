import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
const overlay=new URL('../../dist/js/territory-heritage-silhouettes.js',import.meta.url);
const dist=new URL(pathToFileURL(resolve(process.argv[2]||'dist')+'/').href);
const vendor={
 'three':'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js',
 'three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'
};
registerHooks({
 resolve(specifier,context,next){
  if(vendor[specifier])return {url:new URL('assets/vendor/'+vendor[specifier],dist).href,shortCircuit:true};
  if(specifier==='./territory-heritage-silhouettes.js')return {url:new URL('js/territory-heritage-silhouettes.js',dist).href,shortCircuit:true};
  return next(specifier,context);
 },
 load(url,context,next){
  if(url.endsWith('/territory-heritage-silhouettes.js'))return {source:readFileSync(overlay),format:'module',shortCircuit:true};
  return next(url,context);
 }
});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class {postMessage(){} terminate(){}};
globalThis.DecompressionStream=undefined;
let track=false;const requests=[];
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);
 assert.equal(u.protocol,'file:');
 assert(u.href.startsWith(dist.href));
 if(track)requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist));
const [{createBuildings},{createHeritage},{footprintGrid,touchesFootprint},{project,insideRing},{loadHeritageCatalog,atlasProject,registerFrame},T]=await Promise.all([
 imp('territory-stream'),imp('territory-heritage'),imp('territory-collision'),imp('territory-coordinates'),imp('territory-heritage-catalog'),import('three')
]);
const campus=await loadHeritageCatalog(project); // existing startup prerequisites only
track=true;
const scene=new T.Scene(),heritage=await createHeritage({scene,renderer:null,heightAt:()=>56,project,mobile:true});
track=false;
assert.deepEqual(requests,[],'no new downloads for existing catalogue');
for(const id of ['plaza-mayor','theatre','berenguer','sangre','salvador'])assert(heritage.stats.silhouettes.includes(id),id);
assert.deepEqual(heritage.stats.loaded,[]);
assert.deepEqual(heritage.relief,[]);assert.deepEqual(heritage.walkBarriers,[]);
const world=JSON.parse(readFileSync(new URL('assets/territory/world.json',dist),'utf8'));
const sectors=world.sectors.filter(e=>['7_-2','7_-1'].includes(e.id));
assert.equal(sectors.length,2);
const buildings=createBuildings({scene,world:{sectors},grids:null,heritage});
const rows=sectors.flatMap(sector=>{
 const data=JSON.parse(readFileSync(new URL('assets/territory/'+sector.url,dist),'utf8')).buildings.map(row=>{
  const xs=row.rings[0].map(p=>p[0]),zs=row.rings[0].map(p=>p[1]),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 buildings.stream.live.set(sector.id,{footprints:footprintGrid(data),rows:data});
 return data;
});
const cast=(x,z,mesh)=>new T.Raycaster(new T.Vector3(x,160,z),new T.Vector3(0,-1,0)).intersectObject(mesh).map(h=>h.point.y);
function frame(id,yaw){
 const p=campus.places.find(p=>p.id===id),a=atlasProject(p.lon,p.lat),f=registerFrame(p,project),c=Math.cos(yaw),s=Math.sin(yaw);
 return (x,z)=>f.world(a.x+c*x+s*z,a.z-s*x+c*z);
}
const checks={};
for(const id of ['sangre','salvador']){
 const mesh=heritage.group.getObjectByName('Silueta territorial · '+id);
 assert(mesh?.isMesh,id);
 mesh.updateMatrixWorld(true);
 assert(!mesh.material.map);assert.equal(mesh.geometry.groups.length,0);
 const triangles=mesh.geometry.attributes.position.count/3;
 assert(triangles>60&&triangles<600,id);
 const coverage=[];
 for(const cad of mesh.userData.visualClaimIds){
  const row=rows.find(b=>b.id===cad);assert(row,cad);
  assert(heritage.isReplaced(cad,row.x,row.z,row.rings));
  assert.equal(heritage.isReplaced(cad,row.x,row.z,row.rings,{visual:false}),false);
  const [l,t,r,b]=row.bounds;let total=0,covered=0,first;
  for(let n=0;n<200;n++){
   const x=l+(r-l)*(n%20+.5)/20,z=t+(b-t)*(Math.floor(n/20)+.5)/10;
   if(!insideRing(x,z,row.rings[0])||row.rings.slice(1).some(ring=>insideRing(x,z,ring)))continue;
   ++total;
   if(cast(x,z,mesh).length)++covered;
   if(!first&&touchesFootprint(x,z,.32,row.rings))first=[x,z];
  }
  assert(total&&first,cad);
  assert(covered/total>.93,cad+' coverage '+covered+'/'+total);
  assert.equal(buildings.safeToWalk(...first),false,cad);
  coverage.push([cad,+(covered/total).toFixed(3)]);
 }
 checks[id]={triangles,coverage};
}
for(const id of ['cat-3657314YJ3935H_part2-0','cat-3657314YJ3935H_part7-0','cat-3657314YJ3935H_part8-0','cat-4056919YJ3945E_part3-0','cat-4056919YJ3945E_part6-0']){
 const row=rows.find(b=>b.id===id);assert(row,id);assert(!heritage.isReplaced(id,row.x,row.z,row.rings),id);
}
const sMesh=heritage.group.getObjectByName('Silueta territorial · sangre'),vMesh=heritage.group.getObjectByName('Silueta territorial · salvador');
const sf=frame('sangre',1.23),vf=frame('salvador',1.44);
const sd=sf(1.72,2.85),vd=vf(-9.5,4.3),tower=vf(-5.65,-15.4);
assert(Math.abs(cast(sd.x,sd.z,sMesh)[0]-83.77)<.04);
assert(Math.abs(cast(vd.x,vd.z,vMesh)[0]-56.66)<.04);
assert(Math.abs(cast(tower.x,tower.z,vMesh)[0]-63.23)<.04);
function through(mesh,at,x,z,y,length=1.5){
 const a=at(x,z),b=at(x,z+length),dir=new T.Vector3(b.x-a.x,0,b.z-a.z);
 return new T.Raycaster(new T.Vector3(a.x,y,a.z),dir.clone().normalize(),0,dir.length()).intersectObject(mesh).length;
}
assert.equal(through(sMesh,sf,1.72,-9.6,78.62),0,'only belfry hole remains open on the low silhouette');
assert(through(sMesh,sf,2.42,-9.6,78.62)>0,'belfry jamb is solid');
import {readDocument} from '../site-pack/read.mjs';
const cap=cad=>readDocument(new URL('assets/data/salvador-context.json',dist)).coreBuildings.find(r=>r.id===cad).coordinates.slice(0,-1).map(ll=>project(...ll));
const poly=cap('cat-4056919YJ3945E_part1-0'),center=project(...campus.records.salvador.coordinate);
const depths=poly.map((a,i)=>{
 const b=poly[(i+1)%poly.length],m=new T.Vector3((a.x+b.x)/2,45.95+14.2,(a.z+b.z)/2);
 const dx=b.x-a.x,dz=b.z-a.z;
 const normal=new T.Vector3(dz,0,-dx).normalize();
 if(normal.dot(new T.Vector3(center.x-m.x,0,center.z-m.z))>0)normal.negate();
 return new T.Raycaster(m.clone().addScaledVector(normal,.4),normal.clone().negate(),0,.55).intersectObject(vMesh).length>0;
});
assert.deepEqual(depths,[false,false,false,true],'three belfry sides open; east stays closed');
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const bytes=readFileSync(overlay);
console.log(JSON.stringify({checks,total:checks.sangre.triangles+checks.salvador.triangles,moduleRaw:bytes.length,moduleGzip:gzipSync(bytes).length,requests},null,2));
