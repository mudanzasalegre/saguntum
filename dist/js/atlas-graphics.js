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
const preferenceKey='saguntum.atlas.resolution.v1';
const modes=['auto','high','eco'];
function initialMode(){
 try{const saved=localStorage.getItem(preferenceKey);if(modes.includes(saved))return saved;}catch{}
 return 'auto';
}
export function atlasResolution(renderer){
 let profile=renderer.atlasProfile,choice=initialMode(),settled=false;
 let motionRatio=profile.initialRatio,stillRatio=profile.ceiling,ratio=0;
 let started=null,frames=0,stable=0,slow=0,lastFps=null,lastFrame=null,lastMotion=null;
 const position=new THREE.Vector3(),orientation=new THREE.Quaternion();
 let fov=0;
 function clearSample(){started=null;frames=stable=slow=0;}
 function reset(){
  clearSample();lastMotion=lastFrame=null;settled=false;
 }
 function apply(){
  let next=settled?stillRatio:motionRatio;
  if(choice==='high')next=profile.ceiling;
  if(choice==='eco')next=Math.min(1,profile.initialRatio,next);
  if(next!==ratio){renderer.setPixelRatio(next);ratio=next;}
 }
 function sample(now){
  if(started===null){started=now;return;}
  frames++;const elapsed=now-started;if(elapsed<2500)return;
  lastFps=1000*frames/elapsed;
  stable=lastFps>=(profile.mobile?29:53)?stable+1:0;
  slow=lastFps<12?slow+1:0;
  if(!settled)motionRatio=nextAtlasRatio(profile,motionRatio,lastFps,stable);
  // Inspect fine details at rest even when CPU-heavy navigation had to use
  // a smaller buffer. Only sustained severe load backs off the still image.
  else if(slow>=2){
   stillRatio=Math.max(Math.min(profile.ceiling,1),stillRatio*.85);slow=0;
  }else if(stable>=3){stillRatio=Math.min(profile.ceiling,stillRatio+.12);}
  if(stable>=3)stable=0;
  started=now;frames=0;
 }
 apply();
 return {
  resize(){
   const next=atlasProfile({...options(),maxTextureSize:renderer.capabilities.maxTextureSize});
   profile={...next,textureSize:profile.textureSize,shadowSize:profile.shadowSize,shadows:profile.shadows};
   renderer.atlasProfile=profile;
   motionRatio=Math.max(profile.minRatio,Math.min(profile.ceiling,motionRatio));stillRatio=profile.ceiling;
   reset();apply();
  },
  tick(now,camera){
   // Switching tabs and building another visit can interrupt the frame clock.
   if(lastFrame!==null&&now-lastFrame>1200)reset();
   const moved=lastMotion===null||camera.position.distanceToSquared(position)>.000004||
    1-Math.abs(camera.quaternion.dot(orientation))>1e-10||Math.abs(camera.fov-fov)>.002;
   if(moved){lastMotion=now;position.copy(camera.position);orientation.copy(camera.quaternion);fov=camera.fov;}
   const resting=now-lastMotion>=750;
   if(resting!==settled){settled=resting;clearSample();}
   lastFrame=now;sample(now);apply();
  },
  setMode(value){
   if(!modes.includes(value))return;
   choice=value;clearSample();
   try{localStorage.setItem(preferenceKey,choice);}catch{}
  },
  reset,
  status(){return {profile:profile.safe?'seguro':'automático',mode:choice,settled,mobile:profile.mobile,bufferWidth:renderer.domElement.width,bufferHeight:renderer.domElement.height,pixelRatio:ratio,pixelBudget:profile.maxPixels,textureLimit:profile.textureSize,shadowMap:profile.shadows?profile.shadowSize:0,fpsSample:lastFps};}
 };
}
