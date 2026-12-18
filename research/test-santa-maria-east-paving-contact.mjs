// CPU-only regression for the real progressive Atlas / Simulador assembly.
// Compare the previous eastern pavement ring, not an earlier version of the
// staircase or pilaster. The consultation photographs are not test inputs.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const read=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
const json=name=>JSON.parse(read(name));
const {fetch:originalFetch}=globalThis;
let priorPavingRing=false;
globalThis.fetch=async (url,...args)=>{
 const file=String(url).split('/assets/').at(-1);
 if(!file||file===String(url))return originalFetch(url,...args);
 const content=read('assets/'+file);
 if(!priorPavingRing||file!=='data/santa-maria-context.json')return new Response(content);
 const previous=JSON.parse(content),ring=previous.corridorSurfaces.find(p=>p.id==='santa-maria-pavimento-cavallers-0').holes[0];
 ring[2]=[-0.2788880654,39.6791941834];ring[3]=[-0.2789071012,39.6791593175];
 return Response.json(previous);
};
// Canvas/texture contents are not used in the triangle or mask test.
const canvas=new Proxy({createRadialGradient:()=>({addColorStop(){}}),getImageData:(_x,_y,width,height)=>({data:new Uint8ClampedArray(width*height*4)})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>canvas}),querySelector:()=>({checked:true})};
globalThis.createImageBitmap=async ()=>({width:64,height:32,close(){}});
const [T,{project,terrainSampler},{loadElevation},{loadHeritageCatalog,registerFrame,atlasProject},
 {buildHeritageModel,modelId,releaseModel},{conservationGround},{streetGeometry}]=await Promise.all([
 import('three'),import('../dist/js/territory-coordinates.js'),import('../dist/js/territory-ground.js'),
 import('../dist/js/territory-heritage-catalog.js'),import('../dist/js/territory-heritage-models.js'),
 import('../dist/js/territory-heritage-ground.js'),import('../dist/js/territory-street-surfaces.js')]);
const world=json('assets/territory/world.json'),grids=await loadElevation(world.terrain),heightAt=terrainSampler(grids),catalog=await loadHeritageCatalog(project);
const data=json('assets/network/3_-1.json'),road=data.roads.find(r=>r.id==='1204891837:0');
assert(road&&road.kind==='footway'&&road.foot&&!road.deck,'retained network sidewalk');
const roadMesh=new T.Mesh(streetGeometry({roads:[road]},heightAt),new T.MeshStandardMaterial({side:T.DoubleSide}));
const nativePlace=catalog.places.find(p=>p.id==='plaza-mayor'),frame=registerFrame(nativePlace,project),center=atlasProject(...catalog.records['santa-maria'].coordinate);
const co=Math.cos(1.173),si=Math.sin(1.173),pLocal=(x,z)=>frame.world(center.x+x*co+z*si,center.z-x*si+z*co);
const poses=[
 {id:'plaza',fov:43,eye:[3379.984346082042,55.660251859374824,-691.8106167304616],target:[3372.350052477705,54.90308528158292,-690.1373979274409]},
 {id:'lateral',fov:38,eye:[3376.745150001978,55.32550663547406,-695.6665224288544],target:[3373.000531508759,54.84308528158292,-690.8077538255718]}
];
const stairs='Escalinata norte · doble tramo y pretil macizo · stone',terminal='Escalinata norte · pilastra baja oriental · stone',stone='Pavimento y bordes · cavallers · paving';
const range=new T.Box3(new T.Vector3(3368,51,-700),new T.Vector3(3384,59,-679));
const ray=new T.Raycaster(),isInRange=o=>o.geometry.boundingBox&&range.intersectsBox(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));
let before,after;
for(const previous of [true,false]){
 priorPavingRing=previous;
 const model=await buildHeritageModel(modelId('santa-maria'),{...catalog,heightAt,project,needed:()=>true});
 const group=new T.Group(),material=new T.MeshStandardMaterial();
 const ground=conservationGround({group,material,heightAt,bounds:world.terrain.bounds});
 ground.setSource({relief:[model.relief],group:model.group});group.updateMatrixWorld(true);
 const meshes=[],terrain=[...group.children];
 model.group.traverseVisible(o=>{if(o.isMesh){o.geometry.computeBoundingBox();if(isInRange(o))meshes.push(o);}});
 meshes.push(...terrain,roadMesh);
 const {heights,width,height,left,top,metres}=model.pavement;
 function texel(x,z){
  const a=Math.floor((x-left)/metres),b=Math.floor((z-top)/metres),j=b*width+a;
  if(a<0||b<0||a>=width||b>=height||heights[j]===-32768)return 0;
  return a&&b&&a<width-1&&b<height-1&&[j-1,j+1,j-width,j+width].every(k=>heights[k]!==-32768)?255:128;
 }
 function first(){return ray.intersectObjects(meshes,false).find(h=>{
  const a=texel(h.point.x,h.point.z);
  return h.object===roadMesh?a===0:terrain.includes(h.object)?a!==255:true;
 });}
 function type(h){return !h?'void':h.object===roadMesh?'road':terrain.includes(h.object)?'terrain':h.object.name;}
 const inc=(count,name)=>{count[name]=(count[name]??0)+1;};
 const view=Object.fromEntries(poses.map(p=>{
  const C=new T.PerspectiveCamera(p.fov,1030/690,.2,65000);C.position.fromArray(p.eye);C.lookAt(new T.Vector3(...p.target));C.updateMatrixWorld();
  const hits={};ray.far=14;
  for(let y=305;y<=422;y+=3)for(let x=452;x<=617;x+=3){
   ray.setFromCamera(new T.Vector2((x+.5)/1030*2-1,1-(y+.5)/690*2),C);inc(hits,type(first()));
  }
  return [p.id,hits];
 }));
 const vertical={},steps=[];
 for(let z=8.32;z<=10.76;z+=.04)for(let x=19.8;x<=23.15;x+=.11){
  const p=pLocal(x,z);ray.set(new T.Vector3(p.x,56,p.z),new T.Vector3(0,-1,0));ray.far=6;
  const h=first(),label=type(h);inc(vertical,label);
  if(label===stairs||label===terminal)steps.push(h.point.y);
 }
 const fixed=[stairs,terminal].map(name=>meshes.find(m=>m.name===name));
 assert(fixed.every(m=>m?.isMesh),'original stair and separate standalone pilaster');
 const metadata={view,vertical,steps,fixed:fixed.map(m=>m.geometry.attributes.position.array.slice()),
  relief:model.relief.delta.slice(),grid:model.relief.bounds};
 if(previous)before=metadata;else after=metadata;
 releaseModel(model.group);releaseModel(group);material.dispose();
}
assert.deepEqual(after.grid,before.grid);
assert.deepEqual(after.relief,before.relief,'no resampling of MDT or relief');
assert.deepEqual(after.fixed,before.fixed,'stone stair and pilaster geometry unchanged');
assert.deepEqual(after.steps,before.steps,'all usable tread controls resolve to the same stone at the same height');
for(const id of ['plaza','lateral']){
 assert(before.view[id].road>90,`retired pavement exposes the fallback sidewalk in ${id}`);
 assert.equal(after.view[id].road??0,0,`no street-ribbon protrusion in ${id}`);
}
assert.equal(after.vertical.road??0,0);assert.equal(after.vertical.terrain??0,0);assert.equal(after.vertical.void??0,0);
assert.equal(before.vertical.road+before.vertical.terrain+before.vertical.void,after.vertical[stone]-before.vertical[stone]);
console.log(JSON.stringify({profile:'CPU, native territorial model and pavement mask, not a rendered screenshot',
 before:{view:before.view,vertical:before.vertical},after:{view:after.view,vertical:after.vertical},
 fixedStairHits:after.steps.length,rawTerrainAndStairUnchanged:true},null,2));
releaseModel(roadMesh);
