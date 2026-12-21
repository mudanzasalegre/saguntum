import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {canPrepare,nextOutsideGroup,visitPreparation} from '../../dist/js/atlas-preparation.js';

const route=['santa-maria','plaza-mayor','juderia','calvario'];
assert.equal(nextOutsideGroup(route,1,id=>id==='plaza-mayor'),'juderia');
assert.equal(nextOutsideGroup(route,4,()=>false),undefined);
assert.equal(canPrepare({threads:4}),true); // WebKit without a memory hint
for(const options of [{threads:2},{memory:2},{connection:{saveData:true}},
 {safe:true},{mode:'eco'},{connection:{effectiveType:'slow-2g'}}])assert.equal(canPrepare(options),false);

const until=async predicate=>{
 for(let i=0;i<300;i++){
  if(predicate())return;
  await delay(5);
 }
 assert.fail('Preparation timed out');
};
let idle=false,releaseGate,requests=0,live=0;
const released=[],markers=[];
const queue=visitPreparation({
 idle:()=>idle,
 mark:value=>markers.push(value),
 release:d=>released.push(d.id),
 async draw(id,job){
  requests++;
  assert.equal(++live,1);
  try{
   if(id==='early'||id==='replace')await new Promise(resolve=>{releaseGate=resolve;});
   await job.checkpoint('test');
   if(id==='missing')throw Error('test unavailable');
   return {id};
  }finally{live--;}
 }
});
queue.schedule('blocked',0);
await delay(24);
assert.equal(requests,0);
assert.equal(await queue.take('blocked'),undefined);
idle=true;
queue.schedule('first',0);
await until(()=>queue.status().ready);
queue.schedule('first',0);
assert.equal(requests,1);
assert.deepEqual(await queue.take('first'),{id:'first'});
assert.equal(await queue.take('first'),undefined);
assert.equal(queue.status().hits,1);
queue.schedule('early',0);
await until(()=>!!releaseGate);
idle=false;
const take=queue.take('early');
releaseGate();releaseGate=null;
assert.deepEqual(await take,{id:'early'});
assert.equal(queue.status().resumed,1);
idle=true;
queue.schedule('replace',0);
await until(()=>!!releaseGate);
queue.schedule('new',0);
releaseGate();
await until(()=>queue.status().ready);
assert.equal(queue.status().target,'new');
assert.equal(await queue.take('other'),undefined);
queue.cancel();
assert.deepEqual(released,['new']);
const warn=console.warn;
try{
 console.warn=()=>{};
 queue.schedule('missing',0);
 await until(()=>queue.status().failures===1);
 assert.equal(await queue.take('missing'),undefined);
}finally{console.warn=warn;}
queue.schedule('last',0);
await until(()=>queue.status().ready);
queue.cancel();
assert.deepEqual(released,['new','last']);
assert.deepEqual(markers,Array.from({length:6},()=>[true,false]).flat());
assert.equal(requests,6);
console.log('PASS one idle drawing, cancellation, priority transfer, recovery, memory policy and paired visits');
