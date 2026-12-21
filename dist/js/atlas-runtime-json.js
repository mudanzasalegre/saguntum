// Shared by the classic Atlas, progressive model loader, Simulator and module worker.
// Hosted as .gz, with no Content-Encoding assumption or network decoder.
import {packedDocumentNames} from './atlas-packed-documents.js';
const packed=new Set(packedDocumentNames);
const base=new URL('../assets/data/',import.meta.url);
// Some embedded browsers permit Cache Storage but not service workers.
// Only retain known public data routes there, never HTML or external URLs.
export async function fetchAtlasResource(path){
  const url=new URL(path,base);
  let local;
  try{
    const release=globalThis.document?.documentElement?.dataset.atlasRelease;
    if(release&&!navigator.serviceWorker?.controller&&url.protocol==='https:'&&url.origin===location.origin&&
       !url.search&&/\/assets\/(data|territory\/atlas-relief)\/[a-z0-9-]+\.(?:json(?:\.gz)?|bin|jpg)$/.test(url.pathname)){
      local=await caches.open('saguntum-readers-'+release);
      const saved=await local.match(url);
      if(saved)return saved;
    }
  }catch{}
  const response=await fetch(url);
  if(local&&response.status===200&&!response.redirected&&!/html/i.test(response.headers.get('content-type')||'')){
    try{local.put(url,response.clone()).catch(()=>{});}catch{}
  }
  return response;
}
export async function readAtlasDocument(name) {
  const isPacked=packed.has(name);
  const response=await fetchAtlasResource(new URL(name+(isPacked?'.json.gz':'.json'),base));
  if(!response.ok)throw Error('No se pudo abrir '+name+' (HTTP '+response.status+')');
  if(!isPacked)return response.json();
  return decodeAtlasPayload(response);
}
export async function decodeAtlasPayload(response) {
  const decoded=await unpackAtlasResource(response);
  return decoded.json();
}
export async function unpackAtlasResource(response) {
  const bytes=new Uint8Array(await response.arrayBuffer());
  if(bytes[0]!==0x1f || bytes[1]!==0x8b){
    // Some hosts transparently remove Content-Encoding before handing bytes to fetch.
    return new Response(bytes);
  }
  if(typeof DecompressionStream==='function' && typeof ReadableStream==='function'){
    try{
      // Do not call Blob.stream() in workers: some WebKit versions expose it but reject the read.
      const source=new ReadableStream({start(controller){controller.enqueue(bytes);controller.close();}});
      // Consume in this try block. A broken streaming decoder can reject
      // after construction, including on mobile WebKit.
      const buffer=await new Response(source.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      return new Response(buffer);
    }catch{
      // A stream decoder may exist and still fail at read time. Retry once using our local
      // CRC-validating decoder and these same bytes; malformed payloads must still reject.
    }
  }
  const {ungzip}=await import('../assets/vendor/pako-inflate-1.0.11.js');
  return new Response(ungzip(bytes));
}

