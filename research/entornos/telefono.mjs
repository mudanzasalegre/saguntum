// Mobile application manager in CPU. Light mesh and stop tables are read
// from the package as shipped, without opening a browser or downloading files.
import {T,assert,catalog,js,doc,at,report,project,height,grids,modelId,unpack} from './cpu.mjs';
import {readFileSync as file} from 'node:fs';
const {createHeritage}=await js('territory-heritage');
globalThis.matchMedia=()=>({matches:true});
const ids=process.argv.slice(2);
if(!ids.length)ids.push('juderia');
const rows=[];
for(const id of ids){
 const model=modelId(id);
 const place=catalog.places.find(o=>o.id===id);
 const light=doc('mobile/places.json').find(place=>place.id===id);
 assert(place&&light,id);
 const data=file(at('assets/mobile/'+id+'.mesh'));
 const radius=data.readFloatLE(0),verts=data.readUInt16LE(4),faces=data.readUInt16LE(6);
 assert.equal(radius,light.radius);assert(verts&&faces);
 assert.equal(data.byteLength,8+6*verts+9*faces+578);
 const stops=JSON.parse(unpack(file(at(light.guide)))).stops;
 assert(stops?.length);
 const errors=[],scene=new T.Scene();
 const app=await createHeritage({scene,heightAt:height,project,grids,mobile:true,
  onError:e=>{errors.push(e);console.error(e.message,e.stack);}});
 app.update(place.x,place.z,24,id,0,null,true);
 for(let i=0;i<320&&app.stats.loading;i++)await new Promise(resolve=>setTimeout(resolve,30));
 assert.deepEqual(errors,[]);
 assert.deepEqual(app.stats.loaded,[model]);
 assert.deepEqual(app.stats.requested,[model]);
 assert.equal(app.stats.lastPreparation?.level,'patrimonial');
 assert.equal(app.stats.loading,false);
 const prior=app.stats.lastPreparation;
 const meshes=[],courses=[];
 app.group.traverse(o=>{
  if(!o.isMesh)return;
  meshes.push(o);
  if(o.userData.streetCourse)courses.push(o);
 });
 for(const o of courses){
  assert(o.material.map&&o.material.bumpMap,o.name);
 }
 if(id==='juderia'){
  const ant=courses.find(o=>o.userData.component==='juderia-antigons');
  assert(ant&&ant.geometry.attributes.position.count/3>2900);
 }
 for(const stop of stops){
  const key=stop.id;
  assert(key,id);
  app.setVisitStop(id,key);
  app.update(place.x,place.z,14,id,0,null,true);
  assert.deepEqual(app.stats.loaded,[model]);
  assert.equal(app.stats.lastPreparation,prior);
  assert.equal(app.stats.visit.place,id);
  assert.equal(app.stats.visit.stop,key);
 }
 assert.deepEqual(errors,[]);
 const frees=new Map(courses.map(o=>[o.geometry,0]));
 for(const g of frees.keys())g.addEventListener('dispose',()=>frees.set(g,frees.get(g)+1));
 app.dispose();
 assert([...frees.values()].every(count=>count===1));
 rows.push({id,resident:model,mobileQuality:0,meshes:meshes.length,courses:courses.length,
  disposals:frees.size,stops:stops.length,light:{radius,verts,faces}});
}
report('prueba-telefono-'+ids.join('-')+'.json',rows);
