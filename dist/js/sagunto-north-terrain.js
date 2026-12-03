import {gridSampler,project as territoryProject} from './territory-coordinates.js';

const root=new URL('../assets/territory/',import.meta.url);
const shape={cx:50,cz:-165,rx:1520,rz:1260};
const bounds={minX:-1470,minZ:-1425,maxX:1570,maxZ:1095};
let pending;
function worldSource(){
 pending??=(async()=>{
  const response=await fetch(new URL('world.json',root));
  if(!response.ok)throw Error('Cartografía territorial no disponible');
  const {terrain}=await response.json(),detail=terrain.detail;
  const heights=await fetch(new URL(detail.heights,root));
  if(!heights.ok)throw Error('Elevación del Palancia no disponible');
  const values=new Int16Array(await heights.arrayBuffer());
  if(values.length!==detail.width*detail.height)throw Error('Malla territorial incompleta');
  return {detail,sample:gridSampler(detail,values)};
 })().catch(error=>{pending=null;throw error;});
 return pending;
}
const lonScale=111320*Math.cos(39.679*Math.PI/180);
const geographic=(x,z)=>[x/lonScale-.278,39.679-z/111320];
const locate=(x,z)=>territoryProject(...geographic(x,z));
const boundDistance=(x,z,b)=>Math.min(x-b.minX,b.maxX-x,z-b.minZ,b.maxZ-z);
export async function northAtlasTerrain(elevation,original){
 try{
  const {detail,sample}=await worldSource();
  const heightAt=(x,z)=>{
   const inside=boundDistance(x,z,elevation.bounds);
   if(inside>=35)return original(x,z);
   const p=locate(x,z),next=sample(p.x,p.z);
   if(inside<=0)return next;
   const mix=inside/35;
   return mix*original(x,z)+(1-mix)*next;
  };
  return {data:{...elevation,bounds},shape,heightAt,photo:detail};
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
export async function composeSaguntoPhoto(limit,old,scene,detail){
 const [tile,urban]=await Promise.all([
  picture(new URL(detail.texture,root).href),
  picture(new URL('../assets/data/orthophoto.jpg',import.meta.url).href)
 ]);
 const canvas=document.createElement('canvas'),sw=scene.maxX-scene.minX,sh=scene.maxZ-scene.minZ;
 canvas.width=Math.min(4096,limit);canvas.height=Math.round(canvas.width*sh/sw);
 const ctx=canvas.getContext('2d'),[l,t,r,b]=detail.bounds;
 const normalized=(x,z)=>{const pos=locate(x,z);return [(pos.x-l)*tile.width/(r-l),(pos.z-t)*tile.height/(b-t)];};
 const p=normalized(scene.minX,scene.minZ),e=normalized(scene.maxX,scene.minZ),s=normalized(scene.minX,scene.maxZ);
 const a=(e[0]-p[0])/canvas.width,b0=(e[1]-p[1])/canvas.width,c=(s[0]-p[0])/canvas.height,d=(s[1]-p[1])/canvas.height,det=a*d-b0*c;
 ctx.setTransform(d/det,-b0/det,-c/det,a/det,(c*p[1]-d*p[0])/det,(b0*p[0]-a*p[1])/det);
 ctx.drawImage(tile,0,0);ctx.resetTransform();
 ctx.drawImage(urban,(old.minX-scene.minX)*canvas.width/sw,(old.minZ-scene.minZ)*canvas.height/sh,
  (old.maxX-old.minX)*canvas.width/sw,(old.maxZ-old.minZ)*canvas.height/sh);
 return canvas;
}
