import test from 'node:test';
import assert from 'node:assert/strict';
import {beginAerialLayers} from '../dist/js/territory-aerial-queue.js';

function setup(fail=()=>false){
 const status={failures:[],complete:false,settled:false,fallback:false},calls=[];
 return {status,calls,wait:async()=>{},legacy:async()=>calls.push('overview'),enabled:true,
  load:async name=>{calls.push(name);if(fail(name,calls))throw Error(name);}};
}
test('loss of skyline retains overview and still loads all supplemental layers',async()=>{
 const p=setup(n=>n==='skyline');await (await beginAerialLayers(p)).completion;
 assert.deepEqual(p.calls,['skyline','skyline','overview','sagunto','puerto','municipio']);
 assert.deepEqual(p.status,{failures:['skyline'],complete:false,settled:true,fallback:true});
});
test('transient Sagunto failure recovers without skipping other layers',async()=>{
 const p=setup((n,c)=>n==='sagunto'&&c.filter(x=>x===n).length===1);
 await (await beginAerialLayers(p)).completion;
 assert.deepEqual(p.calls,['skyline','sagunto','sagunto','puerto','municipio']);
 assert.equal(p.status.complete,true);
});
test('real partial failures are reported accurately and do not abort the queue',async()=>{
 const p=setup(n=>n==='sagunto');await (await beginAerialLayers(p)).completion;
 assert.deepEqual(p.calls,['skyline','sagunto','sagunto','puerto','municipio']);
 assert.deepEqual(p.status.failures,['sagunto']);assert.equal(p.status.complete,false);
});
test('browser without gzip uses overview without claiming full coverage',async()=>{
 const p=setup();p.enabled=false;await (await beginAerialLayers(p)).completion;
 assert.deepEqual(p.calls,['overview']);assert.equal(p.status.fallback,true);assert.equal(p.status.complete,false);
});
test('a closing session leaves no late publication',async()=>{
 const p=setup();let done=false;p.closed=()=>done;p.wait=async()=>{done=true;};
 await (await beginAerialLayers(p)).completion;
 assert.deepEqual(p.calls,['skyline']);assert.equal(p.status.settled,false);
});
