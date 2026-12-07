import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.module.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {districteGeometry}=await import('../../dist/js/sagunto-districte-surface.js');
const projectUtm=(x,z)=>({x,z}),heightAt=(x,z)=>50+.035*(x-3055)-.013*(z+5885);
const opts={T,projectUtm,heightAt};

test('conforms to the sampled grade and covers the observed junction interior only',()=>{
 const geometry=districteGeometry(opts);
 const p=geometry.attributes.position;
 assert.ok(p.count>100);
 let area=0;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(x>=3048.329&&x<=3078.361&&z>=-892.401&&z<=-876.639);
  assert.ok(Math.abs(p.getY(i)-heightAt(x,z)-.22)<.0001);
  assert.ok(geometry.attributes.normal.getY(i)>.99);
  if(i%3===2){
   const ax=p.getX(i-2),az=p.getZ(i-2);
   area+=((p.getX(i-1)-ax)*(z-az)-(x-ax)*(p.getZ(i-1)-az))/2;
  }
 }
 assert.ok(Math.abs(Math.abs(area)-198.4179)<.004);
 geometry.dispose();
});

test('missing terrain and a cropped sector do not yield an incomplete patch',()=>{
 assert.equal(districteGeometry({...opts,heightAt:()=>NaN}),null);
 assert.equal(districteGeometry({...opts,inside:x=>x<3070}),null);
});
