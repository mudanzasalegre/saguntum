import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'ed2605a9644520ad0a2d7a19a0057ba187cc1440';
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
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
const v=JSON.parse(source('dist/assets/data/horno-visit.json')),ctx=JSON.parse(source('dist/assets/data/horno-context.json'));
const A=g=>Object.fromEntries(['position','normal','uv','color'].map(k=>[k,g[k].array]));
const braces='Alto Horno · arriostramiento · frame',tower='Alto Horno · torre · frame';
const vtypes=[braces,tower];
async function sample(p){
 const mod=await import(url(p));
 const model=(mod.createHorno||mod.cpuHornoModel)({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups={};model.group.traverse(o=>{if(o.isMesh&&vtypes.includes(o.name))groups[o.name]=A(o.geometry.attributes);});
 return {groups,towerLevels:model.visit.plan.towerLevels,bridgeProfiles:model.visit.plan.bridgeProfiles};
}
const a=await sample(classic),b=await sample(territorial);
assert.deepEqual(a,b);
assert.equal(a.bridgeProfiles[0].id,'puente42');
assert.equal(a.bridgeProfiles[0].elevation,42);
assert.deepEqual(a.towerLevels.slice(2,5),[38.8,42,47.7]);
function mesh(attrs){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(attrs.position,3));
 return new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
}
const B=mesh(a.groups[braces]),K=mesh(a.groups[tower]),q=new T.Raycaster();
const ray=(m,x,y,side)=>{
 q.set(new T.Vector3(x,y,side*4.44),new T.Vector3(0,0,-side));q.far=.8;
 return q.intersectObject(m).length>0;
};
const controls=[];
for(const zSide of [1,-1])for(const x of [-.04,0,.04]){
 for(const [label,y,expected] of [['low midpoint',40.4,true],['lower crane plane',42,false],['upper midpoint',44.85,true]]){
  const hasDiagonal=ray(B,x,y,zSide),hasTower=ray(K,x,y,zSide);
  assert.equal(hasDiagonal,expected,{x,y,zSide});
  assert.equal(hasTower,label==='lower crane plane');
  controls.push({zSide,x,y,hasDiagonal,hasTower});
 }
}
console.log(JSON.stringify({base,controls:controls.length,
 summary:[40.4,42,44.85].map(y=>({y,diagonal:controls.filter(c=>c.y===y&&c.hasDiagonal).length,transverseBeam:controls.filter(c=>c.y===y&&c.hasTower).length})),
 exactGeometriesAcross:true,levels:a.towerLevels,bridge:a.bridgeProfiles[0],
 braceTriangles:a.groups[braces].position.length/9,towerTriangles:a.groups[tower].position.length/9,
 scope:'direct CPU constructors; project photo registration remains interpretive; no raster/collisions changed because nothing edited'
},null,2));
