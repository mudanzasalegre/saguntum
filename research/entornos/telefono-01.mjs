// Mobile resident limit, near-field visit and phone assets in CPU.
import {T,assert,catalog,js,doc,at,report,project,height,grids} from './cpu.mjs';
import {readFileSync as file} from 'node:fs';
const {createHeritage}=await js('territory-heritage');
const errors=[],scene=new T.Scene();
globalThis.matchMedia=()=>({matches:true});
const app=await createHeritage({scene,heightAt:height,project,grids,mobile:true,
 onError:e=>{errors.push(e);console.error(e.message,e.stack);}});
const {x,z}=catalog.places.find(o=>o.id==='santa-maria');
app.update(x,z,24,'santa-maria',0,null,true);
for(let i=0;i<220&&app.stats.loading;i++)await new Promise(resolve=>setTimeout(resolve,30));
assert.deepEqual(errors,[]);
assert.deepEqual(app.stats.loaded,['plaza-mayor']);
assert.deepEqual(app.stats.requested,['plaza-mayor']);
assert.equal(app.stats.lastPreparation?.level,'patrimonial');
assert.equal(app.stats.loading,false);
const prior=app.stats.lastPreparation;
const tiles=[];
app.group.traverse(o=>{if(o.isMesh&&o.userData.santaMariaContext&&o.userData.entorno)tiles.push(o)});
assert.equal(tiles.length,5);
const textures=new Set();
for(const {material:m,userData:d,visible} of tiles){
 assert(visible);
 for(const t of [m.map,m.normalMap,m.roughnessMap]){
  assert(t?.isDataTexture&&t.generateMipmaps);
  textures.add(t);
 }
 assert.equal(m.bumpMap,d.streetCourse?m.roughnessMap:null);
}
assert.equal(textures.size,6);
const bytes=[...textures].reduce((s,t)=>s+t.image.data.byteLength,0);
assert.equal(bytes,3172480);
const visits=[];
for(const [id,stop] of [['santa-maria','santa-maria-cavallers'],['santa-maria','santa-maria-sagrario'],['plaza-mayor','plaza-soportales']]){
 const place=catalog.places.find(o=>o.id===id);
 app.setVisitStop(id,stop);
 app.update(place.x,place.z,14,id,0,null,true);
 assert.deepEqual(app.stats.loaded,['plaza-mayor']);
 assert.equal(app.stats.lastPreparation,prior);
 assert.equal(app.stats.visit.place,id);
 assert.equal(app.stats.visit.stop,stop);
 visits.push(id+'/'+stop);
}
assert.deepEqual(errors,[]);
const releases=new Map();
for(const t of textures)t.addEventListener('dispose',()=>releases.set(t,(releases.get(t)||0)+1));
app.dispose();
assert.equal(releases.size,6);
assert([...releases.values()].every(count=>count===1));
const light=[];
for(const id of ['santa-maria','plaza-mayor']){
 const p=doc('mobile/places.json').find(place=>place.id===id);
 const data=file(at('assets/mobile/'+id+'.mesh'));
 const radius=data.readFloatLE(0),verts=data.readUInt16LE(4),faces=data.readUInt16LE(6);
 assert.equal(radius,p.radius);
 assert(faces>=512&&faces<=1050);
 assert.equal(data.byteLength,8+6*verts+9*faces+578);
 const stops=JSON.parse(file(at(p.guide))).stops;
 assert.equal(stops.length,16);
 light.push({id,radius,verts,faces,stops:stops.length});
}
report('prueba-01-telefono.json',{mobileQuality:0,loaded:prior.id,visits,bytes,textures:textures.size,disposals:releases.size,light});
