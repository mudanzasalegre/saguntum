import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {selectGlorietaElevation,matchGlorietaPortals} from '../dist/js/glorieta-elevations.js';

const asset=new URL('../dist/assets/data/glorieta-buildings.json',import.meta.url);
const data=JSON.parse(readFileSync(asset,'utf8'));
const project=([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320];

test('the seven photographed elevations face the plaza, and address points map to one exposed frontage',()=>{
 const found=new Map(),portals=matchGlorietaPortals(data,project);
 for(const [id,faces] of Object.entries(data.frontages)){
  const profile=selectGlorietaElevation(id,faces);
  if(!profile)continue;
  const wall=profile.front,normal=wall.n[0],opening=portals.get(wall);
  assert(id===data.refs.mercado||Number.isFinite(opening));
  assert(Math.abs(normal)>.82);
  found.set(id,Math.sign(normal));
 }
 assert.deepEqual([...found].filter(([,n])=>n===1).map(([id])=>id).sort(),[
  '3460903YJ3936A','3460904YJ3936A','3460905YJ3936A','3460906YJ3936A','3460907YJ3936A'
 ]);
 assert.deepEqual([...found].filter(([,n])=>n===-1).map(([id])=>id).sort(),[data.refs.auditorio,data.refs.mercado]);
 assert.equal(portals.size,24);
 assert.equal(selectGlorietaElevation(data.refs.ayuntamiento,data.frontages[data.refs.ayuntamiento]),null);
});

test('native urban geometry uses finite, batched elevations and retains the photographic roofs', async()=>{
 registerThreeTestLoader();
 const {buildGlorietaBuildings}=await import('../dist/js/glorieta-buildings.js');
 const prev=globalThis.document;
 // Canvas text on the two nameplates is the only required browser surface.
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})};
 try{
  const group=buildGlorietaBuildings(data,()=>37.2,false);
  let faces=0,batches=0,photos=0;
  group.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.geometry.index)return;
   batches++;const pos=mesh.geometry.attributes.position;
   assert(pos.array.every(Number.isFinite),mesh.name);
   assert(mesh.geometry.attributes.normal.array.every(Number.isFinite),mesh.name);
   faces+=mesh.geometry.index.count/3;
   if(mesh.name.endsWith(' · roof')){
    assert(mesh.material.map?.isDataTexture);
    assert.equal(mesh.material.map.image.width,data.roofPhoto.width);
    assert.equal(mesh.geometry.attributes.uv.count,pos.count);photos++;
   }
  });
  assert(batches<=36&&faces>20000&&faces<=178758,'budget of the existing Glorieta shell');
  assert.equal(photos,6);
 }finally{if(prev)globalThis.document=prev;else delete globalThis.document;}
});
