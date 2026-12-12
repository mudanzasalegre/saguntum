import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/assets/vendor/three.core.js';
import {createPreReformDrainagePlan,theatreDrainagePlanView,DRAIN_TRACE,POSTCENIUM_PLAN} from '../dist/js/theatre-pre-reform-drainage.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,`${a} vs ${b}`);
const p=createPreReformDrainagePlan();
const {postceniumBounds:b}=p.userData, [far,near]=b.clearLimits;
assert.equal(p.visible,false);
assert.equal(p.userData.physicalAccess,false);
assert.equal(POSTCENIUM_PLAN.elevationKnown,false);
close(POSTCENIUM_PLAN.extent[1]-POSTCENIUM_PLAN.extent[0],52.75);
close(near-far,3);
close(far-b.northLine,1.5);
close(b.northLine-DRAIN_TRACE.outlet[1],.5);
const band=p.getObjectByName('Postcenio · franja entre dos muros (3 m)');
band.geometry.computeBoundingBox();
close(band.geometry.boundingBox.min.x,-26.5);
close(band.geometry.boundingBox.max.x,26.25);
close(band.geometry.boundingBox.min.z,far);
close(band.geometry.boundingBox.max.z,near);
p.traverse(o=>{
 if(!o.isMesh)return;
 const pos=o.geometry.attributes.position;
 for(let i=0;i<pos.count;i++){
  close(pos.getY(i),0);
  assert.ok(Number.isFinite(pos.getX(i))&&Number.isFinite(pos.getZ(i)));
 }
 assert.equal(o.material.depthWrite,false);
 assert.equal(o.material.depthTest,false);
});
const marker=p.getObjectByName('Salida central registrada en el plano');
close(marker.position.x,DRAIN_TRACE.outlet[0]);close(marker.position.z,DRAIN_TRACE.outlet[1]);
const west=p.getObjectByName('Muro septentrional · retranqueos de poniente');
const span=[b.northLine+.7,far];
for(const z of span)assert.ok(Array.from(west.geometry.attributes.position.array).some((n,i)=>i%3===2&&Math.abs(n-z)<1e-5));
for(const [x,z] of [[0,far+.7],[-12,near-.5],[13,near-.5]]){
 const ray=new T.Raycaster(new T.Vector3(x,10,z),new T.Vector3(0,-1,0));
 band.updateMatrixWorld(true);
 assert.ok(ray.intersectObject(band).length>0);
}
for(const [x,z] of [[0,far-.2],[0,near+.2],[27,near-.5],[-27,near-.5]]){
 assert.equal(new T.Raycaster(new T.Vector3(x,10,z),new T.Vector3(0,-1,0)).intersectObject(band).length,0);
}
for(const type of ['Atlas','Simulador']){
 const sheet=new T.Group(),old=[new T.Group(),new T.Group()];old[1].visible=false;sheet.add(...old);
 sheet.position.set(6,84,-10);sheet.rotation.y=-.5027;
 const controller=theatreDrainagePlanView(sheet);
 assert.equal(controller.active,false);
 const camera=controller.set(true);
 assert.equal(camera.physicalAccess,false);assert.equal(controller.active,true);
 assert.equal(old[0].visible,false);assert.equal(old[1].visible,false);
 assert.ok(camera.eye.y>camera.target.y);
 controller.set(true);
 controller.set(false);
 assert.equal(controller.active,false);assert.equal(old[0].visible,true);assert.equal(old[1].visible,false);
 assert.equal(sheet.children.length,3);
}
const guide=JSON.parse(await readFile(new URL('../dist/assets/data/theatre-visit.json',import.meta.url)));
const stop=guide.stops.find(s=>s.id==='teatro-cloaca');
const photo=a=>a.find(l=>l.url.includes('9cf42415-05d5-45ff-8e2c-966cf613200f/content#page=8'));
assert.ok(stop.facts.some(f=>f.text.includes('52,75 m')));
assert.deepEqual(photo(stop.gallery.archiveLinks),photo(guide.historicalArchive));
assert.equal(stop.gallery.photos.length,0);
assert.equal(guide.stops.length,16);
console.log('Planta: escala, límites, retranqueo, proyección, rayos y restauración en los dos modos; foto enlazada a la parada; 16 paradas.');
