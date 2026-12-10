import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {santRamonRearRoof,SANT_RAMON_REAR_PART as part} from '../../dist/js/sagunto-sector21-sant-ramon-roof.js';
import {roofFabric} from '../../dist/js/territory-building-roof.js';
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';

const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const city=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
const rings=tile.buildings.find(b=>b.id===part).rings;
const heights=[70.0214991,70.0292071,70.9287891,70.9410571];
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} vs. ${b}`);

test('Sant Ramon uses the historical plane at every vertex of only the surveyed roof',()=>{
 const exact=santRamonRearRoof(part,rings,67.48);
 assert.ok(exact);
 close(exact.peak,Math.max(...heights));
 rings[0].forEach((v,i)=>close(exact.at(v),heights[i]));
 assert.ok(santRamonRearRoof(part,[rings[0].toReversed()],67.48));
 assert.equal(santRamonRearRoof(part,rings,70),null);
 assert.equal(santRamonRearRoof(part,rings,NaN),null);
 assert.equal(santRamonRearRoof(part,[rings[0].map(([x,z])=>[x+1,z])],67.48),null);
 assert.equal(santRamonRearRoof(part,[...rings,rings[0]],67.48),null);
 assert.equal(santRamonRearRoof('cat-3258719YJ3935G_part3-0',rings,67.48),null);
 const shifted=rings[0].map(([x,z])=>[x-3200,z+620]);
 const local=santRamonRearRoof(part,[shifted],67.48,(x,z)=>({x:x+3200,z:z-620}));
 shifted.forEach((v,i)=>close(local.at(v),heights[i]));
});

test('The Sant Ramon mask exception preserves both exact outlines',()=>{
 const project=(lon,lat)=>({x:(lon+.278)*85670,z:(39.679-lat)*111320});
 const outline=id=>city.buildings.find(b=>b.id===id).coordinates.slice(0,-1).map(ll=>project(...ll));
 const a=outline(part),b=outline('cat-3258723YJ3935G_part2-0');
 assert.equal(isSector21MeasuredContact(part,a,b,project),true);
 assert.equal(isSector21MeasuredContact(part,a,b.toReversed(),project),true);
 assert.equal(isSector21MeasuredContact(part,a,b.map((v,i)=>i===1?{...v,z:v.z+.02}:v),project),false);
 assert.equal(isSector21MeasuredContact(part,a,outline('cat-3258723YJ3935G_part3-0'),project),false);
});

test('Absolute roof triangles and walls share the same plane, with no artificial ridge or rim',()=>{
 const model=santRamonRearRoof(part,rings,67.48),out=[];
 const cover=roofFabric({rings,profile:null,roof:model.peak,height:6.1,groundHigh:67.48,rect:null,
   style:{family:0},lid:{r:.5,g:.5},absolutePlane:model.at,face:(outline,ys,surface)=>out.push({outline,ys,surface})});
 assert.equal(cover.rim,false);
 assert.equal(cover.crest,null);
 assert.equal(out.length,2);
 for(const {outline,ys,surface} of out){
   assert.equal(surface,4);
   outline.forEach((v,i)=>close(ys[i],cover.at(v)));
 }
 assert.ok(cover.at(rings[0][0])+0.9<cover.at(rings[0][3]));
});
