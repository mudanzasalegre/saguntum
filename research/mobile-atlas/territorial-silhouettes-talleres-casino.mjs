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
const fix={talleres:Array.from({length:8},(_,n)=>'cat-8437307YJ3983S_part'+(n+6)+'-0'),casino:[16,35].map(n=>'cat-8338801YJ3983N_part'+n+'-0')};
const target=Object.values(fix).flat(),exclude=[
 ...Array.from({length:5},(_,n)=>'cat-8437307YJ3983S_part'+(n+1)+'-0'),
 ...[19,28,29,30,31,34,36].map(n=>'cat-8338801YJ3983N_part'+n+'-0')
];
const sectors=world.sectors.filter(r=>['16_2','17_2','16_3','17_3'].includes(r.id));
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
assert(sectors.some(s=>s.id==='16_2')&&sectors.some(s=>s.id==='17_3'));
for(const r of rows)report.visible[r.id]=[heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false})];
for(const id of [...target,...exclude]){
 const r=rows.find(p=>p.id===id);assert(r,id);
 assert.deepEqual(report.visible[id],[!before&&target.includes(id),false],id);
 const [x0,z0,x1,z1]=r.bounds;
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
  const x=x0-2+(x1-x0+4)*(i+.5)/16,z=z0-2+(z1-z0+4)*(j+.5)/16;
  report.collision.push([id,x,z,buildings.safeToWalk(x,z)]);
 }
}
const mesh=id=>heritage.group.getObjectByName('Silueta territorial · '+id);
for(const id of ['horno','pantalan','castle','begona','museo-industrial','grau-vell','economato','sanatorio']){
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
function planeFor(name){
 const rec=inv.records[name],f=registerFrame(inv.places.find(p=>p.id===name),project),a=atlasProject(...rec.coordinate);
 const world=(x,z)=>f.world(a.x+x*.5+z*Math.sin(Math.PI/3),a.z-x*Math.sin(Math.PI/3)+z*.5),
  fromGeo=ll=>{const p=atlasProject(...ll);return f.world(p.x,p.z);};
 return {world,fromGeo};
}
for(const [name,ids] of Object.entries(fix)){
 const m=mesh(name);if(before){assert(!m);continue;}assert(m?.isMesh);m.updateMatrixWorld(true);
 assert(!m.material.map&&!m.castShadow&&!m.receiveShadow);
 assert.equal(m.geometry.groups.length,0);assert.deepEqual(m.userData.visualClaimIds,ids);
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
 for(const id of ids){
  const r=rows.find(q=>q.id===id),[x0,z0,x1,z1]=r.bounds;let c=0,n=0;
  for(let ix=0;ix<80;ix++)for(let iz=0;iz<80;iz++){
   const x=x0+(x1-x0)*(ix+.5)/80,z=z0+(z1-z0)*(iz+.5)/80;
   if(!insideRing(x,z,r.rings[0])||r.rings.slice(1).some(hole=>insideRing(x,z,hole)))continue;
   n++;if(down(m,{x,z}).length)c++;
  }
  assert(c/n>.969,[id,c,n]);
  out[id]={roofSamples:c,footprintSamples:n,proportion:c/n};
 }
 const record=inv.records[name];
 if(name==='talleres'){
  // Extract the four positions from projected Catastro records, not from the generated faces.
  const sourceIds=[7,9,11,13].map(k=>'cat-8437307YJ3983S_part'+k+'-0'),base=heightAt(...Object.values(world(0,0)));
  const targetY=[base+10.25+2.7+1.22,base+14.1+3.8+1.22,base+14.1+3.8+1.22,base+10.25+2.7+1.22];
  const centers=sourceIds.map(id=>{
   const r=rows.find(p=>p.id===id),P=r.rings[0];
   return {x:P.reduce((n,p)=>n+p[0]/P.length,0),z:P.reduce((n,p)=>n+p[1]/P.length,0)};
  });
  const skylights=centers.map(q=>down(m,q)[0].point.y);
  assert(skylights.every((y,i)=>Math.abs(y-targetY[i])<.52),[skylights,targetY]);
  for(const id of exclude.filter(id=>id.includes('8437307'))){
   const r=rows.find(q=>q.id===id),P=r.rings[0];
   const p={x:P.reduce((n,p)=>n+p[0]/P.length,0),z:P.reduce((n,p)=>n+p[1]/P.length,0)};
   assert.equal(down(m,p).length,0,[id,'Talleres did not invent annex roof']);
  }
  report.checks[name]={coverage:out,skylights,documentedBays:4,bothCentralHigher:true,annexCentersUnchanged:true};
 }else{
  const court=record.courtyard.slice(0,-1).map(ll=>Object.values(fromGeo(ll))),ctr=Object.values(fromGeo(record.coordinate));
  const xy=[0,1].map(n=>court.map(p=>p[n])),[x0,z0]=xy.map(x=>Math.min(...x)),[x1,z1]=xy.map(x=>Math.max(...x));
  assert(insideRing(ctr[0],ctr[1],court));
  let clear=0;
  for(let j=0;j<40;j++)for(let k=0;k<40;k++){
   const x=x0+(x1-x0)*(j+.5)/40,z=z0+(z1-z0)*(k+.5)/40;
   // WGS84 bounds are double precision; vertices uploaded to Three are
   // Float32. Keep border tests 12 mm from the geometric edge.
   const edge=Math.min(...court.map((a,i)=>{
    const b=court[(i+1)%court.length],dx=b[0]-a[0],dz=b[1]-a[1];
    const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
    return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
   }));
   if(!insideRing(x,z,court)||edge<.012)continue;
   assert.equal(down(m,{x,z}).length,0,['Casino patio has no glass or invented cap',x,z]);clear++;
  }
  const boundary=record.structures[0].roofComponents[0].map(ll=>Object.values(fromGeo(ll))),hills=[];
  for(const [i,a] of boundary.entries()){
   const b=boundary[(i+1)%4],q=[(a[0]+b[0])/2,(a[1]+b[1])/2],mid=t=>down(m,{x:q[0]+(ctr[0]-q[0])*t,z:q[1]+(ctr[1]-q[1])*t})[0]?.point.y;
   const near=mid(.15),top=mid(.33),away=mid(.52);
   assert(top>near+.25&&top>away+.25,[i,near,top,away]);hills.push({near,top,away});
  }
  for(const id of exclude.filter(id=>id.includes('8338801'))){
   const r=rows.find(q=>q.id===id),P=r.rings[0];
   const p={x:P.reduce((n,p)=>n+p[0]/P.length,0),z:P.reduce((n,p)=>n+p[1]/P.length,0)};
   assert.equal(down(m,p).length,0,[id,'Casino did not claim Ciudad Jardín']);
  }
  report.checks[name]={coverage:out,quadriRoofSlopes:hills,courtClearRays:clear,roofGlassPresent:false};
 }
}
if(!before){
 const original=readFileSync(new URL('js/territory-heritage-silhouettes.js',dist)),updated=readFileSync(overlay);
 report.visualBytes=updated.length-original.length;report.visualGzipBytes=gzipSync(updated).length-gzipSync(original).length;
 assert(report.visualBytes<7600&&report.visualGzipBytes<2450,[report.visualBytes,report.visualGzipBytes]);
 assert(Object.values(report.triangles).reduce((a,b)=>a+b)<400,JSON.stringify(report.triangles));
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
