import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arrangeDecks,frontageSpans,plazaDuplicates} from '../dist/js/glorieta-terraces.js';
import {roofCourse} from '../dist/js/roof-finish.js';

const source=JSON.parse(readFileSync(new URL('../dist/assets/data/glorieta-buildings.json',import.meta.url)));
const project=([lon,lat])=>[(lon+.278)*111320*Math.cos(39.679*Math.PI/180),(39.679-lat)*111320];
const base=39,site=arrangeDecks(source,project,()=>base);

test('one visible envelope per surveyed lot with the original entrance and roof levels',()=>{
 assert.equal(site.omitted.size,4);
 for(const [osm,parts] of site.omitted){
  assert(!site.records.has(osm));
  for(const id of parts)assert(site.records.has(id));
 }
 const id='cat-3560701YJ3936B_part1-0',tower=site.records.get('cat-3560701YJ3936B_part2-0');
 assert.equal(tower.door.lower.b.id,id);
 assert.equal(tower.door.lower.top,base+18);
 assert(tower.top>base+20.4&&tower.top<base+21);
 assert(source.portals.some(x=>x.ref===tower.b.parentId));
 for(const {b,top,door} of site.records.values()){
  if(b.surfaceHeightEstimate>=2.5&&!b.height)assert.equal(top,base+b.surfaceHeightEstimate);
  if(door)assert(top>door.lower.top+2.24);
 }
 const changed=structuredClone(source);
 changed.buildings.find(b=>b.id===id).coordinates[0][0]+=.001;
 assert(!plazaDuplicates(changed).has('1069373971'));
 assert.equal(plazaDuplicates(source).size,4);
});

test('the facade opposite the Town Hall follows five measured sections, including the low recess',()=>{
 const f=source.frontages['3659201YJ3935H'][1];
 const spans=frontageSpans(f,site.records.get(f.part),site.records,2);
 assert.deepEqual(spans.map(({part})=>part.levels),[5,6,1,6,5]);
 assert.equal(spans.filter(s=>s.portal!=null).length,1);
 for(const {face,part} of spans){
  assert(part.ring.includes(face.a)&&part.ring.includes(face.b));
  assert(Math.abs(Math.hypot(...face.n)-1)<1e-6);
  assert(face.n[0]*f.n[0]+face.n[1]*f.n[1]>.99);
 }
});

test('roof texture follows a rotated eave, the measured gradient and the physical tile scale',()=>{
 const q=[{x:10,z:30},{x:13,z:34},{x:12.2,z:34.6},{x:9.2,z:30.6}];
 const flat=roofCourse(q,2),slope=roofCourse(q,2.6,[-.8,.6,0,.35]);
 const close=(a,b)=>assert(Math.abs(a-b)<.00001);
 close(flat([13,15,34])[0],2.5);
 close(flat([13,15,34])[1],0);
 close(slope([13,15,34])[1],0);
 close(slope([12.2,15.35,34.6])[1],Math.hypot(1,.35)/2.6);
});
