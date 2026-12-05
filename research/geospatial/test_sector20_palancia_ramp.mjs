import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {PALANCIA_RAMP_CONTACT,palanciaRampWeight,drapePalanciaRamp,palePalanciaRamp} from '../../dist/js/sagunto-palancia-ramp.js';

const {x,z,radius,fade}=PALANCIA_RAMP_CONTACT;
const ref={x,z};
const id='1504176715';
test('the fade only applies to the mapped toe, not the bridge or the path below',()=>{
 assert.equal(palanciaRampWeight({id:'way/'+id+':0'},x,z,ref),1);
 assert.equal(palanciaRampWeight({osm:1504176715},x+radius-fade/2,z,ref),.5);
 assert.equal(palanciaRampWeight({id},x+radius,z,ref),0);
 for(const other of ['1422472081','87554149','1093754832','1193642485']){
  assert.equal(palanciaRampWeight({id:other},x,z,ref),0);
 }
});
test('contact lifts buried triangles and never lowers existing grade',()=>{
 const received=[];
 const tri=[[x-1,2.4,z],[x,2.35,z+1],[x+1,2.03,z]];
 drapePalanciaRamp(tri,()=>2.10,()=>1,(...points)=>received.push(points));
 const pts=received.flat();
 assert.ok(pts.length>0&&pts.every(([,y])=>y>=2.16999));
 assert.ok(pts.some(([,y])=>y===2.4));
 assert.ok(pts.every(([a,,b])=>a>=x-1&&a<=x+1&&b>=z&&b<=z+1));
});
test('the neutral mineral colour does not change a route or any other surface',()=>{
 const data=JSON.parse(readFileSync(new URL('../../dist/assets/network/2_-2.json',import.meta.url)));
 const ramp=data.roads.find(r=>r.id===id+':0');
 assert.equal(ramp.width,3.2);
 assert.equal(ramp.car,false);
 assert.equal(ramp.foot,false);
 assert.deepEqual(data.roads.filter(palePalanciaRamp).map(r=>r.id),[id+':0']);
 for(const extra of [{kind:'footway'},{offset:2},{deck:[1,2]},{bridge:true},{id:id+':1'}])
  assert.equal(palePalanciaRamp({...ramp,...extra}),false);
});
