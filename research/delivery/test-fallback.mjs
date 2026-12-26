import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {atlasOrigin,modelOrigin,textureOrigin,renderBytes} from '../../dist/js/asset-delivery.js';
import {architectureFiles} from '../../dist/js/architecture-files.js';
const file=architectureFiles['glazing.webp'];
const bytes=await readFile(new URL('../../dist/assets/materials/architecture/glazing.webp',import.meta.url));
function setup(t,request){
 const loc=globalThis.location;
 globalThis.location=new URL(atlasOrigin);
 t.mock.method(globalThis,'fetch',request);
 t.after(()=>{if(loc)globalThis.location=loc;else delete globalThis.location;});
}
test('A corrupt sheet cannot reach the GPU. The two viewers share a verified backup.',async t=>{
 const calls=[];
 setup(t,(url,opt)=>{
  calls.push(url);assert.equal(opt.credentials,'omit');assert.equal(opt.redirect,'error');
  const source=Buffer.from(bytes);
  if(url.startsWith(textureOrigin))source[10]^=1;
  return new Response(source);
 });
 const {architectureImage}=await import('../../dist/js/architecture-delivery.js?test=backup');
 const decoded=await Promise.all([0,1].map(()=>architectureImage('glazing',false,url=>url)));
 assert.deepEqual(calls,[textureOrigin+file.file,modelOrigin+file.file]);
 assert.ok(decoded.every(url=>url.startsWith('blob:')));
});
test('Both origins unavailable, preserve the original sheet and compact selection',async t=>{
 setup(t,()=>new Response('offline',{status:503}));
 const {architectureImage}=await import('../../dist/js/architecture-delivery.js?test=offline');
 const src=await architectureImage('joinery',true,url=>url);
 assert.ok(src.endsWith('/assets/materials/architecture/joinery-compact.webp'));
});
test('Reject excess, truncation, unregistered URLs and HTML fallbacks',async t=>{
 let data;
 setup(t,()=>new Response(data));
 for(data of [bytes.slice(1),Buffer.concat([bytes,bytes]),'<html></html>'])await assert.rejects(renderBytes(modelOrigin,file));
 await assert.rejects(renderBytes('https://unrelated.example/',file));
 await assert.rejects(renderBytes(modelOrigin,{...file,file:'../'+file.file}));
});
test('Cancel a visit before the body arrives',async t=>{
 setup(t,(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(options.signal.reason))));
 const controller=new AbortController();
 const pending=renderBytes(modelOrigin,file,{signal:controller.signal});
 controller.abort();
 await assert.rejects(pending,{name:'AbortError'});
});
