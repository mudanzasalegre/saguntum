import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/assets/vendor/three.core.js';
import {PRE_REFORM_PORTAL_FRONTS, LEGACY_WEST_FRONT_PROFILE,createPreReformTheatrePortals} from '../dist/js/theatre-pre-reform-portals.js';
const m=createPreReformTheatrePortals();m.updateMatrixWorld(true);
const west=m.getObjectByName('Teatro anterior a 1990 · lado de x positivo · interior');
const p=PRE_REFORM_PORTAL_FRONTS.find(f=>f.x>0);
assert.equal(west.userData.physicalAccess,false);
assert.ok(west.userData.westCrown.includes('AA-013_09'));
const ring=LEGACY_WEST_FRONT_PROFILE;
assert.equal(ring[0][0],p.extent[0]);
assert.equal(ring.at(-1)[0],p.extent[1]);
assert.equal(Math.max(...ring.map(x=>x[1])),p.crown);
const caster=new T.Raycaster(),direction=new T.Vector3(0,0,1);
function hit(x,y,mesh=west){
 caster.set(new T.Vector3(x,y,-14),direction);
 return caster.intersectObject(mesh).length>0;
}
// Validate the shoulder against the intended profile and the deformed
// triangulation, including whether the two pre-existing openings are clear.
const y=(a,b,u)=>a[1]+(b[1]-a[1])*u;
let tests=0;
for(let i=1;i<ring.length;i++){
 const a=ring[i-1],b=ring[i],x=(a[0]+b[0])/2,h=y(a,b,.5);
 if(b[0]-a[0]<.025)continue;
 assert.equal(hit(x,h+.07),false);
 assert.equal(hit(x,h-.07),true);
 tests+=2;
}
for(const u of [-.42,-.31,-.20,0,.20,.31,.42]){
 for(const h of [.65,1.1,2.1,3.0,3.8,4.2,4.8]){
  assert.equal(hit(p.x+p.clearWidth*u,h),false);tests++;
 }
 for(const h of [9.58,9.95,10.45,11.02,11.29,11.48,11.56]){
  assert.equal(hit(33.43+.92*u,h),false);tests++;
 }
}
assert.equal(hit(26,7.5),false);
assert.equal(hit(34.29,13.8),true);
const guide=JSON.parse(await readFile(new URL('../dist/assets/data/theatre-visit.json',import.meta.url)));
assert.equal(guide.stops.length,16);
assert.ok(guide.stops.find(s=>s.id==='teatro-basilicas').gallery.archiveLinks.some(l=>l.url.endsWith('172de/content#page=20')));
assert.ok(guide.historicalArchive.some(l=>l.url.endsWith('172de/content#page=22')&&l.label.includes('poniente')));
console.log('Perfil en 26 rayos; vanos inalterados en 98 rayos; 16 paradas y dos referencias de poniente.');
