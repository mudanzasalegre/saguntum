import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const overlay=new URL('../../dist/js/territory-heritage-silhouettes.js',import.meta.url);
const dist=new URL(pathToFileURL(resolve(process.argv[2]||'dist')+'/').href);
const before=process.argv.includes('--before');
const aliases={
 three:'three.module.js',
 'three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js',
 'three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'
};
registerHooks({
 resolve(specifier,context,next){
  if(aliases[specifier])return {url:new URL('assets/vendor/'+aliases[specifier],dist).href,shortCircuit:true};
  return next(specifier,context);
 },
 load(url,context,next){
  if(!before&&url.endsWith('/territory-heritage-silhouettes.js'))return {source:readFileSync(overlay),format:'module',shortCircuit:true};
  return next(url,context);
 }
});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class {postMessage(){} terminate(){}};
let track=false;
const requests=[];
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);
 assert.equal(u.protocol,'file:');
 assert(u.href.startsWith(dist.href));
 if(track)requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist));
const [{createBuildings},{createHeritage},{footprintGrid},coords,catalog,{loadElevation,makeSampler},T]=await Promise.all([
 imp('territory-stream'),imp('territory-heritage'),imp('territory-collision'),imp('territory-coordinates'),
 imp('territory-heritage-catalog'),imp('territory-ground'),import('three')
]);
const {project,insideRing}=coords,{loadHeritageCatalog,atlasProject,registerFrame}=catalog;
const json=path=>JSON.parse(readFileSync(new URL(path,dist),'utf8'));
const world=json('assets/territory/world.json');
const grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
assert(grids.regional.some(g=>g.region==='sagunto'));
const inv=await loadHeritageCatalog(project); // Ignore runtime's expected base catalogue requests.
track=true;
const scene=new T.Scene(),heritage=await createHeritage({scene,renderer:null,heightAt,project,mobile:true});
track=false;
assert.deepEqual(requests,[],'no new network requests');
const initial=['plaza-mayor','theatre','berenguer','sangre','salvador','calvario','juderia','museo','ermita-sant-cristofol'];
for(const id of initial)assert(heritage.stats.silhouettes.includes(id),id);
for(const id of ['begona','museo-industrial'])assert.equal(heritage.stats.silhouettes.includes(id),!before,id);
assert.deepEqual(heritage.stats.loaded,[]);
assert.deepEqual(heritage.relief,[]);assert.deepEqual(heritage.walkBarriers,[]);
const fixed={begona:['cat-8338803YJ3983N_part1-0'],
 'museo-industrial':['cat-8335601YJ3983S_part1-0','cat-8335601YJ3983S_part2-0']};
const ids=Object.values(fixed).flat();
const sectors=world.sectors.filter(e=>['16_2','16_3','17_3','18_3','18_4','19_4'].includes(e.id));
assert.equal(sectors.length,6);
const buildings=createBuildings({scene,world:{sectors},grids:null,heritage});
const rows=sectors.flatMap(sector=>{
 const data=json('assets/territory/'+sector.url).buildings.map(row=>{
  const [xs,zs]=[0,1].map(n=>row.rings[0].map(p=>p[n]));
  const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 buildings.stream.live.set(sector.id,{footprints:footprintGrid(data),rows:data});
 return data;
});
const report={before,requests,triangles:{},checks:{},collision:[],visible:{},legacy:{},visualBytes:0,visualGzipBytes:0};
for(const r of rows)report.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
const neighbors=['cat-8338804YJ3983N_part3-0','cat-8335602YJ3983S_part5-0','cat-8335602YJ3983S_part8-0','cat-8335602YJ3983S_part9-0'];
for(const id of [...ids,...neighbors]){
 const r=rows.find(x=>x.id===id);
 assert(r,id);const [x0,z0,x1,z1]=r.bounds;
 assert.equal(heritage.isReplaced(id,r.x,r.z,r.rings),ids.includes(id)&&!before,id);
 assert.equal(heritage.isReplaced(id,r.x,r.z,r.rings,{visual:false}),false,id);
 for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=24;iz++){
  const x=x0-2+(x1-x0+4)*ix/24,z=z0-2+(z1-z0+4)*iz/24;
  report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['horno','pantalan','castle']){
 const m=mesh(id);assert(m);
 const hash=createHash('sha256');let n=0;
 m.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.attributes.position.array;hash.update(Buffer.from(g.buffer,g.byteOffset,g.byteLength));
  if(o.isInstancedMesh){const a=o.instanceMatrix.array;hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
  hash.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.material.color.toArray()]));
  n++;
 });
 report.legacy[id]={n,sha256:hash.digest('hex'),rings:m.userData.claims.length};
}
function boxcheck(m){
 const p=m.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++)assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),r=new T.Vector3(),s=new T.Vector3();
 for(let i=0;i<p.count;i+=3){
  a.fromBufferAttribute(p,i); b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
  assert(r.subVectors(b,a).cross(s.subVectors(c,a)).length()>1e-5,'degenerate silhouette facet '+i);
 }
}
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,60,p.z],[p.x,-2,p.z]);
const worldRay=(m,at,a,b)=>ray(m,[at(a[0],a[2]).x,a[1],at(a[0],a[2]).z],[at(b[0],b[2]).x,b[1],at(b[0],b[2]).z]);
if(!before){
 for(const [id,q] of Object.entries(fixed)){
  const m=mesh(id); assert(m.isMesh);m.updateMatrixWorld(true);
  assert.deepEqual(m.userData.visualClaimIds,q);
  assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
  assert.equal(m.geometry.groups.length,0);
  report.triangles[id]=m.geometry.attributes.position.count/3;
  boxcheck(m);
 }
 const site=id=>inv.places.find(p=>p.id===id),rec=id=>inv.records[id];
 const bFrame=registerFrame(site('begona'),project),bb=rec('begona').footprint.slice(0,-1).map(ll=>atlasProject(...ll)).map(q=>bFrame.world(q.x,q.z));
 const a=atlasProject(-.2211553,39.6584108),c=atlasProject(-.2209798,39.6586052),w=Math.hypot(c.x-a.x,c.z-a.z),u=(c.x-a.x)/w,v=(c.z-a.z)/w;
 const churchAt=(x,z)=>bFrame.world((a.x+c.x)/2+x*u-z*v,(a.z+c.z)/2+x*v+z*u);
 const b0=bb.reduce((s,q)=>s+heightAt(q.x,q.z),0)/bb.length+.32;
 const b=mesh('begona'),by=(a,c)=>down(b,churchAt(a,c))[0]?.point.y;
 const bt={eave:by(5.9,-16),ridge:by(0,-15),cross:by(0,-2.45),house:by(5.819,-31.7235),parish:by(-12.15,-29),openCourt:by(-8,-33)};
 for(const [k,value] of Object.entries({eave:b0+12.39,ridge:b0+15.25,cross:b0+33.175,house:b0+13.77,parish:b0+4.15}))
  assert(Math.abs(bt[k]-value)<.1,JSON.stringify({k,bt,b0,value}));
 assert.equal(bt.openCourt,undefined,'never cover the documented parish recess');
 // All 3 opposed openings plus every field between the openings are real silhouette gaps.
 const hole=b0+20.75;let free=0,solid=0;
 for(const a of [-7.4*.29,0,7.4*.29])for(const direction of [-1,1]){
  assert(!worldRay(b,churchAt,[a,hole,-2.45+5*direction],[a,hole,-2.45-5*direction]).length,a);free++;
 }
 for(const a of [-5.8*.29,0,5.8*.29])for(const direction of [-1,1]){
  assert(!worldRay(b,churchAt,[-5*direction,hole,-2.45+a],[5*direction,hole,-2.45+a]).length,a);free++;
 }
 for(const a of [-3.4,-1.05,1.05,3.4]){
  assert(worldRay(b,churchAt,[a,hole,2],[a,hole,-8]).length,a);solid++;
 }
 assert(worldRay(b,churchAt,[0,b0+23.4,2],[0,b0+23.4,-8]).length);
 const f=registerFrame(site('museo-industrial'),project),m=rec('museo-industrial'),q=atlasProject(...m.coordinate),t=m.dimensions.rotationY;
 const at=(x,z)=>f.world(q.x+x*Math.cos(t)+z*Math.sin(t),q.z-x*Math.sin(t)+z*Math.cos(t));
 const M=mesh('museo-industrial'),my=(a,b)=>down(M,at(a,b))[0]?.point.y,r=at(0,0),b1=heightAt(r.x,r.z),X=m.dimensions.mappedWidth/2;
 const mt={ridge:my(0,0),slope1:my(-5,0),slope2:my(5,0),annex:my(13,0),northTowers:[my(X+2.5,-24),my(X+2.5,24)]};
 assert(Math.abs(mt.ridge-b1-13.2)<.011,mt);
 for(const val of [mt.slope1,mt.slope2])assert(val<mt.ridge-.95&&val>mt.ridge-1.42,mt);
 assert(Math.abs(mt.annex-b1-3.45)<.01,mt);
 assert(mt.northTowers.every(v=>Math.abs(v-b1-11.66)<.01),mt);
 const cover={};
 for(const [name,claims] of Object.entries(fixed)){
  const m=mesh(name);
  for(const id of claims){
   const b=rows.find(x=>x.id===id),[x0,z0,x1,z1]=b.bounds;
   let covered=0,total=0;
   for(let i=0;i<80;i++)for(let j=0;j<80;j++){
    const x=x0+(x1-x0)*(i+.5)/80,z=z0+(z1-z0)*(j+.5)/80;
    if(!insideRing(x,z,b.rings[0]))continue;
    total++;
    const hits=down(m,{x,z});
    if(hits.length&&hits[0].point.y>heightAt(x,z)+3)covered++;
   }
   assert(covered/total>(name==='begona'?.925:.98),[id,covered,total]);
   cover[id]={covered,total};
  }
 }
 report.checks={begona:{base:b0,...bt,belfryFree:free,belfrySolid:solid},museum:{base:b1,...mt},cover};
 assert(Object.values(report.triangles).reduce((a,b)=>a+b,0)<760,'two-shape budget '+JSON.stringify(report.triangles));
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),newModule=readFileSync(overlay);
 report.visualBytes=newModule.length-original.length;
 report.visualGzipBytes=gzipSync(newModule).length-gzipSync(original).length;
 assert(report.visualBytes<7600&&report.visualGzipBytes<2500,'one existing module, no new requests '+report.visualBytes+'/'+report.visualGzipBytes);
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);
 const control=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(control.before);
 assert.deepEqual(report.collision,control.collision);
 assert.deepEqual(report.legacy,control.legacy);
 assert.deepEqual(Object.keys(report.visible),Object.keys(control.visible));
 const changed=Object.keys(control.visible).filter(id=>String(control.visible[id])!==String(report.visible[id])).sort();
 assert.deepEqual(changed,[...ids].sort());
 report.control={sameWalkSamples:report.collision.length,visualIDsOnly:changed,formerReservesIdentical:true};
}
console.log(JSON.stringify(report));
