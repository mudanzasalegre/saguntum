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
assert.deepEqual(heritage.stats.loaded,[]);
assert.deepEqual(heritage.relief,[]);assert.deepEqual(heritage.walkBarriers,[]);
for(const id of ['trinquet-municipal','alqueria-aigua-fresca'])assert.equal(heritage.stats.silhouettes.includes(id),!before);
const fixed={'trinquet-municipal':'cat-3565901YJ3936N_part3-0','alqueria-aigua-fresca':'osm-733424509'};
const ids=Object.values(fixed),neighbors=['cat-3565901YJ3936N_part1-0','cat-3565901YJ3936N_part2-0'];
const sectors=world.sectors.filter(r=>['6_-3','7_-3','7_-4','8_-4'].includes(r.id));
assert(sectors.some(r=>r.id==='6_-3')&&sectors.some(r=>r.id==='8_-4'));
const buildings=createBuildings({scene,world:{sectors},grids:null,heritage});
const rows=sectors.flatMap(sector=>{
 const raw=json('assets/territory/'+sector.url).buildings.map(row=>{
  const [xs,zs]=[0,1].map(n=>row.rings[0].map(p=>p[n]));
  const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 buildings.stream.live.set(sector.id,{footprints:footprintGrid(raw),rows:raw});
 return raw;
});
const rep={before,requests,triangles:{},checks:{},collision:[],visible:{},legacy:{},visualBytes:0,visualGzipBytes:0};
for(const r of rows)rep.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
for(const id of [...ids,...neighbors]){
 const r=rows.find(x=>x.id===id);assert(r,id);const [x0,z0,x1,z1]=r.bounds;
 assert.deepEqual(rep.visible[id],[ids.includes(id)&&!before,false],id);
 for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=24;iz++){
  const x=x0-2+(x1-x0+4)*ix/24,z=z0-2+(z1-z0+4)*iz/24;rep.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['grau-vell','pantalan','horno','ermita-sant-cristofol','castle']){
 const m=mesh(id);assert(m);const hash=createHash('sha256');let n=0;
 m.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.attributes.position.array;hash.update(Buffer.from(g.buffer,g.byteOffset,g.byteLength));
  if(o.isInstancedMesh){const a=o.instanceMatrix.array;hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
  hash.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.material.color.toArray()]));n++;
 });
 rep.legacy[id]={n,sha256:hash.digest('hex'),rings:m.userData.claims.length};
}
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,150,p.z],[p.x,-2,p.z]);
if(!before){
 for(const [name,id] of Object.entries(fixed)){
  const m=mesh(name);assert(m?.isMesh);m.updateMatrixWorld(true);
  assert.deepEqual(m.userData.visualClaimIds,[id]);assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);assert.equal(m.geometry.groups.length,0);
  const pos=m.geometry.getAttribute('position');rep.triangles[name]=pos.count/3;
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),e=new T.Vector3();
  for(let i=0;i<pos.count;i+=3){
   a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2);
   assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z),'non-finite facet '+name+' '+i);
   assert(d.subVectors(b,a).cross(e.subVectors(c,a)).length()>1e-5,'degenerate silhouette facet '+name+' '+i);
  }
  const site=inv.places.find(x=>x.id===name),record=inv.records[name],part=record.model.parts[0],grid=registerFrame(site,project),
   plane=ll=>{const p=atlasProject(...ll);return [p.x,p.z];},p=part.ring.map(plane),anchor=grid.world(...plane(part.coordinate)),eave=heightAt(anchor.x,anchor.z)+part.height;
  const r=rows.find(x=>x.id===id),[x0,z0,x1,z1]=r.bounds;
  let covered=0,total=0;
  for(let i=0;i<64;i++)for(let j=0;j<64;j++){
   const x=x0+(x1-x0)*(i+.5)/64,z=z0+(z1-z0)*(j+.5)/64;
   if(!insideRing(x,z,r.rings[0]))continue;total++;
   const hit=down(m,{x,z})[0];if(hit&&hit.point.y>heightAt(x,z)+3)covered++;
  }
  assert(covered/total>.997,[id,covered,total]);
  rep.checks[name]={coverage:{covered,total},eave};
  if(name==='trinquet-municipal'){
   const d=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
   const [a,b,L]=p.map((a,i)=>[a,p[(i+1)%p.length],d(a,p[(i+1)%p.length])]).sort((a,b)=>b[2]-a[2])[0];
   const nx=(a[1]-b[1])/L,nz=(b[0]-a[0])/L,across=([x,z])=>nx*(x-a[0])+nz*(z-a[1]),lo=Math.min(...p.map(across)),hi=Math.max(...p.map(across)),mid=(lo+hi)/2;
   const q=(s,t)=>grid.world(a[0]+(b[0]-a[0])*t+nx*(mid+s),a[1]+(b[1]-a[1])*t+nz*(mid+s));
   const read=(s,t)=>{const hit=down(m,q(s,t))[0],attr=m.geometry.getAttribute('color'),
    rgb=new T.Color().fromBufferAttribute(attr,hit.face.a);return {y:hit.point.y,tint:rgb.getHexString()};};
   const ridge=read(0,.52),band=[read(.80,.52),read(-.80,.52)],off=[read(1.15,.52),read(-1.15,.52)],flanks=[read(4.5,.52),read(-4.5,.52)];
   assert(Math.abs(ridge.y-eave-part.rise)<.02);
   assert(band.every(r=>r.tint===part.skylightColor.slice(1)));assert(off.every(r=>r.tint===part.cover.slice(1)));
   assert(flanks.every(r=>r.y<ridge.y-1&&r.y>eave),flanks);
   rep.checks[name]={...rep.checks[name],ridge,band,off,flanks,lightWidth:part.skylight};
  }else{
   const c=p.reduce(([x,z],a)=>[x+a[0]/p.length,z+a[1]/p.length],[0,0]);
   assert(Math.abs(down(m,grid.world(...c))[0].point.y-eave)<.011);
   const top=Math.max(...Array.from({length:pos.count},(_,i)=>pos.getY(i)));assert(Math.abs(top-eave-.98)<.011);
   const a=p[2],b=p[3],L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=(a[1]-b[1])/L,nz=(b[0]-a[0])/L;
   const across=(u,y)=>{const q=s=>grid.world(a[0]+(b[0]-a[0])*u+nx*s,a[1]+(b[1]-a[1])*u+nz*s),P=q(.37),Q=q(-.37);
    return ray(m,[P.x,eave+y,P.z],[Q.x,eave+y,Q.z]).length;};
   assert(across(.14,.20)>0);assert.equal(across(.14,.70),0);assert(across(.045,.70)>0);
   // The measured farmstead and cistern now have their own municipal
   // elevations. Keep the unbuilt bancal between them completely clear.
   const [,house,water]=record.model.parts;
   const sample=(part,t)=>{
    const [a,b,c,d]=part.ring.map(plane);
    const v=a.map((x,j)=>.5*((x+b[j])*(1-t)+(c[j]+d[j])*t));
    return down(m,grid.world(...v))[0].point.y;
   };
   const pitch=sample(house,.9)-sample(house,.1);
   assert(Math.abs(pitch-.8*house.rise)<.005);
   for(const t of [.1,.9])assert(Math.abs(sample(water,.5)-sample(water,t)-.8*water.rise)<.005);
   const bancal=plane(house.coordinate).map((a,i)=>(a+plane(water.coordinate)[i])/2);
   assert.equal(down(m,grid.world(...bancal)).length,0,'uncovered field');
   rep.checks[name]={...rep.checks[name],parapetTop:top,openGap:true,housePitch:pitch,waterRidge:sample(water,.5)};
  }
 }
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),newModule=readFileSync(overlay);
 rep.visualBytes=newModule.length-original.length;rep.visualGzipBytes=gzipSync(newModule).length-gzipSync(original).length;
 assert(Object.values(rep.triangles).reduce((a,b)=>a+b)<450,rep.triangles);
 assert(rep.visualBytes<5200&&rep.visualGzipBytes<1700,[rep.visualBytes,rep.visualGzipBytes]);
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);const c=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(c.before);assert.deepEqual(rep.collision,c.collision);assert.deepEqual(rep.legacy,c.legacy);
 assert.deepEqual(Object.keys(rep.visible),Object.keys(c.visible));
 const delta=Object.keys(c.visible).filter(id=>String(c.visible[id])!==String(rep.visible[id])).sort();
 assert.deepEqual(delta,[...ids].sort());rep.control={sameWalkSamples:rep.collision.length,visualIDsOnly:delta,formerSilhouettesIdentical:true};
}
console.log(JSON.stringify(rep));
