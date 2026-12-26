import {architectureFiles} from './architecture-files.js';
import {deliveryMode,renderBytes,modelOrigin,textureOrigin} from './asset-delivery.js';

const dir=new URL('../assets/materials/architecture/',import.meta.url);
// Share only the compressed WebP bytes. Each material owns its GPU texture.
const sheets=new Map();
async function sheet(record,mode){
 for(const base of mode==='cdn'?[textureOrigin,modelOrigin]:[modelOrigin]){
  try{
   const data=await renderBytes(base,record,{timeout:3500});
   return new Blob([data],{type:'image/webp'});
  }catch{/* Preserve the original sheet at the same resolution. */}
 }
 return null;
}

export function architectureImage(name,compact,decode){
 const key=name+(compact?'-compact':'')+'.webp',record=architectureFiles[key];
 const local=()=>decode(new URL(key,dir).href);
 const mode=deliveryMode();
 if(!record||mode==='local'||!globalThis.crypto?.subtle||!URL.createObjectURL)return local();
 if(!sheets.has(key))sheets.set(key,sheet(record,mode));
 return sheets.get(key).then(async blob=>{
  if(!blob){sheets.delete(key);return local();}
  const url=URL.createObjectURL(blob);
  try{return await decode(url);}
  catch{return local();}
  finally{URL.revokeObjectURL(url);}
 });
}
