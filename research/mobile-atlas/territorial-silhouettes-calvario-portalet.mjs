import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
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
const initial=['plaza-mayor','theatre','berenguer','sangre','salvador'];
for(const id of initial)assert(heritage.stats.silhouettes.includes(id),id);
for(const id of ['calvario','juderia'])assert.equal(heritage.stats.silhouettes.includes(id),!before,id);
assert.deepEqual(heritage.stats.loaded,[]);
assert.deepEqual(heritage.relief,[]);assert.deepEqual(heritage.walkBarriers,[]);
const sector=world.sectors.find(e=>e.id==='6_-2');
const data=json('assets/territory/'+sector.url);
const rows=data.buildings.map(row=>{
 const [xs,zs]=[0,1].map(n=>row.rings[0].map(p=>p[n]));
 const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
 return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
});
const buildings=createBuildings({scene,world:{sectors:[sector]},grids:null,heritage});
buildings.stream.live.set(sector.id,{footprints:footprintGrid(rows),rows});
const ids={calvario:'cat-46222A08300042_part1-0',juderia:'osm-733421700'};
const fixed=Object.values(ids);
const report={before,requests,triangles:{},checks:{},collision:[],visible:{},visualBytes:0,visualGzipBytes:0};
for(const r of rows){
 const visual=heritage.isReplaced(r.id,r.x,r.z,r.rings);
 const walk=heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false});
 report.visible[r.id]=[visual,walk];
}
for(const [id,q] of Object.entries(ids)){
 const r=rows.find(x=>x.id===q),[x0,z0,x1,z1]=r.bounds;
 assert(r,id);
 assert.equal(heritage.isReplaced(q,r.x,r.z,r.rings),!before,q);
 assert.equal(heritage.isReplaced(q,r.x,r.z,r.rings,{visual:false}),false,q);
 for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=24;iz++){
  const x=x0-2+(x1-x0+4)*ix/24,z=z0-2+(z1-z0+4)*iz/24;
  report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
for(const id of ['cat-3557907YJ3935H_part2-0','cat-3558805YJ3935H_part4-0']){
 assert(rows.some(x=>x.id===id),id);
 assert.deepEqual(report.visible[id],[false,false],id+' adjacent house intact');
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
function boxcheck(m){
 const p=m.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++)assert(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),r=new T.Vector3(),s=new T.Vector3();
 for(let i=0;i<p.count;i+=3){
  a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);
  assert(r.subVectors(b,a).cross(s.subVectors(c,a)).length()>1e-5,'degenerate silhouette facet '+i);
 }
}
function sampledFrame(id,axis){
 const o=inv.records[id],f=registerFrame(inv.places.find(p=>p.id===id),project),src=o.footprint.slice(0,-1).map(ll=>atlasProject(...ll));
 const [cx,cz,d]=axis(src),u=Math.cos(d),v=Math.sin(d);
 return {source:src.map(p=>[u*(p.x-cx)-v*(p.z-cz),v*(p.x-cx)+u*(p.z-cz)]),at:(x,z)=>f.world(cx+x*u+z*v,cz-x*v+z*u)};
}
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,130,p.z],[p.x,50,p.z]);
function horizontal(m,at,u,y,z0,z1){
 const a=at(u,z0),b=at(u,z1);
 return ray(m,[a.x,y,a.z],[b.x,y,b.z]);
}
if(!before){
 for(const [id,q] of Object.entries(ids)){
  const m=mesh(id);assert(m.isMesh);m.updateMatrixWorld(true);
  assert.deepEqual(m.userData.visualClaimIds,[q]);
  assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
  assert.equal(m.geometry.groups.length,0);
  report.triangles[id]=m.geometry.attributes.position.count/3;
  boxcheck(m);
 }
 const chapel=mesh('calvario'),gate=mesh('juderia');
 const s=sampledFrame('calvario',p=>{
  const [a,b]=p;
  return [(a.x+b.x)/2,(a.z+b.z)/2,-Math.atan2(b.z-a.z,b.x-a.x)];
 });
 const wp=s.source[1][0],foot=x=>{const p=s.at(x,0);return heightAt(p.x,p.z);},sb=(foot(-wp)+foot(wp))/2+.8;
 const ridge=down(chapel,s.at(0,3.8))[0].point.y;
 const eave=down(chapel,s.at(3.60,3.8))[0].point.y;
 assert(Math.abs(ridge-sb-7.7)<.015);
 assert(Math.abs(eave-sb-6.15)<.045);
 const ribs=horizontal(chapel,s.at,.46,sb+9.04,-.85,.85);
 assert(ribs.length>0,'belfry jamb retained');
 assert.equal(horizontal(chapel,s.at,.09,sb+9.04,-.85,.85).length,0,'belfry shows real through-hole');
 const modern=polyOf(inv.records.calvario);
 function polyOf(record){return record.footprint.map(ll=>{const p=project(...ll);return [p.x,p.z];});}
 const box=rows.find(r=>r.id===ids.calvario).bounds;
 const centreColumns={chapel:0,covered:0,tail:0,tailCovered:0};
 for(let i=0;i<69;i++)for(let j=0;j<69;j++){
  const x=box[0]+(box[2]-box[0])*(i+.5)/69,z=box[1]+(box[3]-box[1])*(j+.5)/69;
  const b=insideRing(x,z,rows.find(r=>r.id===ids.calvario).rings[0]),r=insideRing(x,z,modern);
  if(r){centreColumns.chapel++;if(down(chapel,{x,z}).length)centreColumns.covered++;}
  // Exclude the subtle outer eaves and one-pixel silhouette edge.
  else if(b&&z> -547.7){centreColumns.tail++;if(down(chapel,{x,z}).length)centreColumns.tailCovered++;}
 }
 assert(centreColumns.covered/centreColumns.chapel>.97,centreColumns);
 assert(centreColumns.tailCovered/centreColumns.tail<.025,centreColumns);
 const j=sampledFrame('juderia',ring=>{
  const [a,b]=ring.map((p,i)=>{
   const q=ring[(i+1)%ring.length];return [p,q,Math.hypot(q.x-p.x,q.z-p.z)];
  }).sort((a,b)=>b[2]-a[2])[0];
  const cx=ring.reduce((s,p)=>s+p.x/ring.length,0),cz=ring.reduce((s,p)=>s+p.z/ring.length,0);
  let nx=b.z-a.z,nz=a.x-b.x;if(nx<0){nx=-nx;nz=-nz;}
  return [cx,cz,Math.atan2(nx,nz)];
 });
 const a=j.at(0,0),base=heightAt(a.x,a.z)+.07,xs=j.source.map(p=>p[0]),lo=Math.min(...xs),hi=Math.max(...xs),x=(lo+hi)/2+.26,r=Math.min(2.48,hi-lo-1.20)/2,spring=3.55-r;
 let free=0,solid=0;
 for(let k=0;k<15;k++)for(let l=0;l<22;l++){
  const y=.08+(3.50/21)*l,dx=(k/14-.5)*(2*r-.07),max=spring+Math.sqrt(r*r-dx*dx);
  if(y>max-.04)continue;
  for(const side of [-1,1]){
   const hits=horizontal(gate,j.at,x+dx,base+y,-1.7*side,1.7*side);
   assert.equal(hits.length,0,'Portalet arch opening occluded at '+[x+dx,y,side]);
   free++;
  }
 }
 for(const side of [-1,1]){
  const h=horizontal(gate,j.at,x+side*(r+.18),base+1.6,-1.6,1.6);
  assert(h.length>0,'Portalet jamb must stop light');
  solid++;
 }
 assert(horizontal(gate,j.at,x,base+3.83,-1.6,1.6).length,'Portalet has a solid crown above opening');
 const passage=j.at(x,0);
 report.checks={soledad:{ridge,eave,base:sb,...centreColumns},portalet:{clearRayCount:free,jambCount:solid,
  openingWidth:2*r,openingHeight:3.55,crownTop:base+4.115,unchangedWalkability:buildings.safeToWalk(passage.x,passage.z)}};
 assert.equal(report.checks.portalet.unchangedWalkability,false,'do not silently open the generic low-distance route');
 assert(Object.values(report.triangles).reduce((a,b)=>a+b,0)<410,'two-shape budget '+JSON.stringify(report.triangles));
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist));
 const newModule=readFileSync(overlay);
 report.visualBytes=newModule.length-original.length;
 report.visualGzipBytes=gzipSync(newModule).length-gzipSync(original).length;
 assert(report.visualBytes<7200&&report.visualGzipBytes<2400,'one existing module, no new requests');
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);
 const control=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(control.before);
 assert.deepEqual(report.collision,control.collision);
 assert.deepEqual(Object.keys(report.visible),Object.keys(control.visible));
 const changed=Object.keys(control.visible).filter(
   id=>String(control.visible[id])!==String(report.visible[id])).sort();
 assert.deepEqual(changed,[...fixed].sort());
 report.control={sameWalkSamples:report.collision.length,visualIDsOnly:changed};
}
console.log(JSON.stringify(report));
