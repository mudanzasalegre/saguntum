// Live, read-only smoke tests for the two stores. Run after uploading.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {architectureFiles} from '../../dist/js/architecture-files.js';
import {renderBytes,deliveryMode,atlasOrigin,modelOrigin,textureOrigin} from '../../dist/js/asset-delivery.js';

const real=globalThis.fetch;
const asSite=(url,options)=>real(url,{...options,headers:{Origin:atlasOrigin,...options?.headers}});
assert.equal(deliveryMode(new URL(atlasOrigin)),'cdn');
assert.equal(deliveryMode(new URL(atlasOrigin+'/?assets=local#atlas')),'local');
assert.equal(deliveryMode(new URL('http://127.0.0.1:8000/?assets=vps')),'vps');
assert.equal(deliveryMode(new URL('https://unrelated.example/?assets=vps')),'local');
const rows=[];
try{
 globalThis.fetch=async (url,options)=>{
  const res=await asSite(url,options);
  assert.equal(res.headers.get('access-control-allow-origin'),atlasOrigin);
  assert.equal(res.headers.get('access-control-allow-credentials'),null);
  assert.match(res.headers.get('cache-control')??'',/immutable/);
  assert.match(res.headers.get('content-type')??'',/^image\/webp/);
  return res;
 };
 for(const [name,record] of Object.entries(architectureFiles)){
  const gold=await readFile(new URL('../../dist/assets/materials/architecture/'+name,import.meta.url));
  for(const base of [textureOrigin,modelOrigin]){
   const bytes=await renderBytes(base,record,{timeout:20000});
   assert(gold.equals(bytes));
  }
  rows.push({name,bytes:gold.length});
 }
 const record=architectureFiles['surfaces.webp'],url=modelOrigin+record.file;
 const response=await asSite(url,{headers:{Range:'bytes=12-71'}});
 assert.equal(response.status,206);
 assert.equal(response.headers.get('content-range'),'bytes 12-71/'+record.bytes);
 assert.equal((await response.arrayBuffer()).byteLength,60);
 const opt=await asSite(url,{method:'OPTIONS',headers:{'Access-Control-Request-Method':'GET','Access-Control-Request-Headers':'Range'}});
 assert.equal(opt.ok,true);assert.match(opt.headers.get('access-control-allow-headers'),/Range/);
 const disallowed=await real(url,{method:'HEAD',headers:{Origin:'https://unrelated.example'}});
 assert.equal(disallowed.headers.has('access-control-allow-origin'),false);
 const root=await real(modelOrigin,{method:'HEAD'});
 assert.ok([403,404].includes(root.status));
 console.log(JSON.stringify({sheets:rows.length,bytes:rows.reduce((s,r)=>s+r.bytes,0),range:response.status,preflight:opt.status,directory:root.status}));
}finally{globalThis.fetch=real;}
