// Build the actual native site, then repeatedly mount the released geometry.
// Test both server integrity and visitor height in the local survey frame.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {gunzipSync} from 'node:zlib';
const download=globalThis.fetch;
const {js,model,T,assert}=await import('../entornos/cpu.mjs');
const {assemble,readGeometry}=await js('blender-render');
const {roomWalker}=await js('interior-room');
const {blenderRecords}=await js('blender-records');
const [folder,...only]=process.argv.slice(2);
assert(folder,'Provide a path to public/ or --remote');
async function bytes(entry){
 const source=folder==='--remote'?
  new Uint8Array(await(await download('https://jlalegredev.es/saguntum/'+entry.file)).arrayBuffer()):
  readFileSync(resolve(folder,entry.file));
 assert.equal(source.length,entry.bytes);
 assert(entry.file.includes('-'+createHash('sha256').update(source).digest('hex')+'.'));
 return source;
}
function walk(group,settings){
 const walker=roomWalker(group,settings);
 const eye=new T.Vector3().fromArray(settings.eye);
 const start=eye.clone();
 const radials=24;
 let free=0,stops=0,maxTravel=0;
 for(let i=0;i<radials;i++){
  const t=i*Math.PI*2/radials;
  const x=.081*Math.cos(t),z=.081*Math.sin(t);
  eye.copy(start);
  for(let n=0;n<200;n++){
   const prev=eye.clone();
   if(!walker.step(eye,x,z)){
    assert(eye.equals(prev));stops++;break;
   }
   assert(Math.abs(prev.y-eye.y)<.2);
   assert(Math.abs(Math.hypot(eye.x-prev.x,eye.z-prev.z)-.081)<.00001);
   maxTravel=Math.max(maxTravel,eye.distanceTo(start));free++;
  }
 }
 assert.equal(stops,radials);
 assert(maxTravel>.4);
 return {free,stops,maxTravel};
}
for(const [id,entries] of Object.entries(blenderRecords)){
 if(only.length&&!only.includes(id))continue;
 for(const entry of entries){
  if(!entry.interior)continue;
  const scene=await model(id);
  const original=scene.all.map(o=>o.geometry);
  const binary=gunzipSync(await bytes(entry));
  for(const record of Object.values(entry.textures)){
   await bytes(record);
   if(record.compact)await bytes(record.compact);
  }
  const layer=assemble(scene.m.group,readGeometry(new Uint8Array(binary).buffer,id,entry),entry);
  try{
   if(id==='juderia')assert.deepEqual(layer.audit,{adjusted:6,retired:2});
   for(const stage of ['outside','inside','original','outside']){
    layer.setMode(stage);
    if(stage==='original'){
     scene.all.forEach((o,k)=>assert.equal(o.geometry,original[k]));
     continue;
    }
    const group=layer.room();
    let triangles=0;
    for(const mesh of group.children){
     const {geometry:g,material:m}=mesh;
     assert.equal(!!g.attributes.color,!!m.vertexColors,mesh.name);
     assert(g.attributes.uv1);
     assert([...mesh.matrix.elements].every(Number.isFinite));
     triangles+=g.index.count/3;
    }
    if(stage==='inside')console.log(id,triangles,group.children.length,walk(group,entry.interior));
    group.clear();
   }
  }finally{layer.dispose();layer.dispose();}
  scene.all.forEach((o,k)=>assert.equal(o.geometry,original[k]));
  scene.dispose();
  console.log('PASS',id,original.length,entry.revision);
 }
}
