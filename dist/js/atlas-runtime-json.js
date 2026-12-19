// Shared by the classic Atlas, progressive model loader, Simulator and module worker.
// Hosted as .gz, with no Content-Encoding assumption. No service worker, CDN or network decoder.
import {packedDocumentNames} from './atlas-packed-documents.js';
const packed=new Set(packedDocumentNames);
const base=new URL('../assets/data/',import.meta.url);
export async function readAtlasDocument(name) {
  const isPacked=packed.has(name);
  const response=await fetch(new URL(name+(isPacked?'.json.gz':'.json'),base));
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

