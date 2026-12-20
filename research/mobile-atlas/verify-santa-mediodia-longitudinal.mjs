// A reproducible geometric diagnostic, not a reconstruction or a measured section.
// run from the repository root: node research/mobile-atlas/verify-santa-mediodia-intermediate-tier.mjs dist
// CPU only; one native model and no browser. Never interpret these as survey points.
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


const components={
 baja:new Set(['bovedas-capillas']),
 intermedia:new Set(['bovedas-laterales','ovales-pies-epistola'])
};
const web=Object.fromEntries(Object.entries(components).map(([id,f])=>[id,meshes.filter(o=>f.has(o.userData.component))]));
const roofs=meshes.filter(o=>o.userData.component==='cubiertas');
assert(roofs.length>0&&web.baja.length>0&&web.intermedia.length>0);
const re=new T.Raycaster();
const W=(x,y,z)=>church.localToWorld(new T.Vector3(x,y,z));
function horizontalSample(x,z,pick) {
 const p=W(x,42,z), direction=W(x,0,z).sub(p);
 re.set(p,direction.normalize()); re.near=0; re.far=45;
 return re.intersectObjects(pick,false)[0]?.point.y ?? null;
}
const fields=readFileSync(process.argv[3],'utf8').trim().split(/\r?\n/);
assert.equal(fields.shift(),'station,band,year,E,N,Z,class,return,n_returns,local_x,local_z');
const rows=[];
for(const line of fields) {
 const [station,band,year,e,n,zd,cl,r,t,x,z]=line.split(',');
 assert([2009,2015].includes(+year) && cl==='6' && r==='1' && +t>=1);
 const outdoor=horizontalSample(+x,+z,roofs), indoor=horizontalSample(+x,+z,web[band]);
 rows.push({station,band,year:+year,measured:+zd,x:+x,z:+z,outdoor,indoor});
}
function median(q){
 if(!q.length)return null;
 q.sort((a,b)=>a-b);
 return (q[Math.floor((q.length-1)/2)]+q[Math.floor(q.length/2)])/2;
}
const width=q=>[Math.min(...q),Math.max(...q)].map(v=>+v.toFixed(2));
const bins=[];
for(const station of [...new Set(rows.map(r=>r.station))]) {
 for(const band of ['baja','intermedia']) {
  for(const year of [2009,2015]) {
   const q=rows.filter(r=>r.station===station && r.band===band && r.year===year);
   assert(q.length);
   const usable=q.filter(r=>r.indoor!==null && r.outdoor!==null);
   const misfitQ=q.filter(r=>r.outdoor!==null);
   const overheadQ=usable.filter(r=>r.indoor-r.measured>.4);
   bins.push({station,band,year,returns:q.length,range:width(q.map(r=>r.measured)),median:medRound(q.map(r=>r.measured)),indoorAndOutdoor:usable.length,
    nativeRoofMinusReturn:medRound(misfitQ.map(r=>r.outdoor-r.measured)),
    replacementCrossesNativeWebAbovePointFour:overheadQ.length,
    maxWebMinusReturn:usable.length?+Math.max(...usable.map(r=>r.indoor-r.measured)).toFixed(2):null});
  }
 }
}
function medRound(q){const a=median(q);return a===null?null:+a.toFixed(2);}
console.log(JSON.stringify({notation:'x = transverse; z = axial; same registered XY for model and each first LAS return; +0.40 m is screening, not survey accuracy',binCount:bins.length,returnCount:rows.length,bins},null,2));
