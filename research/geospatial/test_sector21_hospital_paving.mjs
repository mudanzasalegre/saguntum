import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.module.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {hospitalPavingGeometry,HOSPITAL_PAVING_UTM}=await import('../../dist/js/sagunto-hospital-paving.js');
const projectUtm=(x,z)=>({x,z});
const heightAt=(x,z)=>51+(x-3240)*.06+(z+800)*.014;
const opts={T,projectUtm,heightAt};
const ring=HOSPITAL_PAVING_UTM.map(([e,n])=>[e-730000,4395000-n]);
const area=ring.reduce((s,[x,z],i)=>{
 const [a,b]=ring[(i+1)%ring.length];return s+x*b-z*a;
},0)/2;
test('interior mesh covers only the documented polygon and follows grade',()=>{
 const g=hospitalPavingGeometry(opts);
 const p=g.attributes.position, uv=g.attributes.uv, q=g.attributes.normal;
 assert.ok(p.count>100);
 assert.equal(uv.count,p.count);
 let measured=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(Math.abs(p.getY(i)-heightAt(x,z)-.105)<.0001);
  assert.ok(q.getY(i)>.99);
  const x1=p.getX(i-i%3),z1=p.getZ(i-i%3);
  if(i%3===2)measured+=((p.getX(i-1)-x1)*(z-z1)-(x-x1)*(p.getZ(i-1)-z1))/2;
 }
 assert.ok(Math.abs(Math.abs(measured)-Math.abs(area))<.003);
});
test('bounds and invalid grade do not produce a partial or corrupt mesh',()=>{
 assert.equal(hospitalPavingGeometry({...opts,inside:()=>false}),null);
 assert.equal(hospitalPavingGeometry({...opts,heightAt:()=>NaN}),null);
});

test('only the corroborated northern strip extends past the original interior',()=>{
 const g=hospitalPavingGeometry(opts);
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const surface=(e,n)=>new T.Raycaster(
  new T.Vector3(e-730000,500,4395000-n),new T.Vector3(0,-1,0),
 ).intersectObject(mesh).length>0;
 // Inside the former edge and two stations on the widened strip.
 for(const p of [[733240,4395800.7],[733240,4395801.7],[733245,4395802.8]])assert.ok(surface(...p),p);
 // Beyond the corroborated strip, on the eastern section and in the diagonal street.
 for(const p of [[733240,4395803.23],[733249,4395802.61],[733260,4395793]])assert.ok(!surface(...p),p);
 assert.ok(Math.abs(Math.abs(area)-160.72)<.02,area);
});
