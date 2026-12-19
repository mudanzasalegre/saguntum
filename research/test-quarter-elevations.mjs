import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
function read(name){
 const file=new URL('../dist/assets/data/'+name+'.json',import.meta.url);
 return JSON.parse(existsSync(file)?readFileSync(file):gunzipSync(readFileSync(new URL(file.href+'.gz'))));
}
const data=read('cartography');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>15+.048*x-.14*z+Math.sin(z/5)*.51;

for(const key of ['juderia','calvario','sangre','berenguer','plaza-mayor','santa-maria','domus','portic','museo','salvador','circo','forum-plaza']){
 test('street-facing doors and steps on sloping terrain · '+key,async()=>{
  const module=await import('../dist/js/'+key+'-context.js');
  const create=module['create'+key.replace(/(^|-)([a-z])/g,(_,s,l)=>l.toUpperCase())+'Context'];
  const context=create({contextData:read(key+'-context'),data,project,heightAt:ground});
  const {doors,windows,rails,shutters,shops}=context.qa.houseFronts;
  assert(doors.length>0&&windows>0);
  assert.equal(doors.length,new Set(doors.map(d=>d.parent)).size);
  for(const d of doors){
   assert(d.inferred);
   const {x,z,nx,nz,height,threshold,span}=d;
   assert(Math.abs(height-ground(x,z))<.001);
   assert(Math.abs(nx*nx+nz*nz-1)<.0001);
   for(const s of [-1,0,1])for(const offset of [0,.23]){
    const u=s*(span/2+.125);
    assert(threshold-ground(x+nz*u+nx*offset,z-nx*u+nz*offset)>.162);
   }
  }
  let cells=0,panels=[];
  context.group.traverse(o=>{
   if(!o.isMesh||o.userData.materialKind!=='casement')return;
   const {position,uv,normal}=o.geometry.attributes;
   assert.equal(position.count,uv.count);
   assert.equal(position.count,normal.count);
   assert(position.array.every(Number.isFinite));
   assert(uv.array.every(v=>Number.isFinite(v)&&v>=0&&v<=1));
   assert(normal.array.every(Number.isFinite));
   cells+=position.count/6;
   for(let i=0;i<position.count;i+=6){
    const type=Math.floor(uv.getX(i)*8)+8*Math.floor(uv.getY(i)*4);
    if(type!==24&&type!==25)continue;
    panels.push([(position.getX(i)+position.getX(i+1))/2,position.getY(i),(position.getZ(i)+position.getZ(i+1))/2,position.getY(i+2)-position.getY(i)]);
   }
  });
  assert(cells>=doors.length+windows+shops);
  assert.equal(panels.length,doors.length);
  for(const {x,z,nx,nz,threshold}of doors){
   assert(panels.some(([u,y,v,h])=>Math.hypot(u-x-.081*nx,y-threshold,v-z-.081*nz)<.001&&h>1.92));
  }
  console.log(key,{doors:doors.length,windows,rails,shutters,shops,stepped:doors.filter(d=>d.extra).length});
  context.dispose();
 });
}
