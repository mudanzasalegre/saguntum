import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {beginOpening,takeOpening} from '../../dist/js/atlas-opening.js';
import {deferredContextNames} from '../../dist/js/atlas-context-loader.js';

const real=globalThis.fetch;
try{
 const requests=[];
 globalThis.fetch=async url=>{
  const name=new URL(url).pathname.split('/').pop();
  requests.push(name);
  return new Response(await readFile(url));
 };
 for(const phone of [true,false]){
  requests.length=0;
  beginOpening(phone,4);
  beginOpening(phone,4);
  const {files,loaded,square,entries}=await takeOpening(phone,()=>assert.fail('Second download'));
  assert.equal(loaded.length,files.length);
  assert.equal(entries.length,4);
  assert.equal(new Set(requests).size,requests.length);
  for(const [i,name] of files.entries()){
   const deferred=deferredContextNames.has(name)||phone&&name.endsWith('-plan');
   assert.equal(!!loaded[i],!deferred,name);
   assert.equal(requests.some(r=>r===name+'.json'||r===name+'.json.gz'),!deferred,name);
  }
  assert.equal(files[18],'castle-visit');
  assert.equal(files[19],'theatre-visit');
  assert.equal(square.length,5);
  assert.equal(square[0].sites[0].id,'glorieta');
 }
 let consumed=false;
 beginOpening(true,4);
 const next=await takeOpening(false,async names=>{consumed=true;return names;});
 assert.equal(consumed,true);
 assert.equal(next.loaded[20],'theatre-plan');
 console.log('Atlas startup · 2 densities, one download, plan deferral and viewport change OK');
}finally{globalThis.fetch=real;}
