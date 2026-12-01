import {test} from 'node:test';
import assert from 'node:assert/strict';
import {loadArchitectureLayers} from '../dist/js/territory-architecture-layer-loader.js';
const setup=()=>({surface:{value:null},relief:{value:null},bay:{value:null},glass:{value:null}});
const fallback=name=>({name:'fallback-'+name,dispose(){this.disposed=true;}});

test('one permanently missing layer leaves other layers active',async()=>{
  const layers=setup(),updates=[];
  const state=await loadArchitectureLayers(layers,{compact:false,fallback,configure:()=>{},load:async(name,small)=>{
    if(name==='bay')throw Error('missing');if(name==='glass'&&!small)throw Error('full missing');return {name,small};},onUpdate:s=>updates.push(structuredClone(s))});
  assert.equal(state.surface.status,'loaded');assert.equal(state.bay.status,'fallback');assert.equal(layers.bay.value.name,'fallback-bay');assert.equal(state.glass.resolution,'compact');assert.equal(layers.surface.value.name,'surface');assert.ok(updates.some(s=>s.surface.status==='loaded'));
});
test('slots are initialized before an actual texture becomes available',async()=>{
  const layers=setup();let resolve;const first=new Promise(r=>resolve=r);let old;
  const task=loadArchitectureLayers(layers,{compact:true,fallback,configure:()=>{},load:(name)=>name==='surface'?first:Promise.resolve({name}),onUpdate:()=>{}});
  old=layers.surface.value;assert.equal(old.name,'fallback-surface');assert.ok(Object.values(layers).every(slot=>slot.value));resolve({name:'real'});await task;assert.equal(layers.surface.value.name,'real');assert.equal(old.disposed,true);
});
test('all downloads fail but every slot retains its own fallback',async()=>{
  const layers=setup();const s=await loadArchitectureLayers(layers,{compact:false,fallback,configure:()=>{},load:()=>Promise.reject(Error('offline'))});assert.ok(Object.values(s).every(x=>x.status==='fallback'));assert.equal(new Set(Object.values(layers).map(x=>x.value)).size,4);
});
