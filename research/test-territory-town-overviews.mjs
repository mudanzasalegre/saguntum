// Run from the repository root with Node 24. Use the actual two elevation
// grids and the actual outlines before exercising a delayed detail swap.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {setImmediate as tick} from 'node:timers/promises';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {atlasProject,documentData,loadHeritageCatalog} from '../dist/js/territory-heritage-catalog.js';
import {project} from '../dist/js/territory-coordinates.js';

registerThreeTestLoader();
const T=await import('three');
const {townOverview}=await import('../dist/js/atlas-castle-overview.js');
const {exteriorKeys,townExteriors}=await import('../dist/js/territory-town-overviews.js');
const {overviewModels}=await import('../dist/js/territory-heritage-overview.js');
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {loadElevation,makeSampler,resource,territoryBase}=await import('../dist/js/territory-ground.js');

const dist=new URL('../dist/',import.meta.url);
globalThis.fetch=async input=>{
 const file=new URL(String(input),dist);assert.ok(file.href.startsWith(dist.href));
 try{return new Response(await readFile(file));}
 catch(error){if(error.code!=='ENOENT')throw error;return new Response('',{status:404});}
};
const data=await loadHeritageCatalog(project),{places,records}=data;
const world=await resource(territoryBase+'world.json');
const heightAt=makeSampler(await loadElevation(world.terrain));
const elevations={
 sagunto:createHeightSampler(await documentData('elevation')),
 puerto:createHeightSampler(await documentData('port-elevation'))
};
const root=new T.Group(),low=overviewModels({...data,project,heightAt});
const before=new Map(low),assets=new Map();
for(const group of low.values())root.add(group);
const count=root.children.length;
let maxDelta=0;
for(const key of exteriorKeys){
 const id=key==='plaza-mayor'?'santa-maria':key;
 const p=places.find(p=>p.id===id);
 assert.ok(low.has(key),key);
 const center=atlasProject(...records[id].coordinate);
 const delta=Math.abs(elevations[p.region](center.x,center.z)-heightAt(p.x,p.z));
 assert.ok(delta<.10,id+' ground '+delta);
 maxDelta=Math.max(delta,maxDelta);
 const model=await townOverview(id,id);
 assert.ok(model?.triangles>3000,id);assets.set(id,model);
}
// Simulate an exterior arriving after the native visit, then changing
// neighbourhood before all queued reads complete.
const calls=[];
let peak=0,pending=0;
const read=async id=>{
 calls.push(id);pending++;peak=Math.max(peak,pending);
 await tick();pending--;return assets.get(id);
};
const manager=townExteriors({places,root,low,project,mobile:true,read});
const sag=places.find(p=>p.id==='santa-maria'),port=places.find(p=>p.id==='begona');
manager.update(sag.x,sag.z,11000);assert.equal(calls.length,0);
manager.update(sag.x,sag.z,750);
assert.deepEqual(calls,['santa-maria']);
low.get('plaza-mayor').visible=false;
manager.update(port.x,port.z,600);
for(let i=0;i<20;i++)await tick();
assert.equal(low.get('plaza-mayor').visible,false);
assert.ok(!calls.includes('theatre'));
manager.update(sag.x,sag.z,450);
for(let i=0;i<20;i++)await tick();
assert.equal(peak,1);assert.equal(calls.length,exteriorKeys.length);
assert.deepEqual(new Set(manager.ready),new Set(exteriorKeys));
assert.equal(root.children.length,count);
for(const [key,original] of before){
 const now=low.get(key);
 if(!manager.ready.has(key)){assert.equal(original,now);continue;}
 assert.equal(original.parent,null);assert.equal(now.parent,root);
 for(const field of ['claims','visualClaimIds','legacyVisualClaimIds'])assert.equal(now.userData[field],original.userData[field],key+' '+field);
 const b=new T.Box3().setFromObject(now),a=new T.Box3().setFromObject(original);
 assert.ok(b.intersectsBox(a),key+' registration');
 assert.ok(Math.abs(now.matrix.determinant()-1)<.01,key+' orientation');
 assert.equal(now.visible,key!=='plaza-mayor');
}
manager.dispose();
// A missing file keeps the previous envelope. A late response cannot
// resurrect an unloaded scene.
for(const late of [false,true]){
 const old=low.get('theatre'),copy=old.clone(),single=new Map([['theatre',old]]);
 const manager=townExteriors({places,root,project,low:single,mobile:false,read:async()=>late?{mesh:copy}:null});
 manager.update(sag.x,sag.z,450);if(late)manager.dispose();
 await tick();manager.update(sag.x,sag.z,450);await tick();
 assert.equal(single.get('theatre'),old);assert.equal(old.parent,root);assert.equal(copy.parent,null);
 manager.dispose();
}
console.log('PASS',exteriorKeys.length,'exteriors, max. grade difference',maxDelta.toFixed(3),'m, same claims and lifetime');
