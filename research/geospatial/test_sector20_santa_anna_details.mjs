import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emitSantaAnnaFront} from '../../dist/js/sagunto-santa-anna.js';

test('dated stone and separate plaque stay on the church side of Santa Anna',()=>{
 const a={x:0,z:10.2},b={x:0,z:0};
 function get(kind,a,b,sign){
  const polys=[];
  emitSantaAnnaFront({kind,a,b,sign,roofY:64,groundAt:()=>55,emit:(v,c)=>polys.push({v,c})});
  return polys;
 }
 const pts=get('church',a,b,-1);
 assert.deepEqual(pts,get('church',b,a,1));
 const marks=pts.filter(o=>o.c==='#8f795f'),plaque=pts.filter(o=>o.c==='#625f55');
 assert.equal(marks.length,14);
 assert.equal(plaque.length,1);
 assert.ok(marks.every(o=>o.v.every(([x,y,z])=>x>.22&&x<.23&&y>57&&y<58&&z>4.4&&z<5.2)));
 assert.ok(plaque[0].v.every(([x,y,z])=>x>.07&&x<.09&&z>2.95&&z<3.3));
 assert.ok(!get('wing',a,b,-1).some(o=>['#8f795f','#625f55'].includes(o.c)));
});
