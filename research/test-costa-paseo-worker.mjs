import {strict as assert} from 'node:assert';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve,relative} from 'node:path';
import {registerThreeTestLoader} from './three-test-loader.mjs';

// Exercise the distributed message handler (no browser or GPU). A constant
// height grid isolates the construction from machine-specific terrain assets.
const repo=new URL('../',import.meta.url),[baseline,candidate,fallback]=process.argv.slice(2);
assert.ok(baseline&&candidate,'Usage: test-costa-paseo-worker.mjs BASE-WORKER CANDIDATE-WORKER [fallback checkout]');
registerThreeTestLoader();
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (input,init)=>{
 if(input?.protocol!=='file:')return nativeFetch(input,init);
 let bytes;
 try{bytes=await readFile(input);}
 catch(e){
  if(e.code!=='ENOENT')throw e;
  if(fallback){
   const path=relative(fileURLToPath(repo),fileURLToPath(input));
   assert.ok(!path.startsWith('..'));
   try{bytes=await readFile(resolve(fallback,path));}
   catch(e2){if(e2.code!=='ENOENT')throw e2;}
  }
 }
 return bytes?new Response(bytes):new Response('',{status:404});
};
const grid={base:{width:2,height:2,bounds:[-20000,-20000,25000,25000],unit:.01,data:new Int16Array([0,0,0,0])}};
const worker=async path=>{
 let result;
 globalThis.self={postMessage(value){result=value;}};
 await import(pathToFileURL(resolve(path)).href);
 await self.onmessage({data:{grids:grid}});
 await self.onmessage({data:{id:'pantalan'}});
 assert.equal(result?.error,undefined,result?.error);
 assert.equal(result.id,'pantalan');
 return result;
};
const [old,current]=[await worker(baseline),await worker(candidate)];
const {createCoastPier}=await import('../dist/js/coast-pier.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const data=JSON.parse(await readFile(new URL('../dist/assets/data/coast-pier.json',import.meta.url)));
const native=createCoastPier({heightAt:()=>0,project:atlasProject,data});
const isCanopy=name=>name.startsWith('Paseo construido · 2024 · pergola-');
const buffer=a=>Buffer.from(a.buffer,a.byteOffset,a.byteLength);
const digest=rows=>{
 const h=createHash('sha256');
 for(const [name,attrs,index] of rows.sort(([a],[b])=>a.localeCompare(b))){
  h.update(name);
  for(const [key,value] of Object.entries(attrs).sort(([a],[b])=>a.localeCompare(b)))h.update(key).update(buffer(value));
  if(index)h.update(buffer(index));
 }
 return h.digest('hex');
};
const workerShape=(payload,filter)=>digest(payload.objects.filter(filter).map(o=>{
 const g=payload.geometries[o.geometry];
 return [o.name,Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array])),g.index?.array];
}));
const authored=native.sites['pantalan-paseo'].currentGroup.children.filter(m=>isCanopy(m.name));
assert.equal(authored.filter(m=>m.name.endsWith(' · wood')).length,7);
assert.equal(authored.filter(m=>m.name.endsWith(' · wood')).reduce((n,m)=>n+m.geometry.attributes.position.count/(m.userData.component==='pergola-7'?36:24),0),600);
const serialized=current.objects.filter(o=>isCanopy(o.name));
assert.equal(serialized.filter(o=>o.name.endsWith(' · wood')).length,7);
assert.ok(serialized.every(o=>o.visibility===1),'Pérgolas contemporáneas en estado histórico');
const nativeShape=digest(authored.map(m=>[m.name,Object.fromEntries(Object.entries(m.geometry.attributes).map(([k,a])=>[k,a.array])),m.geometry.index?.array]));
const actualShape=workerShape(current,o=>isCanopy(o.name));
assert.equal(actualShape,nativeShape,'Modelo de las pérgolas distinto entre la carga nativa y la serializada');
assert.notEqual(workerShape(old,o=>isCanopy(o.name)),actualShape,'El worker está sirviendo la forma anterior');
const unaffected=o=>!isCanopy(o.name);
assert.equal(workerShape(old,unaffected),workerShape(current,unaffected),'Geometría fuera de la intervención o histórica distinta');
const metadata=payload=>payload.objects.filter(unaffected).map(o=>[o.name,o.visibility,o.matrix,o.materialKind,o.cast,o.receive]);
assert.deepEqual(metadata(old),metadata(current),'Cambio de fase o posición fuera de la intervención');
assert.deepEqual(old.publicDeck,current.publicDeck);
assert.deepEqual(old.pavement,current.pavement);
console.log('Pantalán worker: 7 pérgolas y 600 lamas, mismos buffers que la geometría nativa, histórico/mar y superficies transitables intactos.');
console.log('SHA-256 de mallas de pérgolas idénticas:',nativeShape);
native.dispose();
