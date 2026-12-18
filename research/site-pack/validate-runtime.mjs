import assert from 'node:assert/strict';
import fs from 'node:fs/promises';import {createHash} from 'node:crypto';import {gunzipSync} from 'node:zlib';
import {readAtlasDocument,decodeAtlasPayload} from '../../dist/js/atlas-runtime-json.js';
import {documentData} from '../../dist/js/territory-heritage-catalog.js';
import {packedDocumentNames} from '../../dist/js/atlas-packed-documents.js';
const manifest=JSON.parse(await fs.readFile(new URL('./documents.json',import.meta.url)));
assert.deepEqual([...packedDocumentNames].sort(),Object.keys(manifest.documents).sort());
const base=new URL('../../dist/assets/data/',import.meta.url),native=globalThis.DecompressionStream, savedFetch=globalThis.fetch;
const dig=x=>createHash('sha256').update(x).digest('hex');
let abortedStreams=0;
class ReadFailure extends TransformStream {constructor(){super({transform(_chunk,c){abortedStreams++;c.error(new DOMException('Injected readable-side failure','NotReadableError'));}});}}
const rows=[];
try{
 for(const [name,entry] of Object.entries(manifest.documents)){
  const packed=await fs.readFile(new URL(name+'.json.gz',base)),original=gunzipSync(packed);
  assert.equal(dig(packed),entry.gzipSha256);assert.equal(dig(original),entry.sha256);
  const gold=dig(JSON.stringify(JSON.parse(original.toString('utf8'))));
  for (const [mode,impl,body] of [['stream',native,packed],['fallback',undefined,packed],['broken-native-stream',ReadFailure,packed],['transparent',native,original]]){
   globalThis.DecompressionStream=impl;let path='';
   globalThis.fetch=async u=>{path=new URL(u).pathname; return new Response(body)};
   // documentData(), readAtlasDocument() and bundled worker share this same route decision + byte decoder.
   const obj=mode==='fallback'?await documentData(name,false):await readAtlasDocument(name);
   assert.equal(dig(JSON.stringify(obj)),gold);assert.ok(path.endsWith('/'+name+'.json.gz'));rows.push([name,mode]);
  }
 }
 globalThis.fetch=async url=>new Response(JSON.stringify({name:new URL(url).pathname.split('/').pop()}));
 assert.deepEqual(await readAtlasDocument('castle-visit'),{name:'castle-visit.json'});
 assert.equal(abortedStreams,packedDocumentNames.length);
 const badCrc=Uint8Array.from(await fs.readFile(new URL('marjal-elevation.json.gz',base)));badCrc[badCrc.length-8]^=0xff;
 for (const impl of [native,ReadFailure,undefined]){
  globalThis.DecompressionStream=impl;
  await assert.rejects(()=>decodeAtlasPayload(new Response(new Uint8Array([0x1f,0x8b,1,1,1]))));
  await assert.rejects(()=>decodeAtlasPayload(new Response('<html>fallback</html>')));
  await assert.rejects(()=>decodeAtlasPayload(new Response(badCrc)));
 }
 globalThis.fetch=async()=>new Response('No encontrado',{status:404});
 await assert.rejects(()=>readAtlasDocument('marjal-elevation'),/404/);
 console.log(JSON.stringify({checks:rows.length,documents:Object.keys(manifest.documents).length,modes:['native-stream','no-DecompressionStream-offline-fallback','injected-readable-side-failure-offline-fallback','transparent-host'],digest:'byte-level gzip and original SHA256; object parity versus originals',errorsRejected:['non-JSON','truncated gzip','corrupt CRC','HTTP 404']},null,2));
}finally{globalThis.DecompressionStream=native;globalThis.fetch=savedFetch}

