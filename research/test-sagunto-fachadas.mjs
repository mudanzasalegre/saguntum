import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {readDocument} from './site-pack/read.mjs';
import {registerThreeTestLoader} from './three-test-loader.mjs';

registerThreeTestLoader();
const {saguntoPart,detailsOnEdge,drawSaguntoRoof,saguntoJoineryTexture}=await import('../dist/js/sagunto-fachadas.js');
const dir=new URL('../dist/assets/data/',import.meta.url),read=n=>fs.readFileSync(new URL(n,dir));
const fabric=JSON.parse(gunzipSync(read('sagunto-fachadas.bin')));
const inventory=readDocument(new URL('cartography.json',dir)),buildings=new Map(inventory.buildings.map(b=>[b.id,b]));

test('a late joinery sheet replaces immutable GPU storage and respects an unloaded city',()=>{
 let image;
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){}})})};
 globalThis.Image=class {constructor(){image=this;}};
 try{
  for(const compact of [false,true]){
   globalThis.matchMedia=()=>({matches:compact});
   const tex=saguntoJoineryTexture(),freed=[];
   tex.addEventListener('dispose',()=>freed.push([tex.image.width,tex.image.height]));
   assert(image.src.endsWith(compact?'joinery-compact.webp':'joinery.webp'));
   image.width=compact?768:1536;image.height=compact?1024:2048;
   image.onload();
   assert.deepEqual(freed,[[192,256]]);
   assert.equal(tex.image,image);
   const stale=saguntoJoineryTexture(),initial=stale.image;
   stale.dispose();image.onload?.();
   assert.equal(stale.image,initial);
  }
 }finally{
  delete globalThis.document;delete globalThis.Image;delete globalThis.matchMedia;
 }
});

test('frontage spans and candidate portals register on the exterior ring of their cadastral part',()=>{
 let entries=0,roofs=0;
 for(const [id,row] of Object.entries(fabric.parts)){
  const b=buildings.get(id);assert.ok(b);
  const part=saguntoPart(fabric,b,b.surfaceHeightEstimate||3*b.levels||5);
  const n=b.coordinates.length-Number(b.coordinates[0].join()===b.coordinates.at(-1).join());
  assert.equal(part.edges.length,n);assert(part.edges.every(s=>/^[fcs?]+$/.test(s)));
  if(part.portal){
   const [i,t]=part.portal,mask=part.edges[i];assert(t>=0&&t<=1);assert.equal(mask[Math.min(mask.length-1,Math.floor(t*mask.length))],'f');entries++;
  }
  if(part.profile){assert(part.profile.every(v=>v===null||Number.isFinite(v)));roofs++;}
  assert(Number.isInteger(row[0])&&row[0]>=0);
 }
 assert(entries>2500);assert(roofs>=45);assert(Object.keys(fabric.parts).length>10000);
});

test('party walls never receive windows; only the entrance-bearing bay receives a door',()=>{
 const part={style:{family:0,seed:1,spacing:3.1,storey:3},edges:['s'],portal:[0,.48]};
 const stats={openings:0,portals:0,balconies:0};
 const args={part,edge:0,a:{x:0,z:0},b:{x:12,z:0},sign:1,heightAt:()=>0,base:0,roofAt:()=>9,detailed:true,court:false,h:9,quad(){},joinery:{},trim:{},stats,balconyLimit:2};
 detailsOnEdge(args);assert.equal(stats.openings,0);
 part.edges=['ffff'];detailsOnEdge(args);assert(stats.openings>=8);assert.equal(stats.portals,1);assert(stats.balconies<=2);
 const previous=stats.portals;detailsOnEdge({...args,court:true});assert.equal(previous,stats.portals);
});

test('a fitted ridge preserves every square metre of a courtyard footprint',()=>{
 let area=0,peak=-Infinity;
 const ring=(w,d,x=0,z=0)=>[[x,z],[x+w,z],[x+w,z+d],[x,z+d]].map(([x,z])=>({x,z}));
 const mesh=drawSaguntoRoof({part:{style:{family:0},profile:[1,0,0,.28]},p:ring(20,16),holes:[ring(6,5,7,5)],area:290,roofY:14,groundHigh:3,h:11,tile:true,roof:{r:.45,g:.2},buffer:null,
  tri(_,a,b,c){area+=Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))*.5;peak=Math.max(peak,a[1],b[1],c[1]);}});
 assert(mesh);assert(Math.abs(area-290)<.001);assert(Math.abs(peak-14)<.001);assert(mesh.at([0,5])<peak);
});
