import assert from 'node:assert/strict';
import {createHash,webcrypto} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const source=await readFile(new URL('atlas-worker.js',import.meta.url),'utf8');
const scope='https://atlas.test/',path='js/atlas-packed.js';
const text='export const edition=88;',previous='export const edition=86;';
const hash=createHash('sha256').update(text).digest('base64');
const stored=new Map(),requests=[];
let current=text;
const cache={
 match:async key=>stored.get(key)?.clone(),
 put:async (key,response)=>stored.set(key,response.clone())
};
const handlers={};
const load=runInNewContext(source+'\nasset',{
 self:{registration:{scope},addEventListener(type,fn){handlers[type]=fn;}},release:'88',
 caches:{open:async()=>cache},crypto:webcrypto,TextEncoder,TextDecoder,Headers,Response,btoa,
 files:{[path]:[hash,text.length]},
 fetch:async(url,options)=>{
  requests.push(url);
  if(url===scope+path)return new Response(previous);
  assert.equal(options.cache,'reload');
  assert.equal(url,scope+path+'?atlas='+hash);
  return new Response(current);
 }
});

// A stale bundle can have exactly the right length. Neither reader may
// receive it, and an offline reopen must not require a second network trip.
const first=load(path,true),second=load(path);
assert.equal(first,second);
const item=await first;
assert.equal(await item.response.text(),text);
assert.equal(await item.written,true);
assert.equal(await (await load(path)).response.text(),text);
assert.equal(requests.length,2);
stored.clear();
current=previous;
await assert.rejects(load(path),/pendiente de actualización/);
assert.equal(stored.size,0);
current=text;
assert.equal(await (await load(path)).written,true);
assert.equal(stored.size,1);
function fetchModule(query){
 let result;
 handlers.fetch({
  request:new Request(scope+path+query),
  respondWith(response){result=response;},waitUntil(){}
 });
 return result;
}
assert.equal(fetchModule('?v=87'),undefined);
assert.equal(fetchModule('?v=88&extra=1'),undefined);
assert.equal(await (await fetchModule('?v=88')).text(),text);
console.log('PASS stale JS retry, verified handoff, offline reuse and retry after a stale edge');
