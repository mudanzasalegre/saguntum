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
const fix={economato:['cat-8338804YJ3983N_part3-0'],sanatorio:[13,14,15,16].map(n=>'cat-7843601YJ3974D_part'+n+'-0')};
const target=Object.values(fix).flat(),exclude=Object.keys(fix).flatMap(name=>inv.records[name].parts.map(p=>p.id)).filter(id=>!target.includes(id));
assert.equal(exclude.length,14);
const sectors=world.sectors.filter(r=>['15_1','15_2','16_1','16_2'].includes(r.id));
const buildings=createBuildings({scene,world:{sectors},grids:null,heritage});
const report={before,requests,triangles:{},checks:{},collision:[],visible:{},legacy:{},visualBytes:0,visualGzipBytes:0};
const rows=sectors.flatMap(sector=>{
 const raw=json('assets/territory/'+sector.url).buildings.map(row=>{
  const [xs,zs]=[0,1].map(n=>row.rings[0].map(p=>p[n]));
  const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 buildings.stream.live.set(sector.id,{footprints:footprintGrid(raw),rows:raw});
 return raw;
});
assert(sectors.some(s=>s.id==='15_1')&&sectors.some(s=>s.id==='16_2'));
for(const r of rows)report.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
for(const id of [...target,...exclude]){
 const r=rows.find(p=>p.id===id);assert(r,id);
 assert.deepEqual(report.visible[id],[!before&&target.includes(id),false],id);
 const [x0,z0,x1,z1]=r.bounds;
 for(let i=0;i<15;i++)for(let j=0;j<15;j++){
  const x=x0-2+(x1-x0+4)*(i+.5)/15,z=z0-2+(z1-z0+4)*(j+.5)/15;
  report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['horno','pantalan','castle','begona','museo-industrial','grau-vell','trinquet-municipal','alqueria-aigua-fresca']){
 const m=mesh(id);assert(m);const hash=createHash('sha256');let n=0;
 m.traverse(o=>{
  if(!o.isMesh)return;for(const attr of ['position','color','normal']){
   const g=o.geometry.attributes[attr]?.array;if(g)hash.update(Buffer.from(g.buffer,g.byteOffset,g.byteLength));
  }
  if(o.isInstancedMesh){const a=o.instanceMatrix.array;hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
  hash.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.material.color.toArray()]));n++;
 });
 report.legacy[id]={n,sha256:hash.digest('hex'),rings:m.userData.claims.length};
}
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,120,p.z],[p.x,-2,p.z]);
function planeFor(name){
 const rec=inv.records[name],f=registerFrame(inv.places.find(p=>p.id===name),project);
 let a=atlasProject(...rec.coordinate),c=Math.cos(49*Math.PI/180),s=-Math.sin(49*Math.PI/180);
 if(name==='economato'){
  const p=atlasProject(-.2219421,39.6591272),q=atlasProject(-.2214437,39.6588575),w=Math.hypot(q.x-p.x,q.z-p.z);
  a={x:(p.x+q.x)/2,z:(p.z+q.z)/2};c=(q.x-p.x)/w;s=(q.z-p.z)/w;
 }
 const world=(x,z)=>f.world(a.x+c*x-s*z,a.z+s*x+c*z),fromGeo=ll=>{const p=atlasProject(...ll);return f.world(p.x,p.z);};
 return {world,fromGeo};
}
for(const [name,ids] of Object.entries(fix)){
 const m=mesh(name);if(before){assert(!m);continue;}assert(m?.isMesh);m.updateMatrixWorld(true);
 assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
 assert.equal(m.geometry.groups.length,0);
 assert.deepEqual(m.userData.visualClaimIds,ids);
 assert.equal(m.userData.claims.length,ids.length);
 const pos=m.geometry.getAttribute('position');report.triangles[name]=pos.count/3;
 const vec=n=>new T.Vector3().fromBufferAttribute(pos,n),faces=new Set();
 for(let i=0;i<pos.count;i+=3){
  const [a,b,c]=[vec(i),vec(i+1),vec(i+2)];
  const id=[a,b,c].map(q=>q.toArray().map(x=>x.toFixed(5)).join('/')).sort().join(';');
  assert(!faces.has(id),[name,'duplicate face',i]);faces.add(id);
  assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z),[name,'non-finite facet',i]);
  assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-8,[name,'degenerate silhouette facet',i]);
 }
 const {world,fromGeo}=planeFor(name),out={};
 const roof=(x,z)=>{const hit=down(m,world(x,z))[0];return hit?hit.point.y:null;};
 for(const id of ids){
  const r=rows.find(q=>q.id===id),[x0,z0,x1,z1]=r.bounds;let c=0,n=0;
  for(let ix=0;ix<80;ix++)for(let iz=0;iz<80;iz++){
   const x=x0+(x1-x0)*(ix+.5)/80,z=z0+(z1-z0)*(iz+.5)/80;
   if(!insideRing(x,z,r.rings[0]))continue;
   n++;if(down(m,{x,z}).length)c++;
  }
  assert(c/n>(name==='economato'?.85:.992),[id,c,n]);
  out[id]={roofSamples:c,footprintSamples:n,proportion:c/n};
 }
 // No new geometry above the centre of any other part of the same official parcel.
 for(const p of inv.records[name].parts.filter(q=>!ids.includes(q.id))){
  const ring=p.footprint.slice(0,-1).map(fromGeo),c=ring.reduce((v,p)=>({x:v.x+p.x/ring.length,z:v.z+p.z/ring.length}),{x:0,z:0});
  assert.equal(down(m,c).length,0,[name,'appendage occupied',p.id]);
 }
 function cross(x,z0,z1,y){
  const p=world(x,z0),q=world(x,z1);
  return ray(m,[p.x,y,p.z],[q.x,y,q.z]).length;
 }
 const row=inv.records[name];
 if(name==='economato'){
  const pos=row.parts.find(p=>p.id===ids[0]).footprint.slice(0,-1).map(fromGeo),datum=pos.reduce((a,p)=>a+heightAt(p.x,p.z)/pos.length,0),
   foot=datum+.95,upper=foot+3.55,eave=upper+3.30,ridges=[roof((-26.102-16)/2,8),roof((-8.4+5.6)/2,8),roof((14.94+26.102)/2,8)];
  ridges.forEach((y,i)=>assert(Math.abs(y-eave-[1.92,2.32,2.02][i])<.025,[name,ridges,eave]));
  for(const [a,b] of [[-16,-8.4],[5.6,14.94]]){
   const x=(a+b)/2;
   assert.equal(cross(x,-1,4.7,foot+1.5),0);
   assert(cross(x,-1,5.6,foot+1.5)>0);
   assert(cross(a+(b-a)*.22,-1,4.7,foot+1.5)>0);
   assert(Math.abs(roof(x,2)-upper-.46)<.018);
   assert(Math.abs(roof(x,9)-eave)<.018);
  }
  report.checks[name]={coverage:out,ridges,eave,twoOpenRecesses:true,neighborPartsUnmodified:true};
 }else{
  const c=world(12,-13),base=heightAt(c.x,c.z),floor=base+.88,upper=floor+3.75,top=upper+3.65,centre=roof(12,-5),arms=[roof(-14.9,-7.65),roof(9.38,9.3),roof(41.55,-4.95)];
  assert(Math.abs(centre-top-.02)<.018,[centre,top]);
  arms.forEach((h,i)=>assert(h>top+1.52&&h<top+1.87,[i,h,top]));
  assert.equal(cross(-24.72,-17.4,-12.8,floor+1.6),0);
  assert(cross(-26.65,-17.4,-12.8,floor+1.6)>0);
  assert(cross(-24.72,-17.4,-12.8,upper+.6)>0);
  // Center of the landscaped garden, not a mass or a hard-coded building alias.
  assert.equal(roof(9,65),null);
  report.checks[name]={coverage:out,centralTerrace:centre,pitchedArms:arms,gardenUncovered:true,lateralPorticoOpen:true,neighborPartsUnmodified:true};
 }
}
if(!before){
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),updated=readFileSync(overlay);
 report.visualBytes=updated.length-original.length;report.visualGzipBytes=gzipSync(updated).length-gzipSync(original).length;
 assert(report.visualBytes<7600&&report.visualGzipBytes<2450,[report.visualBytes,report.visualGzipBytes]);
 assert(Object.values(report.triangles).reduce((a,b)=>a+b)<420,JSON.stringify(report.triangles));
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);const orig=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(orig.before);assert.deepEqual(report.collision,orig.collision);assert.deepEqual(report.legacy,orig.legacy);
 assert.deepEqual(Object.keys(report.visible),Object.keys(orig.visible));
 const delta=Object.keys(orig.visible).filter(id=>String(orig.visible[id])!==String(report.visible[id])).sort();
 assert.deepEqual(delta,[...target].sort());
 report.control={sameWalkSamples:report.collision.length,visualIDsOnly:delta,formerSilhouettesIdentical:true};
}
console.log(JSON.stringify(report));
