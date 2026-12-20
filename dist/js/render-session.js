import {phoneScreen} from './mobile-entry-policy.js';
// Separate startup markers for the detailed Atlas, compatible Atlas and Simulator.
import {atlasEngine,atlasLink,atlasRecoveryLink} from './atlas-render-policy.js';
import {noteAtlasFailure} from './atlas-diagnostic.js';
const engine=()=>atlasEngine(location.href);
const sessionKey=()=>({simulator:'saguntum-render-start-v1',progressive:'saguntum-atlas-progressive-start-v1',atlas:'saguntum-atlas-render-start-v2'})[engine()];
const route=()=>location.pathname+({simulator:'#simulador',progressive:'#atlas-progressive',atlas:'#atlas-document'})[engine()];
let key=sessionKey(),armed=false,firstFrame=null,navigating=false,visit;
export const atlasSafeMode=()=>engine()==='atlas'&&new URL(location.href).searchParams.get('atlas3d')==='seguro';
export const wantsPlan=()=>new URL(location.href).searchParams.get('vista')==='plano';
function forget(){armed=false;firstFrame=null;visit=undefined;try{sessionStorage.removeItem(key);}catch{}}
function planUrl(plan){const u=new URL(location.href);if(plan)u.searchParams.set('vista','plano');else u.searchParams.delete('vista');return u.href;}
function saveMarker(backend,frame){
 if(!armed)return;
 try{sessionStorage.setItem(key,JSON.stringify({route:route(),time:Date.now(),backend,safe:atlasSafeMode(),visit,frame}));}catch{}
}
export function startRenderSession(){
 key=sessionKey();if(wantsPlan()){forget();return;}
 try{
  const previous=JSON.parse(sessionStorage.getItem(key)||'null'),now=Date.now();
  if(previous?.route===route()&&now>=previous.time&&now-previous.time<240000){
   if(engine()!=='simulator')noteAtlasFailure('arranque interrumpido',previous.backend||'Antes del primer fotograma',
     {visit:previous.visit,safe:!!previous.safe,frame:previous.frame});
   if(engine()==='atlas'){
    // An interrupted WebKit page is not evidence that WebGL is unavailable.
    // Stay in this document and allow one lower-memory 3D start per engine.
    const next=atlasSafeMode()||previous.safe?atlasLink(location.href,'progressive'):atlasLink(location.href,'safe');
    forget();history.replaceState(history.state,'',next);return startRenderSession();
   }else if(previous.backend==='webgpu')sessionStorage.setItem('saguntum-renderer-failure-v4','El arranque anterior de WebGPU se interrumpió.');
   else{forget();history.replaceState(history.state,'',planUrl(true));return;}
  }
  armed=true;saveMarker();
 }catch{}
 window.addEventListener('pagehide',forget,{once:true});
}
export function startingBackend(backend){saveMarker(backend);}
export function markRendered(renderer){
 if(!armed)return;
 const now=performance.now();
 if(firstFrame===null){
  firstFrame=now;
  if(renderer?.domElement)saveMarker('webgl2',[renderer.domElement.width,renderer.domElement.height]);
 }
 if(now-firstFrame>10000)forget();
}
function isPhoneAtlas(){return typeof screen!=='undefined'&&phoneScreen()&&engine()==='atlas';}
export function armAtlasVisit(place){
 if(engine()!=='atlas'||wantsPlan()||navigating)return;
 visit=place;armed=true;firstFrame=null;saveMarker('webgl2');
}
export function goToPlan(){if(wantsPlan()||navigating)return;navigating=true;forget();location.replace(planUrl(true));}
export function recoverAtlas3D(reason,{unavailable=false}={}){
 if(navigating||wantsPlan()||engine()!=='atlas')return;
 noteAtlasFailure(atlasSafeMode()?'atlas seguro':'atlas detallado',reason);
 console.warn('Atlas 3D: '+String(reason).slice(0,240));
 if(unavailable&&isPhoneAtlas()){goToPlan();return;}
 navigating=true;forget();location.replace(atlasRecoveryLink(location.href));
}
export function chooseAtlasProfile(safe){forget();location.replace(atlasLink(location.href,safe?'safe':'auto'));}
export function chooseProgressiveAtlas(){forget();location.replace(atlasLink(location.href,'progressive'));}
export function retry3D(){forget();if(engine()==='atlas'){location.replace(atlasLink(location.href,wantsPlan()||atlasSafeMode()?'safe':'auto'));return;}if(wantsPlan())location.replace(planUrl(false));else location.reload();}
