import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {
 BENIFAIRO_PAINT_SUPPORT,BENIFAIRO_BANDS,benifairoBandOutline,benifairoCrossingData,
 hasBenifairoApproach,isReplacedBenifairoCrossing,
}=await import('../../dist/js/sagunto-benifairo-crossing.js');
const {PALOS_CROSSING_PLATFORM,isReplacedPalosCrossing}=await import('../../dist/js/sagunto-doctor-palos-crossing.js');
const projectUtm=(x,z)=>({x,z}),physicalGrade=(x,z)=>48+(x-3222)*.012+(z+968)*.006;
const ring=BENIFAIRO_PAINT_SUPPORT;
const contains=([x,z])=>ring.reduce((hit,[ax,az],i)=>{
 const [bx,bz]=ring[(i+1)%ring.length];
 return ((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))?!hit:hit;
},false);
test('separate crossing fits its support, with five independent traces',()=>{
 assert.equal(BENIFAIRO_BANDS.length,5);
 const slice=(p,e)=>p.flatMap(([e0,n0],i)=>{
  const [e1,n1]=p[(i+1)%p.length];
  if(e<Math.min(e0,e1)||e>Math.max(e0,e1))return [];
  return e0===e1?[n0,n1]:[n0+(n1-n0)*(e-e0)/(e1-e0)];
 });
 const e0=Math.min(...ring.map(([e])=>e)),e1=Math.max(...ring.map(([e])=>e));
 const cuts=[...ring,...PALOS_CROSSING_PLATFORM].map(([e])=>e).filter(e=>e>=e0&&e<=e1);
 for(const e of cuts)assert.ok(Math.min(...slice(PALOS_CROSSING_PLATFORM,e))-Math.max(...slice(ring,e))>.18);
 assert.ok(ring.every(([e,n])=>e>=733218.5&&e<=733223.75&&n>=4395965.4&&n<=4395970.75));
 const corners=BENIFAIRO_BANDS.flatMap(benifairoBandOutline);
 for(const p of corners)assert.ok(contains(p),p);
 assert.ok(Math.max(...corners.map(p=>p[1]))<4395970.55);
 const data=benifairoCrossingData({projectUtm,physicalGrade});
 assert.ok(data.positions.length>100);
 assert.ok(data.inks.length>100);
 assert.equal(data.inkColors.length,data.inks.length);
 for(let i=0;i<data.inks.length;i+=3){
  const [x,y,z]=data.inks.slice(i,i+3);
  assert.ok(Math.abs(y-physicalGrade(x,z)-.014)<1e-8);
 }
 assert.equal(benifairoCrossingData({projectUtm,physicalGrade:()=>Infinity}),null);
 assert.equal(benifairoCrossingData({projectUtm,physicalGrade,inside:x=>x>3222}),null);
});
test('only the separate original marker is replaced on the exact active tile',()=>{
 const raw=JSON.parse(readFileSync(new URL('../../dist/assets/network/3_-1.json',import.meta.url)));
 const side=raw.objects.find(isReplacedBenifairoCrossing),main=raw.objects.find(isReplacedPalosCrossing);
 assert.ok(side&&main);
 assert.equal(hasBenifairoApproach(raw,'3_-1'),true);
 assert.equal(hasBenifairoApproach(raw,'4_-1'),false);
 assert.equal(isReplacedPalosCrossing(side),false);
 assert.equal(isReplacedBenifairoCrossing(main),false);
 assert.equal(isReplacedBenifairoCrossing({...side,heading:side.heading+.01}),false);
 assert.equal(hasBenifairoApproach({...raw,roads:raw.roads.filter(r=>r.id!=='162952062:0')},'3_-1'),false);
});
