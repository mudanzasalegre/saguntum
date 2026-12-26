// Compare identical sectors with the same measured decks. Only small rooftop
// fittings differ between the two runs. Timings are local CPU build times.
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {world,h,sectorData} from './inventario.mjs';
import {js,pack,data,record} from './comun.mjs';
const active=!process.argv.includes('--sin-equipos');
const {prepareCiudad}=await js('ciudad-cubiertas');
const {buildBuildingBatch}=await js('territory-building-geometry');
const staged=active?data:{...data,fittings:undefined};
globalThis.fetch=async url=>{
  assert.equal(String(url),pack.href);
  return new Response(gzipSync(JSON.stringify(staged)));
};
assert(await prepareCiudad());
const result=[];
for(const {id:sector} of world.sectors){
  const {buildings,fabric}=sectorData(sector);
  if(!buildings.some(b=>data.fittings[b.id]))continue;
  for(const fine of [false,true]){
    const times=[];
    let batch;
    for(let i=0;i<16;i++){
      const before=performance.now();
      batch=buildBuildingBatch(buildings,fabric,h,{fine});
      const ms=performance.now()-before;
      if(i>=3)times.push(ms);
    }
    const bytes=Object.values(batch).reduce((s,k)=>s+(ArrayBuffer.isView(k)?k.byteLength:0),0);
    const triangles=batch.index.length/3;
    times.sort((a,b)=>a-b);
    result.push({active,sector,parts:batch.rows.length,fine,triangles,bytes,median:+times[6].toFixed(2),p90:+times[11].toFixed(2)});
  }
}
console.table(result);
record('coste-equipos-'+(active?'con':'sin')+'.json',result);
