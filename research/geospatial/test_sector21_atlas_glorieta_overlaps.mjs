import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {atlasGlorietaBuildings,reviewedGlorietaDuplicate} from '../../dist/js/atlas-glorieta-overlaps.js';

const json=path=>JSON.parse(readFileSync(new URL(path,import.meta.url)));
const original=json('../../dist/assets/data/glorieta-buildings.json');
const surrounds=json('../../dist/assets/territory/glorieta-surroundings.json');
const id='1069373969',cat='3560724YJ3936S';
const p1='cat-'+cat+'_part1-0',p2='cat-'+cat+'_part2-0';

test('Atlas drops only the reviewed duplicate and keeps the Catastro frontage and masks',()=>{
 const source=structuredClone(original), output=atlasGlorietaBuildings(source);
 assert.deepEqual(source,original);
 assert.equal(reviewedGlorietaDuplicate(source),id);
 assert.deepEqual(output.buildings,source.buildings.filter(b=>b.id!==id));
 assert.equal(output.buildings.filter(b=>b.id===p1||b.id===p2).length,2);
 assert.deepEqual(output.frontages[cat],source.frontages[cat]);
 assert.equal(output.frontages[id],undefined);
 assert.equal(output.protectedFootprints,source.protectedFootprints);
 assert.equal(output.excludedBuildingIds,source.excludedBuildingIds);
 assert.ok(output.excludedBuildingIds.includes(id));
 assert.equal(output.roofPhoto,source.roofPhoto);
});

test('Atlas keeps all active records if a reviewed ring, frontage or portal changes',()=>{
 for(const change of [
  d=>{d.buildings.find(b=>b.id===p1).coordinates[0][0]+=.000001;},
  d=>{d.frontages[cat][0].a[0]+=.04;},
  d=>{d.portals.push({ref:cat,number:'control'});},
  d=>{d.buildings.find(b=>b.id===p2).levels=7;},
  d=>{d.frontages.extra=[structuredClone(d.frontages[id][0])];},
 ]){
  const source=structuredClone(original);change(source);
  assert.equal(reviewedGlorietaDuplicate(source),null);
  assert.equal(atlasGlorietaBuildings(source),source);
 }
});

test('Simulador retains the source OSM frontage because its native layout omits both cadastral shells',()=>{
 assert.deepEqual(surrounds.frontageCorrections[p1],[]);
 assert.deepEqual(surrounds.frontageCorrections[p2],[]);
 assert.equal(Object.hasOwn(surrounds.frontageCorrections,id),false);
 assert.equal(original.buildings.filter(b=>b.id===id).length,1);
 assert.equal(original.frontages[id][0].part,id);
});
