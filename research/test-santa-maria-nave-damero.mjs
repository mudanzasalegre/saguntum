import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const drawings=[];
globalThis.document={
 createElement(){
  const output={};
  let rgba='',coords=[];
  const ctx=new Proxy({},{get:(o,k)=>o[k]??(
    k==='createRadialGradient'?()=>({addColorStop(){}}):
    k==='beginPath'?()=>{coords=[];}:
    k==='moveTo'||k==='lineTo'?(...p)=>coords.push(p):
    k==='fill'?()=>{if(output.width===1024&&coords.length===4)drawings.push({color:rgba,points:[...coords]});}:
    ()=>{}),set:(o,k,v)=>{if(k==='fillStyle')rgba=v;return (o[k]=v,true);}});
  output.getContext=()=>ctx;
  return output;
 },querySelector:()=>({checked:true})
};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const record=read('landmarks.json').sites.find(s=>s.id==='santa-maria');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const inputs={record,project,heightAt:()=>45,visitData:read('santa-maria-visit.json')};
const church=createSantaMaria(inputs);church.group.updateMatrixWorld(true);
const visit=church.group.userData.visit,floor=church.group.children.find(m=>m.userData.materialKind==='dameroNaves');
assert(floor?.isMesh);assert.equal(floor.userData.component,'pavimento');
assert.equal(floor.material.map.name,'Santa María · suelo: damero en diagonal');
assert.deepEqual([floor.material.map.image.width,floor.material.map.image.height],[1024,1024]);
const [x0,z0,x1,z1]=visit.qa.naveFloor.texture,uv=floor.geometry.attributes.uv,v=floor.geometry.attributes.position;
assert(v.count>24);
for(let i=0;i<uv.count;i++){
 assert(Math.abs(uv.getX(i)-(v.getX(i)-x0)/(x1-x0))<.00001);
 assert(Math.abs(uv.getY(i)-(1-(v.getZ(i)-z0)/(z1-z0)))<.00001);
}
assert(drawings.length>3000,drawings.length);assert.equal(new Set(drawings.map(x=>x.color)).size,8);
const probe=drawings.find(x=>x.points.flat().every(v=>v>20&&v<1004)),p=probe.points[0],q=probe.points[1];
assert(Math.abs(Math.abs((p[0]-q[0])*(x1-x0))/Math.abs((p[1]-q[1])*(z1-z0))-1)<1e-8);
const hits=[];
for(const [x,z] of [[-1,-22],[-1,-9],[-1,4],[10,-9],[-12,-9],[16,-6]]){
 const a=church.group.localToWorld(new THREE.Vector3(x,1,z));
 const hit=new THREE.Raycaster(a,new THREE.Vector3(0,-1,0),.01,2).intersectObject(floor,false)[0];
 assert(hit);const local=church.group.worldToLocal(hit.point);
 assert(Math.abs(local.y-.12)<.00001,JSON.stringify(local));hits.push(local.y);
}
let n=null;
const digest=(m,filter)=>{const h=createHash('sha256');let n=0;for(const x of m.group.children){if(!x.isMesh||!filter(x))continue;++n;h.update(x.name);for(const a of Object.values(x.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));}return [n,h.digest('hex')];};
if(process.argv[2]){
 const base=(await import(pathToFileURL(process.argv[2]).href)).createSantaMaria(inputs);
 const before=base.group.userData.visit;
 const ignore=m=>m.userData.component!=='pavimento';
 assert.deepEqual(digest(church,ignore),digest(base,ignore));n=digest(church,ignore)[0];
 const mapping=base.group.children.find(x=>x.userData.component==='pavimento');
 for(const k of ['position','normal','color'])assert.deepEqual(mapping.geometry.attributes[k].array,floor.geometry.attributes[k].array);
 for(const c of ['plan','focuses'])assert.deepEqual(visit[c],before[c]);
 for(const c of ['floorSamples','openings'])assert.deepEqual(visit.qa[c],before.qa[c]);
 assert.deepEqual(church.patches,base.patches);
}
visit.setSection(true);assert(floor.visible);visit.setSection(false);assert(floor.visible);
if(process.argv[3]) writeFileSync(process.argv[3],JSON.stringify({drawings,registration:visit.qa.naveFloor}));
console.log(JSON.stringify({drawings:drawings.length,distinctTileShades:8,probes:hits.length,unchanged:n,cameraUnchanged:true,scenario:'procedural, no image pixels, no physical measurements'}));
