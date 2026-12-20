import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {atlasPlaceIds} from '../dist/js/atlas-order.js';
import {phaseAt,matchPhase,daylightChoice} from '../dist/js/territory-light-choice.js';
import {cellSize,cellLimit,rowSize,lightGrid,tints} from '../dist/js/night-grid.js';
import {nightLighting} from '../dist/js/night-lighting.js';
import {receiveNight,linkNightGL} from '../dist/js/night-webgl.js';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {receivers}=await import('../dist/js/night-field.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const bytes=readFileSync(new URL('../dist/assets/territory/night.bin',import.meta.url));
const {version,rows,counts,places}=JSON.parse(gunzipSync(bytes));
const sum=o=>Object.values(o).reduce((a,b)=>a+b,0);

test('Las 37 visitas tienen luz diseñada y Sant Miquel permanece en la calle',()=>{
 assert.equal(version,2);
 assert.equal(sum(counts),rows.length);
 assert.equal(sum(places),counts.flood);
 assert.deepEqual(Object.keys(places).sort(),[...atlasPlaceIds,'sant-miquel'].sort());
 assert.ok(Object.values(places).every(n=>n>0));
 assert.ok(counts['avenue-puerto']>600&&counts['avenue-sagunto']>500&&counts['avenue-almarda']>300);
 assert.equal(counts.bridge,40);
 assert.equal(counts.docks,15);
 assert.equal(rows.filter(r=>r[8]===3&&r[7]===1).length,45);
 assert.equal(rows.filter(r=>r.length===12).length,counts.flood);
 for(const r of rows){
   assert.ok(r.every(Number.isFinite)&&[9,12].includes(r.length));
   const [x,y,z,reach,gain,tint,angle,head,layer,u,v,w]=r;
   assert.ok(reach>0&&gain>0&&tints[tint]&&angle>0&&angle<155);
   assert.ok(Number.isInteger(head)&&head>=0&&head<=3&&Number.isInteger(layer)&&layer>=0&&layer<=3);
   if(u===undefined)continue;
   const d=Math.hypot(u-x,v-y,w-z)/100;
   assert.ok(d>.05&&d<reach);
   assert.equal(head,0,'Los baños de pared no dejan una bombilla flotando');
 }
 // The marine portion of the pier has cool fill only, never a line of lanterns.
 let offset=rows.length-counts.flood;
 for(const [id,n] of Object.entries(places)){
   const beams=rows.slice(offset,offset+n);offset+=n;
   if(id==='pantalan-maritimo')assert.ok(beams.every(r=>r[5]===4&&r[7]===0));
   if(id==='marjal-moros')assert.ok(beams.every(r=>r[8]===2&&r[7]===0));
 }
});

for(const [name,project] of [['Atlas',atlasProject],['Simulador',null]]){
 test(name+' · cada foco llega a su destino sin desbordar la textura',()=>{
   const ls=receivers(rows,project);
   const {data,rows:height,frame:[x0,z0,nx,nz],stats}=lightGrid(ls);
   assert.ok(height<1024&&stats.bytes<10*1024*1024&&stats.maxLights<=cellLimit);
   assert.equal(stats.excess,0);
   assert.equal(data.length,height*rowSize*4);
   const begin=nx*nz;
   const cell=(x,z)=>Math.floor((x-x0)/cellSize)+nx*Math.floor((z-z0)/cellSize);
   for(let i=0;i<ls.length;i++){
     const {x,y,z,dx,dy,dz,core,edge,range,layer}=ls[i],address=begin+3*i;
     const r=rows[i],d=r.length===12?Math.hypot(r[9]-r[0],r[10]-r[1],r[11]-r[2])/100:range*.4;
     assert.ok(Math.abs(Math.hypot(dx,dy,dz)-1)<1e-6&&edge<core&&core>0&&core<1);
     const a=address*4;
     assert.ok(Math.abs(data[a+3]-range*range)<.001);
     assert.equal(Math.floor(data[a+11]),layer);
     assert.ok(Math.abs(data[a+11]-layer-core)<.00001);
     for(const step of [0,d]){
       const block=4*cell(x+dx*step,z+dz*step);
       const start=data[block]*4,count=data[block+1];
       assert.ok(data[block+2]<=y+dy*step&&y+dy*step<=data[block+3]);
       assert.ok(data.subarray(start,start+count).includes(address));
     }
   }
   for(let i=0;i<begin;i++){
     const at=4*data[4*i],n=data[4*i+1];
     if(!n)continue;
     assert.ok(at+n<=data.length&&at>=(begin+ls.length*3)*4);
     for(let j=0;j<n;j++){
       const offset=data[at+j];
       assert.ok(offset>=begin&&offset<begin+3*ls.length&&(offset-begin)%3===0);
     }
   }
 });
}

test('Los materiales conservan sus acabados y admiten el corte de una sala sin duplicar la luz',()=>{
 const field={blocks:{},frame:{},layers:{},amount:{value:1},stats:{receivers:0}};
 const mat=new T.MeshStandardMaterial(),seen=[];
 mat.onBeforeCompile=function(shader){seen.push(this);shader.uniforms.historico={value:.5};};
 const old=mat.customProgramCacheKey();
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(),draw=()=>{},compile=()=>{};
 const renderer={renderBufferDirect:draw,compile};
 const unlink=linkNightGL(renderer,field);
 const other=new T.MeshLambertMaterial(),ignore=new T.MeshBasicMaterial();
 const box=new T.Mesh(new T.BoxGeometry(),[mat,other,ignore]);
 scene.add(box);
 renderer.compile(scene,camera,scene);
 renderer.renderBufferDirect(camera,scene,box.geometry,other,box,null);
 assert.equal(field.stats.receivers,2);
 assert.equal(receiveNight(ignore,field),false);
 assert.equal(receiveNight(mat,field),false);
 assert.ok(mat.customProgramCacheKey().startsWith(old));
 const twin=mat.clone();
 twin.onBeforeCompile=mat.onBeforeCompile;twin.customProgramCacheKey=mat.customProgramCacheKey;
 assert.equal(receiveNight(twin,field),false);
 for(const m of [mat,twin]){
   const shader={uniforms:{},fragmentShader:T.ShaderLib.standard.fragmentShader};
   m.onBeforeCompile(shader,renderer);
   assert.equal(seen.at(-1),m);
   assert.equal(shader.uniforms.historico.value,.5);
   assert.equal(shader.uniforms.uNightAmount,field.amount);
   assert.equal(shader.uniforms.uNightLayers,field.layers);
   assert.equal(shader.fragmentShader.split('vec3 saguntLight(').length,2);
   assert.equal(shader.fragmentShader.split('#include <opaque_fragment>').length,2);
 }
 field.amount.value=0;
 renderer.renderBufferDirect(camera,scene,box.geometry,new T.MeshPhongMaterial(),box,null);
 assert.equal(field.stats.receivers,2);
 unlink();assert.equal(renderer.compile,compile);assert.equal(renderer.renderBufferDirect,draw);
});

test('El día no descarga las luces y una carga tardía respeta la última elección y las capas',async t=>{
 let requests=0,send;
 const gate=new Promise(resolve=>send=resolve);
 t.mock.method(globalThis,'fetch',async url=>{
   assert.match(url.pathname,/night\.bin$/);requests++;await gate;
   return new Response(bytes);
 });
 const scene=new T.Scene(),renderer={renderBufferDirect(){},compile(){}},old=renderer.compile;
 const now=nightLighting({renderer,scene});
 now.set(0);assert.equal(requests,0);assert.equal(now.stats.loading,false);
 now.set(1);now.set(.5);now.layers(false,false,true);now.set(0);
 send();
 for(let i=0;i<250&&!now.stats.ready&&!now.stats.error;i++)await new Promise(r=>setTimeout(r,4));
 assert.equal(now.stats.error,null);
 assert.equal(now.stats.ready,true);
 const heads=scene.children[0];
 assert.equal(heads.visible,false);
 assert.equal(now.stats.layers,12);
 assert.ok(now.stats.lenses>0&&now.stats.lenses<300);
 now.set(1);assert.equal(heads.visible,true);
 now.layers(false,false,false);
 assert.equal(now.stats.lenses,0);
 assert.equal(heads.visible,false);
 now.layers(true,true,true);
 const initial=now.stats.lenses;assert.ok(initial>5500);
 now.set(1,x=>x<4500);
 assert.ok(now.stats.lenses>0&&now.stats.lenses<initial);
 now.set(1,()=>true);assert.equal(now.stats.lenses,initial);
 now.set(0);assert.equal(heads.visible,false);
 now.dispose();assert.equal(scene.children.length,0);assert.equal(renderer.compile,old);
 assert.equal(requests,1);
});

test('El Simulador recupera la hora solar real del recorrido incluso al cambiar de estación',()=>{
 const winter='2026-12-21',summer='2026-06-21';
 const evening={light:'solar',hour:18.75,preset:''};
 assert.equal(phaseAt(evening,winter),'night');
 assert.equal(phaseAt(evening,summer),'day');
 assert.equal(matchPhase(evening,'night',winter),evening);
 assert.equal(matchPhase(evening,'day',summer),evening);
 assert.equal(matchPhase(evening,'night',summer).hour,23);
 assert.equal(matchPhase(evening,'day',winter).light,'day');
 assert.equal(daylightChoice(evening,summer),evening);
 assert.equal(daylightChoice(evening,winter).hour,15);
 assert.equal(phaseAt({light:'golden',hour:23},winter),'golden');
 assert.equal(phaseAt({light:'day',hour:23},summer),'day');
});

test('Un corte de conexión permite reintentar al reactivar Noche sin reintentos por fotograma',async t=>{
 let requests=0,notices=0;
 t.mock.method(console,'warn',()=>{});
 t.mock.method(globalThis,'fetch',async()=>++requests===1?new Response(null,{status:503}):new Response(bytes));
 const now=nightLighting({renderer:{renderBufferDirect(){},compile(){}},scene:new T.Scene(),unavailable(){notices++;}});
 const settle=async()=>{for(let i=0;i<500&&now.stats.loading;i++)await new Promise(r=>setTimeout(r,4));};
 now.set(1);
 await settle();
 assert.match(now.stats.error,/503/);
 assert.equal(notices,1);
 for(let i=0;i<120;i++)now.set(.9);
 assert.equal(now.stats.loading,false);
 assert.equal(requests,1);
 now.set(0);now.set(1);
 await settle();
 assert.equal(now.stats.error,null);
 assert.equal(now.stats.ready,true);
 assert.equal(notices,1);
 assert.equal(requests,2);
 now.dispose();
});

test('Salir de la vista cancela la petición pendiente y evita avisos tardíos',async t=>{
 let notices=0,started;
 const pending=new Promise(resolve=>started=resolve);
 t.mock.method(globalThis,'fetch',(url,{signal})=>new Promise((resolve,reject)=>{
   started(signal);
   signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
 }));
 const scene=new T.Scene(),now=nightLighting({scene,unavailable(){notices++;}});
 now.set(1);
 const signal=await pending;
 now.dispose();
 assert.ok(signal.aborted);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(scene.children.length,0);
 assert.equal(notices,0);
 assert.equal(now.stats.error,null);
});
