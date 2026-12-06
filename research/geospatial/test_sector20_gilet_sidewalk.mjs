import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.module.js';
import {createGiletSidewalk,giletSidewalkRows,appendGiletSidewalk} from '../../dist/js/sagunto-gilet-sidewalk.js';
const projectUtm=(x,z)=>({x,z});
const heightAt=(x,z)=>54-(z+785)*.118+(x-2702)*.079;
test('local infill follows the existing pedestrian strip and faces upward',()=>{
 const rows=giletSidewalkRows({projectUtm,heightAt,lift:.32});
 assert.equal(rows.length,21);
 for(const row of rows)for(const [x,y,z] of row){
  assert.ok(x>=2700.09&&x<=2709.11&&z>=-785.41&&z<=-780.97);
  assert.ok(Math.abs(y-heightAt(x,z)-.32)<1e-10);
 }
 const mesh=createGiletSidewalk({T,projectUtm,heightAt}).children[0];
 const normal=mesh.geometry.getAttribute('normal');
 for(let i=0;i<normal.count;i++)assert.ok(normal.getY(i)>.9);
 assert.equal(createGiletSidewalk({T,projectUtm,heightAt,inside:()=>false}).children.length,0);
 assert.equal(giletSidewalkRows({projectUtm,heightAt:()=>NaN,lift:.32}),null);
});
test('territorial sidewalk uses the native material only in 2_-1',()=>{
 function build(origin){
  const p=[],uv=[],profiles=[],ids=[];
  appendGiletSidewalk(origin,heightAt,p,uv,profiles,ids);
  return {p,uv,profiles,ids};
 }
 const a=build([2000,-1000]);
 assert.equal(a.ids.length,720);
 for(let i=0;i<a.ids.length;i+=3){
  const [p,q,r]=a.ids.slice(i,i+3).map(k=>a.p.slice(k*3,k*3+3));
  assert.ok((q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])>0);
 }
 for(let i=0;i<a.profiles.length;i+=4)assert.deepEqual(a.profiles.slice(i,i+4),[1,2.24,0,5]);
 assert.deepEqual(build([3000,-1000]).ids,[]);
});
