// Compare the cached pixel samples with the original periodic formula in
// the same JS engine. The castle textures have no external raster inputs.
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {createCastleTexture,CASTLE_TEXTURE_METRES}=await import('../dist/js/castle-materials.js');
const mod=(n,m)=>(n%m+m)%m;
const rand=n=>{const s=Math.sin(n*127.13+43.7)*43758.5453;return s-Math.floor(s);};
function original(u,v,f){
 const x=u*f,y=v*f,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;
 const a=rand(mod(i,f)+mod(j,f)*71),b=rand(mod(i+1,f)+mod(j,f)*71);
 const c=rand(mod(i,f)+mod(j+1,f)*71),d=rand(mod(i+1,f)+mod(j+1,f)*71);
 const sx=fx*fx*(3-2*fx),sy=fy*fy*(3-2*fy);
 return (a+(b-a)*sx)*(1-sy)+(c+(d-c)*sx)*sy;
}
const batch={},first=createCastleTexture('gate-stone',batch),fields=batch.fields;
const sizes=[4,8,9,12,14,19,28,39,48,63,72,90,110,128];
for(const y of [0,1,7,92,255,256,472,510,511])for(let x=0;x<512;x++){
 const k=y*512+x,u=x/512,v=y/512;
 assert.equal(fields.grain[k],rand(k));
 assert.equal(fields.fine[k],original(u,v,48));
 assert.equal(fields.weather[k],original(u,v,8));
 for(const f of sizes){
  const px=f===28?u*1.6:u,py=f===28?v*.24:f===39?v*.25:v;
  assert.equal(fields.smooth(px,py,f),original(px,py,f));
 }
}
const second=createCastleTexture('east-render',batch),repeat=createCastleTexture('gate-stone',batch);
assert.equal(batch.fields,fields);
assert.notEqual(first.image.data,repeat.image.data);
assert.deepEqual(first.image.data,repeat.image.data);
for(const tex of [first,second,repeat])tex.dispose();
console.log('PASS castle finishes, 512 columns, 14 frequencies, distinct texture buffers');

// Exercise the real message, including transfer ownership. The receiving
// renderer must get the same pixels and filtering as the synchronous path.
let finishes=null,closed=false;
globalThis.self={
 postMessage(value,transfer){finishes=structuredClone(value,{transfer});},
 close(){closed=true;}
};
try{await import('../dist/js/castle-finish-worker.js');}
finally{delete globalThis.self;}
assert(closed);
assert.equal(finishes.size,Object.keys(CASTLE_TEXTURE_METRES).length);
const receiving={finishes};
for(const name of finishes.keys()){
 const direct=createCastleTexture(name,batch),fromWorker=createCastleTexture(name,receiving);
 for(const key of ['name','wrapS','wrapT','magFilter','minFilter','colorSpace','anisotropy','flipY',
  'generateMipmaps','userData','format','type','premultiplyAlpha','repeat','offset','center','rotation','image']){
  assert.deepEqual(fromWorker[key],direct[key],name+' · '+key);
 }
 assert.notEqual(fromWorker.image.data,createCastleTexture(name,receiving).image.data);
 direct.dispose();fromWorker.dispose();
}
console.log('PASS',finishes.size,'transferred finishes match their direct counterparts');
