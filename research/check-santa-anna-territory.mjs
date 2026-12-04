import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {santaAnnaTerritoryFront} from '../dist/js/sagunto-santa-anna.js';
import {Color} from '../dist/assets/vendor/three.core.js';

const root=new URL('../dist/assets/territory/',import.meta.url);
const tile=JSON.parse(readFileSync(new URL('b/5_-2.json',root)));
const allProfiles=JSON.parse(gunzipSync(readFileSync(new URL('building-fabric/0_-1.bin',root))));
const ids=['cat-3059414YJ3935G_part2-0','cat-3059414YJ3935G_part5-0'];
const profiles={},buildings=[];
profiles['5_-2']=[];
for(const [i,b] of tile.buildings.entries()){
 if(!ids.includes(b.id))continue;
 buildings.push(b);
 profiles['5_-2'].push(allProfiles['5_-2'][i]);
}
const edges=[[6,7],[3]];
test('streamed ring selects exactly the documented span and emits one owner',()=>{
 for(const [j,id] of ids.entries()){
  const b=buildings.find(b=>b.id===id);
  const hits=b.rings[0].map((_,i)=>santaAnnaTerritoryFront(id,i)?i:-1).filter(i=>i>=0);
  assert.deepEqual(hits,edges[j]);
  const m=santaAnnaTerritoryFront(id,hits[0]);
  assert.equal(hits.filter(i=>santaAnnaTerritoryFront(id,i).owner===i).length,1);
  const [a,c]=[b.rings[0][m.start],b.rings[0][m.end]];
  assert.ok(c[1]<a[1]&&Math.abs(c[0]-a[0])<1.3);
 }
});
test('regular and selected-fine worker preserve walls and transmit identical authored plaster triangles',async()=>{
 const sent=[];
 const saved=globalThis.fetch;
 globalThis.self={postMessage:m=>sent.push(m)};
 globalThis.fetch=async (url)=>String(url).endsWith('.bin')?
  new Response((await import('node:zlib')).gzipSync(JSON.stringify(profiles))):new Response(JSON.stringify({buildings}));
 try {
  await import('../dist/js/territory-building-worker.js');
  const msg=data=>self.onmessage({data});
  await msg({grids:{base:{width:2,height:2,bounds:[2800,-900,3100,-600],unit:1,data:[56,56,56,56]}}});
  await msg({key:'5_-2',url:'https://test.invalid/assets/territory/b/5_-2.json'});
  await msg({key:'fine-test',selected:[['5_-2',ids]]});
  assert.equal(sent.length,2);
  assert.ok(sent.every(m=>m.result),JSON.stringify(sent.map(m=>m.error)));
  const target=new Color('#e1d8be');
  function authored(result,id,j){
   const row=result.rows.find(x=>x.id===id);
   assert.ok(row);
   for(const e of edges[j])assert.match(row.edgeKinds[e],/^s+$/);
   const p=i=>[...result.position.slice(3*i,3*i+3)];
   const tri=[];
   for(let at=row.start;at<row.end;at+=3){
    const ii=[...result.index.slice(at,at+3)];
    if(!ii.every(i=>result.archData[4*i+1]===-4&&Math.abs(result.color[3*i]+result.color[3*i+1]+result.color[3*i+2]-(target.r+target.g+target.b))<1e-6))continue;
    const [a,b,c]=ii.map(p);
    tri.push([a,b,c]);
   }
   assert.ok(tri.length>5);
   assert.ok(tri.some(([a,b,c])=>(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])>1));
   return tri;
  }
  for(const [j,id] of ids.entries())assert.deepEqual(authored(sent[0].result,id,j),authored(sent[1].result,id,j));
 }finally{globalThis.fetch=saved; delete globalThis.self;}
});
