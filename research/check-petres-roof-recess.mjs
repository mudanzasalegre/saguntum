import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readDocument} from './site-pack/read.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {project} from '../dist/js/territory-coordinates.js';

registerThreeTestLoader();
const {createCity}=await import('../dist/js/city.js');
const root=new URL('../dist/assets/',import.meta.url);
const result=[];
globalThis.self={postMessage:message=>result.push(message)};
globalThis.fetch=async url=>{
 try{return new Response(await readFile(new URL(url)));}
 catch{return new Response('',{status:404});}
};
const ctx=canvasTestContext();
globalThis.document={createElement:()=>({getContext:()=>ctx})};
globalThis.createImageBitmap=async()=>({width:1024,height:512,close(){}});
await import('../dist/js/territory-building-worker.js');

const parts=new Map([
 ['cat-2960401YJ3926B_part1-0',6.6],
 ['cat-2960401YJ3926B_part22-0',6.2],
 ['cat-2860603YJ3926B_part11-0',5.7],
]);
const control='cat-2860603YJ3926B_part1-0';
const tile=new URL('territory/b/5_-2.json',root);
const send=async data=>{
 await self.onmessage({data});
 const reply=result.shift();
 assert.equal(reply?.error,undefined);
 return reply?.result;
};
const metric=(a,b)=>assert.ok(Math.abs(a-b)<.001,`${a} vs ${b}`);

test('Atlas meshes use the same local corrections in both source backgrounds',async()=>{
 for(const file of ['cartography.json','palancia-cartography.json']){
  const data=readDocument(new URL('data/'+file,root));
  for(const [id,expected] of parts){
   const b=data.buildings.find(b=>b.id===id);
   assert.ok(b);
   const {buildings}=createCity({data:{buildings:[b],title:data.title},project,heightAt:()=>40,inBounds:()=>true,treeLimit:0});
   assert.equal(buildings.userData.petresHistoricalHeightCount,1);
   assert.equal(buildings.userData.empiricalHeightCount,0);
   const points=[];
   buildings.traverse(m=>{if(m.isMesh&&['Fachadas','Azoteas','Cornisas','Tejados de terracota','Fachadas de contexto · vanos interpretativos'].includes(m.name)){
    const p=m.geometry.getAttribute('position');
    for(let i=0;i<p.count;i++)points.push(p.getY(i));
   }});
   metric(Math.max(...points),40+expected+.08);
  }
 }
});

test('Simulador regular and detailed LOD keep the original rings, with only scoped roof changes',async()=>{
 const b={bounds:[2500,-1000,3000,-500],width:2,height:2,spacing:500,unit:1,data:[40,40,40,40]};
 await self.onmessage({data:{grids:{base:b}}});
 const tileResponse=await send({key:'5_-2',url:tile.href});
 const fine=await send({key:'fine-test',selected:[['5_-2',[...parts.keys(),control]]]});
 const raw=JSON.parse(await readFile(tile)).buildings;
 for(const rows of [tileResponse.rows,fine.rows]){
  for(const [id,height] of parts){
   const row=rows.find(x=>x.id===id);
   assert.ok(row);
   metric(row.roof-row.floor,height);
   assert.ok(row.outerHeights.every(y=>Math.abs(y-row.roof)<.001));
   assert.deepEqual(row.rings,raw.find(x=>x.id===id).rings);
  }
  const neighbor=rows.find(x=>x.id===control);
  metric(neighbor.roof-neighbor.floor,raw.find(x=>x.id===control).height);
 }
});

test('Simulador aerial batch includes the same recesses, not old protrusions',async()=>{
 const aerial=await send({key:'aerial-sagunto',url:new URL('territory/aerial-buildings/sagunto.bin',root).href});
 for(const [id,height] of parts){
  const g=aerial.find(g=>g.rows.some(row=>row.id===id)),row=g.rows.find(row=>row.id===id);
  let ymax=-Infinity;
  for(let i=row.start;i<row.end;i++)ymax=Math.max(ymax,g.position[g.index[i]*3+1]);
  metric(ymax,40+height);
 }
});
