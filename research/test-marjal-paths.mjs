import assert from 'node:assert/strict';
import {test} from 'node:test';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const fs=await import('node:fs'),{gunzipSync}=await import('node:zlib');
const source=name=>{
 const path='dist/assets/data/'+name+'.json';
 return JSON.parse(fs.existsSync(path)?fs.readFileSync(path):gunzipSync(fs.readFileSync(path+'.gz')));
};
const {project,utmToAtlas}=await import('../dist/js/territory-coordinates.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const {marshWidth,marshPaths}=await import('../dist/js/marjal-paths.js');
const {streetGeometry}=await import('../dist/js/territory-street-surfaces.js');
const {pavingTexture}=await import('../dist/js/street-materials.js');
const {createLandscapeWaterMask,createLandscapeEnvironment}=await import('../dist/js/landscape-environment.js');
const {createMarshLandscape}=await import('../dist/js/landscape-marjal.js');
const data=source('marjal-cartography'),record=source('landscape-marjal').sites[0],water=source('marjal-water');
const mask=createLandscapeWaterMask(water,atlasProject);
const heightAt=(x,z)=>1.4+.12*Math.sin(x*.2+z*.3);
function checkDry(geometry){
 const p=geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
   assert(Number.isFinite(x+z+h));
   assert(!mask.isWater(x,z),[x,z]);
 }
}
test('Both street layers trace the same 14 dry routes, beside the timber decks',()=>{
 const {mesh,used}=marshPaths({T,roads:data.roads,project:atlasProject,heightAt,
   inside:(x,z)=>!mask.isWater(x,z),pavingTexture});
 assert.equal(used.size,14);
 assert(mesh.geometry.index.count<3*84000);
 checkDry(mesh.geometry);
 const byWay=new Map();
 for(const r of data.roads.filter(r=>used.has(r.id))){
   assert.equal(marshWidth({...r,surface:'wood'}),0);
   assert.equal(marshWidth({...r,bridge:true}),0);
   assert.equal(marshWidth({...r,deck:[1,1]}),0);
   assert.equal(marshWidth({...r,kind:'service'}),0);
   const p=r.coordinates.map(q=>project(...q));
   let length=0;
   for(let i=1;i<p.length;i++)length+=Math.hypot(p[i].x-p[i-1].x,p[i].z-p[i-1].z);
   byWay.set(+r.osmId,length);
 }
 assert.equal(Math.round([...byWay.values()].reduce((a,b)=>a+b)),8256);
 const fragments=[];
 for(const file of fs.readdirSync('dist/assets/network').filter(k=>k.endsWith('.json'))){
   const {roads=[]}=JSON.parse(fs.readFileSync('dist/assets/network/'+file));
   for(const r of roads){
     if(!marshWidth(r))continue;
     assert.equal(r.width,marshWidth(r));
     assert(byWay.has(r.osm));fragments.push(r);
     const p=r.points;
     for(let i=1;i<p.length;i++)byWay.set(r.osm,byWay.get(r.osm)-Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));
   }
 }
 assert.equal(fragments.length,47);
 for(const [id,residual] of byWay)assert(Math.abs(residual)<1,[id,residual]);
 const g=streetGeometry({roads:fragments},heightAt);
 const {streetProfile:profile,position:p,uv}=g.attributes;
 let centres=0;
 for(let i=0;i<p.count;i++){
   assert.equal(profile.getW(i),11);
   assert(profile.getZ(i)>.66);
   if(uv.getX(i)!==0)continue;
   centres++;
   const x=p.getX(i),z=p.getZ(i);
   const h=p.getY(i)-heightAt(x,z);
   const tip=Math.hypot(x-4636.5,z-5347.6);
   const taper=profile.getZ(i)<1&&tip<15?(1-tip/15)*.068:0;
   assert(Math.abs(h-(profile.getZ(i)>1?.20:.084-taper))<.0002);
   const q=atlasProject(...utmToAtlas(x,z));
   assert(!mask.isWater(q.x,q.z));
 }
 assert(centres>5500);
});
test('Clearings stay on land and retain the original pedestrian and water exclusions',()=>{
 const {sites}=createMarshLandscape({data,project:atlasProject,records:{[record.id]:record},heightAt});
 const site=sites[record.id];
 const gravel=site.group.getObjectByName('Marjal · claros junto a los observatorios');
 assert(gravel.geometry.index.count>10000);
 checkDry(gravel.geometry);
 assert.equal(site.vegetationExclusions.length,5);
 assert.equal(site.stats.mappedObservatories,6);
 assert.deepEqual(site.excludedRoadIds,record.survey.boardwalks.map(r=>r.id));
 assert.equal(Object.keys(site.focuses).length,8);
});
test('Shore shading is confined to the nine mapped lagoons and releases its textures',()=>{
 for(const mobile of [false,true]){
   const env=createLandscapeEnvironment({data:water,project:atlasProject,mask,mobile});
   let live=0,reflective=0;
   for(const mesh of env.waters){
     const surface=mask.surfaces.find(s=>s.id===mesh.userData.surfaceIds[0]);
     assert.equal(mesh.position.y,surface.levelM);
     const mat=mesh.material;
     if(surface.kind!=='lagoon'){
       assert(!mat.uniforms?.bankMap);
       assert.notEqual(mat.customProgramCacheKey?.(),'marjal-water-edge-v1');
       continue;
     }
     let shader=mat;
     if(!mat.uniforms){
       shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'};
       mat.onBeforeCompile(shader);
       assert(shader.fragmentShader.includes('sediment'));
     }else{
       reflective++;
       assert(shader.fragmentShader.includes('float openWater'));
     }
     const map=shader.uniforms.bankMap.value;
     assert(map.image.width<=512&&map.image.height<=512);
     assert(map.image.data.some(x=>x<24));
     assert(map.image.data.some(x=>x>39));
     live++;map.addEventListener('dispose',()=>live--);
   }
   assert.equal(live,9);
   assert.equal(reflective,1);
   env.dispose();assert.equal(live,0);
 }
});
