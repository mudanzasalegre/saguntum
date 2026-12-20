import test from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {fixturePool,streetActors,vehicleContact}=await import('../dist/js/territory-props.js');
for(const estate of [false,true]){
  test('Carrocería, trenes de ruedas y pilotos · '+(estate?'familiar':'compacto'),()=>{
    const car=fixturePool('Calle',null,2,estate),g=car.geometry;
    const {position:p,part,normal,color}=g.attributes;
    for(const a of [p,part,normal,color]){
      assert.equal(a.count,p.count);
      assert.ok(a.array.every(Number.isFinite));
    }
    assert.ok(p.count/3<1300,'Una malla por variante');
    const contacts=new Set(),beams=new Set();
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      if(y<.003){
        assert.ok(y>-.008&&Math.abs(x)>.69&&Math.abs(Math.abs(z)-1.21)<.09);
        contacts.add(Math.sign(x)+'_'+Math.sign(z));
      }
      if(part.getZ(i)>0){
        assert.ok(Math.abs(z)>1.61&&Math.abs(x)>.31);
        assert.equal(part.getX(i),0);
        beams.add(Math.sign(x)+'_'+Math.sign(z));
      }
    }
    assert.equal(contacts.size,4);assert.equal(beams.size,4);
    g.computeBoundingBox();
    assert.ok(g.boundingBox.max.y>(estate?1.62:1.47)&&g.boundingBox.max.y<(estate?1.67:1.53));
    const foot=vehicleContact(2);
    assert.equal(foot.material.depthWrite,false);
    assert.equal(foot.material.map.image.data[3],0);
    assert.ok(foot.material.map.image.data[(15*32+15)*4+3]>125);
    foot.material.map.dispose();foot.material.dispose();foot.geometry.dispose();foot.dispose();
    car.geometry.dispose();car.material.dispose();car.dispose();
  });
}
test('La iluminación de los vehículos en marcha llega a los faros',()=>{
  const rig=streetActors(new T.Group(),4,5);
  rig.setNight(.84);
  assert.equal(rig.cars.material.userData.night.value,.84);
  assert.equal(rig.cars.geometry.getAttribute('part').itemSize,3);
  assert.equal(rig.walkers.material.userData.night.value,0);
});
