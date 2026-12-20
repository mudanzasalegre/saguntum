import {gridSampler} from './territory-coordinates.js';
import {fetchTerritoryHeightBytes} from './territory-height-transport.js';
import {atlasToUtm as locate,utmBoundsFor,overlaps,boundedMap,saguntoNetworkIndex} from './sagunto-urban-extension.js';

const root=new URL('../assets/territory/',import.meta.url);
const shape={cx:50,cz:-165,rx:1520,rz:1260};
const bounds={minX:-1470,minZ:-1425,maxX:1570,maxZ:1095};
let pending;
function worldSource(){
 pending??=(async()=>{
  const response=await fetch(new URL('world.json',root));
  if(!response.ok)throw Error('Cartografía territorial no disponible');
  const {terrain,sectors}=await response.json(),detail=terrain.detail;
  const bytes=await fetchTerritoryHeightBytes(detail,async file=>{
   const response=await fetch(new URL(file,root));
   if(!response.ok)throw Error('Elevación del Palancia no disponible');
   return response.arrayBuffer();
  });
  const values=new Int16Array(bytes);
  if(values.length!==detail.width*detail.height)throw Error('Malla territorial incompleta');
  return {detail,sectors,sample:gridSampler(detail,values)};
 })().catch(error=>{pending=null;throw error;});
 return pending;
}
let photoIndex;
function sheetsIndex(){
 return photoIndex??=fetch(new URL('surface-photo/index.json',root))
  .then(r=>{if(!r.ok)throw Error('Índice de ortofotos no disponible');return r.json();})
  .catch(()=>{photoIndex=null;return null;});
}
export function primeNorthTerrain(extended=true){
 // An unsuccessful prefetch leaves the normal retry and local fallback intact.
 worldSource().catch(()=>{});
 if(extended)saguntoNetworkIndex().catch(()=>{});
 sheetsIndex();
}
const boundDistance=(x,z,b)=>Math.min(x-b.minX,b.maxX-x,z-b.minZ,b.maxZ-z);
export async function northAtlasTerrain(elevation,original){
 try{
  const {detail,sectors,sample}=await worldSource();
  const heightAt=(x,z)=>{
   const inside=boundDistance(x,z,elevation.bounds);
   if(inside>=35)return original(x,z);
   const p=locate(x,z),next=sample(p.x,p.z);
   if(inside<=0)return next;
   const mix=inside/35;
   return mix*original(x,z)+(1-mix)*next;
  };
  return {data:{...elevation,bounds},shape,heightAt,photo:detail,sectors};
 }catch(error){
  console.warn('Extensión norte',error);
  return {data:elevation,shape:{cx:50,cz:170,rx:990,rz:800},heightAt:original};
 }
}
function picture(url){
 return new Promise((resolve,reject)=>{
  const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(Error('Ortofoto no disponible'));image.src=url;
 });
}
const sheetBounds=key=>{const [x,z]=key.split('_').map(Number);return [x*512,z*512,(x+1)*512,(z+1)*512];};
const inBox=([x,z,a,b], [l,t,r,d])=>x>=l&&z>=t&&a<=r&&b<=d;
export function saguntoPhotoSheets(sheets,old,scene,limit=4096,focus=null){
 const zone=utmBoundsFor(scene),interior=utmBoundsFor(old);
 const result=Object.entries(sheets).filter(([key,spacing])=>{
  const rect=sheetBounds(key);
  return [0.25,0.5,1].includes(spacing)&&overlaps(rect,zone)&&!inBox(rect,interior);
 }).map(([key,spacing])=>{
  const suffix=spacing===.25&&limit<=4096?'.half':'';
  return {key,spacing:suffix ? .5 : spacing,bounds:sheetBounds(key),file:key+suffix+'.webp'};
 });
 if(!focus)return result;
 const p=locate(focus.x,focus.z);
 const dist=({bounds:[l,t,r,b]})=>Math.hypot((l+r)/2-p.x,(t+b)/2-p.z);
 return result.sort((a,b)=>dist(a)-dist(b)||a.key.localeCompare(b.key)).slice(0,8);
}
// Institut Cartogràfic Valencià, Ortofoto 2025 RGBI, CC BY. EPSG:25830.
export const ASSUT_PHOTO=Object.freeze({
 file:'surface-photo/assut-pedres-blaves-icv-2025.webp',
 bounds:Object.freeze([2500,-850,2650,-740])
});
export async function composeSaguntoPhoto(limit,old,scene,detail,focus=null){
 // Start the independent photographs together. Only decode/draw the sheets
 // in bounded batches once the base map is in place. Keep the Assut last.
 const available=sheetsIndex().then(index=>{
  const sheets=saguntoPhotoSheets(index?.sheets||{},old,scene,limit,focus);
  return sheets.map(sheet=>({...sheet,image:picture(new URL('surface-photo/'+sheet.file,root).href).catch(()=>null)}));
 }).catch(()=>[]);
 const assut=overlaps(ASSUT_PHOTO.bounds,utmBoundsFor(scene))?
  picture(new URL(ASSUT_PHOTO.file,root).href).catch(()=>null):null;
 const [tile,urban]=await Promise.all([
  picture(new URL(detail.texture,root).href),
  picture(new URL('../assets/data/orthophoto.jpg',import.meta.url).href)
 ]);
 const canvas=document.createElement('canvas'),sw=scene.maxX-scene.minX,sh=scene.maxZ-scene.minZ;
 canvas.width=Math.min(4096,limit);canvas.height=Math.round(canvas.width*sh/sw);
 const ctx=canvas.getContext('2d');
 function draw(image,[l,t,r,b]){
  const normalize=(x,z)=>{const pos=locate(x,z);return [(pos.x-l)*image.width/(r-l),(pos.z-t)*image.height/(b-t)];};
  const p=normalize(scene.minX,scene.minZ),e=normalize(scene.maxX,scene.minZ),s=normalize(scene.minX,scene.maxZ);
  const a=(e[0]-p[0])/canvas.width,b0=(e[1]-p[1])/canvas.width,c=(s[0]-p[0])/canvas.height,d=(s[1]-p[1])/canvas.height,det=a*d-b0*c;
  ctx.setTransform(d/det,-b0/det,-c/det,a/det,(c*p[1]-d*p[0])/det,(b0*p[0]-a*p[1])/det);
  ctx.drawImage(image,0,0);ctx.resetTransform();
 }
 draw(tile,detail.bounds);
 try{
  await boundedMap(await available,4,async sheet=>{
   try{
    const img=await sheet.image;
    if(img)draw(img,sheet.bounds);
   }catch{/* One absent sheet leaves the broad IGN ortho in place. */}
  });
 }catch{/* The imagery already drawn is always a valid geographic fallback. */}
 ctx.drawImage(urban,(old.minX-scene.minX)*canvas.width/sw,(old.minZ-scene.minZ)*canvas.height/sh,
  (old.maxX-old.minX)*canvas.width/sw,(old.maxZ-old.minZ)*canvas.height/sh);
 // This local orthophoto replaces the blurred crest at the edge of the old
 // mosaic. Its 10 m feather leaves the dry channel and streets outside intact.
 if(assut){
  try{const img=await assut;if(img)draw(img,ASSUT_PHOTO.bounds);}
  catch{/* Keep all existing imagery if the local cutout is unavailable. */}
 }
 return canvas;
}
