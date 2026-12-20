// Historical baseline diagnostic for the exterior intermediate tier of Mediodía.
// Run from the repository root: node research/mobile-atlas/verify-santa-mediodia-intermediate-tier.mjs dist
// CPU only; one native model and no browser. Never interpret these as survey points.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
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


// Church-local coordinates only. Traverse every visible mesh of the
// standing church, with no relief or adjoining tenement as an occluder.
const meshes=[];
church.traverseVisible(mesh=>{if(mesh.isMesh)meshes.push(mesh);});
const rows=[];
function hit(x1,x2,y,z,targets=meshes){
 const p=church.localToWorld(new T.Vector3(x1,y,z)),q=church.localToWorld(new T.Vector3(x2,y,z)),d=q.clone().sub(p);
 return new T.Raycaster(p,d.clone().normalize(),0,d.length()).intersectObjects(targets,false)
  .map(a=>[a.object.userData.component,a.object.userData.materialKind,+church.worldToLocal(a.point.clone()).x.toFixed(5)]);
}
for(let y=13;y<=24;y+=.5){
 const r=[];for(let z=-2;z<=7;z+=.5)r.push(hit(-30,0,y,z,meshes)[0]??null);
 rows.push({y,hits:r});
}

const middle=rows.filter(({y})=>y>=17&&y<=22).flatMap(({hits})=>hits);
const distribution={};
for(const hit of middle){
 const kind=hit?.slice(0,2).join('/')??'sin impacto';
 distribution[kind]=(distribution[kind]??0)+1;
}
const contacts=rows.filter(({y})=>y>=17&&y<=21).flatMap(({hits})=>hits.filter(hit=>hit?.[0]==='cubiertas').map(hit=>hit[2]));
console.log(JSON.stringify({rays:middle.length,distribution,roofContactX:contacts.length?[Math.min(...contacts),Math.max(...contacts)]:[],rows},null,2));
