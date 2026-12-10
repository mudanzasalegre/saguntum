import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sangNovaRoof} from '../../dist/js/sagunto-sector21-sang-nova-roof.js';
import {roofFabric} from '../../dist/js/territory-building-roof.js';
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';

const part='cat-3657301YJ3935H_part2-0', mask='cat-3657304YJ3935N_part1-0';
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/territory/b/6_-2.json',import.meta.url)));
const city=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url)));
const get=id=>city.buildings.find(b=>b.id===id).coordinates.slice(0,-1);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
test('Sang Nova retains just the precisely located small rear body and its historical elevation guard',()=>{
 const points=tile.buildings.find(b=>b.id===part).rings[0];
 const [xs,zs]=[0,1].map(i=>points.map(p=>p[i]));
 const [x,z]=[xs,zs].map(a=>(Math.min(...a)+Math.max(...a))/2);
 assert.equal(sangNovaRoof(part,x,z,62.6),73.15);
 assert.equal(sangNovaRoof(part,x+.8,z,62.6),null);
 assert.equal(sangNovaRoof(part,x,z,65.2),null);
 assert.equal(sangNovaRoof(part,x,z,NaN),null);
 assert.equal(sangNovaRoof('cat-3657301YJ3935H_part1-0',x,z,62.6),null);
 assert.equal(sangNovaRoof('cat-3657301YJ3935H_part3-0',x,z,62.6),null);
 const translated=(u,v)=>({x:u-3450,z:v+550});
 assert.equal(sangNovaRoof(part,x-3450,z+550,62.6,translated),73.15);
});
test('The small roof can pass only the recorded exact mask, not a neighboring roof',()=>{
 const a=get(part).map(p=>project(...p)),b=get(mask).map(p=>project(...p));
 const displaced=(ring)=>ring.map((p,i)=>({...p,x:p.x+(i===0?.025:0)}));
 assert.equal(isSector21MeasuredContact(part,a,b,project),true);
 assert.equal(isSector21MeasuredContact(part,a,displaced(b),project),false);
 assert.equal(isSector21MeasuredContact(part,displaced(a),b,project),false);
 assert.equal(isSector21MeasuredContact(part,a,get('cat-3657304YJ3935N_part2-0').map(p=>project(...p)),project),false);
 assert.equal(isSector21MeasuredContact('cat-3657301YJ3935H_part1-0',a,b,project),false);
});
test('The calibrated deck has no invented rim; existing generic decks keep their original inset',()=>{
 const rings=[[[0,0],[0,2],[4,2],[4,0]]],hits=[];
 const input={rings,roof:73.15,height:12,groundHigh:62.6,style:{family:0},lid:{r:.5,g:.5},
  face:(_positions,ys)=>hits.push(...ys)};
 const stock=roofFabric(input);
 assert.equal(stock.rim,true);
 assert.ok(Math.abs(stock.deck-72.81)<1e-8);
 assert.ok(hits.every(x=>Math.abs(x-72.81)<1e-8));
 hits.length=0;
 const known=roofFabric({...input,allowRim:false});
 assert.equal(known.rim,false);
 assert.equal(known.deck,73.15);
 assert.ok(hits.length&&hits.every(x=>x===73.15));
});
