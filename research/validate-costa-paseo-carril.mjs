import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as THREE from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';
import {renderStopPhotoCollection} from '../dist/js/castle-panel.js';

const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url)));
const options={
 project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),
 heightAt:()=>0,data:json('coast-pier')
};
const made=createCoastPier(options),paseo=made.sites['pantalan-paseo'];
const staticPlan=json('pantalan-paseo-plan'),bike=paseo.plan.components.find(q=>q.id==='carril');
made.group.updateMatrixWorld(true);
assert.deepEqual(staticPlan.components.find(q=>q.id==='carril'),bike);
assert.deepEqual(paseo.plan.stops,staticPlan.stops);
assert.deepEqual(bike.finishPaint,{redEnd:428.25,stopBar:427.8,tracedFrom:'icv-2025-comsa-2024',endsRoute:false});
const found=(id,k)=>paseo.currentGroup.children.find(o=>o.userData.component===id&&o.userData.materialKind===k);
assert.ok(found('carril','cycle').userData.publicWalkingSurface);
assert.ok(found('carril','grey').userData.publicWalkingSurface);
assert.ok(!found('carril-stop','white').userData.publicWalkingSurface);
const stop=found('carril-stop','white').geometry.boundingBox;
assert.ok(stop.min.x>=426&&stop.max.x<bike.finishPaint.redEnd);
assert.ok(stop.min.z>paseo.cyclePath.find(q=>q[0]===428)[2]);
const ray=(b,s)=>{
 const i=b.cyclePath.findIndex(q=>q[0]>=s),[a,z]=b.cyclePath.slice(i-1,i+1),t=(s-a[0])/(z[0]-a[0]);
 const from=b.group.localToWorld(new THREE.Vector3(s,25,a[2]+(z[2]-a[2])*t));
 const cast=new THREE.Raycaster(from,new THREE.Vector3(0,-1,0));
 return cast.intersectObjects(b.currentGroup.children.filter(o=>o.userData.component==='carril'&&o.userData.publicWalkingSurface),false)[0];
};
for(const [s,k] of [[420,'cycle'],[426,'cycle'],[427.95,'cycle'],[428.6,'grey'],[435.2,'grey'],[444.1,'grey']]){
 const hit=ray(paseo,s);
 assert.equal(hit?.object.userData.materialKind,k);
}
const editorial=json('pantalan-paseo-visit').stops.find(q=>q.id==='pantalan-paseo-carril');
assert.ok(paseo.visit.getFocus(editorial.id).components.includes('carril-stop'));
assert.equal((renderStopPhotoCollection(editorial.gallery).match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,3);

const digest=(group,filter=()=>true)=>{
 const h=createHash('sha256');
 for(const m of group.children.filter(filter)){
  h.update(m.name);
  for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const b=m.geometry.index.array;h.update(Buffer.from(b.buffer,b.byteOffset,b.byteLength));
 }
 return h.digest('hex');
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const text=baselineFile.toString('utf8').replace('../assets/vendor/three.core.js',new URL('../dist/assets/vendor/three.core.js',import.meta.url).href);
 const prior=(await import('data:text/javascript;base64,'+Buffer.from(text).toString('base64'))).createCoastPier(options);
 prior.group.updateMatrixWorld(true);
 const before=prior.sites['pantalan-paseo'];
 const untouched=o=>!['carril','carril-stop'].includes(o.userData.component);
 assert.equal(digest(before.currentGroup,untouched),digest(paseo.currentGroup,untouched));
 assert.equal(digest(before.historicalGroup),digest(paseo.historicalGroup));
 for(const k of ['currentGroup','historicalGroup'])assert.equal(digest(prior.sites['pantalan-maritimo'][k]),digest(made.sites['pantalan-maritimo'][k]));
 assert.deepEqual(before.cyclePath,paseo.cyclePath);
 const prevFeature=before.plan.components.find(q=>q.id==='carril');
 assert.deepEqual(prevFeature.coordinates,bike.coordinates);
 assert.deepEqual(prevFeature.centerline,bike.centerline);
 assert.deepEqual(prevFeature.entry,bike.entry);
 for(let s=420.2;s<448.49;s+=.53)assert.ok(Math.abs(ray(before,s).point.y-ray(paseo,s).point.y)<.00015,`Rasante distinta en s=${s}`);
 console.log('Eje, anchura, pendiente, salida y restantes mallas/históricos: sin cambios.');
 prior.dispose();
}
made.dispose();
console.log('Fin del rojo en s=428,25; STOP en su mitad de entrada; sigue la misma banda transitable.');
