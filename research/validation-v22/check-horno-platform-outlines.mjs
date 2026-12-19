import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'acba86fd97dea0813e5f9637dc18a703f8215a8e';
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
const canvas=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES
 ? pathToFileURL(path.resolve(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES,'@napi-rs/canvas/index.js')).href
 : '@napi-rs/canvas';
const {createCanvas}=await import(canvas);
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
const v=JSON.parse(source('dist/assets/data/horno-visit.json')),ctx=JSON.parse(source('dist/assets/data/horno-context.json'));
const targetComponents=['rejilla-plataformas','barandillas-plataformas'];
const L=[10.4,13.3,16.4,19.5];
const attrs=g=>Object.fromEntries(['position','normal','uv','color'].map(k=>[k,g[k].array]));
async function sample(p){
 const mod=await import(url(p));
 const model=(mod.createHorno||mod.cpuHornoModel)({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt:()=>3});
 const groups=[];
 model.group.traverse(o=>{if(o.isMesh&&targetComponents.includes(o.userData.component))groups.push({name:o.name,attrs:attrs(o.geometry.attributes)});});
 return {groups,platforms:model.visit.plan.maintenancePlatforms};
}
const a=await sample(classic),b=await sample(territorial);
assert.deepEqual(a,b);
assert.equal(a.groups.length,8,'four batches for each duplicated half');
function uniqueControls(groups,r,n,at,tolerance){
 // Use geometric vertex controls on the circle, not nominal count in a code loop.
 const eps=.00004, found=new Set();
 for(const g of groups){
  const pos=g.attrs.position;
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],y=pos[i+1],z=pos[i+2];
   if(Math.abs(y-at)>tolerance || Math.abs(Math.hypot(x,z)-r)>eps) continue;
   const angle=(Math.atan2(x,z)+2*Math.PI)%(2*Math.PI);
   const j=Math.round(n*angle/(2*Math.PI))%n, t=j*2*Math.PI/n;
   if(Math.hypot(x-r*Math.sin(t),z-r*Math.cos(t))<eps) found.add(j);
  }
 }
 return [...found].sort((a,b)=>a-b);
}
const circular=({y,outerRadius:r,innerRadius})=>{
 const d=a.groups.filter(g=>g.name.includes('rejilla-plataformas')&&g.name.endsWith('dark'));
 const k=a.groups.filter(g=>g.name.includes('barandillas-plataformas'));
 const nodes=uniqueControls(d,r,96,y-.045,.00004);
 const railNodes=uniqueControls(k,r,32,y+1.04,.00004);
 assert.equal(nodes.length,96,{y,nodes});
 assert.equal(railNodes.length,32,{y,railNodes});
 return {y,innerRadius,radius:r,gratingRadials:nodes.length,railNodes:railNodes.length,circleSagitta32:Math.round(1000*r*(1-Math.cos(Math.PI/32)))/1000,illustrativeSagitta10:Math.round(1000*r*(1-Math.cos(Math.PI/10)))/1000};
};
assert.equal(a.platforms.length,7);
assert.deepEqual(a.platforms.slice(0,4).map(q=>q.y),L);
console.log(JSON.stringify({base,exactNativeAndWorker:true,batches:a.groups.length,controls:a.platforms.slice(0,4).map(circular),note:'Local model dimensions only, not dimensions of the construction. No GPU or change to runtime.'},null,2));
