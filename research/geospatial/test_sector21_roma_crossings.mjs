import {readDocument} from '../site-pack/read.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';

import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {
 ROMA_CROSSINGS,romaBandOutline,romaCrossingData,romaCrossingObject,
 romaAtlasCrossings,romaTerritoryCrossings
}=await import('../../dist/js/sagunto-sector21-roma-crossings.js');

const read=p=>readDocument(new URL('../../dist/assets/'+p,import.meta.url));
const tile=read('network/3_-1.json'), city=read('data/cartography.json');
const projectUtm=(x,z)=>({x,z}),height=(x,z)=>48.03+(x-3095)*.004+(z+978)*.009;
const xy=([E,N])=>[E-730000,4395000-N];
const area=p=>Math.abs(p.reduce((a,[x,z],i)=>{
 const [u,v]=p[(i+1)%p.length]; return a+(x-p[0][0])*(v-p[0][1])-(u-p[0][0])*(z-p[0][1]);
},0))*.5;
const contains=(p,[x,z])=>p.reduce((hit,[ax,az],i)=>{
 const [bx,bz]=p[(i+1)%p.length];
 return ((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))?!hit:hit;
},false);
const pts=f=>Array.from({length:f.length/3},(_,i)=>f.slice(i*3,i*3+3));
const faces=f=>pts(f).reduce((a,p,i,r)=>i%3===0?a+area([p,r[i+1],r[i+2]].map(([x,,z])=>[x,z])):a,0);

test('Only the surveyed portions match the exact native roads and objects',()=>{
 assert.deepEqual(romaTerritoryCrossings(tile,'3_-1'),ROMA_CROSSINGS);
 assert.deepEqual(romaAtlasCrossings(city),ROMA_CROSSINGS);
 assert.deepEqual(romaTerritoryCrossings(tile,'3_-2'),[]);
 assert.deepEqual(romaAtlasCrossings({...city,title:'site'}),[]);
 assert.deepEqual(romaTerritoryCrossings({...tile,roads:tile.roads.filter(r=>r.id!=='1225784055:1')},'3_-1'),[ROMA_CROSSINGS[0],ROMA_CROSSINGS[2]]);
 assert.deepEqual(romaTerritoryCrossings({...tile,roads:tile.roads.filter(r=>r.id!=='162952052:0')},'3_-1'),ROMA_CROSSINGS.slice(0,2));
 assert.deepEqual(romaAtlasCrossings({...city,roads:city.roads.filter(r=>r.id!=='162952052')}),ROMA_CROSSINGS.slice(0,2));
 for(const x of ROMA_CROSSINGS){
   const id=x.id;
   const o=tile.objects.find(v=>v.id===id);
   assert.ok(romaCrossingObject(o,x));
   assert.ok(!romaCrossingObject({...o,z:o.z+.1},x));
   for(const own of [13656764164,13656764165,13656764176,13656764177]){
     assert.ok(!romaCrossingObject(tile.objects.find(v=>v.id===own),x));
   }
 }
});
test('Three crossing patterns plus the separate transverse mark conform without crossing curbs or each other',()=>{
 assert.deepEqual(ROMA_CROSSINGS.map(x=>x.bands.length),[5,3,5]);
 assert.ok(!ROMA_CROSSINGS[0].transverse&&!ROMA_CROSSINGS[1].transverse);
 for(const x of ROMA_CROSSINGS){
  const ring=x.border.map(xy);
  const a=area(ring);
  assert.ok(a>12&&a<(x.key==='sur'?36:27));
  const f=romaCrossingData({section:x,projectUtm,physicalGrade:height});
  assert.ok(f);
  assert.ok(Math.abs(faces(f.positions)-a)<1e-5);
  const ink=[...x.bands,...(x.transverse?[x.transverse]:[])].map(b=>romaBandOutline(b).map(xy));
  assert.ok(ink.flat().every(p=>contains(ring,p)));
  for(const [i,p] of ink.entries())for(const [j,q] of ink.entries())if(i!==j)
   assert.ok(!p.some(v=>contains(q,v)));
  const sum=ink.reduce((a,p)=>a+area(p),0);
  assert.ok(Math.abs(faces(f.inks)-sum)<1e-5);
  assert.ok(f.colors.some((v,i)=>i%4===3&&v>.999));
  assert.ok(f.colors.some((v,i)=>i%4===3&&v<.001));
  for(const [x,y,z] of pts(f.positions))assert.ok(Math.abs(y-height(x,z))<1e-9);
  for(const [x,y,z] of pts(f.inks))assert.ok(Math.abs(y-height(x,z)-.014)<1e-9);
  assert.equal(romaCrossingData({section:x,projectUtm,physicalGrade:()=>NaN}),null);
  assert.equal(romaCrossingData({section:x,projectUtm,physicalGrade:height,inside:()=>false}),null);
 }
 const rings=ROMA_CROSSINGS.map(r=>r.border.map(xy));
 for(const a of rings)for(const b of rings)if(a!==b)assert.ok(a.every(p=>!contains(b,p)));
});
