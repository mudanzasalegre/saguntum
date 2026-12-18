// Run separately on the exact baseline and candidate snapshots (dist paths).
// Both native collision modes and walk-surface rasters must compare byte-for-byte.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const root=resolve(process.argv[2]||fileURLToPath(new URL('../dist',import.meta.url)));
const read=name=>readFileSync(resolve(root,name));
const json=name=>JSON.parse(read(name));
const vendor=new Map([['three','three.module.js'],['three/webgpu','three.webgpu.js'],['three/tsl','three.tsl.js'],
 ['three/addons/controls/OrbitControls.js','OrbitControls.js'],['three/addons/utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]);
registerHooks({resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
 {url:pathToFileURL(resolve(root,'assets/vendor',file)).href,shortCircuit:true}:nextResolve(specifier,context);}});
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
const pose=(x,z)=>church.localToWorld(new T.Vector3(x,0,z));
const hash=arr=>arr&&createHash('sha256').update(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength)).digest('hex');
const height=(x,z)=>heightOnPavement(model.publicDeck,x,z)??heightOnPavement(model.pavement,x,z)??(heightAt(x,z)+reliefDelta(model.relief,x,z));
const areas=[['umbral-capilla',10.7,18.75,3.21,6.93],['paso-del-porton',11.5,20.0,-.8,1.53],['nave-hacia-cabecera',8.4,11.50,0,9.12]];
const cases=[['santa-maria-capillas',false],['santa-maria-capillas',true],['santa-maria-portada-norte',false]];
const result={pavement:hash(model.pavement?.heights),publicDeck:hash(model.publicDeck?.heights),renderRelief:hash(model.relief.delta),originalBarriers:hash(model.walkBarriers),cases:[]};
for(const [stop,section]of cases){
 const info=model.setVisitStop('santa-maria',stop,{requiresSection:section});assert.equal(info.section,section);
 const barriers=sampleHeritageBarriers(model.group,height),collision=createHeritageCollision({walkBarriers:[barriers]});
 const counts=areas.map(([name,x0,x1,z0,z1])=>{let samples=0,free=0,withPublicDeck=0;const digest=createHash('sha256');
  for(let u=0;u<=25;u++)for(let v=0;v<=17;v++){
   const x=x0+(x1-x0)*u/25,z=z0+(z1-z0)*v/17,p=pose(x,z),y=height(p.x,p.z),walk=collision.safeToWalk(p.x,p.z,.32,y),deck=heightOnPavement(model.publicDeck,p.x,p.z);samples++;
   if(walk)free++;if(deck!==null)withPublicDeck++;
   digest.update(`${walk}:${y}:${deck};`);
  }
  return {name,samples,free,withPublicDeck,digest:digest.digest('hex')};
 });
 result.cases.push({stop,section,barrierSegments:barriers.length/6,barriers:hash(barriers),areas:counts});
}
model.setVisitStop(null,null);
console.log(JSON.stringify(result,null,2));
