import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
const overlay=new URL('../../dist/js/territory-heritage-silhouettes.js',import.meta.url);
const handoff=new URL('../../dist/js/territory-heritage.js',import.meta.url);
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
  if(!before&&url.endsWith('/territory-heritage.js'))return {source:readFileSync(handoff),format:'module',shortCircuit:true};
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
const [{createBuildings},{createHeritage,syncTownHallRepresentations},{footprintGrid},coords,catalog,{loadElevation,makeSampler},T]=await Promise.all([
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
const id='cat-8338801YJ3983N_part28-0',town=Array.from({length:9},(_,i)=>'cat-3559301YJ3935H_part'+(i+1)+'-0'),own=[id,...town],shared=[15,16,19,29,30,31,34,35,36,37].map(n=>'cat-8338801YJ3983N_part'+n+'-0');
const saguntoNeighbors=['cat-3559104YJ3935H_part3-0','cat-3460905YJ3936A_part2-0','cat-3560501YJ3936B_part2-0'];
const sectors=world.sectors.filter(r=>['15_1','16_1','15_2','16_2','5_-2','6_-2','6_-1','7_-2'].includes(r.id));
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
assert(sectors.some(s=>s.id==='16_2'));
for(const r of rows)report.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
for(const key of [...own,...shared,...saguntoNeighbors]){
 const r=rows.find(p=>p.id===key);assert(r,key);
 assert.deepEqual(report.visible[key],[own.includes(key)?!before:key.includes('_part16-')||key.includes('_part35-'),false],key);
 const [x0,z0,x1,z1]=r.bounds;
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const x=x0-2+(x1-x0+4)*(i+.5)/16,z=z0-2+(z1-z0+4)*(j+.5)/16;
  report.collision.push([key,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['horno','pantalan','castle','begona','casino','economato','sanatorio','talleres']){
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
const down=(m,p)=>ray(m,[p.x,130,p.z],[p.x,-2,p.z]);
const m=mesh('gerencia');
if(before)assert(!m);
if(!before){
 assert(m?.isMesh);m.updateMatrixWorld(true);
 assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
 assert.equal(m.geometry.groups.length,0);assert.deepEqual(m.userData.visualClaimIds,[id]);
 const pos=m.geometry.getAttribute('position');report.triangles.gerencia=pos.count/3;
 const vec=n=>new T.Vector3().fromBufferAttribute(pos,n),faces=new Set();
 for(let i=0;i<pos.count;i+=3){
  const [a,b,c]=[vec(i),vec(i+1),vec(i+2)];
  const id=[a,b,c].map(q=>q.toArray().map(x=>x.toFixed(5)).join('/')).sort().join(';');
  assert(!faces.has(id),['duplicate face',i]);faces.add(id);
  assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z),['non-finite facet',i]);
  assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-8,['degenerate silhouette facet',i]);
 }
 const r=rows.find(q=>q.id===id),[x0,z0,x1,z1]=r.bounds;let c=0,n=0;
 for(let ix=0;ix<120;ix++)for(let iz=0;iz<120;iz++){
  const x=x0+(x1-x0)*(ix+.5)/120,z=z0+(z1-z0)*(iz+.5)/120;
  if(!insideRing(x,z,r.rings[0]))continue;
  n++;if(down(m,{x,z}).length)c++;
 }
 assert(c/n>.995,[id,c,n]);
 const rec=inv.records.gerencia,off=rec.structures[0],f=registerFrame(inv.places.find(x=>x.id==='gerencia'),project);
 const point=ll=>{const p=atlasProject(...ll);return f.world(p.x,p.z);};
 const body=off.footprint.slice(0,-1).map(point),ground=body.reduce((n,q)=>n+heightAt(q.x,q.z)/body.length,0),eave=ground+1.18+off.height;
 const edge=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
 const face=(i,t,y)=>{
  const a=body[i],b=body[(i+1)%body.length],p=edge(a,b,t),l=Math.hypot(a.x-b.x,a.z-b.z),dx=(b.z-a.z)/l,dz=(a.x-b.x)/l;
  return ray(m,[p.x+dx*.7,y,p.z+dz*.7],[p.x-dx*.7,y,p.z-dz*.7]).length;
 };
 for(const i of [5,10]){
  const openSamples=[.22,.35,.5,.65,.78];for(const u of openSamples){assert.equal(face(i,u,ground+2),0);assert.equal(face(i,u,ground+4.0),0);}
  for(const u of [.035,.965])assert(face(i,u,ground+2)>0);
  assert(face(i,.5,ground+6)>0);
 }
 const a=edge(body[5],body[6],.5),b=edge(body[10],body[11],.5);
 const A=edge(a,b,-.06),B=edge(a,b,1.06);
 assert.equal(ray(m,[A.x,ground+2,A.z],[B.x,ground+2,B.z]).length,0,'whole connecting void');
 const tested=off.roofComponents.map(p=>{
  const pts=p.map(point),[a,b,c,d]=pts,p0=edge(a,b,.44),p1=edge(d,c,.44);
  const mid=down(m,edge(p0,p1,.5))[0].point.y;
  const side=down(m,edge(p0,p1,.07))[0].point.y;
  assert(Math.abs(mid-eave-1.92)<.02&&mid>side+1.45,[mid,side,eave]);
  return {ridge:mid,side};
 });
 for(const key of shared){
  const r=rows.find(q=>q.id===key),P=r.rings[0];
  const p={x:P.reduce((n,q)=>n+q[0]/P.length,0),z:P.reduce((n,q)=>n+q[1]/P.length,0)};
  assert.equal(down(m,p).length,0,[key,'Gerencia does not cover gardens, houses or Casino']);
 }
 report.checks.gerencia={coverage:{roofSamples:c,footprintSamples:n},twoRoofAxes:tested,portalThrough:true,rayCountOpenPerSide:10,neighborPartsUnmodified:true};
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),updated=readFileSync(overlay);
 const baseHandoff=readFileSync(new URL('js/territory-heritage.js',dist)),newHandoff=readFileSync(handoff);
 report.visualBytes=updated.length-original.length+newHandoff.length-baseHandoff.length;report.visualGzipBytes=gzipSync(updated).length-gzipSync(original).length+gzipSync(newHandoff).length-gzipSync(baseHandoff).length;
 assert(report.visualBytes<8600&&report.visualGzipBytes<2920,[report.visualBytes,report.visualGzipBytes]);
 assert(report.triangles.gerencia<175,report.triangles.gerencia);
}
const townMesh=mesh('ayuntamiento');
if(before)assert(!townMesh);
if(!before){
 assert(townMesh?.isMesh);townMesh.updateMatrixWorld(true);
 assert(!townMesh.material.map&&!townMesh.castShadow&&!townMesh.receiveShadow);
 assert.equal(townMesh.geometry.groups.length,0);assert.deepEqual(townMesh.userData.visualClaimIds,town);
 const pos=townMesh.geometry.getAttribute('position');report.triangles.ayuntamiento=pos.count/3;
 const vec=n=>new T.Vector3().fromBufferAttribute(pos,n),faces=new Set();
 for(let i=0;i<pos.count;i+=3){
  const [a,b,c]=[vec(i),vec(i+1),vec(i+2)];
  const tag=[a,b,c].map(q=>q.toArray().map(x=>x.toFixed(5)).join('/')).sort().join(';');
  assert(!faces.has(tag),['ayuntamiento duplicate face',i]);faces.add(tag);
  assert(Number.isFinite(a.x+a.y+a.z+b.x+b.y+b.z+c.x+c.y+c.z),['ayuntamiento non-finite facet',i]);
  assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-8,['ayuntamiento degenerate facet',i]);
 }
 const townCoverage={};
 const rec=inv.records.ayuntamiento,frame=registerFrame(inv.places.find(x=>x.id==='ayuntamiento'),project);
 const border=rec.footprint.map(ll=>{const p=atlasProject(...ll);return frame.world(p.x,p.z);});
 const edgeRadius=(x,z)=>Math.min(...border.map((a,i)=>{
  const b=border[(i+1)%border.length],dx=b.x-a.x,dz=b.z-a.z,t=Math.min(1,Math.max(0,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
 }));
 for(const id of town){
  const r=rows.find(q=>q.id===id),[x0,z0,x1,z1]=r.bounds;let c=0,n=0,edgeOnly=0;
  for(let ix=0;ix<80;ix++)for(let iz=0;iz<80;iz++){
   const x=x0+(x1-x0)*(ix+.5)/80,z=z0+(z1-z0)*(iz+.5)/80;
   if(!insideRing(x,z,r.rings[0]))continue;
   n++;if(down(townMesh,{x,z}).length)c++;else edgeOnly=Math.max(edgeOnly,edgeRadius(x,z));
  }
  assert(c/n>.969&&edgeOnly<.16,[id,c,n,edgeOnly]);
  townCoverage[id]={roofSamples:c,footprintSamples:n,maxEdgeResidual:edgeOnly};
 }
 const g=json('assets/data/glorieta-buildings.json'),townRoles=g.buildings.filter(b=>b.role==='ayuntamiento').map(b=>b.id).sort();
 assert.deepEqual(townRoles,[...town].sort());
 const centerPlaza=project(...g.coordinate);
 assert.equal(down(townMesh,centerPlaza).length,0);
 for(const id of saguntoNeighbors){
  const r=rows.find(q=>q.id===id),P=r.rings[0];
  const p={x:P.reduce((n,q)=>n+q[0]/P.length,0),z:P.reduce((n,q)=>n+q[1]/P.length,0)};
  assert.equal(down(townMesh,p).length,0,[id,'Ayuntamiento did not take neighboring buildings']);
 }
 const [a,b]=rec.footprint.map(ll=>atlasProject(...ll)),L=Math.hypot(b.x-a.x,b.z-a.z),ux=(b.x-a.x)/L,uz=(b.z-a.z)/L,th=atlasProject(-.27844315,39.68001395);
 const p=(u,v)=>frame.world(th.x+u*ux-v*uz,th.z+u*uz+v*ux),P=p(0,0),y=heightAt(P.x,P.z);
 const deck=down(townMesh,p(-4,-6))[0].point.y,lantern=down(townMesh,p(-.26,-9.22))[0].point.y;
 assert(Math.abs(deck-y-14.16)<.02&&Math.abs(lantern-y-15.45)<.02,[y,deck,lantern]);
 const A=p(0,1.9),B=p(0,-.8),hits=ray(townMesh,[A.x,y+15.23,A.z],[B.x,y+15.23,B.z]);
 assert(hits.length>0&&Math.abs(hits[0].point.y-y-15.23)<.02);
 const max=Math.max(...Array.from({length:pos.count},(_,i)=>pos.getY(i)));
 assert(Math.abs(max-y-17.14)<.02,[max,y]);
 // Compare the lightweight crown with the actual shared authored exterior.
 // No browser network or renderer is involved in this isolated bounds check.
 const {createAyuntamientoExterior}=await imp('ayuntamiento-exterior');
 const native=createAyuntamientoExterior({project:(lon,lat)=>{
  const p=atlasProject(lon,lat);return frame.world(p.x,p.z);
 },heightAt}).group;
 native.updateMatrixWorld(true);
 const boxes=[townMesh,native].map(m=>new T.Box3().setFromObject(m));
 const [aCenter,bCenter]=boxes.map(b=>b.getCenter(new T.Vector3()));
 const centerShift=Math.hypot(aCenter.x-bCenter.x,aCenter.z-bCenter.z),crownShift=Math.abs(boxes[0].max.y-boxes[1].max.y);
 assert(centerShift<1.6&&crownShift<.20,[centerShift,crownShift]);
 let transitions=0;
 const low={visible:false},context={visible:false};
 for(const row of [{context:false,native:false},{context:true,native:false},{context:false,native:true},{context:true,native:true},{context:true,native:false},{context:false,native:false},{context:false,native:true},{context:false,native:false},{context:true,native:false},{context:false,native:false}]){
  syncTownHallRepresentations(low,row.context?context:null,row.native);
  const owning=[low.visible,row.context&&context.visible,row.native];
  assert.equal(owning.filter(Boolean).length,1,[row,owning]);
  assert.equal(context.visible||!row.context,!row.native||!row.context);
  transitions++;
 }
 assert(Object.values(report.triangles).reduce((a,b)=>a+b)<444,JSON.stringify(report.triangles));
 report.checks.ayuntamiento={coverage:townCoverage,terrace:deck,lantern,crown:max,plazaUncovered:true,neighborPartsUnmodified:true,identityOfTownRoleAndNativeIDs:true,verifiedPriorityStates:transitions,sharedExteriorBounds:{centerShift,crownShift}};
}
buildings.stream.live.clear();buildings.dispose();heritage.dispose();
const compare=process.argv.indexOf('--compare');
if(compare>=0){
 assert(!before);const orig=JSON.parse(readFileSync(process.argv[compare+1],'utf8'));
 assert(orig.before);assert.deepEqual(report.collision,orig.collision);assert.deepEqual(report.legacy,orig.legacy);
 assert.deepEqual(Object.keys(report.visible),Object.keys(orig.visible));
 const delta=Object.keys(orig.visible).filter(id=>String(orig.visible[id])!==String(report.visible[id])).sort();
 assert.deepEqual(delta,[...own].sort());
 report.control={sameWalkSamples:report.collision.length,visualIDsOnly:delta,formerSilhouettesIdentical:true};
}
console.log(JSON.stringify(report));
