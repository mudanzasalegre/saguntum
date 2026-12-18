import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const options={
 project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),
 heightAt:()=>0,data:json('coast-pier')
};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const staticPlan=json('pantalan-paseo-plan'),bench=paseo.plan.components.find(q=>q.id==='banco-juegos');
made.group.updateMatrixWorld(true);
assert.deepEqual(staticPlan.components.find(q=>q.id===bench.id),bench);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.equal(bench.mode,'current');
assert.equal(bench.geometryDetail,'interpreted-height-and-bevel');
assert.equal(bench.coordinates.length,10);
assert.ok(bench.localBounds[1]-bench.localBounds[0]>8&&bench.localBounds[1]-bench.localBounds[0]<9);
const find=(component,kind)=>paseo.currentGroup.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind);
const bank=find('banco-juegos','edge'),pos=bank.geometry.attributes.position,normal=bank.geometry.attributes.normal;
assert.equal(pos.count,108+36*3);
const centre=s=>-1-(s+125)*2.1/592.29;
const assertFurniture=m=>{
 assert.ok(!m.userData.publicWalkingSurface);
 const p=m.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const s=p.getX(i), y=p.getY(i),c=p.getZ(i);
  assert.ok(c<centre(s)-2.35,'Clear strip');
  assert.ok(c>centre(s)-12,'Not beyond the actual scene edge');
  assert.ok(y>=5.55,'Only the tilted feet may sink a few centimetres into the deck');
 }
};
assertFurniture(bank);
assertFurniture(find('asientos-juegos','white'));
assertFurniture(find('asientos-juegos','dark'));
assertFurniture(find('asientos-juegos','yellow'));
const surfaces=paseo.currentGroup.children.filter(o=>o.userData.publicWalkingSurface);
const datum=(s,c)=>new THREE.Raycaster(paseo.group.localToWorld(new THREE.Vector3(s,25,c)),new THREE.Vector3(0,-1,0));
const centreNormCount=Array.from({length:pos.count},(_,i)=>normal.getY(i)).filter(y=>y>.999).length;
assert.ok(centreNormCount>=24);
assert.ok(normal.getY(0)>.999,'Seat normal faces upward');
const hit=datum(231.05,-8.83).intersectObject(bank,false)[0];
assert.ok(hit&&Math.abs(hit.point.y-6.07)<.001,'Bench top above real deck');
for(const [kind,s,c] of [['white',221.45,-7.70],['dark',222.55,-6.18],['yellow',224,-7.91]]) {
 const m=find('asientos-juegos',kind);
 const n=m.geometry.boundingBox;
 assert.ok(n.min.x<s&&n.max.x>s&&n.min.z<c&&n.max.z>c);
 assert.ok(datum(s,c).intersectObjects(surfaces,false)[0]?.point.y>5.59,'Seat has solid promenade support');
}
const focus=paseo.visit.getFocus('pantalan-paseo-juegos');
assert.deepEqual(focus.components,['juegos','estancia','banco-juegos','asientos-juegos']);
assert.deepEqual(focus.modes,['current']);
const editorial=json('pantalan-paseo-visit'),juegos=editorial.stops.find(q=>q.id===focus.id);
assert.deepEqual(juegos.coordinate,focus.coordinates);
assert.equal(juegos.gallery.archiveLinks.filter(q=>q.url.includes('img_4508')).length,1);
for(const fact of juegos.facts)assert.ok(fact.sourceIds.every(id=>editorial.sources.some(q=>q.id===id)));
const digest=(group,filter=()=>true)=>{
 const h=createHash('sha256');
 for(const m of group.children.filter(filter)){
  h.update(m.name);
  for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const b=m.geometry.index.array;h.update(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
 }return h.digest('hex');
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const text=baselineFile.toString('utf8').replace('../assets/vendor/three.core.js',new URL('../dist/assets/vendor/three.core.js',import.meta.url).href);
 const prior=(await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))).createCoastPier(options);
 const before=prior.sites['pantalan-paseo'];
 const untouched=o=>!['estancia','banco-juegos','asientos-juegos'].includes(o.userData.component);
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 for(const [kind,n] of [['edge',24],['wood',16*24],['soil',0]]){
  const old=before.currentGroup.children.find(o=>o.userData.component==='estancia'&&o.userData.materialKind===kind);
  assert.equal(old.geometry.attributes.position.count-find('estancia',kind).geometry.attributes.position.count,n);
 }
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 const planBefore=before.plan,planNow=paseo.plan;
 assert.deepEqual(planBefore.components,planNow.components.filter(q=>q.id!==bench.id));
 assert.deepEqual(planBefore.stops.filter(q=>q.id!==focus.id),planNow.stops.filter(q=>q.id!==focus.id));
 prior.dispose();
 console.log('Preservados la torre, el pavimento y el guiado táctil del paseo, el carril, el Mirador, la escena histórica y el Pantalán marítimo.');
}
made.dispose();
console.log('Banco quebrado de unos 8,5 m y tres asientos, situados fuera de la franja peatonal; plano y parada en paridad.');
