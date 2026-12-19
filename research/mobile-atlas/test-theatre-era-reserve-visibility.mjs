// Node 24; run from the project root. Offline fixtures for texture and guide loading.
import fs from 'node:fs/promises';
import {registerHooks} from 'node:module';
import assert from 'node:assert/strict';
const root=new URL('dist/',new URL('file://'+process.cwd()+'/'));
const vendor={'three':'three.module.js','three/webgpu':'three.webgpu.js','three/tsl':'three.tsl.js','three/addons/controls/OrbitControls.js':'OrbitControls.js','three/addons/utils/BufferGeometryUtils.js':'BufferGeometryUtils.js'};
registerHooks({resolve(s,c,next){return vendor[s]?{url:new URL('assets/vendor/'+vendor[s],root).href,shortCircuit:true}:next(s,c);}});
const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>ctx})};
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class{postMessage(){} terminate(){}};
globalThis.DecompressionStream=undefined;
let nativeGate=null;
const hold=()=>{let go;const p=new Promise(r=>go=r);return {p,go,pending:false};};
globalThis.fetch=async input=>{
 const u=new URL(String(input),root);
 assert(u.href.startsWith(root.href));
 if(u.href.endsWith('/theatre-visit.json')&&nativeGate){const locked=nativeGate;locked.pending=true;await locked.p;}
 try{return new Response(await fs.readFile(u));}catch{return new Response('',{status:404});}
};
const imp=name=>import(new URL('js/'+name+'.js',root));
const [{createHeritage},{project},T,C]=await Promise.all([imp('territory-heritage'),imp('territory-coordinates'),import('three'),import(new URL('assets/vendor/three.core.js',root))]);
const foto=[];
C.TextureLoader.prototype.load=function(_url,onLoad){const t=new T.Texture();onLoad?.(t);return t;};
C.TextureLoader.prototype.loadAsync=function(url){return String(url).endsWith('/theatre-pre-reform-icv1977.webp')?new Promise((resolve,reject)=>foto.push({resolve,reject})):Promise.resolve(new T.Texture());};
const tick=ms=>new Promise(r=>setTimeout(r,ms));
async function wait(test,name){for(let i=0;i<200;i++){if(test())return;await tick(15);}throw Error('Timed out '+name+' '+JSON.stringify({warnings,stats:env?.stats}));}
const rows=[];
const scene=new T.Scene(),warnings=[],observations=[];
let env;
const currentName='Teatro romano de Sagunto · estado conservado y rehabilitado';
const oldName='Teatro anterior a la reforma de 1990 · alineado con ICV 1977';
function state(label){
 const visible=new Set();env.group.traverseVisible(o=>visible.add(o));
 const ancient=env.group.getObjectByName(oldName),modern=env.group.getObjectByName(currentName);
 // On a slow system the independently streamed exterior can already have
 // replaced the initial silhouette while the full theatre is still pending.
 const low=env.group.getObjectByName('Teatro Romano · vista de conjunto')??
  env.group.getObjectByName('Silueta territorial · theatre');
 assert(low,'theatre must retain its territorial representation');
 return {label,era:env.stats.theatreEra,ground:env.stats.theatreTerrain,low:visible.has(low),modern:visible.has(modern),ancient:visible.has(ancient),modernResident:!!modern,listedLow:env.stats.silhouettes.includes('theatre'),loaded:[...env.stats.loaded],claims:claimIds.map(id=>env.isReplaced(id,p.x,p.z,null))};
}
const claimIds=['203140142','cat-3556901YJ3935N_part1-0','cat-3556901YJ3935N_part2-0'],p=project(-.277976444994,39.676875026571);
env=await createHeritage({scene,renderer:null,heightAt:()=>89,project,onError:e=>warnings.push(String(e)),onChange:()=>observations.push(state('callback')),mobile:true});
function verify(label,expected){
 const s=state(label);
 assert.deepEqual([s.era,s.low,s.modern,s.ancient,s.modernResident,s.ground],expected,label+': '+JSON.stringify(s));
 assert.deepEqual(s.claims,[true,true,true],label+' terrain proxy coverage');
 assert.equal(s.low,s.listedLow,label);
 rows.push(s);
}
verify('distant initial',['current',true,false,false,false,null]);
const silhouette=env.group.getObjectByName('Silueta territorial · theatre');
assert((silhouette.geometry.index?.count??silhouette.geometry.attributes.position.count)/3>0,'nonempty modern reserve');
const first=env.setTheatreEarlier(true);await wait(()=>foto.length===1,'historic photo pending');
verify('1: historical photo awaiting',['current',true,false,false,false,null]);
nativeGate=hold();
env.update(p.x,p.z,76,'theatre',1);
await wait(()=>nativeGate.pending,'native visit data pending');
verify('1: modern detail awaiting too',['current',true,false,false,false,null]);
foto.shift().resolve(new T.Texture());assert(await first);
verify('1: historical replaces only visible reserve',['historical',false,false,true,false,'icv1977']);
nativeGate.go();await wait(()=>env.stats.loaded.includes('theatre'),'current native resolved');
verify('1: historic survived native load',['historical',false,false,true,true,'icv1977']);
await env.setTheatreEarlier(false);
verify('1: restored resident native',['current',false,true,false,true,null]);
const secondly=env.setTheatreEarlier(true);await wait(()=>foto.length===1,'during unloading');
verify('2: awaiting view current native',['current',false,true,false,true,null]);
foto.shift().reject(new Error('test 1977 source unavailable'));assert(await secondly);
verify('2: historical no-photo fallback',['historical',false,false,true,true,'neutral']);
env.update(p.x+8011,p.z+6000,980,null,1);
verify('2: native evicted without reappearing reserve',['historical',false,false,true,false,'neutral']);
await env.setTheatreEarlier(false);
verify('2: restored distant reserve',['current',true,false,false,false,null]);
const third=env.setTheatreEarlier(true);await wait(()=>foto.length===1,'cancelled photo pending');
const late=new T.Texture();let disposed=false;late.addEventListener('dispose',()=>disposed=true);
await env.setTheatreEarlier(false);foto.shift().resolve(late);assert.equal(await third,null);assert(disposed);
verify('3: cancelled history does not reappear',['current',true,false,false,false,null]);
const fourth=env.setTheatreEarlier(true);await wait(()=>foto.length===1,'place change pending');
const late2=new T.Texture();let disposed2=false;late2.addEventListener('dispose',()=>disposed2=true);
env.setVisitStop('castle',null);foto.shift().resolve(late2);assert.equal(await fourth,null);assert(disposed2);
verify('4: place change removes pending model',['current',true,false,false,false,null]);
assert(!warnings.length,JSON.stringify(warnings));
assert(!observations.some(x=>x.ancient&&(x.low||x.modern)||x.era==='historical'&&!x.ancient),JSON.stringify(observations));
assert(observations.every(x=>x.claims.every(Boolean)));
console.log(JSON.stringify({version:T.REVISION,rows,observationCount:observations.length,haltedPendingTexturesDisposed:[disposed,disposed2],warnings},null,2));
env.dispose();
