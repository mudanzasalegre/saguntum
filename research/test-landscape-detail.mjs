import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {sectorSheets,visitSheets,landscapeSheets} from '../dist/js/sector-sheets.js';
registerThreeTestLoader();
const {surfaceBindings,openSurfacePhotography,nearestSheet,sheetGround}=await import('../dist/js/territory-surface-photo.js');

test('Each landscape has a registered, persistent and correctly attributed clip',()=>{
 const manifest=JSON.parse(readFileSync(new URL('./regional-buildings/sheets.json',import.meta.url)));
 const ids=Object.keys(landscapeSheets);
 assert.equal(ids.length,15);
 assert.equal(new Set([...Object.keys(sectorSheets),...Object.keys(visitSheets),...ids]).size,Object.keys(manifest).length);
 for(const id of ids){
   const [x,z,w,h]=landscapeSheets[id],record=manifest[id];
   const url=new URL(record.url);
   assert.equal(url.searchParams.get('SRS'),'EPSG:25830');
   assert.deepEqual(url.searchParams.get('BBOX').split(',').map(Number),[730000+x,4395000-z-h,730000+x+w,4395000-z]);
   const north=['microrreserva-almenara','passeig-casablanca'].includes(id);
   assert.equal(url.searchParams.get('LAYERS'),north?'OI.OrthoimageCoverage':'2025PVAL0015_RGB');
   const jpeg=readFileSync(new URL('../dist/assets/territory/edificios/'+id+'.jpg',import.meta.url));
   assert.equal(createHash('sha256').update(jpeg).digest('hex'),record.sha256);
   assert.equal(nearestSheet(x+w/2,z+h/2,80),id);
   assert.equal(nearestSheet(x+w/2,z+h/2,510),null);
   const soil=sheetGround(id);
   assert.equal(soil.active,1);
   assert.ok(Math.abs(soil.grain.slice(0,3).reduce((a,b)=>a+b)-1)<1e-6);
   assert.ok(soil.tone.every(Number.isFinite));
 }
 assert.equal(sheetGround('ermita-sant-cristofol').active,1);
 assert.equal(sheetGround('cavallers').active,0);
 assert.equal(sheetGround(null).active,0);
});

test('Close material outside the urban survey survives changes, drops stale replies and frees maps on pagehide',async t=>{
 let pagehide;
 const queue=[];
 const replace=(k,value)=>{const prev=globalThis[k];globalThis[k]=value;t.after(()=>{globalThis[k]=prev;});};
 replace('window',{addEventListener(e,cb){assert.equal(e,'pagehide');pagehide=cb;}});
 replace('matchMedia',()=>({matches:false}));
 replace('document',{
   createElement(){throw Error('No urban canvases in the coastal reserve');},
   createElementNS(){const events={};return {addEventListener(k,f){events[k]=f;},removeEventListener(k){delete events[k];},set src(href){queue.push([href,()=>events.load.call(this)]);}};}
 });
 replace('fetch',async()=>new Response(JSON.stringify({sheets:{}})));
 const {uniforms:u,grains:g}=surfaceBindings;
 const update=await openSurfacePhotography({isWebGLRenderer:true,capabilities:{maxTextureSize:2048,getMaxAnisotropy(){return 4;}}},new AbortController().signal);
 update(10360,-3914,900);
 assert.equal(queue.length,0);
 update(10360,-3914,26);
 update(10363,-3914,28);
 update(12069,-8127,12);
 assert.deepEqual(queue.map(([url])=>url.split('/').pop()),['corint-pasarela.jpg','grains.png','grain-tone.png','passeig-casablanca.jpg']);
 for(const i of [1,3,2,0])queue[i][1]();
 assert.equal(g.uSurfaceGrainsReady.value,1);
 assert.equal(u.uSurfaceGain.value,0);
 assert.equal(u.uSurfacePhoto.value,null);
 assert.equal(u.uVisitSoil.value,1);
 assert.equal(u.uVisitGrain.value.z,.67);
 assert.equal(u.uSectorUV.value.x,12008);
 update(12069,-8127,12);
 assert.equal(u.uSectorGain.value,1);
 pagehide({persisted:true});
 assert.equal(g.uSurfaceGrainsReady.value,1);
 pagehide({persisted:false});
 assert.equal(g.uSurfaceGrainsReady.value,0);
 assert.equal(u.uSectorPhoto.value,null);
 assert.equal(g.uSurfaceGrains.value,null);
 assert.equal(g.uGrainTone.value,null);
});
