// node --input-type=module - /absolute/path/to/saguntum/dist < r1226-sacristia-rays.mjs
// Tested with Node 24.24.0 at 77e8b7594b589976b3b5facc621721eb8c26ff10.
// No GPU. Model coordinates (not survey): +z cabecera, -z pies, -x Epístola.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
assert(process.argv[2], 'Expected dist path');
const root=resolve(process.argv[2]);
const read=p=>readFileSync(resolve(root,p));
const vendor=new Map([['three','three.module.js'],['three/webgpu','three.webgpu.js'],['three/tsl','three.tsl.js'],
 ['three/addons/controls/OrbitControls.js','OrbitControls.js'],['three/addons/utils/BufferGeometryUtils.js','BufferGeometryUtils.js']]);
registerHooks({resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
 {url:pathToFileURL(resolve(root,'assets/vendor',file)).href,shortCircuit:true}:nextResolve(specifier,context);}});
const mock=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>mock}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async()=>({width:64,height:32,close(){}});
globalThis.fetch=async url=>{
 const href=String(url);
 if(href.startsWith('file:'))return new Response(readFileSync(fileURLToPath(href)));
 if(href.startsWith('./assets/'))return new Response(read(href.slice(2)));
 throw new Error('Unresolved local asset URL: '+href);
};
const m=id=>import(pathToFileURL(resolve(root,'js',id+'.js')));
const [T,{project,terrainSampler},{loadElevation},{loadHeritageCatalog},{buildHeritageModel,modelId},
 {bindHeritageVisit}]=await Promise.all([
 import('three'),m('territory-coordinates'),m('territory-ground'),m('territory-heritage-catalog'),m('territory-heritage-models'),m('territory-heritage-visit')]);
const world=JSON.parse(read('assets/territory/world.json'));
const heightAt=terrainSampler(await loadElevation(world.terrain));
const catalog=await loadHeritageCatalog(project);
const model=await buildHeritageModel(modelId('santa-maria'),{...catalog,heightAt,project,needed:()=>true,bindVisit:bindHeritageVisit});
const church=model.group.getObjectByName('Santa María · iglesia conservada');
assert(church);
model.group.updateMatrixWorld(true);
const selected=component=>church.children.filter(o=>o.isMesh&&o.userData.component===component);
const wall=selected('muro-sur'), sac=selected('sacristia');
assert(wall.length && sac.length);
const worldPt=(x,y,z)=>church.localToWorld(new T.Vector3(x,y,z));
const dir=(x,z)=>new T.Vector3(x,0,z).transformDirection(church.matrixWorld);
const h=(x,y,z,D,S)=>new T.Raycaster(worldPt(x,y,z),D,0,9).intersectObjects(S,false).map(hit=>({
 point:church.worldToLocal(hit.point.clone()).toArray().map(n=>Number(n.toFixed(5))),kind:hit.object.userData.materialKind
}));
const hitmap={};
for(const [id,z0,z1]of [['towardApse',8.82,14.55],['towardFeet',-22,-8.60]]){
 let fired=0,passed=0,solid=0,faces={};
 for(let a=0;a<27;a++)for(let b=0;b<26;b++){
   const z=z0+(z1-z0)*(a+.5)/27,y=.8+(12.85-.8)*(b+.37)/26,r=h(-25,y,z,dir(1,0),wall);
   fired++;
   if(!r.length)passed++;
   else{solid++;faces[r[0].point[0]]=(faces[r[0].point[0]]??0)+1;}
 }
 hitmap[id]={fired,passed,solid,faces};
}
const back=[3.8,8.7].map(y=>h(-18.88,y,17,dir(0,-1),sac));
const side=[3,10.5].map(y=>h(-25,y,12.4,dir(1,0),wall));
console.log(JSON.stringify({hitmap,back,side},null,2));
assert.deepEqual(hitmap.towardApse,{fired:702,passed:0,solid:702,faces:{'-21.975':702}});
assert.deepEqual(hitmap.towardFeet,{fired:702,passed:20,solid:682,faces:{'-21.975':682}});
assert.deepEqual(back.map(hits=>hits[0]?.kind),['glass','glass']);
assert.deepEqual(back.map(hits=>hits.map(v=>[v.kind,v.point[2]])),[[['glass',15.309],['glass',15.291]],[['glass',15.309],['glass',15.291]]]);
assert.deepEqual(side.map(hits=>hits.map(s=>s.point[0])),[[-21.975,-21.125],[-21.975,-21.125]]);
