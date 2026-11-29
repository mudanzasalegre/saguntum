// node research/validation-v61/keyboard.mjs
import assert from 'node:assert/strict';
import {atlasKeyboard,moveAtlasCamera} from '../../dist/js/atlas-keyboard.js';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const camera=new THREE.PerspectiveCamera(42,1,.1,10000);
const controls={target:new THREE.Vector3(),maxDistance:800};
const bounds=[-40,-40,40,40],floor=()=>2;
for(const yaw of [0,Math.PI/2,Math.PI,Math.PI*1.82]){
  for(const [x,z,y] of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    controls.target.set(0,6,0);camera.position.set(9*Math.sin(yaw),14,9*Math.cos(yaw));
    const original=camera.position.clone().sub(controls.target),before=controls.target.clone();
    moveAtlasCamera(camera,controls,bounds,floor,x,z,y,.06);
    const moved=controls.target.clone().sub(before);
    assert(moved.length()>.01);
    assert(camera.position.clone().sub(controls.target).distanceTo(original)<1e-10);
    const expected=new THREE.Vector3(Math.cos(yaw)*x-Math.sin(yaw)*z,y,-Math.sin(yaw)*x-Math.cos(yaw)*z);
    assert(moved.normalize().dot(expected)>.9999);
  }
}
controls.target.set(40,0,0);camera.position.set(40,2,10);
moveAtlasCamera(camera,controls,bounds,floor,1,0,-1,.075);
assert.deepEqual(controls.target.toArray(),[40,0,0]);assert.equal(camera.position.y,2);

globalThis.window=new EventTarget();
globalThis.document=Object.assign(new EventTarget(),{hidden:false,activeElement:null});
let seq=0,frames=new Map(),moves=[],started=0,ended=0;
globalThis.requestAnimationFrame=cb=>{frames.set(++seq,cb);return seq;};
globalThis.cancelAnimationFrame=id=>frames.delete(id);
function frame(){const batch=[...frames.values()];frames.clear();for(const cb of batch)cb(performance.now()+16);}
function key(type,key,code,properties={}){
 const event=Object.assign(new Event(type,{cancelable:true}),{key,code,...properties});
 window.dispatchEvent(event);return event.defaultPrevented;
}
const abort=new AbortController();
atlasKeyboard({signal:abort.signal,enabled:()=>true,move:(...a)=>moves.push(a),start:()=>++started,end:()=>++ended});
assert(key('keydown','ArrowUp','ArrowUp'));assert.equal(moves.length,1);
key('keydown','w','KeyW');assert.equal(moves.length,1,'alias must not double a step');
key('keydown','w','KeyW',{repeat:true});assert.equal(moves.length,1);
key('keydown','d','KeyD');frame();assert.equal(started,1);
let [right,forward]=moves.at(-1);assert(Math.abs(right-Math.SQRT1_2)<1e-8&&right===forward);
key('keyup','w','KeyW');frame();assert.equal(moves.at(-1)[1],forward);
key('keyup','ArrowUp','ArrowUp');frame();assert.deepEqual(moves.at(-1).slice(0,3),[1,0,0]);
key('keyup','d','KeyD');assert.equal(frames.size,0);assert.equal(ended,1);
key('keydown','q','KeyQ');window.dispatchEvent(new Event('blur'));assert.equal(frames.size,0);
key('keydown','e','KeyE');document.hidden=true;document.dispatchEvent(new Event('visibilitychange'));assert.equal(frames.size,0);document.hidden=false;
assert(!key('keydown','d','KeyD',{ctrlKey:true}));assert(!key('keydown','a','KeyA',{metaKey:true}));
document.activeElement={closest:()=>true};key('keydown','w','KeyW');frame();assert.equal(frames.size,0);document.activeElement=null;
abort.abort();assert(!key('keydown','w','KeyW'));
console.log('Cuatro orientaciones, seis direcciones, límites, pulsación breve, tecla mantenida, diagonal, alias, modificadores, pérdida de foco y liberación verificados.');
