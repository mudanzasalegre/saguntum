import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const overlay=new URL('../../dist/',import.meta.url);
const dist=new URL(pathToFileURL(resolve(process.argv[2]||'dist')+'/').href);
const vendor={
 'three':'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js',
 'three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'
};
const files=['territory-heritage.js','territory-heritage-overview.js','territory-heritage-silhouettes.js','territory-stream.js'];
registerHooks({
 resolve(specifier,context,next){
  if(vendor[specifier])return {url:new URL('assets/vendor/'+vendor[specifier],dist).href,shortCircuit:true};
  if(files.includes(specifier.replace(/^\.\//,'')))return {url:new URL('js/'+specifier.replace(/^\.\//,''),dist).href,shortCircuit:true};
  return next(specifier,context);
 },
 load(url,context,next){
  const name=url.split('/').pop();
  if(files.includes(name))return {source:readFileSync(new URL('js/'+name,overlay)),format:'module',shortCircuit:true};
  return next(url,context);
 }
});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class {postMessage(){} terminate(){}};
globalThis.DecompressionStream=undefined;
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);
 assert.equal(u.protocol,'file:');
 assert(u.href.startsWith(dist.href));
 try{return new Response(await readFile(u));}catch{return new Response('',{status:404});}
};
const [{createBuildings},{createHeritage},{footprintGrid,touchesFootprint},{project},T]=await Promise.all([
 import(new URL('js/territory-stream.js',dist)),import(new URL('js/territory-heritage.js',dist)),
 import(new URL('js/territory-collision.js',dist)),import(new URL('js/territory-coordinates.js',dist)),import('three')
]);
const infra='assets/territory/',read=path=>JSON.parse(readFileSync(new URL(infra+path,dist)));
const sectors=read('world.json').sectors.filter(e=>['6_-2','6_-1'].includes(e.id));
assert.equal(sectors.length,2);
const scene=new T.Scene(),heritage=await createHeritage({scene,renderer:null,heightAt:()=>61,project,mobile:true});
const buildings=createBuildings({scene,world:{sectors},grids:null,heritage});
const rows=sectors.flatMap(sector=>{
 const data=read(sector.url).buildings.map(row=>{
  const xs=row.rings[0].map(p=>p[0]),zs=row.rings[0].map(p=>p[1]),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
  return {...row,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
 });
 buildings.stream.live.set(sector.id,{footprints:footprintGrid(data),rows:data});
 return data;
});
const check=[
 ['Santa María','cat-3458401YJ3935G_part1-0',true],
 ['Teatro','cat-3556901YJ3935N_part2-0',true],
 ['Berenguer','cat-3558202YJ3935G_part3-0',true],
 ['Vecino de Judería','cat-3558201YJ3935G_part2-0',false]
].map(([label,id,expected])=>{
 const row=rows.find(b=>b.id===id);assert(row,id);
 const [l,t,r,b]=row.bounds;
 let point;
 for(let j=1;j<12&&!point;j++)for(let i=1;i<12&&!point;i++){
  const p=[l+(r-l)*i/12,t+(b-t)*j/12];
  if(touchesFootprint(...p,.32,row.rings)&&rows.every(other=>other===row||!touchesFootprint(...p,.32,other.rings)))point=p;
 }
 // The low precinct overlaps the high scenic cadastral part. That still
 // has a cadastral obstruction after hiding its visual duplicates.
 if(!point)for(let j=1;j<12&&!point;j++)for(let i=1;i<12&&!point;i++){
  const p=[l+(r-l)*i/12,t+(b-t)*j/12];if(touchesFootprint(...p,.32,row.rings))point=p;
 }
 assert(point,id);
 const replaced=heritage.isReplaced(id,row.x,row.z,row.rings);
 assert.equal(replaced,expected,label);
 assert.equal(heritage.isReplaced(id,row.x,row.z,row.rings,{visual:false}),false,label);
 assert.equal(buildings.safeToWalk(...point),false,label);
 heritage.group.visible=false;
 assert.equal(buildings.safeToWalk(...point),false,label);
 heritage.group.visible=true;
 return {label,replaced,remainsBlocked:true};
});
assert.equal(heritage.walkBarriers.length,0);
assert.deepEqual(heritage.relief,[]);
buildings.stream.live.clear();
buildings.dispose();heritage.dispose();
console.log(JSON.stringify(check,null,2));
