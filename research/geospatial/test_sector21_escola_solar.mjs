import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ESCOLA_SOLAR_PART,emitEscolaSolar,isEscolaSharedEdge} from '../../dist/js/sagunto-escola-solar.js';
import {insideRing} from '../../dist/js/territory-coordinates.js';

const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const part=tile.buildings.find(b=>b.id===ESCOLA_SOLAR_PART);
const emitAt=overrides=>{
 const output=[];
 const result=emitEscolaSolar({
  id:part.id,deckAt:()=>80,contains:(x,z)=>insideRing(x,z,part.rings[0]),
  emit:(points,tint)=>output.push({points,tint}),...overrides
 });
 return {result,output};
};

test('solar footprint stays wholly on the eastern cadastral rooftop',()=>{
 const {result,output}=emitAt();assert.ok(result);assert.equal(output.length,3);
 const points=output.flatMap(o=>o.points);
 for(const [x,y,z] of points){
  assert.ok(insideRing(x,z,part.rings[0]));
  assert.ok(y>80&&y<80.06);
 }
 const ring=output[0].points;
 const area=Math.abs(ring.reduce((sum,[x,,z],i)=>{
  const [u,,v]=ring[(i+1)%ring.length];return sum+x*v-z*u;
 },0))*.5;
 assert.ok(Math.abs(area-16.181)<.001);
});

test('wrong building, failed containment or a sloping deck emit nothing',()=>{
 for(const bad of [{id:part.id.replace('part2','part1')},{contains:()=>false},{deckAt:()=>NaN},{deckAt:x=>80+x*.03}]){
  assert.deepEqual(emitAt(bad),{result:false,output:[]});
 }
});

test('Atlas exception applies to the measured 0.008 m² edge crossing only',()=>{
 const geo=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
 const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
 const outline=id=>geo.buildings.find(b=>b.id===id).coordinates.slice(0,-1).map(ll=>project(...ll));
 const part=outline(ESCOLA_SOLAR_PART),neighbor=outline('cat-3457912YJ3935G_part1-0');
 assert.equal(isEscolaSharedEdge(ESCOLA_SOLAR_PART,part,neighbor,project),true);
 assert.equal(isEscolaSharedEdge('other',part,neighbor,project),false);
 assert.equal(isEscolaSharedEdge(ESCOLA_SOLAR_PART,part.slice(1),neighbor,project),false);
 assert.equal(isEscolaSharedEdge(ESCOLA_SOLAR_PART,part,neighbor.map((p,i)=>({...p,z:p.z+(i===0?.01:0)})),project),false);
});
