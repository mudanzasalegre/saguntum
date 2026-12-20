// Check the western north aisle roofs against published ICV first returns.
// CPU only. Usage: node verify-santa-poniente.mjs dist <csv> [exact santa-maria.js]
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
const exact=process.argv[4] ? readFileSync(process.argv[4], "utf8") : null;
registerHooks({load(url,ctx,next){return exact && url===pathToFileURL(resolve(root,"js/santa-maria.js")).href ? {format:"module",source:exact,shortCircuit:true} : next(url,ctx);}, resolve(specifier,context,nextResolve){const file=vendor.get(specifier);return file?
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

const [header,...lines]=readFileSync(process.argv[3],'utf8').trim().split(/\n/);
const offset=header.startsWith('franja,')?1:0;
const rows=lines.map(l=>l.split(',').slice(offset,offset+9).map(Number));
const B=x=>+x.toFixed(5);
function estimate(x,z,out=meshes){
 const p=church.localToWorld(new T.Vector3(x,50,z)),q=church.localToWorld(new T.Vector3(x,-15,z)),d=q.clone().sub(p);
 const hit=new T.Raycaster(p,d.clone().normalize(),0,d.length()).intersectObjects(out,false)[0];
 return hit?[B(hit.point.y),hit.object.userData.component,hit.object.userData.materialKind]:[null,null,null];
}
const sections=[
 ['central-poniente-control',-6.,4.0,-26.8,-22.3],
 ['evangelio-poniente-baja',14.7,19.1,-26.8,-22.3],
 ['evangelio-poniente-media',7.0,13.8,-26.8,-22.3],
 ['evangelio-agua-primero',8.5,13.9,-16.10,-15.19],
 ['evangelio-agua-flanco-este',8.5,13.9,-14.5,-12.4]
];
const unique=sorted=>Object.fromEntries([...new Set(sorted)].sort().map(k=>[k,sorted.filter(v=>v===k).length]));
const med=vals=>{const s=vals.toSorted((a,b)=>a-b);return s.length?+((s[(s.length-1)>>1]+s[s.length>>1])*.5).toFixed(2):null;};
const interiors=new Set(['bovedas-capillas','bovedas-laterales','nervios-laterales','capillas','ovales-pies-evangelio','bovedas','nervios','revestimiento-bovedas']);
const inside=meshes.filter(o=>interiors.has(o.userData.component));
const insidePlan=(x,z)=>{
 const fp=church.userData.layout.footprintLocal;let yes=false;
 for(let i=0,j=fp.length-1;i<fp.length;j=i++){
  const p=fp[i],q=fp[j];
  if((p.z>z)!==(q.z>z)&&x<(q.x-p.x)*(z-p.z)/(q.z-p.z)+p.x)yes=!yes;
 }
 return yes;
};
const res=[];
for(const [id,x0,x1,z0,z1]of sections)for(const y of [2009,2015]){
 const tested=rows.filter(r=>r[0]===y&&r[4]===6&&r[5]===1&&r[7]>=x0&&r[7]<=x1&&r[8]>=z0&&r[8]<=z1)
  .map(r=>[...r,...estimate(r[7],r[8]),...estimate(r[7],r[8],inside)]);
 res.push({
  id,y,n:tested.length,xyz:[x0,x1,z0,z1],terrain:med(tested.map(r=>r[3])),
  model:med(tested.filter(r=>r[9]!==null).map(r=>r[9])),
  deltas:med(tested.filter(r=>r[9]!==null).map(r=>r[9]-r[3])),
  span:tested.length?[Math.min(...tested.map(r=>r[3])),Math.max(...tested.map(r=>r[3]))]:null,
  hits:unique(tested.map(r=>r[10])),
  gt2:tested.filter(r=>r[9]!==null&&r[9]-r[3]>2).length,
  onMappedFootprint:tested.filter(r=>insidePlan(r[7],r[8])).length,insideN:tested.filter(r=>r[12]!==null).length,insideAbove04:tested.filter(r=>r[12]!==null&&r[12]-r[3]>.40).length,insideDelta:med(tested.filter(r=>r[12]!==null).map(r=>r[12]-r[3])),insideType:unique(tested.map(r=>r[13])),samples:tested
 });
}
console.log(JSON.stringify({version:'6236c99',sections:res},null,2));
