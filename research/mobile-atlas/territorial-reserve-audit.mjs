import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {gzipSync} from 'node:zlib';
const dist=new URL(pathToFileURL(resolve(process.argv[2]||'dist')+'/').href);
const vendor={three:'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js','three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
const over=process.env.SAGUNTUM_RESERVE_OVERLAY?new URL(pathToFileURL(resolve(process.env.SAGUNTUM_RESERVE_OVERLAY)+'/').href):null;
const overlayFiles=new Set(['js/horno.js','js/horno-profile.js','js/horno-overview.js','js/territory-heritage-overview.js']);
const load=[],requests=[];

registerHooks({resolve(id,c,next){
 if(vendor[id])return {url:new URL('assets/vendor/'+vendor[id],dist).href,shortCircuit:true};
 if(over&&c.parentURL?.startsWith(new URL('js/',dist).href)&&id.startsWith('./')){
  const url=new URL(id,c.parentURL).href;
  if(overlayFiles.has(url.slice(dist.href.length)))return {url,shortCircuit:true};
 }
 return next(id,c);
},load(url,c,next){if(url.startsWith(dist.href)){const name=url.slice(dist.href.length);load.push(name);
 if(over&&overlayFiles.has(name))return {source:readFileSync(new URL(name,over)),format:'module',shortCircuit:true};
 }return next(url,c);}});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class{postMessage(){} terminate(){}};
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);assert.equal(u.protocol,'file:');assert(u.href.startsWith(dist.href));
 requests.push(u.href.slice(dist.href.length));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',dist)),json=path=>JSON.parse(readFileSync(new URL(path,dist),'utf8'));
const [
 {createHeritage},{createBuildings},{footprintGrid},coords,catalog,{loadElevation,makeSampler},{modelId,inRing},T
]=await Promise.all([
 imp('territory-heritage'),imp('territory-stream'),imp('territory-collision'),imp('territory-coordinates'),
 imp('territory-heritage-catalog'),imp('territory-ground'),imp('territory-heritage-models'),import('three')
]);
const {project}=coords,{loadHeritageCatalog,atlasProject,registerFrame}=catalog;
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const inv=await loadHeritageCatalog(project);assert.deepEqual(inv.issues,[]);
const scene=new T.Scene(),beforeFetch=requests.length;
const heritage=await createHeritage({scene,renderer:null,heightAt,project,mobile:true});
scene.updateMatrixWorld(true);
const names=['castle','horno','pantalan'];
const low=Object.fromEntries(names.map(id=>[id,heritage.group.getObjectByName('Silueta territorial · '+id)]));
const groups={};for(const id of names){
 const g=low[id];assert(g?.visible);const draws=[];g.traverseVisible(o=>{if(o.isMesh){
  assert(!o.material.map);
  const ge=o.geometry;
  draws.push((ge.index?.count??ge.attributes.position.count)/3*(o.isInstancedMesh?o.count:1));
 }});
 const box=new T.Box3().setFromObject(g);
 groups[id]={bounds:[box.min.toArray(),box.max.toArray()],drawCalls:draws.length,triangles:draws.reduce((a,b)=>a+b,0),rings:g.userData.claims.length,visualClaimIds:g.userData.visualClaimIds??null};
}
assert.equal(modelId('pantalan-paseo'),'pantalan');assert.equal(modelId('pantalan-maritimo'),'pantalan');
assert.equal(new Set(inv.places.map(p=>modelId(p.id))).size,34);assert.equal(inv.places.length,37);
assert.deepEqual(heritage.stats.loaded,[]);assert.equal(heritage.walkBarriers.length,0);
const beforeDeferred=load.slice(),cachedCreateFetch=requests.slice(beforeFetch),startupFiles=Object.fromEntries(
 ['js/horno.js','js/horno-skip-mesh.js','js/horno-work-deck-pavers.js','js/territory-heritage-overview.js','js/horno-overview.js','js/horno-profile.js'].filter(x=>load.includes(x)).map(name=>{
  const data=readFileSync(new URL(name,over&&overlayFiles.has(name)?over:dist));return [name,{raw:data.length,gzip:gzipSync(data).length}];
 })
);
assert.deepEqual(cachedCreateFetch,[]);
const sectors=world.sectors.filter(s=>names.some(id=>{
 const b=s.geometryBounds||s.bounds,c=groups[id].bounds;
 return c[0][0]-60<b[2]&&c[1][0]+60>b[0]&&c[0][2]-60<b[3]&&c[1][2]+60>b[1];
}));
const owners={};const witnesses=[];
const city=createBuildings({scene,world:{sectors},grids:null,heritage});
const withoutLegacyWalkingAlias={
 isReplaced:(id,x,z,rings,{visual=true}={})=>visual?heritage.isReplaced(id,x,z,rings):false
};
const control=createBuildings({scene,world:{sectors},grids:null,heritage:withoutLegacyWalkingAlias});
for(const sector of sectors){
 const rows=json('assets/territory/'+sector.url).buildings.map(row=>{
  const [xs,zs]=[0,1].map(n=>row.rings[0].map(p=>p[n]));
  const bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 const tile={rows,footprints:footprintGrid(rows)};
 city.stream.live.set(sector.id,tile);control.stream.live.set(sector.id,tile);
 for(const r of rows){
  const marks=names.filter(name=>low[name].userData.claims.some(ring=>r.x>=ring.left&&r.x<=ring.right&&r.z>=ring.top&&r.z<=ring.bottom&&inRing(r.x,r.z,ring)));
  if(marks.length){
   const mapped=[r.id,r.x,r.z,marks,heritage.isReplaced(r.id,r.x,r.z,r.rings),heritage.isReplaced(r.id,r.x,r.z,r.rings,{visual:false}),r.h??r.height??null,r.bounds];
   assert(mapped[4]&&mapped[5],mapped);owners[r.id]=mapped;
  }
 }
}
for(const [id,x,z,marks,v,walkRemoved,h,bounds] of Object.values(owners)){
 let different=0,probes=0,first;
 const [x0,z0,x1,z1]=bounds;
 for(let i=0;i<18;i++)for(let j=0;j<18;j++){
  const xt=x0-1+(x1-x0+2)*(i+.5)/18,zt=z0-1+(z1-z0+2)*(j+.5)/18;
  const baseline=city.safeToWalk(xt,zt),noLegacy=control.safeToWalk(xt,zt);
  if(baseline!==noLegacy){different++;first??=[xt,zt,baseline,noLegacy];}
  probes++;
 }
 witnesses.push({id,owners:marks,height:h,centre:[x,z],removedVisual:v,removedWalking:walkRemoved,different,probes,first});
}
const ray=(g,a,b)=>{
 const v=new T.Vector3(...a),d=new T.Vector3(...b).sub(v);
 return new T.Raycaster(v,d.clone().normalize(),0,d.length()).intersectObject(g);
};
const down=(g,p,y=280,low=0)=>ray(g,[p.x,y,p.z],[p.x,low,p.z]);
const horiz=(group,p,from,to,y)=>ray(group,[p.x+from[0],y,p.z+from[1]],[p.x+to[0],y,p.z+to[1]]).length;
const {ARMAS_THRESHOLD}=await imp('castle-armas-umbral');
const {ALMENARA_SPEC}=await imp('castle-almenara');
const gateRows=[ARMAS_THRESHOLD,ALMENARA_SPEC,{id:'puerta-san-fernando',coordinate:[-.2780262,39.6759438],yaw:-1.58285553,width:3.05,height:3.47,depth:1.65}];
const gateRays=gateRows.map(g=>{
 const p=project(...g.coordinate),s=Math.sin(g.yaw),c=Math.cos(g.yaw),half=Math.max(g.depth*.5+2,4.4);
 const rows=[-g.width*.28,0,g.width*.28].map(u=>{
  const q={x:p.x+c*u,z:p.z-s*u},dist=[-half,half];
  const direction=dist.map(v=>[s*v,c*v]);
  const spans=[.9,1.45,2,2.4].map(y=>horiz(low.castle,q,direction[0],direction[1],heightAt(q.x,q.z)+y));
  return {u,spans};
 });
 return {id:g.id,width:g.width,height:g.height,anchor:[p.x,p.z],floor:heightAt(p.x,p.z),rays:rows,blocked:rows.reduce((n,r)=>n+r.spans.filter(k=>k>0).length,0)};
});
const furnace=inv.places.find(p=>p.id==='horno'),pF=low.horno;
const {HORNO_FRAME,HORNO_METRICS}=await imp('horno');
const furnaceBase=heightAt(furnace.x,furnace.z);
const furnaceFull=HORNO_METRICS.totalHeight;
const pp=(x,z)=>pF.localToWorld(new T.Vector3(x,0,z));
const crown=[-2,2].map(z=>down(pF,pp(0,z),furnaceBase+70,furnaceBase+50).map(o=>o.point.y-furnaceBase));
const skip=[-22,-18,-12,-8].map(x=>({x,profileY:.25+(x+24.65)*32.55/23.1,hits:down(pF,pp(x,1.9),furnaceBase+37,furnaceBase).length}));
const hornoFrame=registerFrame(furnace,project),originH=atlasProject(furnace.lon,furnace.lat);
const realFoot=hornoFrame.world(originH.x+Math.cos(HORNO_FRAME.yaw)*-24.65+Math.sin(HORNO_FRAME.yaw)*1.9,originH.z-Math.sin(HORNO_FRAME.yaw)*-24.65+Math.cos(HORNO_FRAME.yaw)*1.9);
const lodFoot=pp(-24.65,1.9),footOffsetFromDetailed=Math.hypot(realFoot.x-lodFoot.x,realFoot.z-lodFoot.z);
const H={footOffsetFromDetailed,expectedHeightAGL:furnaceFull,actualHeightAGL:groups.horno.bounds[1][1]-furnaceBase,datum:furnaceBase,yaw:HORNO_FRAME.yaw,bleeders:crown,skip};
const pier=inv.records['pantalan-maritimo'].survey,place=inv.places.find(p=>p.id==='pantalan-paseo'),f=registerFrame(place,project);
const origin=atlasProject(...pier.axis.origin),[ux,uz]=pier.axis.unit;
const station=(s,c)=>f.world(origin.x+ux*s-uz*c,origin.z+uz*s+ux*c);
const gaps=[500,760,1000,1200,1310,1600].map(s=>({s,deckHit:down(low.pantalan,station(s,0),10,4.6).length}));
const supportSamples=pier.preservedSupports.map(rec=>{
 const p=project(...rec.coordinate);
 const b={x:p.x,z:p.z};
 const old=[];for(const y of [.5,1.8,2.9])old.push(horiz(low.pantalan,b,[0,-6],[0,6],y));
 return {station:rec.station,coordinate:rec.coordinate,oldProfileHits:old};
});
const positions=world.buildingsOverview??world;
// Low-profile tests use the shared witness coordinates but actual world rays.
const lowestSpace=[-22,-18,-12,-8].map(x=>horiz(pF,pp(x,0),[-4,-4],[4,4],furnaceBase+.8));
let detailed;
if(process.env.SAGUNTUM_RESERVE_NATIVE==='1'){
 // The native constructor deterministically generates its mesh and UVs. No
 // pixel test is claimed from the CPU adapter (browser QA follows separately).
 const ctx=new Proxy({}, {get:(target,name)=>target[name]??(()=>{})});
 globalThis.document={createElement(tag){assert.equal(tag,'canvas');return {width:0,height:0,getContext:()=>ctx};}};
 const {createHorno}=await imp('horno');
 const display=createHorno({record:inv.records.horno,project:atlasProject,
  heightAt:(x,z)=>{const a=registerFrame(furnace,project).world(x,z);return heightAt(a.x,a.z);}});
 const group=display.group??display,visit=group.userData.visit;
 const h=createHash('sha256');let meshes=0,tris=0;
 function add(value){h.update(JSON.stringify(value));}
 for(const select of [false,true]){
  display.setSection?.(select);visit.setSection(select);group.updateMatrixWorld(true);
  group.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,attributes=g.attributes;
   add({name:o.name,transform:o.matrixWorld.toArray(),visible:o.visible,material:o.material.name,color:o.material.color.toArray(),materialKind:o.userData.materialKind});
   for(const k of Object.keys(attributes).sort()){
    const data=attributes[k].array;add(k);h.update(Buffer.from(data.buffer,data.byteOffset,data.byteLength));
   }
   if(g.index){const a=g.index.array;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}
   if(!select){meshes++;tris+=(g.index?.count??g.attributes.position.count)/3;}
  });
 }
 add(visit.plan);add(visit.qa);add(visit.stats);add(visit.focuses);
 detailed={meshes,tris,hash:h.digest('hex'),stops:Object.keys(visit.focuses),bounds:[visit.bounds.min.toArray(),visit.bounds.max.toArray()]};
}
if(over||beforeDeferred.includes('js/horno-overview.js')){
 assert(footOffsetFromDetailed<1e-6,footOffsetFromDetailed);
 assert(!beforeDeferred.some(n=>['js/horno.js','js/horno-work-deck-pavers.js','js/horno-skip-mesh.js'].includes(n)));
 assert(beforeDeferred.includes('js/horno-profile.js'));
 assert(Math.abs(H.actualHeightAGL-H.expectedHeightAGL)<.001);
 assert(H.bleeders.every(s=>s.some(y=>y>64.19)));
 assert(H.skip.every(p=>p.hits>0));
 assert(groups.horno.triangles<2100&&groups.horno.drawCalls===4,groups.horno);
}
const report={
 source:process.argv[3]||null,catalogue:{places:inv.places.length,uniqueModels:new Set(inv.places.map(p=>modelId(p.id))).size,alias:'pantalan'},
 decisions:'CPU geometry and placement only; WebKit and handoff pending.',
 modules:{static:beforeDeferred.filter(n=>/^js\/(?:horno|coast-pier|castle)(?:[.-])/.test(n)),budget:startupFiles,cachedCreateFetch},
 archiveFiles:{atlas:positions?.url??null},groups,sectors:sectors.map(s=>s.id),walking:witnesses,castle:{gates:gateRays},
 horno:{...H,lowestSpace,detailed},pantalan:{surveySupportCount:pier.preservedSupports.length,sideSupportCount:pier.sideSupports.length,supportSamples,upperDeckGapSamples:gaps,
 profileMirror:down(low.pantalan,station(462,-5),20,1).map(o=>o.point.y),pergolaSamples:down(low.pantalan,station(156,-8),22,8).map(o=>o.point.y)}
};
city.stream.live.clear();control.stream.live.clear();city.dispose();control.dispose();heritage.dispose();
console.log(JSON.stringify(report,null,2));
