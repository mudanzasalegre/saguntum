import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const [rawDist,packedDist]=process.argv.slice(2);
const root=path.resolve(rawDist||'dist','assets/territory'),fixture=path.resolve(packedDist||'dist');
const {fetchTerritoryHeightBytes:load}=await import(pathToFileURL(path.resolve(fixture,'js/territory-height-transport.js')));
const canonical=JSON.parse(await readFile(path.resolve(root,'world.json'),'utf8'));
const world=JSON.parse(await readFile(path.resolve(fixture,'assets/territory/world.json'),'utf8'));
const stripped=structuredClone(world);
for(const grid of [stripped.terrain,stripped.terrain.detail])delete grid.heightTransport;
for(const grid of [canonical.terrain,canonical.terrain.detail])delete grid.heightTransport;
assert.deepEqual(stripped,canonical);
const terrain=world.terrain;
for (const grid of [terrain,terrain.detail]){
  const raw=await readFile(path.resolve(root,grid.heights)),filename=grid.heights.replace('.bin','-row-delta-'+grid.heightTransport.rawSha256.slice(0,16)+'.gz');
  const compressed=await readFile(path.resolve(fixture,'assets/territory',filename));
  const decoded=gunzipSync(compressed),expected=Buffer.from(raw);
  assert.notDeepEqual(decoded,raw);
  for (const [mode,opts] of [
    ['gzip',{}], ['HTTP decoded',{}], ['corrupt delta',{}], ['precompressed incorrect model',{}],
    ['wrong byteLength',{}], ['HTTP 404',{}], ['API missing',{inflate:null}],
    ['no integrity API',{subtle:null}], ['bad grid',{}], ['unknown raw',{}], ['old world',{}], ['bad transport version',{}], ['bad stamp',{}]
  ]){
    const req=[];
    const state={...grid};
    if(mode==='bad grid')state.width=0;
    if(mode==='unknown raw')state.heights='other.bin';
    if(mode==='old world')delete state.heightTransport;
    if(mode==='bad transport version')state.heightTransport={...state.heightTransport,format:'unknown'};
    if(mode==='bad stamp')state.heightTransport={...state.heightTransport,rawSha256:'unversioned'};
    const actual=await load(state,async n=>{
      req.push(n);
      const get=x=>Uint8Array.from(x).buffer;
      if(n===grid.heights||n==='other.bin')return get(raw);
      assert.equal(n,filename);
      if(mode==='HTTP 404')throw Error('fixture absent');
      if(mode==='wrong byteLength')return get(decoded.subarray(0,decoded.length-4));
      if(mode==='corrupt delta'){const bad=Uint8Array.from(decoded);bad[54]^=128;return bad.buffer;}
      if(mode==='precompressed incorrect model')return get(raw);
      if(mode==='HTTP decoded')return get(decoded);
      return get(compressed);
    },opts);
    assert.deepEqual(Buffer.from(actual),expected,mode);
    assert.deepEqual(req,['gzip','HTTP decoded'].includes(mode)?[filename]:['API missing','no integrity API','bad grid','unknown raw','old world','bad transport version','bad stamp'].includes(mode)?[mode==='unknown raw'?'other.bin':grid.heights]:[filename,grid.heights],mode);
    console.log(grid.heights,mode,'byte exact');
  }
}
