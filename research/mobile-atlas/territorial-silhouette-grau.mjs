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
assert.equal(heritage.stats.silhouettes.includes('grau-vell'),!before);
const fixed=['cat-6910216YJ3961S_part5-0','cat-6910216YJ3961S_part2-0','cat-6910216YJ3961S_part1-0','cat-6910203YJ3961S_part1-0'];
const retained=['cat-6910216YJ3961S_part3-0','cat-6910216YJ3961S_part4-0','cat-6910205YJ3961S_part1-0','cat-6809504YJ3961S_part1-0'];
const sectors=world.sectors.filter(r=>r.id==='13_8'||r.id==='13_7'||r.id==='14_8');
assert(sectors.some(r=>r.id==='13_8'));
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
const report={before,requests,triangles:0,checks:{},collision:[],visible:{},previous:{},visualBytes:0,visualGzipBytes:0};
for(const r of rows)report.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
for(const id of [...fixed,...retained]){
 const r=rows.find(x=>x.id===id);assert(r,id);const [x0,z0,x1,z1]=r.bounds;
 assert.deepEqual(report.visible[r.id],[fixed.includes(id)&&!before,false],id);
 for(let ix=0;ix<=24;ix++)for(let iz=0;iz<=24;iz++){
  const x=x0-2+(x1-x0+4)*ix/24,z=z0-2+(z1-z0+4)*iz/24;report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['pantalan','horno','begona','museo-industrial','castle']){
 const m=mesh(id);assert(m);const hash=createHash('sha256');let n=0;
 m.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.attributes.position.array;hash.update(Buffer.from(g.buffer,g.byteOffset,g.byteLength));
  if(o.isInstancedMesh){const a=o.instanceMatrix.array;hash.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
  hash.update(JSON.stringify([o.position.toArray(),o.rotation.toArray(),o.material.color.toArray()]));n++;
 });
 report.previous[id]={n,sha256:hash.digest('hex'),rings:m.userData.claims.length};
}
const ray=(m,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(m);
};
const down=(m,p)=>ray(m,[p.x,60,p.z],[p.x,-2,p.z]);
if(!before){
 const m=mesh('grau-vell');assert(m.isMesh);m.updateMatrixWorld(true);
 assert.deepEqual(m.userData.visualClaimIds,fixed);
 assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);assert.equal(m.geometry.groups.length,0);
 const pos=m.geometry.getAttribute('position');report.triangles=pos.count/3;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),r=new T.Vector3(),s=new T.Vector3();
 for(let i=0;i<pos.count;i+=3){
  a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2);
  assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z));
  assert(r.subVectors(b,a).cross(s.subVectors(c,a)).length()>1e-5,'degenerate silhouette facet '+i);
 }
 const rec=inv.records['grau-vell'],site=inv.places.find(r=>r.id==='grau-vell'),fr=registerFrame(site,project),
  local=ring=>ring.slice(0,-1).map(ll=>atlasProject(...ll)),
  center=poly=>({x:poly.reduce((n,r)=>n+r.x,0)/poly.length,z:poly.reduce((n,r)=>n+r.z,0)/poly.length}),
  toWorld=q=>fr.world(q.x,q.z),Y=q=>down(m,toWorld(q))[0]?.point.y;
 const t=local(rec.structures.find(x=>x.role==='tower').polygon),tc=center(t),samples=t.map(q=>{const p=toWorld(q);return heightAt(p.x,p.z);}).sort((a,b)=>a-b),bv=samples[Math.floor(samples.length/2)]+.08;
 assert(Math.abs(Y(tc)-bv-9.25)<.011,[tc,Y(tc),bv]);
 const cs=Math.cos(.947),sn=Math.sin(.947),l=t.map(({x,z})=>[(x-tc.x)*cs-(z-tc.z)*sn,(x-tc.x)*sn+(z-tc.z)*cs]),
  span=j=>Math.max(...l.map(p=>p[j]))-Math.min(...l.map(p=>p[j])),u=span(0)/2-1.25,v=-span(1)/2+1.7;
 const guard={x:tc.x+u*cs+v*sn,z:tc.z-u*sn+v*cs};assert(Math.abs(Y(guard)-bv-11.74)<.02);
 const tArea=t.reduce((n,a,i)=>{const b=t[(i+1)%t.length];return n+a.x*b.z-a.z*b.x;},0), side=tArea>0?1:-1;
 let notch=null;
 for(let i=0;i<t.length;i++){
  const A=t[i],B=t[(i+1)%t.length],L=Math.hypot(B.x-A.x,B.z-A.z);
  if(L<2)continue;
  const nx=side*(B.z-A.z)/L,nz=side*(A.x-B.x)/L;
  if(nx*.812+nz*.584<.75)continue;
  const at=(step,t)=>toWorld({x:(A.x+B.x)/2+(B.x-A.x)*t+nx*step,z:(A.z+B.z)/2+(B.z-A.z)*t+nz*step});
  const check=(h,t)=>{const a=at(-.12,t),b=at(.12,t);return ray(m,[a.x,bv+h,a.z],[b.x,bv+h,b.z]).length;};
  assert.equal(check(10.3,0),0);assert(check(10.3,.24)>0&&check(10.3,-.24)>0);assert(check(9.54,0)>0);
  notch={openAmplitudeM:.75,wallPresentAtBothJambs:true,lowerBandRetained:true};
 }
 assert(notch);
 const water=project(-.239245,39.635220);assert.equal(down(m,water).length,0);
 const cover={};
 for(const id of fixed){
  const row=rows.find(x=>x.id===id),[x0,z0,x1,z1]=row.bounds;let covered=0,total=0;
  for(let i=0;i<66;i++)for(let j=0;j<66;j++){
   const x=x0+(x1-x0)*(i+.5)/66,z=z0+(z1-z0)*(j+.5)/66;
   if(!insideRing(x,z,row.rings[0]))continue;total++;
   const hit=down(m,{x,z})[0];if(hit&&hit.point.y>heightAt(x,z)+2.5)covered++;
  }
  assert(covered/total>.979,[id,covered,total]);cover[id]={covered,total};
 }
 const courtyards=['moat','courtyard','northCourt'];
 const surface=area=>area.map(ll=>{const p=project(...ll);return [p.x,p.z];});
 const occupied=[...fixed.map(id=>rows.find(r=>r.id===id).rings[0]),surface(rec.footprints.battery)];
 const away=([x,z],ring)=>ring.every((a,i)=>{
  const b=ring[(i+1)%ring.length],u=b[0]-a[0],v=b[1]-a[1],Q=u*u+v*v;
  if(Q<1e-12)return Math.hypot(x-a[0],z-a[1])>.55;
  const t=Math.max(0,Math.min(1,((x-a[0])*u+(z-a[1])*v)/Q));
  return Math.hypot(x-a[0]-t*u,z-a[1]-t*v)>.55;
 });
 // The ditch is concave: its vertex mean is inside the *battery*, not the ditch.
 // Test interior points belonging to the open surfaces and away from any known wall/edge.
 const openHeights={};
 for(const name of courtyards){
  const p=surface(rec.footprints[name]),xs=p.map(x=>x[0]),zs=p.map(x=>x[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...zs),d=Math.max(...zs);
  let samples=0;
  for(let i=0;i<27;i++)for(let j=0;j<27;j++){
   const x=a+(b-a)*(i+.5)/27,z=c+(d-c)*(j+.5)/27;
   if(!insideRing(x,z,p)||!away([x,z],p)||occupied.some(q=>insideRing(x,z,q)||!away([x,z],q)))continue;
   assert.equal(down(m,{x,z}).length,0,[name,x,z]);samples++;
  }
  assert(samples>45,[name,samples]);openHeights[name]={samples,covered:0};
 }
 report.checks={towerTerrainDatumM:bv,towerTerraceM:Y(tc),towerGuardhouseRidgeM:Y(guard),notch,openHeights,cover};
 assert(report.triangles<380,report.triangles);
 const a0=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),a1=readFileSync(overlay);
 report.visualBytes=a1.length-a0.length;report.visualGzipBytes=gzipSync(a1).length-gzipSync(a0).length;
 assert(report.visualBytes<5800&&report.visualGzipBytes<2200,[report.visualBytes,report.visualGzipBytes]);
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);const control=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(control.before);assert.deepEqual(report.collision,control.collision);assert.deepEqual(report.previous,control.previous);assert.deepEqual(Object.keys(report.visible),Object.keys(control.visible));
 const delta=Object.keys(control.visible).filter(id=>String(control.visible[id])!==String(report.visible[id])).sort();
 assert.deepEqual(delta,[...fixed].sort());report.control={sameWalkSamples:report.collision.length,visualIDsOnly:delta,formerSilhouettesIdentical:true};
}
console.log(JSON.stringify(report));
