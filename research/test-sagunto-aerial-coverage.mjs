import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {project} from '../dist/js/territory-coordinates.js';

const root=new URL('../dist/assets/territory/',import.meta.url);
const json=p=>JSON.parse(readFileSync(new URL(p,root)));
const load=name=>JSON.parse(gunzipSync(readFileSync(new URL('aerial-buildings/'+name+'.bin',root))));

test('Sagunto supplements are real sector IDs and are never duplicated by other packages',()=>{
 const seen=new Set(),counts={};
 for(const n of ['skyline','sagunto','puerto','municipio']){
  counts[n]=0;
  for(const [sector,rows] of Object.entries(load(n))){
   const source=new Map(json('b/'+sector+'.json').buildings.map(b=>[b.id,b]));
   for(const [raw,height,tint,,loops] of rows){
    const id=raw.startsWith(':')?raw.slice(1):'cat-'+raw;
    assert.ok(!seen.has(id),'duplicated '+id);seen.add(id);counts[n]++;
    const b=source.get(id);
    assert.ok(b,'missing source '+id);
    assert.equal(height,Math.round(b.height*10));assert.equal(tint,b.roofColor?parseInt(b.roofColor.slice(1),16):-1);
    assert.ok(loops.length&&loops.every(r=>r.length>=6&&r.length%2===0&&r.every(Number.isInteger)));
   }
  }
 }
 assert.ok(counts.sagunto>=4500);
 assert.ok(load('sagunto')['6_-2'].length>=1235);
 assert.ok(readFileSync(new URL('aerial-buildings/sagunto.bin',root)).length<210000);
});
test('review checkpoints are in the real EPSG:25830 Atlas frame',()=>{
 const config=JSON.parse(readFileSync(new URL('./urban-review-checkpoints.json',import.meta.url)));
 const world=json('world.json');assert.equal(config.crs,world.crs);assert.deepEqual(config.atlas_origin_utm,world.origin);
 assert.ok(config.points.length>=7);
 for(const p of config.points){
  const {x,z}=project(...p.lon_lat);assert.ok(Math.hypot(x-p.source_xz_m[0],z-p.source_xz_m[1])<.001);
  assert.ok(world.sectors.some(s=>x>=s.bounds[0]&&x<=s.bounds[2]&&z>=s.bounds[1]&&z<=s.bounds[3]));
 }
});

test('the real Sagunto package decodes into finite drawable geometry',async()=>{
 const {aerialGeometry}=await import('../dist/js/territory-building-aerial.js');
 const w=json('world.json');
 const bytes=readFileSync(new URL(w.terrain.heights,root));
 const {terrainSampler}=await import('../dist/js/territory-coordinates.js');
 const heightAt=terrainSampler({base:{...w.terrain,data:new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2)}});
 const file=readFileSync(new URL('aerial-buildings/sagunto.bin',root));
 const chunks=await aerialGeometry(new Response(file),heightAt);
 assert.equal(chunks.reduce((n,c)=>n+c.rows.length,0),5830);
 for(const c of chunks){
  assert.ok(c.position.every(Number.isFinite));
  assert.equal(c.position.length,c.normal.length);assert.equal(c.position.length,c.color.length);
  assert.ok(c.index.every(i=>i<c.position.length/3));
  assert.ok(c.rows.every(b=>b.end>b.start&&(b.end-b.start)%3===0));
 }
});
