import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {ASSUT_PHOTO,composeSaguntoPhoto}=await import('../dist/js/sagunto-north-terrain.js');

const near={minX:-900,minZ:-250,maxX:-430,maxZ:200};
const far={minX:100,minZ:-200,maxX:500,maxZ:200};
const detail={bounds:[2000,-1900,4000,20],texture:'fallback.webp'};
const suffix=ASSUT_PHOTO.file.split('/').at(-1);

async function capture(scene,{missing=false}={}){
 const images=[],draws=[],transforms=[],old=Object.fromEntries(['Image','document','fetch'].map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 globalThis.Image=class{
   width=750;height=550;
   set src(v){this.url=v;images.push(v);queueMicrotask(()=>missing&&v.endsWith(suffix)?this.onerror():this.onload());}
 };
 globalThis.document={createElement:()=>({getContext:()=>({
   drawImage:(im)=>draws.push(im.url.split('/').at(-1)),
   setTransform:(...v)=>transforms.push(v),
   resetTransform:()=>transforms.push('reset')
 })})};
 globalThis.fetch=async()=>({ok:true,json:async()=>({sheets:{}})});
 try{
  const c=await composeSaguntoPhoto(1024,scene,scene,detail);
  return {images,draws,transforms,width:c.width,height:c.height};
 }finally{
  for(const [k,d] of Object.entries(old))if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];
 }
}
test('assut overlay is a local last layer without canvas enlargement',async()=>{
 const {draws,transforms,width}=await capture(near);
 assert.deepEqual(draws,['fallback.webp','orthophoto.jpg',suffix]);
 assert.equal(width,1024);
 assert.equal(transforms.at(-1),'reset');
 assert.ok(transforms.filter(Array.isArray).flat().every(Number.isFinite));
 assert.deepEqual([...ASSUT_PHOTO.bounds],[2500,-850,2650,-740]);
 const bytes=readFileSync(new URL('../dist/assets/territory/'+ASSUT_PHOTO.file,import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.ok(bytes.length<80000);
});
test('assut overlay is not requested outside the feature bounds',async()=>{
 const {images,draws}=await capture(far);
 assert.equal(images.length,2);
 assert.deepEqual(draws,['fallback.webp','orthophoto.jpg']);
});
test('assut image failure leaves the existing mosaic intact',async()=>{
 const {images,draws}=await capture(near,{missing:true});
 assert.equal(images.filter(url=>url.endsWith(suffix)).length,1);
 assert.deepEqual(draws,['fallback.webp','orthophoto.jpg']);
});
