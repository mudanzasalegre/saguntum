import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const {Vector3,Raycaster}=await import('three');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>({checked:true})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const record=read('landmarks.json').sites.find(s=>s.id==='santa-maria');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const inputs={record,project,heightAt:()=>45,visitData:read('santa-maria-visit.json')};
const church=createSantaMaria(inputs),visit=church.group.userData.visit,w=visit.qa.westFacade.doorLeaves;
assert.deepEqual([w.studRows,w.featuredLeaves,w.upperFields,w.figuresCopied],[4,2,2,false]);
const wanted=['portaWestField','portaWestStud','portaWestScroll'];
const wall=church.group.children.filter(x=>wanted.includes(x.userData.materialKind));
assert.equal(wall.length,3);assert(wall.every(x=>x.userData.component==='portada-principal'));
const rays=[];
church.group.updateMatrixWorld(true);
for(const [x,y] of [[-.40,1.305],[-1.85,1.305],[-2.15,3.8],[-.40,3.8]]){
 const a=church.group.localToWorld(new Vector3(x,y,-28.06)),b=church.group.localToWorld(new Vector3(x,y,-27.58)),dir=b.clone().sub(a).normalize();
 const r=new Raycaster(a,dir,.001,4).intersectObjects(wall)[0];assert(r,JSON.stringify({x,y}));
 rays.push(r.object.userData.materialKind);
}
for(const u of [.042,.475,-.042,-.475]){
 const x=-1.1-u*3.71,y=.12+5.16*(.064+14*.0241);
 const a=church.group.localToWorld(new Vector3(x,y,-28.06)),b=church.group.localToWorld(new Vector3(x,y,-27.58));
 const match=new Raycaster(a,b.clone().sub(a).normalize(),.001,4).intersectObjects(wall)[0];
 assert.equal(match?.object.userData.materialKind,'portaWestStud');rays.push('portaWestStud');
}
const hash=(m,filter)=>{const h=createHash('sha256');let n=0;for(const x of m.group.children){if(!x.isMesh||!filter(x))continue;++n;h.update(x.name);for(const a of Object.values(x.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));}return [n,h.digest('hex')];};
let n=null;
if(process.argv[2]){
 const base=(await import(pathToFileURL(process.argv[2]).href)).createSantaMaria(inputs);
 const before=base.group.userData.visit;
 const unchanged=m=>m.userData.component!=='portada-principal'||!['brass',...wanted].includes(m.userData.materialKind);
 assert.deepEqual(hash(church,unchanged),hash(base,unchanged));n=hash(church,unchanged)[0];
 for(const c of ['plan','focuses'])assert.deepEqual(visit[c],before[c]);
 assert.deepEqual(visit.qa.openings,before.qa.openings);assert.deepEqual(church.patches,base.patches);
 if(process.argv[3]){
  const dump=scene=>scene.group.children.filter(x=>x.isMesh&&x.userData.component==='portada-principal'&&
   ['brass',...wanted].includes(x.userData.materialKind)).map(x=>({
    kind:x.userData.materialKind,position:[...x.geometry.attributes.position.array],normals:[...x.geometry.attributes.normal.array],colors:[...x.geometry.attributes.color.array]
   }));
  writeFileSync(process.argv[3],JSON.stringify({before:dump(base),after:dump(church)}));
 }
}
visit.setSection(true);assert(wall.every(x=>x.visible===false));visit.setSection(false);assert(wall.every(x=>x.visible===true));
const photo=inputs.visitData.stops.find(s=>s.id==='santa-maria-portada-principal').gallery.photos.find(x=>x.src.endsWith('hojas.webp'));
assert(photo?.license==='CC BY-SA 3.0'&&photo.author==='Joanbanjo');
console.log(JSON.stringify({w,rays,untouchedBuffers:n,unchangedGround:true,section:true,credits:true}));
