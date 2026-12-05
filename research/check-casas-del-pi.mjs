import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {project,insideRing} from '../dist/js/territory-coordinates.js';
import {piVisualFootprint,creuPavement} from '../dist/js/sagunto-casas-del-pi.js';

const atlas=JSON.parse(readFileSync(new URL('../dist/assets/data/cartography.json',import.meta.url)));
test('only the supplemental OSM volume is trimmed; the source and parcel roofs stay intact',()=>{
 const source=atlas.buildings.find(b=>b.id==='1425386115');
 const parts=atlas.buildings.filter(b=>b.id.startsWith('cat-3159901YJ3935G'));
 const raw=JSON.stringify(source),res=piVisualFootprint(source);
 assert.notEqual(source,res);assert.equal(JSON.stringify(source),raw);
 assert.ok(parts.length>=2&&parts.every(b=>piVisualFootprint(b)===b));
 const ring=b=>b.coordinates.map(c=>{const p=project(...c);return [p.x,p.z];});
 const area=p=>Math.abs(p.reduce((a,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return a+x*v-u*z},0))*.5;
 const cut=ring(res),original=ring(source);
 assert.ok(Math.abs(area(cut)-7.88)<.035);
 assert.ok(Math.abs(area(original)-94.78)<.07);
 for(let x=3017;x<3034;x+=.12)for(let z=-756;z<-744;z+=.12){
  if(insideRing(x,z,cut))assert.ok(insideRing(x,z,original)&&parts.every(b=>!insideRing(x,z,ring(b))));
 }
 const sim=JSON.parse(readFileSync(new URL('../dist/assets/territory/b/6_-2.json',import.meta.url)));
 assert.ok(!sim.buildings.some(b=>b.id===source.id));
 assert.ok(parts.every(a=>sim.buildings.some(b=>b.id===a.id)));
});
test('Creu change applies to the photographed street portion only',()=>{
 assert.ok(atlas.roads.some(r=>r.id==='163061719'));
 assert.equal(creuPavement({id:'way/163061719:1'},39.6805),true);
 assert.equal(creuPavement({id:'163061719'},39.68087),false);
 assert.equal(creuPavement({id:'163061719'},39.68011),false);
 assert.equal(creuPavement({id:'78286155'},39.6805),false);
});
