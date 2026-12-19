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
const initial=['plaza-mayor','theatre','berenguer','sangre','salvador','calvario','juderia'];
// Later releases also register silhouettes outside these two sectors.
assert.deepEqual(heritage.stats.silhouettes.slice(0,initial.length),initial);
for(const id of ['museo','ermita-sant-cristofol'])assert.equal(heritage.stats.silhouettes.includes(id),!before);
assert.deepEqual(heritage.stats.loaded,[]);
assert.deepEqual(heritage.relief,[]);assert.deepEqual(heritage.walkBarriers,[]);
const sectors=world.sectors.filter(e=>['6_-2','5_-4','5_-3'].includes(e.id));
assert(sectors.some(x=>x.id==='6_-2')&&sectors.some(x=>x.id==='5_-4'));
const ids={museo:['cat-3558701YJ3935H_part1-0','cat-3558701YJ3935H_part2-0'], 'ermita-sant-cristofol':['cat-46222A04900125_part1-0']},
  fixed=Object.values(ids).flat();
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
const report={before,requests,triangles:{},checks:{},collision:[],visible:{},visualBytes:0,visualGzipBytes:0};
for(const r of rows){
 const visual=heritage.isReplaced(r.id,r.x,r.z,r.rings);
 const walk=heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false});
 report.visible[r.id]=[visual,walk];
}
for(const id of fixed){
 const r=rows.find(x=>x.id===id);
 assert(r,id);const [x0,z0,x1,z1]=r.bounds;
 assert.equal(heritage.isReplaced(id,r.x,r.z,r.rings),!before,id);
 assert.equal(heritage.isReplaced(id,r.x,r.z,r.rings,{visual:false}),false,id);
 for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=24;iz++){
  const x=x0-2+(x1-x0+4)*ix/24,z=z0-2+(z1-z0+4)*iz/24;
  report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
for(const id of ['cat-3558702YJ3935H_part1-0','cat-3558702YJ3935H_part2-0','cat-46222A04900125_part2-0']){
 assert(rows.some(x=>x.id===id),id);
 assert.deepEqual(report.visible[id],[false,false],id+' adjacent buildings remain unclaimed');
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
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,350,p.z],[p.x,30,p.z]);
function horizontal(m,at,u,y,z0,z1){
 const a=at(u,z0),b=at(u,z1);
 return ray(m,[a.x,y,a.z],[b.x,y,b.z]);
}
if(!before){
 for(const [id,q] of Object.entries(ids)){
  const m=mesh(id);assert(m.isMesh);m.updateMatrixWorld(true);
  assert.deepEqual(m.userData.visualClaimIds,q);
  assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
  assert.equal(m.geometry.groups.length,0);
  report.triangles[id]=m.geometry.attributes.position.count/3;
  boxcheck(m);
 }
 const museum=mesh('museo'),chapel=mesh('ermita-sant-cristofol');
 const site=id=>inv.places.find(p=>p.id===id),rec=id=>inv.records[id];
 const f=registerFrame(site('museo'),project),base=58.62,q=atlasProject(-.277985,39.6785225),t=1.5313044297461058;
 const at=(u,v)=>f.world(q.x+u*Math.cos(t)+v*Math.sin(t),q.z-u*Math.sin(t)+v*Math.cos(t));
 const g=([u,v])=>down(museum,at(u,v))[0].point.y;
 const west=g([-8,5]),east=g([6,5]),patio=g([-5.78,14.30]),terrace=g([-10,13.85]);
 assert(Math.abs(west-(base+10.68+.058*-8-.014*5))<.015,west);
 assert(Math.abs(east-(base+10.68+.058*6-.014*5))<.015,east);
 assert(Math.abs(patio-base-8.14)<.015,patio);
 assert(Math.abs(terrace-base-8.35)<.015,terrace);
 assert(horizontal(museum,at,1.63,base+1.2,-1,.4).length>0,'low-detail facade has no invented through-route');
 const c='ermita-sant-cristofol',[part,f1,home]=rec(c).model.parts,grid=registerFrame(site(c),project);
 const p=part.ring.map(ll=>atlasProject(...ll)),a=p[0],b=p[1],L=Math.hypot(b.x-a.x,b.z-a.z);
 const u=(b.x-a.x)/L,v=(b.z-a.z)/L,local=(x,z)=>grid.world(a.x+x*u-z*v,a.z+x*v+z*u);
 const ground=(x,z)=>{const a=local(x,z);return heightAt(a.x,a.z);};
 const level=Math.max(ground(-7,-5)+1.03,ground(-11,-5)+.94,ground(-2,-6)+.28);
 const back=atlasProject(...f1.ring[1]),end=(back.x-a.x)*u+(back.z-a.z)*v;
 const point=(x,z)=>down(chapel,local(x,z))[0].point.y;
 const eave=level+part.height,ry=point(.508*L,-5);
 assert(Math.abs(ry-eave-part.rise)<.018,[ry,eave]);
 assert(Math.abs(point(.508*L,-1)-ry)<.02);
 assert(Math.abs(point(.508*L,-8.6)-ry)<.02);
 assert(point(1,-5)<ry-.8&&point(L-1,-5)<ry-.8,'tile pitches fall to opposite sides');
 assert(point(end+8.8,-1.7)>point(end+.7,-1.7)+home.rise*.78,'the house roof rises away from the bell');
 assert(Math.abs(point(-7,-6)-level)<.02,'paved landing');
 const m=(L+end)/2,y=level+5.51;
 for(const x of [m-f1.slot*.43,m,m+f1.slot*.43]){
  assert.equal(horizontal(chapel,local,x,y,-.55,.55).length,0,'remate slit remains open');
  assert.equal(horizontal(chapel,local,x,y,.55,-.55).length,0,'remate slit remains open from rear');
 }
 for(const s of [-1,1])assert(horizontal(chapel,local,m+s*.32,y,-.55,.55).length,'masonry jamb');
 assert(horizontal(chapel,local,m,level+6.32,-.55,.55).length,'crown over the slit');
 assert(Math.abs(point(m,-.25)-level-f1.height)<.016,'curved crown');
 const cover={};
 for(const [name,claims] of Object.entries(ids)){
  const m=mesh(name);
  for(const id of claims){
   const b=rows.find(x=>x.id===id),[x0,z0,x1,z1]=b.bounds;
   let covered=0,total=0;
   for(let i=0;i<53;i++)for(let j=0;j<53;j++){
    const x=x0+(x1-x0)*(i+.5)/53,z=z0+(z1-z0)*(j+.5)/53;
    if(!insideRing(x,z,b.rings[0]))continue;
    total++;
    const hits=down(m,{x,z});
    if(hits.length&&hits[0].point.y>heightAt(x,z)+3)covered++;
   }
   assert(covered/total>.985,[id,covered,total]);
   cover[id]={covered,total};
  }
 }
 report.checks={museum:{slopedWest:west,slopedEast:east,patioLantern:patio,terrace},chapel:{eave,ridge:ry,slotM:f1.slot},cover};
 assert(Object.values(report.triangles).reduce((a,b)=>a+b,0)<360,'two-shape budget '+JSON.stringify(report.triangles));
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist));
 const newModule=readFileSync(overlay);
 report.visualBytes=newModule.length-original.length;
 report.visualGzipBytes=gzipSync(newModule).length-gzipSync(original).length;
 assert(report.visualBytes<7600&&report.visualGzipBytes<2400,
  'one existing module, no new requests '+report.visualBytes+'/'+report.visualGzipBytes);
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
