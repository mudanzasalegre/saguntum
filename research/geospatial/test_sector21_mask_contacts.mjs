import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isSector21MeasuredContact} from '../../dist/js/sagunto-sector21-mask-contacts.js';
const buildings=JSON.parse(readFileSync(new URL('../../dist/assets/data/cartography.json',import.meta.url))).buildings;
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const get=id=>buildings.find(b=>b.id===id).coordinates.slice(0,-1).map(ll=>project(...ll));
for(const [part,mask] of [
 ['cat-3458208YJ3935G_part3-0','cat-3458211YJ3935G_part2-0'],
 ['cat-3461608YJ3936A_part2-0','cat-3461607YJ3936A_part2-0'],
 ['cat-3458208YJ3935G_part2-0','cat-3458219YJ3935G_part2-0'],
 ['cat-3458209YJ3935G_part1-0','cat-3458211YJ3935G_part1-0'],
 ['cat-3458209YJ3935G_part2-0','cat-3458211YJ3935G_part1-0'],
 ['cat-3560722YJ3935H_part1-0','cat-3560703YJ3936B_part1-0'],
 ['cat-3560722YJ3935H_part2-0','cat-3560703YJ3936B_part1-0']
]){
 test(part+' accepts only the recorded contact pair',()=>{
  const a=get(part),b=get(mask),shift=(points)=>points.map((p,i)=>({...p,x:p.x+(i===0?.01:0)}));
  assert.equal(isSector21MeasuredContact(part,a,b,project),true);
  assert.equal(isSector21MeasuredContact(part,a,[...b,b[0]],project),true);
  assert.equal(isSector21MeasuredContact(part,a,[b[1],b[0],...b.slice(2)],project),false);
  assert.equal(isSector21MeasuredContact(part,shift(a),b,project),false);
  assert.equal(isSector21MeasuredContact(part,a,shift(b),project),false);
  assert.equal(isSector21MeasuredContact('other',a,b,project),false);
  assert.equal(isSector21MeasuredContact(part,a,b.slice(1),project),false);
 });
}
