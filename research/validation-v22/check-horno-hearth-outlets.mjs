import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'b5353e89085fe7576c914c55f95b77d94113c81e';
const source=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const classic='dist/js/horno.js',territorial='dist/js/territory-heritage-worker.js';
const native=source(classic),worker=source(territorial);
assert.match(worker,/function fy\(\{record:/);
assert.match(worker,/horno:\["horno","createHorno",\(\)=>Promise\.resolve\(\)\.then\(\(\)=>\(f7\(\),d7\)\)\]/);
(await import(url('research/three-test-loader.mjs'))).registerThreeTestLoader();
registerHooks({load(u,c,next){
 if(u===url(classic).href)return {source:native,format:'module',shortCircuit:true};
 if(u===url(territorial).href)return{source:worker+'\nf7(); export {fy as cpuHornoModel};\n',format:'module',shortCircuit:true};
 return next(u,c);
}});
const T=await import('three');
const canvas=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ? pathToFileURL(path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'@napi-rs/canvas/index.js')).href
 : '@napi-rs/canvas';
const {createCanvas}=await import(canvas);
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
const v=JSON.parse(source('dist/assets/data/horno-visit.json')),ctx=JSON.parse(source('dist/assets/data/horno-context.json'));
const shell='Alto Horno · coraza · plate';
const A=g=>Object.fromEntries(['position','normal','uv','color'].map(k=>[k,g[k].array]));
async function sample(p){
 const mod=await import(url(p));
 const model=(mod.createHorno||mod.cpuHornoModel)({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups=[],components=new Set();
 model.group.traverse(o=>{if(o.isMesh){components.add(o.userData.component);if(o.name===shell)groups.push(A(o.geometry.attributes));}});
 return {groups,components:[...components].sort(),doors:model.visit.qa.doors.map(d=>d.angle),profile:model.visit.qa.profile};
}
const a=await sample(classic),b=await sample(territorial);
assert.deepEqual(a,b);
assert.equal(a.groups.length,2);
assert.equal(a.doors.length,3);
assert.deepEqual(a.profile.slice(0,2).map(p=>p.y),[1.65,5.52]);
assert.deepEqual(a.components.filter(s=>/piquera|bigotera|colada|escoria|sangr/.test(s)),[]);
const meshes=a.groups.map(attrs=>{
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(attrs.position,3));
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
});
const ray=new T.Raycaster(),edgeHeight=[1.68,1.90,2.4,3.2,4.0,4.8,5.15,5.48];
function shellHits(a,y) {
 const x=Math.sin(a),z=Math.cos(a);
 ray.set(new T.Vector3(x*4.38,y,z*4.38),new T.Vector3(-x,0,-z));
 ray.far=.85;
 return ray.intersectObjects(meshes,false).length>0;
}
const solid=Object.fromEntries(edgeHeight.map(y=>[y,Array.from({length:144},(_,i)=>(i+.53)*Math.PI/72).filter(a=>shellHits(a,y)).length]));
for(const count of Object.values(solid))assert.equal(count,144);
const modernHits=a.doors.map(a=>shellHits(a,6.12)),tuyereHits=Array.from({length:12},(_,i)=>shellHits(a.doors[0]+Math.PI/12+i*Math.PI/6,6.72));
assert.deepEqual(modernHits,Array(3).fill(false));
assert.deepEqual(tuyereHits,Array(12).fill(false));
assert.equal(shellHits(a.doors[0]+Math.PI/36,6.12),false);
assert.equal(shellHits(a.doors[0]+Math.PI/5,6.12),true);
console.log(JSON.stringify({base,exactNativeAndWorker:true,batches:a.groups.length,shellTriangles:a.groups.map(p=>p.position.length/9),firstModelStrakeLocal:[1.65,5.52],nRadialHitsAtEachHeight:solid,totalHits:144*edgeHeight.length,visitorOpenings:modernHits.length,tuyereRecesses:tuyereHits.length,
note:'All rays intersect the near-side shell in the first model strake. This is not a thickness, orientation, opening metric or a claim about original or current accessibility.'
},null,2));
