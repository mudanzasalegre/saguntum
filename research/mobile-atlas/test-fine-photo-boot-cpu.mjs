#!/usr/bin/env node
// Run from the repo: CASE=valid VARIANT=candidate node <this-file> <original-dist> <candidate-dist-or-overlay>.
import assert from 'node:assert/strict';
import {readFileSync,existsSync,realpathSync} from 'node:fs';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const D=pathToFileURL(realpathSync(resolve(process.argv[2]||'dist'))+'/');
const O=process.argv[3]&&pathToFileURL(resolve(process.argv[3])+'/');
const caseName=process.env.CASE??'valid',variant=process.env.VARIANT??'candidate';
assert(variant!=='candidate'||O,'supply the candidate dist or overlay');
const verified=new Set();
const read=path=>{verified.add(path);return readFileSync(new URL(path,D));};
const changed=new Set(['js/territory-ortho.js','js/territory-surface-photo.js']);
registerHooks({resolve(spec,c,next){return spec==='three'?{url:new URL('assets/vendor/three.module.js',D).href,shortCircuit:true}:next(spec,c);},
 load(url,c,next){
   const relative=url.startsWith(D.href)&&url.slice(D.href.length);
   if(variant==='candidate'&&changed.has(relative))return {source:readFileSync(new URL(relative,O),'utf8'),format:'module',shortCircuit:true};
   return next(url,c);
 }
});
globalThis.window=new EventTarget();
globalThis.matchMedia=()=>({matches:true});
globalThis.document={createElement(){const node={width:0,height:0};node.getContext=()=>({canvas:node,clearRect(){},drawImage(){}});return node;}};
globalThis.createImageBitmap=async(blob,opts)=>({width:opts?.resizeWidth??1024,height:opts?.resizeHeight??1024,close(){}});
const T=await import('three');
T.TextureLoader.prototype.load=function(url,success){queueMicrotask(()=>success(new T.Texture()));return new T.Texture();};
const {closeOrthophoto}=await import(new URL('js/territory-ortho.js',D));
const {surfacePhotoMetrics,setTerrainAppearance}=await import(new URL('js/territory-surface-photo.js',D));
const {project}=await import(new URL('js/territory-coordinates.js',D));
const guides=JSON.parse(read('assets/territory/visit-stops.json'));
const world=JSON.parse(read('assets/territory/world.json'));
const manifest=JSON.parse(read('assets/territory/landscape/index.json'));
const finePath='assets/territory/surface-photo/index.json';
const fineCatalog=JSON.parse(read(finePath));
const near=(place,id)=>{const s=guides[place].stops.find(s=>s.id===id);assert(s,place+'/'+id);return {place,id,...project(...s.coordinate)};};
const initial=near('santa-maria','santa-maria-contrafuertes');
const destination=near('marjal-moros','estany');
const outside=near('dunas-almarda','quartell');
assert(!manifest.pnoaBlocks.some(([x,z])=>x===Math.floor(outside.x/4096)&&z===Math.floor(outside.z/4096)));
const photoDir='assets/territory/surface-photo/';
const closeTiles=()=>fetches.filter(x=>x.startsWith(photoDir)&&x!==finePath);
const nearKey=s=>Math.floor(s.x/512)+'_'+Math.floor(s.z/512);
assert(fineCatalog.sheets[nearKey(initial)]);assert(fineCatalog.sheets[nearKey(destination)]);
assert(nearKey(initial)!==nearKey(destination));
const steps=[];
const fetches=[];
let release,aborts=0;
const held=new Promise(resolve=>release=resolve);
globalThis.fetch=async (input,{signal}={})=>{
 const u=new URL(String(input),D);assert(u.href.startsWith(D.href));const p=u.href.slice(D.href.length);
 fetches.push(p);
 if(p===finePath){
  const abort=new Promise((_,reject)=>{if(signal?.aborted)reject(new Error('abort'));else signal?.addEventListener('abort',()=>{aborts++;reject(new Error('abort'));},{once:true});});
  await Promise.race([held,abort]);
  if(caseName==='503'||caseName==='404'||caseName==='photo-fallback')return new Response('',{status:caseName==='photo-fallback'?503:Number(caseName)});
  if(caseName==='malformed')return new Response('{"sheets":null}');
  return new Response(read(p));
 }
 if(!existsSync(u))return new Response('',{status:404});
 return new Response(read(p));
};
const photo=new T.Texture(),mat=new T.MeshStandardMaterial({map:photo});
const renderer={capabilities:{maxTextureSize:2048,getMaxAnisotropy:()=>8}};
setTerrainAppearance(caseName==='natural-pending');
let ready,product;
const settled=closeOrthophoto(mat,renderer,photo,world.terrain.bounds,manifest).then(out=>{
 product=out;ready=true;steps.push('basePhotoReady');
 assert.equal(product.photography.uRegionalBase.value,photo);
});
const flush=()=>new Promise(resolve=>setImmediate(resolve));
for(let i=0;i<5;i++)await flush();
assert.equal(fetches.filter(p=>p===finePath).length,1);
assert.equal(!!ready,variant==='candidate');
const tick=(p,r)=>product.update(p.x,p.z,r);
const last=key=>steps.push([key,closeTiles(),surfacePhotoMetrics()]);
function hide(persisted){const e=new Event('pagehide');Object.defineProperty(e,'persisted',{value:persisted});window.dispatchEvent(e);}
if(variant==='candidate'){
 tick(initial,6100);last('overview');
 if(caseName==='valid'){
  tick(initial,100);last('directFirstStop');
  tick(destination,100);last('back/forward destination before manifest');
  assert.equal(closeTiles().length,0);
 }else if(caseName==='photo-fallback'||caseName==='natural-pending'){
  tick(outside,100);
  assert.equal(fetches.some(x=>x.startsWith('assets/territory/landscape/atlas-almarda-')),caseName==='natural-pending');
  last('out-of-corridor pending '+caseName);
 }else if(caseName==='abort')hide(false);
 else if(caseName==='bfcache')hide(true);
}
release();steps.push('catalogueReleased');
await settled;
for(let i=0;i<5;i++)await flush();
tick(caseName==='photo-fallback'||caseName==='natural-pending'?outside:destination,100);
for(let i=0;i<7;i++)await flush();
const rows=surfacePhotoMetrics();
const useFine=caseName==='valid'||caseName==='bfcache';
assert.equal(aborts,caseName==='abort'?1:0);
if(caseName!=='natural-pending')assert.equal(rows.photographedCoverage,useFine?1:0);
if(caseName==='photo-fallback'||caseName==='natural-pending')assert(fetches.some(x=>x.startsWith('assets/territory/landscape/atlas-almarda-')),'ICV fallback stuck');
if(useFine){
 assert(closeTiles().some(p=>p.includes('/'+nearKey(destination)+'-land.webp')));
 assert(!closeTiles().some(p=>p.includes('/'+nearKey(initial)+'-land.webp')),'stale destination triggered photo request');
 assert(rows.sheetCount>0&&rows.atlasUploads>0);
}else if(caseName!=='natural-pending')assert.deepEqual(closeTiles(),[]);
last('settledClosePhoto');
if(useFine){
 tick(destination,6100);assert.equal(surfacePhotoMetrics().photographedCoverage,0);
}
console.log(JSON.stringify({variant,caseName,verified:verified.size,anchors:{initial,initialKey:nearKey(initial),destination,destinationKey:nearKey(destination)},steps,aborts,net:fetches},null,2));
