import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {usesAbrilSett,streetGeometry}=await import('../../dist/js/territory-street-surfaces.js');
const tile=JSON.parse(readFileSync(new URL('../../dist/assets/network/3_-1.json',import.meta.url)));
const road=tile.roads.find(x=>x.id==='163568660:1');
test('Abril sett finish only applies to the documented middle stretch',()=>{
 assert.ok(usesAbrilSett(road));
 for(const n of [0,2])assert.equal(usesAbrilSett(tile.roads.find(x=>x.id==='163568660:'+n)),false);
 for(const sign of [{surface:'asphalt'},{bridge:true},{deck:[50,50,50]},{tunnel:true},{width:5},{kind:'service'},
  {points:[[3333.2,-783.6],...road.points.slice(1)]}])assert.equal(usesAbrilSett({...road,...sign}),false);
});
test('existing road and surrounding tile change only the two material-profile coordinates',()=>{
 const height=(x,z)=>52+.006*(x-3000)+.004*(z+700);
 const oldData={...tile,roads:tile.roads.map(r=>r===road?{...r,id:'control-abril'}:r)};
 const original=JSON.stringify(tile);
 const old=streetGeometry(oldData,height),fresh=streetGeometry(tile,height);
 for(const attr of ['position','uv','normal'])assert.deepEqual(old.getAttribute(attr).array,fresh.getAttribute(attr).array);
 assert.deepEqual(old.index.array,fresh.index.array);
 const a=old.getAttribute('streetProfile'),b=fresh.getAttribute('streetProfile');
 const c=streetGeometry({roads:[road]},height).getAttribute('streetProfile');
 assert.equal(a.count,b.count);
 let changed=0;
 for(let i=0;i<a.count;i++){
  assert.equal(a.getZ(i),b.getZ(i));assert.equal(a.getW(i),b.getW(i));
  if(a.getX(i)!==b.getX(i)||a.getY(i)!==b.getY(i)){
   changed++;assert.equal(a.getX(i),0);assert.equal(b.getX(i),4);
   assert.ok(Math.abs(a.getY(i)-4.04)<.00001);assert.equal(b.getY(i),2.5);
  }
 }
 assert.equal(changed,c.count);assert.ok(changed>12);
 assert.equal(JSON.stringify(tile),original);
});
