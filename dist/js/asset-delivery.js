// Public render assets only. Keep native geometry and texture paths available
// when opening a local copy, losing connectivity, or disabling remote detail.
export const atlasOrigin='https://saguntum-atlas-3d.monmode.chatgpt.site';
export const modelOrigin='https://jlalegredev.es/saguntum/';
export const textureOrigin='https://saguntum-atlas.jl-alegrellopis.workers.dev/assets/';

export function deliveryMode(location=globalThis.location){
 if(!location||globalThis.navigator?.onLine===false)return 'local';
 const choice=new URLSearchParams(location.search).get('assets');
 if(choice==='local')return 'local';
 if(location.origin===atlasOrigin)return choice==='vps'?'vps':'cdn';
 if(choice==='vps'&&/^http:\/\/(?:127\.0\.0\.1|localhost):8000$/.test(location.origin))return 'vps';
 return 'local';
}

// Bound the wait and bytes. Never attach credentials, forward a visit URL,
// follow a redirect, or pass an unverified response to a geometry decoder.
export async function renderBytes(base,{file,bytes},{signal,timeout=5000}={}){
 const token=/^[a-z0-9-]+-([a-f0-9]{64})\.(?:webp|glb|bin|gz|json|ktx2)$/.exec(file);
 if(!token||!Number.isSafeInteger(bytes)||bytes<=0||![modelOrigin,textureOrigin].includes(base))
  throw Error('Recurso de render no registrado');
 const controller=new AbortController(),abort=()=>controller.abort();
 if(signal?.aborted)abort();
 else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,timeout);
 try{
  const response=await fetch(base+file,{credentials:'omit',mode:'cors',redirect:'error',
   referrerPolicy:'no-referrer',signal:controller.signal});
  const length=response.headers.get('Content-Length');
  if(response.status!==200||/html/i.test(response.headers.get('Content-Type')||'')||
   (length!==null&&!response.headers.has('Content-Encoding')&&Number(length)!==bytes))
   throw Error('Respuesta de render incorrecta');
  const data=new Uint8Array(bytes),reader=response.body.getReader();
  let offset=0;
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   if(offset+value.length>bytes)throw Error('Recurso demasiado grande');
   data.set(value,offset);offset+=value.length;
  }
  if(offset!==bytes)throw Error('Recurso de render incompleto');
  const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
  if(Array.from(digest,v=>v.toString(16).padStart(2,'0')).join('')!==token[1])throw Error('Huella de render incorrecta');
  return data;
 }catch(error){abort();throw error;}
 finally{clearTimeout(timer);signal?.removeEventListener('abort',abort);}
}
