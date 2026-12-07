import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.module.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {santFrancescSidewalkGeometry}=await import('../../dist/js/sagunto-sant-francesc-sidewalk.js');
const projectUtm=(x,z)=>({x,z}),heightAt=(x,z)=>50+.035*(x-3055)-.013*(z+5885);
const opts={T,projectUtm,heightAt};

test('conforms to the sampled grade and covers the south sidewalk strip only',()=>{
 const geometry=santFrancescSidewalkGeometry(opts);
 const p=geometry.attributes.position;
 assert.ok(p.count>100);
 let area=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(x>=3183.669&&x<=3203.451&&z>=-909.091&&z<=-901.439);
  assert.ok(Math.abs(p.getY(i)-heightAt(x,z)-.105)<.0001);
  assert.ok(geometry.attributes.normal.getY(i)>.99);
  if(i%3===2){
   const ax=p.getX(i-2),az=p.getZ(i-2);
   area+=((p.getX(i-1)-ax)*(z-az)-(x-ax)*(p.getZ(i-1)-az))/2;
  }
 }
 assert.ok(Math.abs(Math.abs(area)-40.2092)<.004);
 geometry.dispose();
});

test('missing terrain and a cropped sector do not yield an incomplete patch',()=>{
 assert.equal(santFrancescSidewalkGeometry({...opts,heightAt:()=>NaN}),null);
 assert.equal(santFrancescSidewalkGeometry({...opts,inside:x=>x<3195}),null);
});
