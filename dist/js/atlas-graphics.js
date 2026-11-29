import * as THREE from 'three';
import {atlasProfile,contextAttempts,nextAtlasRatio,boundedMap} from './atlas-render-policy.js';
import {atlasSafeMode,startingBackend} from './render-session.js';
const options=()=>({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,coarse:matchMedia('(pointer:coarse), (any-pointer:coarse)').matches,memory:navigator.deviceMemory,threads:navigator.hardwareConcurrency,safe:atlasSafeMode()});
export const deviceProfile=()=>atlasProfile(options());
export const loadAtlasFiles=names=>boundedMap(names,deviceProfile().concurrency,async name=>{
 const r=await fetch('./assets/data/'+name+'.json');
 if(!r.ok)throw Error('No se pudo cargar '+name+' (HTTP '+r.status+')');
 return r.json();
});
export function openAtlasRenderer(){
 const initial=deviceProfile(),failures=[];
 for(const attempt of contextAttempts(initial.mobile,initial.safe)){
  const canvas=document.createElement('canvas');let gl;
  try{
   startingBackend('webgl2');
   const attributes={...attempt,alpha:false,depth:true,stencil:false,preserveDrawingBuffer:false,failIfMajorPerformanceCaveat:false};
   gl=canvas.getContext('webgl2',attributes);
   if(!gl||gl.isContextLost())throw Error('El navegador no pudo crear un contexto WebGL 2');
   const renderer=new THREE.WebGLRenderer({canvas,context:gl,...attributes});
   const profile=atlasProfile({...options(),maxTextureSize:renderer.capabilities.maxTextureSize});
   renderer.atlasProfile=profile;
   return {renderer,profile,attempt,failures};
  }catch(error){failures.push(String(error.message||error));try{gl?.getExtension('WEBGL_lose_context')?.loseContext();}catch{}}
 }
 throw Error(failures.join('; ')||'WebGL 2 no disponible');
}
export function atlasResolution(renderer){
 let ratio=renderer.atlasProfile.initialRatio,profile=renderer.atlasProfile,started=0,frames=0,stable=0,lastFps=null;
 function apply(next){if(Math.abs(next-ratio)<.015)return;ratio=next;renderer.setPixelRatio(ratio);}
 renderer.setPixelRatio(ratio);
 return {
  resize(){
   const next=atlasProfile({...options(),maxTextureSize:renderer.capabilities.maxTextureSize});
   profile={...next,textureSize:profile.textureSize,shadowSize:profile.shadowSize,shadows:profile.shadows};
   renderer.atlasProfile=profile;apply(Math.min(profile.ceiling,Math.max(profile.minRatio,ratio)));started=frames=stable=0;
  },
  tick(now){
   if(!started||now-started>10000){started=now;frames=0;stable=0;return;}
   frames++;const elapsed=now-started;if(elapsed<3000)return;
   lastFps=1000*frames/elapsed;stable=lastFps>=(profile.mobile?29:53)?stable+1:0;
   apply(nextAtlasRatio(profile,ratio,lastFps,stable));if(stable>=3)stable=0;
   started=now;frames=0;
  },
  reset(){started=frames=stable=0;},
  status(){return {profile:profile.safe?'seguro':'automático',mobile:profile.mobile,pixelRatio:ratio,pixelBudget:profile.maxPixels,textureLimit:profile.textureSize,shadowMap:profile.shadows?profile.shadowSize:0,fpsSample:lastFps};}
 };
}
