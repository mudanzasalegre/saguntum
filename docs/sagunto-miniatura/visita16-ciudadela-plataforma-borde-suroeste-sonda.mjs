import fs from 'node:fs'; import { registerHooks } from 'node:module'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import {createHash} from 'node:crypto'; import assert from 'node:assert/strict';
const r=resolve(process.argv[2]||'exacto'),u=p=>pathToFileURL(r+'/'+p);
registerHooks({resolve(s,c,next){
 const files={'three':'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js','three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
 return files[s]?{url:u('dist/assets/vendor/'+files[s]).href,shortCircuit:true}:next(s,c);
}});
globalThis.fetch=async (url)=>{try{return new Response(fs.readFileSync(url instanceof URL?url:r+'/dist/'+url));}catch(e){return new Response(String(e),{status:404});}};
const {loadElevation,makeSampler}=await import(u('dist/js/territory-ground.js'));
const {project,insideRing}=await import(u('dist/js/territory-coordinates.js'));
const {buildHeritageModel}=await import(u('dist/js/territory-heritage-models.js'));
const {bindHeritageVisit}=await import(u('dist/js/territory-heritage-visit.js'));
const {createHeritageCollision,sampleHeritageBarriers}=await import(u('dist/js/territory-collision-heritage.js'));
const {heightOnPavement}=await import(u('dist/js/territory-heritage-paving.js'));
const {reliefDelta}=await import(u('dist/js/territory-heritage-relief.js'));
const T=await import(u('dist/assets/vendor/three.module.js'));
const j=p=>JSON.parse(fs.readFileSync(r+'/dist/assets/'+p));
const sha=p=>createHash('sha256').update(fs.readFileSync(r+'/'+p)).digest('hex');
const terrain=j('territory/world.json').terrain,heightAt=makeSampler(await loadElevation(terrain));
const rec=j('territory/visit-opening-v1.json').anchors.castle, [lon,lat]=rec.coordinate, place={lon,lat,id:'castle',name:rec.name,...project(lon,lat)};
const area=j('data/historic-context.json');
const model=await buildHeritageModel('castle',{records:{castle:rec},places:[place],area,heightAt,project,needed:()=>true,bindVisit:bindHeritageVisit});
assert.equal(model.setVisitStop('castle','ciudadela').stop,'ciudadela');
model.group.updateWorldMatrix(true,true);
const {WEST_PLAN_FEATURES}=await import(u('dist/js/castle-west-plan.js'));
const t=WEST_PLAN_FEATURES.find(f=>f.id==='platform-west-edge').coordinates.map(ll=>project(...ll));
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const EPSG=p=>[730000+p.x,4395000-p.z];
const total=t.reduce((s,p,i)=>i===0?s:s+d(p,t[i-1]),0);
const pt=(u,v)=>{
 let start=0;
 for(let i=1;i<t.length;i++){
   const a=t[i-1],b=t[i],length=d(a,b),dx=(b.x-a.x)/length,dz=(b.z-a.z)/length;
   if(u<=start+length||i===t.length-1)return {x:a.x+dx*(u-start)-dz*v,z:a.z+dz*(u-start)+dx*v};
   start+=length;
 }
};
const x0=Math.min(...t.map(o=>o.x))-14,x1=Math.max(...t.map(o=>o.x))+14,z0=Math.min(...t.map(o=>o.z))-14,z1=Math.max(...t.map(o=>o.z))+14;
const roi=new T.Box3(new T.Vector3(x0,130,z0),new T.Vector3(x1,185,z1));
const meshes=[];
model.group.traverseVisible(o=>{
  if(!o.isMesh)return;
  o.geometry.computeBoundingBox();
  if(roi.intersectsBox(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)))meshes.push(o);
});
const h=(p)=>heightAt(p.x,p.z)+reliefDelta(model.relief,p.x,p.z);
const ray=new T.Raycaster(new T.Vector3(0,200,0),new T.Vector3(0,-1,0),0,100);
const samples=[];
for(let station=.12;station<total;station+=.24){
 let row=[];
 for(let side=-3;side<=3.0001;side+=.3) {
  const p=pt(station,side);
  ray.ray.origin.set(p.x,200,p.z);
  const hits=ray.intersectObjects(meshes,false).slice(0,8).map(hit=>({y:hit.point.y,id:hit.object.userData.component||null,material:hit.object.userData.materialKind||null,name:hit.object.name||null}));
  row.push({station,side,E:730000+p.x,N:4395000-p.z,raw:heightAt(p.x,p.z),ground:h(p),deck:heightOnPavement(model.publicDeck,p.x,p.z)??null,paving:heightOnPavement(model.pavement,p.x,p.z)??null,hits})
 }
 samples.push(row);
}
const roads=[];
function seg(a,b,p) {
 const dx=b.x-a.x,dz=b.z-a.z,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
 return d(p,{x:a.x+dx*u,z:a.z+dz*u});
}
for(const l of area.roads??[]){
 let coords=l.coordinates?.map(ll=>project(...ll));
 if(!coords?.length)continue;
 let best=Infinity;
 for (let i=1;i<coords.length;i++)for(let u=0;u<=total;u+=.20)best=Math.min(best,seg(coords[i-1],coords[i],pt(u,0)));
 if(best<30)roads.push([l.osmId||l.id,l.kind,l.name,best]);
}
console.log(JSON.stringify({base:'412294d20e6ee8c8cc17737a114787867d70a7d9',dist:'94d4af9e3025342769fe79482d74fb83331716c3',vertices:t.map(EPSG),total,meshCount:meshes.length,roads:roads.sort((a,b)=>a[3]-b[3]),samples}));
