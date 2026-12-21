import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import {realpathSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
const repo=realpathSync(process.argv[2]||'.')+'/';
const overlay=process.argv[3]&&realpathSync(process.argv[3])+'/';
const file=overlay?overlay+'js/territory-surface-photo.js':repo+'dist/js/territory-surface-photo.js';
(await import(pathToFileURL(repo+'research/three-test-loader.mjs'))).registerThreeTestLoader();
if(overlay)registerHooks({resolve(spec,ctx,next){if(ctx.parentURL===pathToFileURL(file).href&&spec.startsWith('./'))return next(pathToFileURL(repo+'dist/js/'+spec.slice(2)).href,ctx);return next(spec,ctx);}});
const {openSurfacePhotography:open,surfaceBindings}=await import(pathToFileURL(file));
const budget=()=>surfaceBindings.grains.uSurfaceGrainBudget.value;
const published=()=>surfaceBindings.uniforms.uSurfaceCells.value.map(v=>v.toArray());
const taps=[];
globalThis.window={addEventListener(e,cb){assert.equal(e,'pagehide');taps.push(cb)}};
globalThis.matchMedia=()=>({matches:true});
globalThis.document={
 createElement(type){assert.equal(type,'canvas');return {width:1,height:1,getContext(type){
  assert.equal(type,'2d');return {canvas:this,clearRect(){},drawImage(){}};
 }}},
 createElementNS(){return {addEventListener(){},removeEventListener(){},set src(v){}}}
};
globalThis.createImageBitmap=async (blob,{resizeWidth,resizeHeight})=>({width:resizeWidth,height:resizeHeight,close(){}});
const descriptor=(label,max)=>({sha256:createHash('sha256').update(label).digest('hex'),max:Array(4).fill(max)});
const index={
 sheets:{'0_0':.5,'1_0':.5,'2_0':.5,'6_-2':.25,'7_-2':.25,'6_-1':.25,'7_-1':.5},
 mobileNativeSuffix:'.half.webp',
 grainBudget:{schema:1,decoder:'class-weight-1',
  sheets:{'0_0':descriptor('land0',1),'1_0':descriptor('land1',2),'2_0':descriptor('land2',1)}
 }};
const requests=[];
globalThis.fetch=async (url,{signal}={})=>{
 requests.push(url);assert(!signal?.aborted);
 if(url.endsWith('/index.json'))return new Response(JSON.stringify(index));
 const key=Number(url.match(/\/(\d)_0/)[1]);
 return new Response(url.endsWith('-land.webp')?(key===2?'changed2':'land'+key):'photo'+key);
};
const native=globalThis.crypto.subtle;
const pending=[];
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:{digest(algo,body){
 return new Promise(resolve=>pending.push({key:new TextDecoder().decode(body),resolve:async()=>resolve(await native.digest(algo,body))}));
}}}});
const eventually=async (predicate,label)=>{
 for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setImmediate(r));}
 throw Error('Timed out: '+label);
};
const cases=[],assertBudget=(n,label)=>{assert.equal(budget(),n,label);cases.push({label,lanes:n})};
const renderer={isWebGLRenderer:true,capabilities:{maxTextureSize:2048,getMaxAnisotropy(){return 4}}};
const update=await open(renderer,new AbortController().signal);
update(128,128,100);
await eventually(()=>published()[0][0]===0&&pending.length===1,'first atlas');
assertBudget(3,'pending verification');
// The Roman theatre straddles four photographic sheets. Asking for its
// local files must not disturb the pending decode from the previous visit.
const before=published(),count=requests.length;
const files=update.filesAt(3461,-436);
assert.equal(new Set(files).size,files.length);
assert(files.length<=11);
for(const key of ['6_-2','7_-2','6_-1','7_-1']){
 const path='assets/territory/surface-photo/'+key;
 assert(files.includes(path+(key==='7_-1'?'.webp':'.half.webp')));
 assert(files.includes(path+'-land.webp'));
}
assert.deepEqual(published(),before);
assert.equal(requests.length,count);
assert.deepEqual(update.filesAt(-5000,14000),[]);
update(128,128,1300);
assertBudget(3,'clear keeps published identity');
assert.equal(surfaceBindings.uniforms.uSurfaceGain.value,0);
update(128,128,100);
await eventually(()=>pending.length===2,'second fetch of same slot');
await pending[1].resolve();
await new Promise(r=>setImmediate(r));
assertBudget(3,'new identity not yet painted despite same coordinates');
await pending[0].resolve();
await eventually(()=>budget()===1,'old atlas still current');
assertBudget(1,'verified painted first sheet');
update(640,128,100);
await eventually(()=>published()[0][0]===2&&pending.length===3,'mixed sheet paints');
assertBudget(3,'replacement starts conservative');
await pending[2].resolve();
await eventually(()=>budget()===2,'mixed budget');
assertBudget(2,'two active classes');
update(1152,128,100);
await eventually(()=>published()[0][0]===4&&pending.length===4,'third sheet paints');
assertBudget(3,'stale bytes default to three');
taps[0]({persisted:false});
await pending[3].resolve();
await new Promise(r=>setImmediate(r));
assertBudget(3,'late mismatch cannot mutate released atlas');
assert(published().every(c=>c[0]<-99999));
const nativeUpdate=await open({...renderer,atlasProfile:{detailed:true},isWebGLRenderer:false},new AbortController().signal);
assert(nativeUpdate.filesAt(3461,-436).includes('assets/territory/surface-photo/7_-2.webp'));
nativeUpdate(128,128,100);
await eventually(()=>published()[0][0]===0,'unmodified backend path');
assert.equal(pending.length,4,'non-WebGL never starts digest');
assertBudget(3,'native does not use phase budgeting');
taps[1]({persisted:false});
assert(requests.every(x=>x.startsWith('./assets/territory/surface-photo/')));
console.log(JSON.stringify({cases,calls:{index:requests.filter(x=>x.endsWith('/index.json')).length,land:requests.filter(x=>x.endsWith('-land.webp')).length,photo:requests.filter(x=>x.endsWith('_0.webp')).length,hash:pending.length}},null,2));
