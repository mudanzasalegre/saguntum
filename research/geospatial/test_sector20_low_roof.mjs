import {readDocument} from '../site-pack/read.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { petresRoofHeight as roof } from '../../dist/js/sagunto-petres-roof-recess.js';

const low='cat-3059402YJ3936A_part1-0';
const corner='cat-3059402YJ3936A_part2-0';
const no5='cat-3059401YJ3936A_part1-0';
const atlas=readDocument(new URL('../../dist/assets/data/cartography.json',import.meta.url));
const sim=readDocument(new URL('../../dist/assets/territory/b/5_-2.json',import.meta.url));

test('only the documented Emili Llopis body gets the conservative low-roof override',()=>{
  assert.equal(roof(low),3.9);
  for(const id of [corner,no5,'cat-3059407YJ3936A_part1-0'])assert.equal(roof(id),undefined);
});

test('the original Atlas and Simulador source records are retained',()=>{
  assert.equal(atlas.buildings.find(b=>b.id===low).surfaceHeightEstimate,7);
  assert.equal(sim.buildings.find(b=>b.id===low).height,7);
  assert.equal(sim.buildings.find(b=>b.id===corner).height,7);
});

test('the existing Petrés and Segart overrides are retained',()=>{
  const existing=['cat-2960401YJ3926B_part1-0','cat-2960401YJ3926B_part22-0','cat-2860603YJ3926B_part11-0'];
  assert.deepEqual(existing.map(roof),[6.6,6.2,5.7]);
});
