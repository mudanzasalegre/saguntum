import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {THEATRE_REAR_ROAD,theatreRearRoadControl,theatreRearRoadCoverage}
  from '../../dist/js/theatre-rear-road.js';

const url=process.argv[2]??new URL('../../dist/assets/data/cartography.json',import.meta.url);
const data=JSON.parse(readFileSync(url,'utf8'));
const road=data.roads.find(r=>String(r.osmId??r.id)===THEATRE_REAR_ROAD);
assert.equal(road.kind,'service');
const k=111320*Math.cos(39.679*Math.PI/180);
const project=(lon,lat)=>({x:(lon+.27795671425)*k,z:(39.67686986465-lat)*111320});
const check=theatreRearRoadCoverage(project);
const line=road.coordinates.map(c=>project(...c));
const ranges=theatreRearRoadControl.map(p=>road.coordinates.findIndex(c=>c[0]===p[0]&&c[1]===p[1]));
assert.deepEqual(ranges,[12,11,10,9,8,7,6]);
let inside=0,outside=0,length=0;
for(let i=1;i<line.length;i++){
 const a=line[i-1],b=line[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
 const known=i>=7&&i<=12;
 if(known)length+=l;
 for(let j=1;j<=6;j++){
  const t=(j-.5)/6,x=a.x+dx*t,z=a.z+dz*t;
  assert.equal(check(road,x,z),known,`road segment ${i} substep ${j}`);
  if(known){
   inside++;
   assert(!check({...road,id:'fake',osmId:'fake'},x,z),`guard for other OSM ways`);
   assert(!check({...road,kind:'pedestrian'},x,z),`do not recolour pedestrian plaza`);
   assert(!check({...road,bridge:'yes'},x,z),`do not recolour a bridge`);
   assert(!check({...road,tunnel:'yes'},x,z),`do not recolour a tunnel`);
   assert(!check(road,x-.8*dz/l,z+.8*dx/l),`do not treat the edge as another centre line`);
  }else outside++;
 }
}
assert(length>70&&length<77);
process.stdout.write(JSON.stringify({pass:true,sourceWay:THEATRE_REAR_ROAD,inside,outside,coveredCentrelineM:+length.toFixed(2),noGroundEdits:true})+'\n');
