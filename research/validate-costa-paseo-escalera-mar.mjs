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
const staticPlan=json('pantalan-paseo-plan'),stair=paseo.plan.components.find(q=>q.id==='escalera-mar');
assert.deepEqual(staticPlan.components.find(q=>q.id===stair.id),stair);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.equal(stair.mode,'current');
assert.equal(stair.currentAccessVerified,false);
assert.equal(stair.geometryDetail,'interpreted-heights-and-landings');
assert.ok(stair.localBounds[0]>106&&stair.localBounds[1]<116);
assert.ok(stair.localBounds[2]<-22&&stair.localBounds[3]>-10.6);
assert.equal(stair.axis.length,2);
assert.ok(stair.axis[0][1]<stair.axis[1][1]);
const guide=json('pantalan-paseo-visit'),stop=guide.stops.find(q=>q.id==='pantalan-paseo-escollera');
assert.deepEqual(stop.coordinate,paseo.visit.getFocus(stop.id).coordinates);
assert.deepEqual(stop.cameraOffset,paseo.visit.getFocus(stop.id).offset);
assert.ok(stop.facts.at(-1).sourceIds.every(id=>guide.sources.some(s=>s.id===id)));
assert.ok(stop.modelNote.includes('no indica acceso abierto'));
const find=(component,kind)=>paseo.currentGroup.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind);
made.group.updateMatrixWorld(true);
const stairMesh=find('escalera-mar','edge'),stairs=stairMesh.geometry.attributes.position;
assert.equal(stairs.count,28*30);
assert.ok(stairMesh.geometry.attributes.normal.getY(0)>.99);
const meshes=paseo.currentGroup.children.filter(o=>o.userData.publicWalkingSurface);
const height=(s,c,arr=meshes)=>{
 const from=paseo.group.localToWorld(new THREE.Vector3(s,25,c));
 return new THREE.Raycaster(from,new THREE.Vector3(0,-1,0)).intersectObjects(arr,false)[0];
};
const at=t=>[113.72+(108.06-113.72)*t,-10.07+(-22.82+10.07)*t];
let last=Infinity;
for(let i=0;i<111;i++){
 const t=(i+.41)/111,[s,c]=at(t);
 const surface=height(s,c);
 const rung=height(s,c,[stairMesh]);
 assert.ok(surface&&rung,'No hole in ascent mesh at '+t);
 assert.ok(Math.abs(surface.point.y-rung.point.y)<.0002,'Initial steps never buried under grey deck at '+t);
 assert.ok(rung.point.y<=last+.0001,'Steps descend toward the sand');
 last=rung.point.y;
}
assert.ok(Math.abs(last-2.14)<.002);
assert.equal(height(156,-17,[stairMesh]),undefined);
for(let s=107;s<118;s+=.5)assert.ok(Math.abs(height(s,-1).point.y-5.6)<.0002);
const rockCenters=mesh=>{
 const pos=mesh.geometry.attributes.position,primitive=new THREE.IcosahedronGeometry(1,1),n=primitive.attributes.position.count;
 primitive.dispose();
 assert.equal(pos.count%n,0);
 const points=[];
 for(let i=0;i<pos.count;i+=n){
  let x=0,z=0;
  for(let j=i;j<i+n;j++){x+=pos.getX(j)/n;z+=pos.getZ(j)/n;}
  points.push([Number(x.toFixed(5)),Number(z.toFixed(5))]);
 }
 return points;
};
const oldGap=([s])=>Math.abs(s-156)<2.89;
const rocks=rockCenters(find('escollera','rock'));
assert.ok(rocks.filter(oldGap).length>=4,'Restored rock blocks occupy the removed culvert by the old false stair');
for(let s=154;s<=158;s+=.5)assert.ok(Math.abs(height(s,-13).point.y-5.6)<.0002,'No artificial hole in the previous location');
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
 const untouched=o=>!['escollera','escalera-mar','barandillas','estancia','iluminacion'].includes(o.userData.component)&&
   !(o.userData.component==='pavimento'&&['concrete','grey'].includes(o.userData.materialKind));
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 const unalteredShore=([s])=>s<103 || (s>121&&!oldGap([s]));
 const previously=rockCenters(before.currentGroup.children.find(o=>o.userData.component==='escollera'&&o.userData.materialKind==='rock'));
 assert.equal(previously.filter(oldGap).length,0);
 assert.deepEqual(previously.filter(unalteredShore),rocks.filter(unalteredShore));
 const count=(b,component,kind)=>b.currentGroup.children.find(o=>o.userData.component===component&&o.userData.materialKind===kind).geometry.attributes.position.count;
 assert.equal(count(before,'estancia','edge')-count(paseo,'estancia','edge'),24);
 assert.equal(count(before,'estancia','wood')-count(paseo,'estancia','wood'),16*24);
 for(const [kind,n] of [['dark',8],['white',10]]){
  const cyl=new THREE.CylinderGeometry(1,1,1,n,1);
  assert.equal(count(before,'iluminacion',kind)-count(paseo,'iluminacion',kind),cyl.attributes.position.count);
  cyl.dispose();
 }

 const planBefore=before.plan,planNow=paseo.plan;
 assert.deepEqual(planBefore.components.filter(q=>q.id!==stair.id),planNow.components.filter(q=>q.id!==stair.id));
 assert.deepEqual(planBefore.stops.filter(q=>q.id!==stop.id),planNow.stops.filter(q=>q.id!==stop.id));
 prior.dispose();
 console.log('Franja libre y carril conservados: rocas repuestas y pavimento íntegro en el falso paso; sólo se retiran un banco y un foco sintéticos de la nueva boca. Cinta y Pantalán marítimo idénticos.');
}
made.dispose();
console.log('Planta y parada reconciliadas con la franja diagonal; 111 rayos verifican que el pavimento no tapa la escalera.');
