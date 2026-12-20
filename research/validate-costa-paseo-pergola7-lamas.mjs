import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
const url=p=>pathToFileURL(resolve(p));
const model=url('dist/js/coast-pier.js'),worker=url('dist/js/territory-heritage-worker.js');
const base=process.argv[2];assert.match(base||'',/^[a-f0-9]{7,40}$/,'Indica SHA base');
const baseModel=model.href+'?before-tapered-lamas',baseWorker=worker.href+'?before-tapered-lamas';
const code=execFileSync('git',['show',base+':dist/js/coast-pier.js'],{encoding:'utf8'}), dispatch='pantalan:["coast-pier","createCoastPier",()=>import("./coast-pier.js")]';
const workerCode=readFileSync(worker,'utf8');assert.equal(workerCode.split(dispatch).length,2);
const {registerThreeTestLoader}=await import(url('research/three-test-loader.mjs'));registerThreeTestLoader();
registerHooks({load(href,context,next){
 if(href===baseModel)return{format:'module',source:code,shortCircuit:true};
 if(href===baseWorker)return{format:'module',source:workerCode.replace(dispatch,dispatch.replace('./coast-pier.js','./coast-pier.js?before-tapered-lamas')),shortCircuit:true};
 return next(href,context);
}});
const {atlasProject:project}=await import(url('dist/js/territory-heritage-catalog.js'));const view=JSON.parse(readFileSync(url('dist/assets/data/coast-pier.json'),'utf8'));
const [a,b]=await Promise.all([baseModel,model.href].map(async h=>(await import(h)).createCoastPier({project,data:view,heightAt:()=>0})));
const x=a.sites['pantalan-paseo'],y=b.sites['pantalan-paseo'];const isMatch=o=>o.userData.component==='pergola-7'&&o.userData.materialKind==='wood';
const pack=g=>Object.fromEntries(Object.entries(g.attributes).map(([k,a])=>[k,a.array]));
const shape=m=>[m.name,m.visible,m.userData.materialKind,m.userData.publicWalkingSurface,pack(m.geometry),m.geometry.index.array];
const compare=(f,g,exclude=()=>false)=>assert.deepEqual(f.children.filter(m=>!exclude(m)).map(shape),g.children.filter(m=>!exclude(m)).map(shape));
compare(x.currentGroup,y.currentGroup,isMatch);compare(x.historicalGroup,y.historicalGroup);
for(const key of ['currentGroup','historicalGroup'])compare(a.sites['pantalan-maritimo'][key],b.sites['pantalan-maritimo'][key]);
assert.deepEqual(x.plan,y.plan);assert.deepEqual(x.cyclePath,y.cyclePath);assert.equal(x.stats.timberSlats,y.stats.timberSlats);
const [p0,p1]=[x,y].map(site=>site.currentGroup.children.find(isMatch)),g0=p0.geometry,g1=p1.geometry,P0=g0.attributes.position,P1=g1.attributes.position,N=g1.attributes.normal;
assert.equal(P0.count,99*24);assert.equal(P1.count,99*36);assert.equal(g1.index.count-g0.index.count,99*8*3);
const summary=(P,A,i)=>{const q=Array.from({length:A},(_,k)=>{const j=i*A+k;return [P.getX(j),P.getY(j),P.getZ(j)];});const rng=axis=>{const a=q.map(p=>p[axis]);return [Math.min(...a),Math.max(...a)];};return {xr:rng(0),yt:rng(1)[1],zr:rng(2),q};};
const round=a=>a.map(v=>+v.toFixed(5));
for(let i=0;i<99;i++){
 const o=summary(P0,24,i),n=summary(P1,36,i);
 assert.deepEqual(round(o.xr),round(n.xr));assert.deepEqual(round(o.zr),round(n.zr));assert.ok(Math.abs(o.yt-n.yt)<1e-5);
 const low=(z)=>Math.min(...n.q.filter(p=>Math.abs(p[2]-z)<1e-4).map(p=>p[1]));
 for(const c of n.zr)assert.ok(Math.abs(n.yt-low(c)-.20)<1e-5,'Thin on both ends');
 for(const dz of [-.44,.44])assert.ok(Math.abs(n.yt-low((n.zr[0]+n.zr[1])/2+dz)-.70)<1e-5,'Deep by beam');
 for(let j=0;j<6;j++)assert.ok(N.getX(i*36+j)<-.99,'Left side outward');
 for(let j=6;j<12;j++)assert.ok(N.getX(i*36+j)>.99,'Right side outward');
}
const saveFetch=globalThis.fetch;globalThis.fetch=async (input,init)=>{
 if(typeof input==='string'&&input.startsWith('./assets/territory/'))input=new URL('dist/'+input,url('./'));
 if(input?.protocol!=='file:')return saveFetch(input,init);
 try{return new Response(await readFile(input));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
const grid={base:{width:2,height:2,bounds:[-20000,-20000,25000,25000],unit:.01,data:new Int16Array([0,0,0,0])}};
async function run(h){let result;globalThis.self={postMessage(q){result=q;}};await import(h);await self.onmessage({data:{grids:grid}});await self.onmessage({data:{id:'pantalan'}});assert.equal(result?.error,undefined,result?.error);assert.equal(result.id,'pantalan');return result;}
const [w0,w1]=[await run(baseWorker),await run(worker.href)];
const row=(p,o)=>{const g=p.geometries[o.geometry];return[o.name,o.visibility,o.matrix,o.materialKind,o.cast,o.receive,Object.fromEntries(Object.entries(g.attributes).map(([k,v])=>[k,v.array])),g.index?.array];};
const other=o=>o.name!==p1.name;
assert.deepEqual(w0.objects.filter(other).map(m=>row(w0,m)),w1.objects.filter(other).map(m=>row(w1,m)));
const hit=w1.objects.find(o=>!other(o));assert.ok(hit&&hit.visibility===1);
assert.deepEqual(row(w1,hit).slice(-2),[pack(g1),g1.index.array]);
for(const key of ['publicDeck','pavement','walkBarriers','relief','claims'])assert.deepEqual(w0[key],w1[key],key);
console.log('99 slats; 20 vs 12 tris per lath; +792 total, no extra draw. Native/worker exact. Plan, top, plan footprint, poles, historic, maritime, every navigation buffer unchanged.');
a.dispose();b.dispose();
