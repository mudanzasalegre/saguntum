import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {readDocument} from './site-pack/read.mjs';
import {registerHooks} from 'node:module';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/assets/vendor/three.core.js';
import {project as simulator,terrainSampler} from '../dist/js/territory-coordinates.js';
registerHooks({resolve(s,c,next){return s==='three'
 ?{url:new URL('../dist/assets/vendor/three.module.js',import.meta.url).href,shortCircuit:true}
 :next(s,c);}});
const canvasContext=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(w*h*4)})},{get:(o,k)=>o[k]??(()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:512,height:512,getContext:()=>canvasContext})};
const {createHeightSampler}=await import('../dist/js/terrain.js');
const {createTheatre,OUTER_CAVEA_FACE:E}=await import('../dist/js/theatre.js');
const {createPreReformTheatre}=await import('../dist/js/theatre-pre-reform-assembly.js');
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const asset=name=>file(new URL('../dist/assets/'+name,import.meta.url));
const json=name=>readDocument(new URL('../dist/assets/'+name,import.meta.url));
const world=json('territory/world.json'),sagunto=json('territory/atlas-relief/index.json').find(g=>g.region==='sagunto');
const grid=(g,b)=>({...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)});
const readGrid=g=>grid(g,asset('territory/'+g.heights));
const regional=grid(sagunto,gunzipSync(asset('territory/'+sagunto.file)));
for(let y=0;y<regional.height;y++)for(let i=y*regional.width+1,end=(y+1)*regional.width;i<end;i++) regional.data[i]+=regional.data[i-1];
const visitData=JSON.parse(file(new URL('../dist/assets/data/theatre-visit.json',import.meta.url)));
const data=json('data/cartography.json');
const atlasHeight=createHeightSampler(json('data/elevation.json'));
const simHeight=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional:[regional]});

const base='86bcda5b81688ac144d8911b83161ea96c3ec47c';
const both=[2009,2015].map(y=>[y,file(new URL(`../docs/sagunto-miniatura/visita15-banda-exterior-coronacion-${y}.csv`,import.meta.url),'utf8').trim().split('\n').slice(1).map(l=>l.split(',').map(Number))]);
const lows=([x,z,r,a,h,cl,it])=>r>=38.44&&r<=38.60&&((a>=55&&a<=86)||(a>=94&&a<=107))&&h>=102.78&&h<=103.5;
const highs=([x,z,r,a,h,cl,it])=>r>=37.02&&r<=37.85&&((a>=55&&a<=86)||(a>=94&&a<=107))&&h>=107.32&&h<=107.57;
const out={base,currentOuterFace:E,results:[],note:'Raw ICV returns used as x/z sample locations; Y reported in separate model-relative and source absolutedatum columns. Window is not a wall survey; see paired controls.'};
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);
for(const [viewer,proj,h] of [['Atlas clásico',project,atlasHeight],['Simulador',simulator,simHeight]]){
 const m=createTheatre({project:proj,heightAt:h,data,visitData});m.updateMatrixWorld(true);
 const p=m.children.filter(o=>o.isMesh&&o.userData.component==='portico');
 const count=fn=>both.map(([year,raw])=>({year,points:raw.filter(fn).map(([x,z,r,a,H,cl])=>{
  const pos=m.localToWorld(new T.Vector3(x,27,z));ray.set(pos,down);ray.far=15;
  const hit=ray.intersectObjects(p)[0];return {x,z,r,angle:a,sourceOrthometricM:H,cl,modelLocalY:hit?+(m.worldToLocal(hit.point).y).toFixed(4):null,component:hit?.object?.userData.materialKind??null};
 })}));
 out.results.push({viewer,lidarBelowModeledCrest:count(lows),observedCrestBand:count(highs)});
}
console.log(JSON.stringify(out,null,2));
