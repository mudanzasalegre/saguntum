/* WebKit may terminate the web-content process before dispatching a WebGL event.
 * A tab-scoped marker distinguishes an interrupted startup from a clean navigation.
 * The URL also lets someone open an affected visit directly without allocating a GPU. */
const simulator=()=>/^#simulador(?:\/|$)/.test(location.hash);
const sessionKey=()=>simulator()?'saguntum-render-start-v1':'saguntum-atlas-render-start-v2';
let key=sessionKey(),armed=false,firstFrame=null,navigating=false;
const route=()=>location.pathname+(simulator()?'#simulador':'#atlas-document');
export const atlasSafeMode=()=>!simulator()&&new URL(location.href).searchParams.get('atlas3d')==='seguro';
function profileUrl(safe){const u=urlFor(false);if(safe)u.searchParams.set('atlas3d','seguro');else u.searchParams.delete('atlas3d');return u;}
export const wantsPlan=()=>new URL(location.href).searchParams.get('vista')==='plano';
function forget(){
  armed=false;firstFrame=null;
  try{sessionStorage.removeItem(key);}catch{}
}
function urlFor(plan){
  const url=new URL(location.href);
  if(plan)url.searchParams.set('vista','plano');else url.searchParams.delete('vista');
  return url;
}
export function startRenderSession(){
  key=sessionKey();
  if(wantsPlan()){forget();return;}
  try{
    const previous=JSON.parse(sessionStorage.getItem(key)||'null'),now=Date.now();
    if(previous?.route===route()&&now>=previous.time&&now-previous.time<240000){
      if(!simulator()){
        if(atlasSafeMode()||previous.safe){forget();history.replaceState(history.state,'',urlFor(true));return;}
        history.replaceState(history.state,'',profileUrl(true));
      }else if(previous.backend==='webgpu'){
        sessionStorage.setItem('saguntum-renderer-failure-v4','El arranque anterior de WebGPU se interrumpió.');
      }else{forget();history.replaceState(history.state,'',urlFor(true));return;}
    }
    sessionStorage.setItem(key,JSON.stringify({route:route(),time:now,safe:atlasSafeMode()}));
    armed=true;
  }catch{}
  window.addEventListener('pagehide',forget,{once:true});
}
export function startingBackend(backend){
  if(!armed)return;
  try{sessionStorage.setItem(key,JSON.stringify({route:route(),time:Date.now(),backend,safe:atlasSafeMode()}));}catch{}
}
export function markRendered(){
  if(!armed)return;
  const now=performance.now();
  if(firstFrame===null)firstFrame=now;
  // A first canvas paint can still precede shadow/texture upload and compilation.
  if(now-firstFrame>10000)forget();
}
export function goToPlan(){
  if(wantsPlan())return;
  forget();location.replace(urlFor(true).href);
}
export function recoverAtlas3D(reason){
  if(navigating||wantsPlan()||simulator())return;
  navigating=true;console.warn('Atlas 3D: '+String(reason).slice(0,240));forget();
  location.replace((atlasSafeMode()?urlFor(true):profileUrl(true)).href);
}
export function chooseAtlasProfile(safe){forget();location.replace(profileUrl(safe).href);}
export function retry3D(){
  forget();
  if(!simulator()){location.replace(profileUrl(wantsPlan()||atlasSafeMode()).href);return;}
  if(wantsPlan())location.replace(urlFor(false).href);else location.reload();
}
