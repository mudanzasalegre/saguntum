import {T,assert,catalog,js,doc,report,atlasProject,grids,releaseModel} from './cpu.mjs';
import {supports} from './apoyos-01.mjs';
import {createHash} from 'node:crypto';
const hash=a=>createHash('sha256').update(a).digest('hex');
const {createSacredHeritage}=await js('heritage-sacred');
const {createHeightSampler,buildTerrainGeometry}=await js('terrain');
const {createUrbanSurface}=await js('urban-surface');
const {documentData}=await js('territory-heritage-catalog');
const elevation=await documentData('elevation'),raw=createHeightSampler(elevation);
const source=createSacredHeritage({waitForGround:true,project:atlasProject,data:catalog.area,
 include:key=>key==='santa-maria',landmarks:catalog.records,heightAt:raw,
 santaMariaVisit:{...doc('data/santa-maria-visit.json'),plan:doc('data/santa-maria-plan.json')},
 santaMariaContext:doc('data/santa-maria-context.json'),plazaContext:doc('data/plaza-mayor-context.json'),
 berenguerContext:doc('data/berenguer-context.json')});
const classic=source.sites['santa-maria'].userData.context;
const graded=createUrbanSurface({data:{},heightAt:raw,patches:source.patches}).groundHeight;
const ground=buildTerrainGeometry(elevation,graded,source.patches,{queryOnly:true}).meshHeightAt;
const views=[];
for(const adjustment of [0,.02,0]){
 classic.bindGround((x,z)=>ground(x,z)+adjustment);
 const pieces=[];
 classic.group.traverse(o=>{if(o.isMesh&&o.userData.entorno)pieces.push(o);});
 assert.equal(pieces.length,5);
 const square=pieces.find(o=>o.userData.entorno==='tarongers');
 assert.equal(square.userData.tarongers.units,64);
 const kit=classic.ownedResources.entornoPiedra;
 assert.equal(kit.size,2);
 classic.setReadingMode('periods');
 assert(pieces.every(o=>!o.material.map&&!o.material.normalMap&&!o.material.roughnessMap&&!o.material.bumpMap));
 classic.setReadingMode('materials');
 assert(pieces.every(o=>o.material.map&&o.material.normalMap&&o.material.roughnessMap));
 for(const {material:m,userData:d} of pieces)assert.equal(m.bumpMap,d.streetCourse?m.roughnessMap:null);
 const all=[];classic.group.traverse(o=>{if(o.isMesh)all.push(o);});
 views.push({count:classic.ownedResources.textures.length,work:square.userData.tarongers,supports:supports(all),
   albedo:hash(square.material.map.image.data),position:hash(square.geometry.attributes.position.array)});
}
assert.deepEqual(views[0],views[2]);
assert.notEqual(views[0].position,views[1].position);
assert.equal(views[0].count,views[1].count);
let releases=0;
for(const item of classic.ownedResources.entornoPiedra.values())for(const k of ['map','normalMap','roughnessMap'])item[k].addEventListener('dispose',()=>releases++);
classic.dispose();
assert.equal(releases,6);
let msg=null;
globalThis.self=globalThis;
globalThis.postMessage=payload=>{msg=payload;};
await js('territory-heritage-worker-source');
await self.onmessage({data:{grids}});
await self.onmessage({data:{id:'plaza-mayor'}});
assert(msg&&!msg.error,msg?.error);
const {objects,geometries,materials,textures}=msg;
const pieces=objects.filter(o=>textures[materials[o.materials[0]]?.map]?.name?.startsWith('Suelo · '));
const streets=pieces.filter(o=>o.name.endsWith(' · sett'));
assert.equal(streets.length,2);
for(const o of streets){
 const m=materials[o.materials[0]];
 assert.equal(m.bumpMap,m.roughnessMap);
 assert(m.normalMap!==undefined&&m.normalMap!==m.roughnessMap);
 assert.equal(textures[m.bumpMap].format,T.RGFormat);
 assert(Math.abs(m.options.bumpScale-.01104)<1e-8);
}
const main=pieces.find(o=>o.name.startsWith('Plaça dels Tarongers')&&o.materialKind==='paving');
assert(main&&pieces.length===5);
assert(geometries[main.geometry].attributes.position.array.length/9>14000);
assert.equal(views[0].work.after-views[0].work.before,3720);
const maps=textures.filter(t=>t.name.startsWith('Suelo · '));
assert.equal(maps.length,6);assert(maps.every(t=>t.data.byteLength&&t.generateMipmaps));
const albedo=textures[materials[main.materials[0]].map].data;
assert.equal(hash(albedo),views[0].albedo);
// Feed the real packet back through the shipping loader in this CPU process.
// Only the Worker transport is in memory. All materials are reconstructed.
const {heritageWorker}=await js('territory-heritage-loader');
globalThis.Worker=class{
 postMessage(request){
  if(request.id===msg.id)queueMicrotask(()=>this.onmessage({data:msg}));
 }
 terminate(){}
};
const transport=heritageWorker(grids);
const received=await transport.load(msg.id);
transport.dispose();
for(const o of pieces){
 const reconstructed=received.group.getObjectByName(o.name).material;
 const {map,normalMap,bumpMap,roughnessMap}=reconstructed;
 assert(map.isDataTexture&&normalMap.isDataTexture&&roughnessMap.isDataTexture);
 assert.equal(bumpMap,streets.includes(o)?roughnessMap:null);
 if(bumpMap)assert.equal(bumpMap.format,T.RGFormat);
}
releaseModel(received.group);
const workerParts=objects.filter(o=>/sagrario · sett|Mediodía.*iron/.test(o.name)).map(o=>{
 const attr=geometries[o.geometry].attributes.position;
 return {name:o.name,geometry:new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(attr.array,attr.size))};
});
const out={classic:views,textureDisposal:releases,workerSource:{pieces:pieces.length,visible:objects.length,supports:supports(workerParts),
 triangles:geometries[main.geometry].attributes.position.array.length/9,textureCount:maps.length,
 coverage:msg.pavement.coverage,barriers:hash(msg.walkBarriers),albedo:hash(albedo)}};
report('perfiles-01.json',out);
