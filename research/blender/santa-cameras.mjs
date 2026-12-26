// Regenerate just the three covered views in the simulator. The ordinary
// Atlas and the simulator share eyes in the local drawing, including in portrait.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {readDocument} from '../site-pack/read.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {createSantaMaria}=await import('../../dist/js/santa-maria.js');
const {createHeightSampler}=await import('../../dist/js/terrain.js');
const data=name=>readDocument(new URL('../../dist/assets/data/'+name+'.json',import.meta.url));
const cameras=new URL('../../dist/assets/territory/visit-cameras.json',import.meta.url);
const canvas=new Proxy({createRadialGradient:()=>({addColorStop(){}})},{get:(v,k)=>v[k]??(()=>{}),set:(v,k,x)=>(v[k]=x,true)});
globalThis.document={createElement:()=>({getContext:()=>canvas}),querySelector:()=>({checked:true})};
const heightAt=createHeightSampler(data('elevation')),guide=data('santa-maria-visit');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const site=createSantaMaria({record:data('landmarks').sites.find(t=>t.id===guide.id),heightAt,visitData:guide,project});
site.group.updateMatrixWorld(true);
const visit=site.group.userData.visit,fixed=n=>Number(n.toFixed(4)),xyz=v=>v.toArray().map(fixed);
const source=readFileSync(cameras,'utf8');
let updated=source,count=0;
for(const stop of guide.stops.filter(s=>s.interiorView)){
 const focus=visit.focuses[stop.id],eye=focus.target.clone().add(new T.Vector3(...focus.offset));
 assert(focus.interiorView&&!focus.requiresSection&&focus.fitBounds===false);
 assert(Math.hypot(...focus.coordinates.map((x,i)=>x-stop.coordinate[i]))<1e-7);
 const cast=new T.Raycaster();
 for(const off of [focus.offset,focus.closeOffset]){
  const delta=new T.Vector3(...off),from=focus.target.clone().add(delta);
  cast.far=delta.length()-.05;cast.set(from,delta.normalize().negate());
  const hit=cast.intersectObject(site.group,true).find(h=>h.object.isMesh&&h.object.visible);
  assert(!hit,stop.id+' · '+hit?.object?.name);
  assert(from.y-site.frame.base>=1.8&&from.y-site.frame.base<=2.2);
 }
 const old=JSON.parse(source)[guide.id][stop.id];
 const entry={...old,target:xyz(focus.target),ground:fixed(heightAt(focus.target.x,focus.target.z)),
  wide:{eye:xyz(eye),fov:focus.fov},portrait:{eye:xyz(eye),fov:focus.fov+(stop.id==='santa-maria-capillas'?19:16)}};
 const a=JSON.stringify(stop.id)+':'+JSON.stringify(old);
 const b=JSON.stringify(stop.id)+':'+JSON.stringify(entry);
 assert.equal(source.split(a).length,2);
 updated=updated.replace(a,b);
 console.log(stop.id,entry.target,entry.wide.fov,entry.portrait.fov);
 count++;
}
assert.equal(count,3);
if(process.argv.includes('--write'))writeFileSync(cameras,updated);
else assert(updated===source,'Regenera las cámaras de Santa María con --write');
