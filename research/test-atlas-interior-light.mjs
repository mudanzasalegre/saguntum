import test from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {lightRooms}=await import('../dist/js/atlas-interior-light.js');

function room(n,shadow=false){
 const host=new T.Group(),display=new T.Group(),context=new T.Group();
 const objects=Array.from({length:3},()=>new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()));
 const sources=Array.from({length:n},(_,i)=>{
  const l=new T.PointLight(0xffcd82,i+1,i+5,1.8);
  l.position.set(i-.1,3.8,2.1*i);l.castShadow=shadow;
  return l;
 });
 display.add(...sources,objects[0]);host.add(display,objects[1],context);
 context.add(objects[2]);host.userData.context={group:context};
 host.position.set(5531.1,3.875,2032.014);host.rotation.y=.73;
 return {host,display,objects,sources};
}
test('El cambio de sala conserva la posición de cada lámpara y el programa de la calle',()=>{
 const a=room(8),b=room(4),cam=new T.PerspectiveCamera();
 const street=a.objects[2].material,fn=street.onBeforeCompile;
 const lights=lightRooms([a.host,b.host]);
 assert.equal(lights.groups.length,2);
 assert.strictEqual(street.onBeforeCompile,fn);
 const [p,d]=lights.groups;
 for(const item of [...p.sources,...d.sources])assert.equal(item.layers.test(cam.layers),false);
 const key=a.objects[0].material.customProgramCacheKey();
 assert.equal(key,b.objects[0].material.customProgramCacheKey());
 for(const hidden of [false,true,false]){
  a.display.visible=!hidden;b.display.visible=hidden;
  cam.position.set(5533+Number(hidden),5.41,2029.56);cam.lookAt(a.host.position);
  lights.update(cam);
  assert.equal(p.count.value,hidden?0:8);assert.equal(d.count.value,hidden?4:0);
  const grp=hidden?d:p;
  for(const [i,lamp]of grp.sources.entries()){
   const expected=lamp.getWorldPosition(new T.Vector3()).applyMatrix4(cam.matrixWorldInverse);
   assert.ok(expected.distanceTo(new T.Vector3().fromArray(grp.pos,i*4))<1e-5);
   assert.equal(grp.pos[4*i+3],lamp.distance);
   for(const [j,v]of [...lamp.color.clone().multiplyScalar(lamp.intensity).toArray(),lamp.decay].entries())
    assert.equal(grp.power[4*i+j],Math.fround(v));
  }
  assert.equal(a.objects[0].material.customProgramCacheKey(),key);
 }
 const shader={uniforms:{},fragmentShader:'#include <lights_fragment_begin>'};
 a.objects[1].material.onBeforeCompile(shader);
 assert.strictEqual(shader.uniforms.atlasLampCount,p.count);
 assert.match(shader.fragmentShader,/getDistanceAttenuation/);
 a.sources[0].intensity=0;a.sources[2].visible=false;lights.update(cam);
 assert.equal(p.count.value,6);
 a.host.visible=false;lights.update(cam);assert.equal(p.count.value,0);
});
test('Las sombras de los focos nativos y las salas mayores conservan el tratamiento de Three',()=>{
 for(const r of [room(9),room(1,true)]){
  assert.equal(lightRooms([r.host]).groups.length,0);
  for(const s of r.sources)assert.equal(s.layers.mask,1);
 }
});
