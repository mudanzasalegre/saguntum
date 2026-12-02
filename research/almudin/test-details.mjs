import fs from 'node:fs';
import assert from 'node:assert/strict';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {createPlazaMayor}=await import('../../dist/js/plaza-mayor.js');
const read=name=>JSON.parse(fs.readFileSync(new URL('../../dist/assets/data/'+name+'.json',import.meta.url)));
const context=read('plaza-mayor-context'),guide=read('plaza-mayor-visit');
const ctx=new Proxy({},{get:(target,key)=>target[key]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.Image=class {};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
let ready;
T.TextureLoader.prototype.load=(url,callback)=>{
 assert(url.endsWith('/almudin/detalles.webp'));
 const texture=new T.Texture();
 ready=()=>callback(texture);return texture;
};
const {group}=createPlazaMayor({project,contextData:context,visitData:guide});
const {visit}=group.userData;
const details=[];group.traverse(m=>{if(m.userData.photographicDetail)details.push(m);});
assert.equal(details.length,2);
assert(details.every(m=>!m.visible));
visit.setReadingMode('periods');ready();assert(details.every(m=>!m.visible));
visit.setReadingMode('materials');
assert(details.every(m=>m.visible));
assert.equal(details[0].material.map,details[1].material.map);
group.updateMatrixWorld(true);
for(const mesh of details){
 assert.equal(mesh.parent.name,'Plaça Major 17');
 const comp=mesh.userData.component;
 const focus=visit.focuses[comp==='almudin-hojas'?'plaza-almudin':'plaza-escudo'];
 const eyes=[focus.closeOffset,focus.offset].map(offset=>focus.target.clone().add(new T.Vector3(...offset)));
 const b=new T.Box3().setFromObject(mesh);const target=b.getCenter(new T.Vector3());
 const surfaces=[];group.traverseVisible(o=>{if(o.isMesh)surfaces.push(o);});
 for(const eye of eyes){
  const first=new T.Raycaster(eye,target.clone().sub(eye).normalize()).intersectObjects(surfaces,false)[0];
  assert.equal(first?.object.name,mesh.name,'Sight line to '+comp+' met '+first?.object.name);
 }
 const uv=mesh.geometry.getAttribute('uv');
 assert(Array.from(uv.array).every(x=>Number.isFinite(x)&&x>=0&&x<=1));
}
assert.deepEqual(guide.stops.filter(s=>s.sourceIds?.includes('pm-portal-2018')).map(s=>s.id),['plaza-almudin','plaza-escudo']);
console.log('Two mapped details, four sight lines, photograph fallback and interpretation mode passed.');
