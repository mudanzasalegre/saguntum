// Run separately on the exact baseline and candidate snapshots (dist paths).
// Both native collision modes and walk-surface rasters must compare byte-for-byte.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const root=resolve(process.argv[2]);
const read=name=>readFileSync(resolve(root,name));
const json=name=>JSON.parse(read(name));
const vendor=new Map([['three','three.module.js'],['three/webgpu','three.webgpu.js'],['three/tsl','three.tsl.js'],
 ['three/addons/controls/OrbitControls.js','OrbitControls.js'],['three/addons/utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]);
registerHooks({resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
 {url:pathToFileURL(resolve(root,'assets/vendor',file)).href,shortCircuit:true}:nextResolve(specifier,context);}});
registerHooks({load(url,c,n){
 const got=n(url,c);
 if(process.argv[3]!=='candidate'||!url.endsWith('/santa-maria.js')||!process.argv[4])return got;
 return {...got,source:readFileSync(resolve(process.argv[4]),'utf8')};
}});
const mock=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>mock}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async()=>({width:64,height:32,close(){}});
const realFetch=globalThis.fetch;globalThis.fetch=async (url,...args)=>String(url).startsWith('file:')?
 new Response(readFileSync(fileURLToPath(url))):String(url).startsWith('./assets/')?new Response(read(String(url).slice(2))):realFetch(url,...args);
const m=id=>import(pathToFileURL(resolve(root,'js',id+'.js')));
const [T,{project,terrainSampler},{loadElevation},{loadHeritageCatalog},{buildHeritageModel,modelId},
 {bindHeritageVisit},{heightOnPavement},{sampleHeritageBarriers,createHeritageCollision},{reliefDelta}]=await Promise.all([
 import('three'),m('territory-coordinates'),m('territory-ground'),m('territory-heritage-catalog'),m('territory-heritage-models'),
 m('territory-heritage-visit'),m('territory-heritage-paving'),m('territory-collision-heritage'),m('territory-heritage-relief')]);
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=terrainSampler(grids),catalog=await loadHeritageCatalog(project);
const model=await buildHeritageModel(modelId('santa-maria'),{...catalog,heightAt,project,needed:()=>true,bindVisit:bindHeritageVisit});
assert(model.setVisitStop);const church=model.group.getObjectByName('Santa María · iglesia conservada');
model.group.updateMatrixWorld(true);
const pose=(x,y,z)=>church.localToWorld(new T.Vector3(x,y,z));
const toward=(x)=>new T.Vector3(x,0,0).transformDirection(church.matrixWorld);
const stop='santa-maria-portada-sur';
const north='santa-maria-portada-norte';
const target=church.children.filter(o=>o.isMesh&&o.userData.component==='portada-sur');
const candidates=target.filter(o=>['panoMediodia','juntaMediodia'].includes(o.userData.materialKind));
const mesh=m=>{
 let sha=createHash('sha256');for(const name of ['position','normal','uv','color']){
  const a=m.geometry.attributes[name].array;sha.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
 }
 return [m.name,sha.digest('hex'),m.geometry.attributes.position.count/3];
};
const narrow=(x,y,z,dir,objects)=>new T.Raycaster(pose(x,y,z),toward(dir),0,4.0).intersectObjects(objects,false);
const vals=(x,y,z,dir,objects)=>{const a=narrow(x,y,z,dir,objects)[0];return a?[Number(church.worldToLocal(a.point.clone()).x.toFixed(5)),a.object.userData.materialKind]:null;};
const makePositions=()=>{const out=[];for(let i=0;i<36;i++)for(let j=0;j<25;j++)out.push([4.52+j*.0711,-1.62+i*.115]);return out;};
const testAll={candidate:process.argv[3]==='candidate',pieces:candidates.map(m=>[m.userData.materialKind,m.geometry.attributes.position.count/3]),rays:{}};
testAll.poses=[[-32,5.2,.35],[-30,4.2,4.0],[-22.5,5.45,.35]].map(x=>pose(...x).toArray());
for(const mode of [false,true]){
 const status=model.setVisitStop('santa-maria',stop,{requiresSection:mode});
 const positions=makePositions();
 testAll.rays[mode?'section':'full']={
  front:positions.map(([y,z])=>vals(-24.4,y,z,1,target)),inward:positions.map(([y,z])=>vals(-20,y,z,-1,target)),
  probe:[5.55,6.035,6.16].map(y=>vals(-24.4,y,.35,1,target)),
  visibility:target.every(x=>x.visible), section:status.section
 };
}
if(testAll.candidate){assert.equal(candidates.length,2);assert.deepEqual(testAll.rays.full.probe.map(row=>row[1]),['panoMediodia','juntaMediodia','stone']);}
else assert.deepEqual(testAll.rays.full.probe.map(row=>row[1]),['stone','stone','stone']);
for(const {visibility,section}of Object.values(testAll.rays))assert(visibility);
testAll.unchanged=church.children.filter(m=>m.isMesh&&!(m.userData.component==='portada-sur'&&['panoMediodia','juntaMediodia'].includes(m.userData.materialKind))).map(mesh);
function stats(m){
 const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;
 let area=0;
 for(let i=0;i<p.count;i+=3){
  for(let j=0;j<3;j++)assert(Math.abs(new T.Vector3().fromBufferAttribute(n,i+j).length()-1)<1e-5);
  const a=new T.Vector3().fromBufferAttribute(p,i),b=new T.Vector3().fromBufferAttribute(p,i+1),c=new T.Vector3().fromBufferAttribute(p,i+2);
  assert(new T.Triangle(a,b,c).getArea()>1e-8);
  area+=new T.Triangle(a,b,c).getArea();
 }
 return area;
}
const oldStone=target.find(m=>m.userData.materialKind==='stone');
const p=oldStone.geometry.attributes.position;
testAll.surfaceArea=[oldStone,...candidates].reduce((a,m)=>a+stats(m),0);
testAll.tris=[oldStone,...candidates].map(m=>m.geometry.attributes.position.count/3);
const height=(x,z)=>heightOnPavement(model.publicDeck,x,z)??heightOnPavement(model.pavement,x,z)??(heightAt(x,z)+reliefDelta(model.relief,x,z));
function digest(data){return data&&createHash('sha256').update(Buffer.from(data.buffer,data.byteOffset,data.byteLength)).digest('hex');}
testAll.collision={};
for(const [id,cut]of [[stop,false],[stop,true],[north,false]]){
 model.setVisitStop('santa-maria',id,{requiresSection:cut});const barriers=sampleHeritageBarriers(model.group,height);
 testAll.collision[id+'/'+cut]=[barriers.length/6,digest(barriers),digest(model.pavement?.heights),digest(model.publicDeck?.heights),digest(model.relief?.delta),digest(model.walkBarriers)];
}
console.log(JSON.stringify(testAll));
