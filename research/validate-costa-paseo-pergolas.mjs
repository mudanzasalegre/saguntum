import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();

const {createCoastPier}=await import('../dist/js/coast-pier.js');
const {renderStopCompanion,renderStopPhotoCollection}=await import('../dist/js/castle-panel.js');
const json=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name+'.json',import.meta.url),'utf8'));
const data=json('coast-pier'),guide=json('pantalan-paseo-visit');
const options={project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),heightAt:()=>0,data};
const result=createCoastPier(options);
const paseo=result.sites['pantalan-paseo'],paseoPlan=json('pantalan-paseo-plan'),mar=result.sites['pantalan-maritimo'];
const roof=paseo.plan.components.filter(r=>r.kind==='pergola');
assert.equal(roof.length,7);
assert.equal(paseo.stats.pergolaGroups,3);assert.equal(paseo.stats.timberSlats,600);
assert.equal(roof.reduce((total,row)=>total+row.slats,0),600);
assert.deepEqual(roof.map(r=>r.group),[1,1,2,2,2,3,3]);
assert.deepEqual(roof.map(r=>r.localBounds.slice(0,2)),[[-18,20],[16,76],[122,160],[132,175],[175,211],[290,329],[327,383]]);
for(const open of [95,105,227,255,277])assert.equal(roof.some(r=>r.localBounds[0]<open&&open<r.localBounds[1]),false);
assert.deepEqual(paseoPlan.components.filter(r=>r.kind==='pergola'),roof);
assert.deepEqual(paseoPlan.stops,paseo.plan.stops);
const find=(group,id,k)=>group.children.find(o=>o.userData.component===id&&o.userData.materialKind===k);
for(const row of roof){
 const slat=find(paseo.currentGroup,row.id,'wood');
 const concrete=find(paseo.currentGroup,row.id,'edge');
 assert.ok(slat&&concrete,row.id);
 assert.equal(slat.geometry.attributes.position.count,row.slats*24);
 assert.ok(slat.geometry.attributes.position.count>0);
 const b=slat.geometry.boundingBox;
 assert.ok(Math.abs(b.min.x-row.localBounds[0])<.24&&Math.abs(b.max.x-row.localBounds[1])<.24);
 assert.ok(Math.abs(b.min.z-row.localBounds[2])<.26&&Math.abs(b.max.z-row.localBounds[3])<.26);
 assert.ok(concrete.geometry.boundingBox.max.y>b.max.y);
 // APV documents the long right-hand pedestrian strip as obstacle-free.
 // All modeled support feet stay on the activity side of that strip.
 const vertices=concrete.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++)if(vertices.getY(i)<8){
  const center=-1-(vertices.getX(i)+125)*2.1/592.29;
  assert.ok(vertices.getZ(i)<center-2.35,'Pilar invadiendo la banda de tránsito: '+row.id);
 }
 assert.ok(row.spine.length>=5&&row.coordinates.length===2*row.spine.length);
}
assert.equal(paseo.currentGroup.visible,true);assert.equal(paseo.historicalGroup.visible,false);
assert.ok(!paseo.historicalGroup.children.some(o=>o.userData.component.startsWith('pergola-')));
assert.equal(mar.visit.metadata.publicMarineAccess,false);
assert.equal(guide.stops.length,10);
for(const s of guide.stops){
 assert.ok(s.gallery.archiveLinks.length>=2);
 const atlas=renderStopCompanion(s,'pantalan-paseo'),sim=renderStopPhotoCollection(s.gallery);
 assert.ok(sim.includes('Fotografías de esta parada'));assert.equal(atlas,sim);
 assert.equal((sim.match(/target="_blank" rel="noopener noreferrer"/g)||[]).length,s.gallery.archiveLinks.length);
 for(const a of s.gallery.archiveLinks)assert.equal(new URL(a.url).protocol,'https:');
}
const per=guide.stops.find(s=>s.id==='pantalan-paseo-pergolas');
const focus=paseo.visit.getFocus(per.id);
assert.deepEqual(per.coordinate,focus.coordinates);assert.deepEqual(per.cameraOffset,focus.offset);
assert.deepEqual(focus.components,['pergola-3','pergola-4','pergola-5']);
assert.equal(paseo.visit.selectFocus(per.id).id,per.id);
assert.equal(paseo.visit.setReadingMode('periods'),'periods');
assert.equal(paseo.visit.selectFocus('pantalan-paseo-cinta').modes[0],'historical');

const rowHash=(g,filter=()=>true)=>{
 const hash=createHash('sha256');
 for(const o of g.children.filter(filter)){
  hash.update(o.name);
  for(const a of Object.values(o.geometry.attributes))hash.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
  const i=o.geometry.index.array;hash.update(Buffer.from(i.buffer,i.byteOffset,i.byteLength));
 }
 return hash.digest('hex');
};
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[0-9a-f]{7,40}$/);
 const baselineFile=execFileSync('git',['show',sha+':dist/js/coast-pier.js']);
 const baseline=await import('data:text/javascript;base64,'+baselineFile.toString('base64'));
 const old=baseline.createCoastPier(options);
 const oldP=old.sites['pantalan-paseo'],oldM=old.sites['pantalan-maritimo'];
 assert.equal(rowHash(paseo.historicalGroup),rowHash(oldP.historicalGroup));
 assert.equal(rowHash(mar.currentGroup),rowHash(oldM.currentGroup));
 assert.equal(rowHash(mar.historicalGroup),rowHash(oldM.historicalGroup));
 const other=o=>!o.userData.component.startsWith('pergola-');
 assert.equal(rowHash(paseo.currentGroup,other),rowHash(oldP.currentGroup,other));
 assert.deepEqual(paseo.cyclePath,oldP.cyclePath);
 const oldTriangles=oldP.stats.current.triangles,newTriangles=paseo.stats.current.triangles;
 assert.ok(newTriangles<=oldTriangles);console.log(`Paseo actual: ${oldTriangles} → ${newTriangles} triángulos; fuera de pérgolas y estados históricos, hashes idénticos.`);
 old.dispose();
}
result.dispose();
console.log('Paseo: 7 pérgolas, 3 grupos, 600 lamas; planta/bloques 3D, paradas, modos y galería verificadas.');
