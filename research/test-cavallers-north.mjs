import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
globalThis.fetch=async url=>new Response(readFileSync(url));
globalThis.createImageBitmap=async()=>({width:1024,height:512,close(){}});
function read(name){
 const file=new URL('../dist/assets/data/'+name+'.json',import.meta.url);
 return JSON.parse(existsSync(file)?readFileSync(file):gunzipSync(readFileSync(new URL(file.href+'.gz'))));
}
const data=read('cartography');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>15+.048*x-.14*z+Math.sin(z/5)*.51;
const T=await import('three');
const {createSantaMariaContext}=await import('../dist/js/santa-maria-context.js');
for(const [name,heightAt] of [['plano',()=>41],['pendiente',ground]]){
 test('Cavallers · ventanas retranqueadas sobre terreno '+name,()=>{
  const context=createSantaMariaContext({contextData:read('santa-maria-context'),data,project,heightAt});
  const {a,x,z,nx,nz,deep,length,openings}=context.qa.cavallersNorth;
  assert.equal(openings.filter(o=>!o.upper).length,9);
  assert.equal(openings.filter(o=>o.upper).length,7);
  assert.equal(context.qa.tarongersFronts.length,3);
  assert(Math.abs(length-29.11)<.25);
  const objects=[];
  context.group.updateMatrixWorld(true);
  context.group.traverse(o=>{if(o.isMesh&&o.name.includes('Caserío · cervantes'))objects.push(o)});
  assert(objects.length>0);
  const dir=new T.Vector3(-nx,0,-nz);
  for(const o of openings){
   assert(o.t>o.l+.5);
   for(const side of [-.27,.27]){
    const u=o.u+o.w*side;
    const pos=new T.Vector3(a.x+x*u+nx*.45,o.l+(o.t-o.l)*.41,a.z+z*u+nz*.45);
    const hits=new T.Raycaster(pos,dir,0,1.2).intersectObjects(objects,false);
    const distance=hits[0]?.distance-.45;
    const recess=o.upper?(o.i===4?(side<0?.053:-deep):.076):-deep-.014;
    assert(Math.abs(distance-recess)<.002,JSON.stringify({o,side,distance,recess,name:hits[0]?.object.name}));
   }
  }
 });
}
