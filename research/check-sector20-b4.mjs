import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {Color} from '../dist/assets/vendor/three.core.js';
import {saguntoB4Exterior} from '../dist/js/sagunto-b4-exterior.js';
import {aerialGeometry} from '../dist/js/territory-building-aerial.js';

const root=new URL('../dist/assets/territory/',import.meta.url);
const served=JSON.parse(readFileSync(new URL('b/5_-2.json',root))).buildings;
const platform=served.find(b=>saguntoB4Exterior(b.id));
const visual=saguntoB4Exterior(platform.id);
const nearby=served.find(b=>b.usage==='residential'&&b.rings[0].length>=4&&b.height>=6);

test('only the single B4 exterior gets the non-residential visual treatment',()=>{
 assert.equal(served.filter(b=>saguntoB4Exterior(b.id)).length,1);
 assert.equal(platform.id,'osm-733198264');
 assert.equal(platform.height,3.6);
 assert.equal(saguntoB4Exterior(nearby.id),null);
});

test('streamed and detailed workers keep the shell without residential openings',async()=>{
 const sent=[];
 const saved=globalThis.fetch;
 globalThis.self={postMessage:m=>sent.push(m)};
 // Store a profile for the platform to exercise fine streaming as well.
 const profiles={'5_-2':[[platform.id,'f',null,null,null,null],null]};
 globalThis.fetch=async url=>String(url).endsWith('.bin')?
  new Response(gzipSync(JSON.stringify(profiles))):new Response(JSON.stringify({buildings:[platform,nearby]}));
 try{
  await import('../dist/js/territory-building-worker.js');
  const msg=data=>self.onmessage({data});
  await msg({grids:{base:{width:2,height:2,bounds:[2500,-1000,3100,-500],unit:1,data:[112,112,112,112]}}});
  await msg({key:'5_-2',url:'https://test.invalid/assets/territory/b/5_-2.json'});
  await msg({key:'fine-test',selected:[['5_-2',[platform.id]]]});
  assert.equal(sent.length,2);
  assert.ok(sent.every(m=>m.result),JSON.stringify(sent.map(m=>m.error)));
  for(const {result} of sent){
   const row=result.rows.find(x=>x.id===platform.id);
   assert.deepEqual(row.rings,platform.rings);
   assert.ok(Math.abs(row.roof-115.6)<.00001);
   assert.ok(row.edgeKinds.every(k=>/^s+$/.test(k))&&row.outerEdges.every(v=>!v));
   assert.ok(row.end>row.start);
  }
  assert.ok(sent[0].result.rows.find(x=>x.id===nearby.id).edgeKinds.some(k=>/[fp]/.test(k)));
  assert.equal(sent[1].result.openings,0);
 }finally{globalThis.fetch=saved; delete globalThis.self;}
});

test('same tint in aerial proxy, unchanged absolute top',async()=>{
 const all=JSON.parse(gunzipSync(readFileSync(new URL('aerial-buildings/skyline.bin',root))));
 const record=all['5_-2'].find(row=>row[0]===':'+platform.id);
 assert.ok(record);
 const packed={'5_-2':[record]};
 const [group]=await aerialGeometry(new Response(gzipSync(JSON.stringify(packed))),()=>112);
 assert.equal(group.rows[0].id,platform.id);
 const roof=new Color(visual.roof);
 assert.deepEqual([...group.color.slice(0,3)],[roof.r,roof.g,roof.b].map(x=>Math.round(x*255)));
 assert.ok(Math.abs(group.position[1]-115.6)<.001);
});
