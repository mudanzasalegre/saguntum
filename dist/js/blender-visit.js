import {deliveryMode} from './asset-delivery.js';
import {blenderKeys} from './blender-keys.js';

// Only a close or explicitly selected visit can start a render download.
// Keep the original visit under the patch, including all historical phases.
const keys=new Set(blenderKeys);
export function blenderKey(place){
 const key=place==='santa-maria'?'plaza-mayor':place==='diana'?'berenguer':place;
 return keys.has(key)?key:null;
}

export function blenderVisit(root,id,onChange=()=>{}){
 if(!keys.has(id)||deliveryMode()==='local'||globalThis.navigator?.connection?.saveData)return null;
 const controller=new AbortController(),{signal}=controller;
 const state={id,phase:'loading',mode:'outside',textures:0,expectedTextures:0,triangles:0,adjusted:0,retired:0,parts:[],failures:[]};
 const jobs=new Map();
 let api;
 function notify(){
  if(signal.aborted)return;
  const rows=[...jobs.values()];
  state.parts=rows.filter(v=>v.detail).map(v=>v.entry.revision);
  state.revision=state.parts.join(' · ');
  state.phase=rows.some(v=>!v.detail&&!v.failed)?'loading':state.parts.length?'ready':'native';
  state.textures=rows.reduce((n,r)=>n+r.textures,0);
  state.expectedTextures=rows.reduce((n,r)=>n+r.expected,0);
  onChange();
 }
 async function load(row){
  try{
   const {detail,entry}=await api.prepareRender(root,id,signal,row.entry);
   if(signal.aborted){detail.dispose();return;}
   row.detail=detail;
   detail.setMode(state.mode);
   state.triangles+=entry.triangles;
   state.adjusted+=detail.audit.adjusted;
   state.retired+=detail.audit.retired;
   await detail.finish(signal,(n,expected)=>{row.textures=n;row.expected=expected;notify();});
  }catch(error){
   row.detail?.dispose();row.detail=null;row.failed=true;
   if(signal.aborted)return;
   state.reason=String(error?.message||error);
   state.failures.push(row.entry.revision);
  }
  notify();
 }
 function request(){
  if(!api||signal.aborted||state.mode==='original')return;
  const next=api.entriesFor(id).filter(e=>!jobs.has(e)&&
   // The west arcades of Plaça Major aren't visible through a closed nave.
   !(e.place==='plaza-mayor'&&state.mode==='inside'));
  for(const entry of next)jobs.set(entry,{entry,textures:0,expected:0});
  if(next.length)notify();
  return Promise.all(next.map(entry=>load(jobs.get(entry))));
 }
 function show(visit){
  const mode=visit?.mode==='historical'||visit?.readingMode==='periods'?'original':
   visit?.section||visit?.interior?'inside':'outside';
  if(state.mode===mode)return;
  state.mode=mode;
  for(const row of jobs.values())row.detail?.setMode(mode);
  void request();
 }
 const ready=import('./blender-render.js').then(module=>{
  api=module;
  return request();
 }).catch(error=>{
  if(signal.aborted)return;
  state.phase='native';state.reason=String(error?.message||error);
  onChange();
 });
 function room(place){
  if(signal.aborted||state.mode==='original')return null;
  for(const item of jobs.values())if(item.entry.place===place&&item.entry.interior&&item.detail){
   return {settings:item.entry.interior,instantiate:item.detail.room,signal,state};
  }
  return null;
 }
 return {state,ready,show,room,dispose(){
  controller.abort();
  for(const row of jobs.values())row.detail?.dispose();
  jobs.clear();state.phase='released';
 }};
}
