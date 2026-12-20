import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'569562dc5dcc863c04c5fbfb432993ba1bcc6212';
const overlay=process.env.HORNO_CUBA_EDGE_OVERLAY&&JSON.parse(process.env.HORNO_CUBA_EDGE_OVERLAY);
const native='dist/js/horno.js',worker='dist/js/territory-heritage-worker.js';
const get=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const disk=p=>fs.readFileSync(url(p),'utf8');
const replace=(s,a,b)=>{assert.equal(s.split(a).length,2);return s.replace(a,b);};
const oldN=get(native),oldW=get(worker);
const newN=overlay?replace(oldN,overlay.srcOld,overlay.srcNew):disk(native);
const newW=overlay?replace(oldW,overlay.nOld,overlay.nNew):disk(worker);
assert.notEqual(oldN,newN);assert.notEqual(oldW,newW);
(await import(url('research/three-test-loader.mjs'))).registerThreeTestLoader();
registerHooks({load(u,c,next){
 for(const [name,old,neu,mark] of [[native,oldN,newN,''],[worker,oldW,newW,'\nf7(); export {fy as cpuHornoModel,Bf as cpuWalkBarriers};\n']]){
  if(u===url(name).href+'?before')return{source:old+mark,format:'module',shortCircuit:true};
  if(u===url(name).href+'?after')return{source:neu+mark,format:'module',shortCircuit:true};
 }
 return next(u,c);
}});
const T=await import('three');
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
const v=JSON.parse(get('dist/assets/data/horno-visit.json')),ctx=JSON.parse(get('dist/assets/data/horno-context.json'));
const A=g=>Object.fromEntries(['position','normal','uv','color'].map(k=>[k,g[k].array]));
const KEY='Alto Horno · rejilla-plataformas · plate',UNDER='Alto Horno · rejilla-plataformas · dark';
async function build(p,stage){
 const mod=await import(url(p+'?'+stage)).catch(e=>{console.error(e.name+': '+e.message);process.exit(1);});
 let model;
 try{model=(mod.createHorno||mod.cpuHornoModel)({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});}
 catch(e){console.error(stage,p,e.name,e.message);process.exit(1);}
 const groups={},states={};const visible=o=>o.visible&&(o.parent?visible(o.parent):true);
 model.setSection(false);
 model.group.traverse(o=>{if(o.isMesh)(groups[o.name]||=[]).push(A(o.geometry.attributes));});
 for(const open of [false,true]){
  model.setSection(open);
  let live=0,all=0;
  model.group.traverse(o=>{if(o.isMesh&&o.name===KEY){all++;if(visible(o))live++;}});
  states[open]=[live,all];
 }
 model.setSection(false);
 return {groups,states,plan:model.visit.plan,platforms:model.visit.qa.platforms,nav:mod.cpuWalkBarriers?mod.cpuWalkBarriers(model.group,()=>3):null,
  keep:[model.visit.qa.walkway,model.visit.qa.doors,model.visit.qa.bridges,model.visit.bounds,model.patches,model.exclusions]};
}
const n0=await build(native,'before'),n1=await build(native,'after'),w0=await build(worker,'before'),w1=await build(worker,'after');
function verify(a,b){
 assert.deepEqual(a.plan,b.plan);assert.deepEqual(a.nav,b.nav);assert.deepEqual(a.keep,b.keep);assert.deepEqual(a.platforms,b.platforms);
 assert.ok(!a.groups[KEY]);assert.equal(b.groups[KEY].length,2);
 assert.deepEqual(Object.keys(a.groups),Object.keys(b.groups).filter(k=>k!==KEY));
 for(const k of Object.keys(a.groups))assert.deepEqual(a.groups[k],b.groups[k],k);
 assert.deepEqual(b.states,{false:[2,2],true:[1,2]});
 return Object.keys(a.groups).length;
}
const oldBatches=[verify(n0,n1),verify(w0,w1)];
assert.deepEqual(n1.groups[KEY],w1.groups[KEY]);
function toMesh(geoms){
 const a=geoms.flatMap(b=>Array.from(b.position)),p=new T.BufferGeometry();
 p.setAttribute('position',new T.Float32BufferAttribute(a,3));return new T.Mesh(p,new T.MeshBasicMaterial({side:T.DoubleSide}));
}
const edge=toMesh(n1.groups[KEY]),grid=toMesh(n0.groups[UNDER]);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),y=24.9;
const r=n0.platforms.find(q=>q.y===y).outerRadius,step=2*Math.PI/32;
let hit=0,arch=0,gap=0,retained=0,bearing=0,small=0;
for(let i=0;i<32;i++){
 const a=(i+.5)*step,d=new T.Vector3(Math.sin(a),0,Math.cos(a));
 const plateR=Math.cos(step/2)*r;
 const radial=(m,H)=>{ray.set(d.clone().multiplyScalar(plateR+.4).setY(H),d.clone().negate());ray.far=.8;return ray.intersectObject(m).length;};
 for(const H of [y-.17,y-.07,y+.01]){assert.ok(radial(edge,H)>0);hit++;}
 for(const H of [y-.22,y+.07]){assert.equal(radial(edge,H),0);gap++;}
 for(const other of n0.platforms.filter(h=>h.y!==y)){assert.equal(radial(edge,other.y),0);retained++;}
 for(const rr of [r-.25,r-.55]){
  ray.set(d.clone().multiplyScalar(rr).setY(y+.16),down);ray.far=.5;
  assert.equal(ray.intersectObject(edge).length,0);gap++;
 }
}
// Every radial member continues to the narrow rim in plan; only these contact
// controls are claimed, not a reconstruction of actual underside brackets.
for(let j=0;j<96;j++){
 const t=(j+.06)*2*Math.PI/96,d=new T.Vector3(Math.sin(t),0,Math.cos(t));
 ray.set(d.clone().multiplyScalar(r+.08).setY(y-.045),d.clone().negate());ray.far=.22;
 const E=ray.intersectObject(edge).map(q=>q.distance),G=ray.intersectObject(grid).map(q=>q.distance);
 assert.ok(E.length>=2&&G.length>=1);
 if(Math.max(E[0],G[0])<E.at(-1))bearing++;
}
assert.equal(bearing,96);
console.log(JSON.stringify({base,oldBatches,addedTriangles:n1.groups[KEY].map(q=>q.position.length/9),hit,gap,retained,bearing,section:n1.states,vertexNormalsUvColorExact:true,planAndGeometryInvariantOutsideBand:true,isolatedWalkBarrierScalars:w1.nav.length,selection:'direct constructors and actual barrier scanner on furnace only; not full packed scene'},null,2));
