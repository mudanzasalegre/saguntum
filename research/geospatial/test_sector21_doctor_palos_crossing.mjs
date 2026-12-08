import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {
 PALOS_CROSSING_PLATFORM,PALOS_CROSSING_BANDS,palosBandOutline,palosCrossingData,
 hasDoctorPalosApproaches,isReplacedPalosCrossing,
}=await import('../../dist/js/sagunto-doctor-palos-crossing.js');
const projectUtm=(x,z)=>({x,z}),height=(x,z)=>47.93+(x-3229)*.012+(z+975)*.007;
const toXY=([e,n])=>[e-730000,4395000-n];
const signed=points=>points.reduce((s,[x,z],i)=>{
 const [a,b]=points[(i+1)%points.length];return s+x*b-z*a;
},0)/2;
const inRing=([x,z],p)=>p.reduce((hit,[ax,az],i)=>{
 const [bx,bz]=p[(i+1)%p.length];
 return ((az>z)!==(bz>z)&&x<ax+(bx-ax)*(z-az)/(bz-az))?!hit:hit;
},false);
const vertices=values=>Array.from({length:values.length/3},(_,i)=>values.slice(i*3,i*3+3));
const areaFromTriangles=values=>{
 const pts=vertices(values);
 return pts.reduce((area,p,i)=>i%3===0?area+Math.abs(signed([p,pts[i+1],pts[i+2]].map(([x,y,z])=>[x,z]))):area,0);
};
test('benifairó correction covers the recorded asymmetric asphalt, not the full avenue',()=>{
 const area=PALOS_CROSSING_PLATFORM.map(toXY);
 assert.ok(Math.abs(Math.abs(signed(area))-373.415)<.001);
 const data=palosCrossingData({projectUtm,physicalGrade:height});
 assert.ok(data.positions.length>1000);
 assert.ok(Math.abs(Math.abs(signed(area))-areaFromTriangles(data.positions))<.001);
 assert.equal(data.uv.length,data.positions.length/3*2);
 assert.equal(data.colors.length,data.positions.length/3*4);
 const scene=vertices(data.positions);
 for(const [x,y,z] of scene)assert.ok(Math.abs(y-height(x,z))<1e-8);
 assert.ok(data.colors.some((a,i)=>i%4===3&&a===0));
 assert.ok(data.colors.some((a,i)=>i%4===3&&a===1));
 assert.equal(inRing(toXY([733222.30,4395967.79]),area),false,'perpendicular crossing is not asphalt patch');
 assert.equal(inRing(toXY([733184.5,4395975.5]),area),false,'next western crosswalk is separate');
});
test('all observed crossing strokes lie entirely over support and remain 14 mm above it',()=>{
 const area=PALOS_CROSSING_PLATFORM.map(toXY);
 assert.equal(PALOS_CROSSING_BANDS.length,10);
 assert.equal(PALOS_CROSSING_BANDS.filter(b=>b[3]===.42).length,1);
 let a=0;
 for(const band of PALOS_CROSSING_BANDS){
  const ring=palosBandOutline(band).map(toXY);
  assert.ok(ring.every(p=>inRing(p,area)),JSON.stringify(ring));
  a+=Math.abs(signed(ring));
 }
 const data=palosCrossingData({projectUtm,physicalGrade:height});
 assert.ok(Math.abs(a-areaFromTriangles(data.inks))<.001);
 assert.ok(data.inkColors.includes(.42));
 assert.equal(data.inkColors.length,data.inks.length);
 for(const [x,y,z] of vertices(data.inks))assert.ok(Math.abs(y-height(x,z)-.014)<1e-8);
 assert.equal(palosCrossingData({projectUtm,physicalGrade:height,inside:x=>x>3225}),null);
 assert.equal(palosCrossingData({projectUtm,physicalGrade:()=>Infinity}),null);
});
test('replacement preserves the separate crossing, route metadata and changed inputs',()=>{
 const data=JSON.parse(readFileSync(new URL('../../dist/assets/network/3_-1.json',import.meta.url)));
 const old=data.objects.find(o=>o.id===13656764176), side=data.objects.find(o=>o.id===13656764177);
 assert.equal(hasDoctorPalosApproaches(data,'3_-1'),true);
 assert.equal(hasDoctorPalosApproaches(data,'4_-1'),false);
 assert.equal(isReplacedPalosCrossing(old),true);
 assert.equal(isReplacedPalosCrossing(side),false);
 assert.equal(isReplacedPalosCrossing({...old,x:old.x+.1}),false);
 const parked={...data,roads:data.roads.filter(r=>r.id!=='78286154:6')};
 assert.equal(hasDoctorPalosApproaches(parked,'3_-1'),false);
 assert.equal(hasDoctorPalosApproaches({...data,objects:data.objects.filter(o=>o!==old)},'3_-1'),false);
});
