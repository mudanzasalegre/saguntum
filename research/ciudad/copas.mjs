// Instantiate the real canopy modules in both map frames, locally and offline.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {h,out,root,assets,read} from './inventario.mjs';
registerThreeTestLoader();
const app=new URL('dist/',root);
const source=name=>new URL('js/'+name+'.js',app);
const index=read(new URL('canopy/index.json',assets));
const limit=readFileSync(new URL('canopy/clearance.bin',assets));
const expectedRows=limit.reduce((n,k)=>n+Number(k>0),0);
const url=new URL('ciudad/arbolado.bin',assets);
const pack=read(url);
let requests=0;
globalThis.fetch=async input=>{
  const u=new URL(String(input),app);
  if(u.pathname.endsWith('/ciudad/arbolado.bin')){requests++;return new Response(readFileSync(url));}
  assert(u.href.startsWith(app.href),u.href);
  return new Response(readFileSync(u));
};
globalThis.matchMedia=()=>({matches:false});
globalThis.document={
  createElementNS(ns,type){
    assert.equal(type,'img');
    const events={};
    return {addEventListener(key,fn){events[key]=fn;},removeEventListener(){},
      set src(url){queueMicrotask(()=>events.load?.call(this));}};
  }
};
const [{cityCanopy,addCityCanopy,addAtlasCanopy},{createCanopy},{loadAtlasCrowns,prepareAtlasCanopy},coords,T]=await Promise.all([
  import(source('ciudad-arbolado')),import(source('territory-canopy')),import(source('atlas-regional-canopy')),
  import(new URL('js/territory-coordinates.js',app)),import('three')
]);
const identity={ownsVegetation:()=>false,isReplaced:()=>false,walkSurface:()=>null};
const scene=new T.Scene(),sim=createCanopy(scene,h,identity);
const [extension,all]=await Promise.all([cityCanopy(),loadAtlasCrowns(),sim.ready]);
assert.equal(extension.length,pack.rows.length);
assert.equal(requests,1);
assert.equal(sim.stats.ready,true);
assert.equal(sim.stats.surveyed,extension.length);
assert.equal(all.reduce((n,t)=>n+t.length/7,0),expectedRows+extension.length);
assert.equal(addCityCanopy({...index,count:0},extension,new Map(),h),0);
assert.equal(addAtlasCanopy({...index,count:0},extension,[],coords.utmToAtlas),0);
const original=new T.Scene();
const counters=[];
function refresh(root){
  let total=0,draw=0,indices=0,primitives=0;
  root.traverseVisible(obj=>{
    if(!obj.isInstancedMesh||!obj.count)return;
    const array=obj.instanceMatrix.array;
    assert(array.subarray(0,obj.count*16).every(Number.isFinite));
    assert(obj.count*16<=array.length);
    total+=obj.count;draw++;
    const n=obj.geometry.index?.count??obj.geometry.attributes.position.count;
    indices+=n*obj.count;primitives+=obj.count*n/3;
  });
  return {total,draw,primitives};
}
for(const [x,z] of [[8582.74,108.65],[7899.5,732.7],[7280,880],[4080,-1520],[10520,-5040]]){
  const [lon,lat]=coords.utmToAtlas(x,z);
  const target={x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320};
  const canPlant=(a,b)=>Math.hypot(a-target.x,b-target.z)<860;
  for(const compact of [false,true]){
    const budget=compact?0:2;
    sim.update({x,z},40,budget,true);
    const info=refresh(scene);
    assert(sim.stats.near<=(compact?15:60));assert(info.total>0);
    const parent=new T.Group();
    original.add(parent);
    const fn=prepareAtlasCanopy(all,compact,parent,canPlant,()=>1);
    assert(fn);fn(target,38);await new Promise(fn=>setImmediate(fn));fn(target,38);
    const a=parent.userData.measuredCrowns,g=refresh(parent);
    assert(a.models<=(compact?18:48));assert(a.silhouettes<=(compact?860:2100));
    assert(g.total>0&&g.draw<=3);
    counters.push({x,z,compact,nearSim:sim.stats.near,sim:info.total,nearAtlas:a.models,atlas:g.total,draws:g.draw});
  }
}
console.table(counters);
console.log('Nuevas copas',extension.length,'descargas',requests);
if(process.argv.includes('--guardar')){
  mkdirSync(out,{recursive:true});
  writeFileSync(new URL('copas-prueba.json',out),JSON.stringify({rows:extension.length,counters},null,2));
}
