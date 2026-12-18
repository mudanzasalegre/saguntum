// Node 24, vendored Three, optional --baseline for unrelated meshes.
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createSantaMaria}=await import('../dist/js/santa-maria.js');
const ctx=new Proxy({},{get:(o,k)=>o[k]??(k==='createRadialGradient'?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({getContext:()=>ctx}),querySelector:()=>({checked:true})};
const read=name=>JSON.parse(readFileSync(new URL('../dist/assets/data/'+name,import.meta.url),'utf8'));
const landmarks=read('landmarks.json').sites,record=landmarks.find(s=>s.id==='santa-maria'),calvari=landmarks.find(s=>s.id==='calvario');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const inputs={record,project,heightAt:()=>45,visitData:read('santa-maria-visit.json')};
const church=createSantaMaria(inputs),visit=church.group.userData.visit;
const [featuring,christ]=visit.qa.knownTowerBells;assert.equal(featuring.face,'plaça');assert.equal(featuring.id,null);
assert.equal(featuring.faceStraps,3);assert.equal(featuring.faceCrossBraces,2);assert.equal(christ.face,'calvari');assert.equal(christ.id,'crist-rei');assert.equal(christ.diameter,.86);assert.equal(christ.height,.65);
const calvariW=project(...calvari.coordinate),from=project(...record.towerCoordinate),c=Math.cos(church.frame.yaw),s=Math.sin(church.frame.yaw),vec=[calvariW.x-from.x,calvariW.z-from.z],calvariLocal=[vec[0]*c-vec[1]*s,vec[0]*s+vec[1]*c];
assert(calvariLocal[0]<0&&Math.abs(calvariLocal[0])>Math.abs(calvariLocal[1]),'published Calvari lies toward the local -x face');
const exam=(kind)=>church.group.getObjectByName('Santa María · campanas · '+kind),bronze=exam('bronceCrist');assert(bronze?.isMesh&&exam('broncePlaça')?.isMesh);
const box=bronze.geometry.boundingBox;
assert(Math.abs(box.max.x-box.min.x-.86)<.0001);
assert(Math.abs(box.max.z-box.min.z-.86)<.0001);
assert(Math.abs(box.max.y-box.min.y-.65)<.002,'inventory dimensions of the actual bronze envelope');
const yoke=exam('trujaRoja'),straps=exam('trujaHierro');assert(yoke?.isMesh&&straps?.isMesh);
assert(yoke.geometry.boundingBox.min.y>=featuring.lipY+1.019,'wood starts on top of bronze');
assert(yoke.geometry.boundingBox.max.y>featuring.lipY+2.35,'the photographed yoke is tall, not the original horizontal cube');
assert.equal(church.group.getObjectByName('Santa María · reloj · esferaReloj').isMesh,true);
assert.equal(visit.stats.stops,16);assert.equal(visit.qa.tower.overallHeight,58);
assert.equal(visit.selectFocus('santa-maria-campanario').id,'santa-maria-campanario');
assert(visit.qa.openings.filter(s=>s.kind==='belfry').length===4);
const collect=(model,component)=>model.group.children.filter(o=>o.isMesh&&o.userData.component===component);
let meshes=null;
const h=m=>{const out=createHash('sha256');let n=0;for(const o of m.group.children){if(!o.isMesh||o.userData.component==='campanas')continue;++n;out.update(o.name);for(const a of Object.values(o.geometry.attributes))out.update(Buffer.from(a.array.buffer,a.byteOffset,a.byteLength));}return [n,out.digest('hex')];};
let baseline=null;
if(process.argv.includes('--baseline')){
 baseline=(await import(pathToFileURL(process.argv[process.argv.indexOf('--baseline')+1]))).createSantaMaria(inputs);
 const bv=baseline.group.userData.visit;assert.deepEqual(h(church),h(baseline));meshes=h(church)[0];
 for(const a of ['focuses','plan'])assert.deepEqual(visit[a],bv[a]);
 for(const a of ['tower','openings'])assert.deepEqual(visit.qa[a],bv.qa[a]);
 assert.deepEqual(church.patches,baseline.patches);
}
if(process.argv.includes('--triangles')){
 const dest=process.argv[process.argv.indexOf('--triangles')+1];
 const dump=m=>collect(m,'campanas').map(o=>({kind:o.userData.materialKind,positions:[...o.geometry.attributes.position.array],normals:[...o.geometry.attributes.normal.array]}));
 writeFileSync(dest,JSON.stringify({featuring,christ,before:baseline?dump(baseline):[],after:dump(church)}));
}
console.log(JSON.stringify({pass:true,plazaFront:featuring,cristRei:christ,calvariLocal,unchangedMeshes:meshes,holes:visit.qa.openings.filter(o=>o.kind==='belfry').length,clockUnchanged:true}));
