import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';

import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url';
import {gunzipSync} from 'node:zlib';
const root=resolve(process.argv[2]||'.');
const m=path=>pathToFileURL(resolve(root,path)).href;
const file=name=>readFileSync(resolve(root,'dist/assets',name));
const json=name=>JSON.parse(file(name));
const T=await import(m('dist/assets/vendor/three.core.js'));
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:m('dist/assets/vendor/three.module.js'),shortCircuit:true}
 :next(s,c);}});
const canvasContext=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>canvasContext})};
const {project:simulator,terrainSampler}=await import(m('dist/js/territory-coordinates.js'));
const {createHeightSampler}=await import(m('dist/js/terrain.js'));
const {createTheatre}=await import(m('dist/js/theatre.js'));
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,file('territory/'+g.heights));
const world=json('territory/world.json'),sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const regional=grid(sagunto,gunzipSync(file('territory/'+sagunto.file)));
for(let y=0;y<regional.height;y++)for(let i=y*regional.width+1,end=(y+1)*regional.width;i<end;i++) regional.data[i]+=regional.data[i-1];
const simHeight=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional:[regional]});
const atlasHeight=createHeightSampler(json('data/elevation.json'));
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const data=json('data/cartography.json'),visitData=json('data/theatre-visit.json');
const csvPath=process.argv[3] || resolve(root,'docs/sagunto-miniatura/visita15-caja-lateral-retornos.csv');
const rows=readFileSync(csvPath,'utf8').trim().split('\n').slice(1).map(l=>{
 const [flight,window,x,z,h]=l.split(',');return {flight:+flight,window,x:+x,z:+z,h:+h};
});
const ray=new T.Raycaster();
for(const [viewer,project,heightAt] of [['Atlas',atlas,atlasHeight],['Simulador',simulator,simHeight]]){
 const q=createTheatre({project,heightAt,data,visitData});q.updateMatrixWorld(true);
 const meshes=q.children.filter(o=>o.isMesh&&o.userData.component==='basilicas');
 assert.ok(meshes.length>0);
 const proof={viewer,modelBlobSha1:createHash('sha1').update('blob '+file('../js/theatre.js').length+'\0').update(file('../js/theatre.js')).digest('hex'),ranges:{}};
 for(const w of new Set(rows.map(r=>r.window))){
  for(const yy of [2009,2015]){
   const checks=[];
   for(const r of rows.filter(r=>r.window===w&&r.flight===yy)){
    ray.set(q.localToWorld(new T.Vector3(r.x,40,r.z)),new T.Vector3(0,-1,0));ray.far=54;
    const h=ray.intersectObjects(meshes)[0]; const y=h?q.worldToLocal(h.point).y:null;
    checks.push({actualPoint:r.h,modelRelY:y===null?null:Math.round(y*100)/100});
   }
   const median=a=>a.length?a.sort((a,b)=>a-b)[Math.floor(a.length/2)]:null;
   proof.ranges[w]??={};
   proof.ranges[w][yy]={samples:checks.length,medianActualOrthometric:median(checks.map(s=>s.actualPoint)),realHighReturns:checks.filter(s=>s.actualPoint>105).length,modelCrownHits:checks.filter(s=>s.modelRelY>=19.9).length,noBasilicaSurface:checks.filter(s=>s.modelRelY===null).length,medianModelRelative:median(checks.map(s=>s.modelRelY).filter(y=>y!==null))};
  }
 }
 console.log(JSON.stringify(proof));
}
