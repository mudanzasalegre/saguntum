import {test} from 'node:test';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {doctorPalosParts,createDoctorPalosEnvelopes}=await import('../../dist/js/sagunto-doctor-palos.js');
const opts={T,projectUtm:(x,z)=>({x,z}),heightAt:()=>48};

test('separate absolute roofs face upward and share no duplicate interior wall',()=>{
 const meshes=createDoctorPalosEnvelopes(opts).children;
 assert.equal(meshes.length,4);
 for(const [j,g] of meshes.entries()){
  const p=g.geometry.attributes.position,n=g.geometry.attributes.normal;
  assert.ok(p.count>0 && [...p.array].every(Number.isFinite));
  const spec=doctorPalosParts[j>>1];
  if(j%2===0){
   for(let i=0;i<p.count;i++){
    assert.ok(Math.abs(p.getY(i)-spec.top)<.00001);
    assert.ok(n.getY(i)>.99);
   }
  }else{
   assert.equal(p.count,6*(spec.ring.length-(spec.skip===undefined?0:1)));
   const cx=spec.ring.reduce((s,[x])=>s+x-730000,0)/spec.ring.length;
   const cz=spec.ring.reduce((s,[,n])=>s+4395000-n,0)/spec.ring.length;
   for(let i=0;i<p.count;i+=6){
    const mx=(p.getX(i)+p.getX(i+1)+p.getX(i+2))/3;
    const mz=(p.getZ(i)+p.getZ(i+1)+p.getZ(i+2))/3;
    assert.ok(n.getX(i)*(mx-cx)+n.getZ(i)*(mz-cz)>0,'outward-facing wall');
   }
  }
 }
 const wall=meshes[3].geometry.attributes.position;
 const ys=Array.from({length:6},(_,j)=>wall.getY(wall.count-6+j));
 assert.ok(Math.abs(Math.min(...ys)-doctorPalosParts[0].top)<.00001);
});

test('envelopes are not built outside a complete Atlas crop or on invalid ground',()=>{
 assert.equal(createDoctorPalosEnvelopes({...opts,inside:x=>x<2960}).children.length,0);
 assert.equal(createDoctorPalosEnvelopes({...opts,heightAt:()=>NaN}).children.length,0);
 assert.equal(createDoctorPalosEnvelopes({...opts,heightAt:()=>63}).children.length,0);
});
