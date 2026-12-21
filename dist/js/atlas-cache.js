import {atlasContextFiles} from './atlas-context-loader.js';
import {packedDocumentNames} from './atlas-packed-documents.js';

const service=(()=>{try{return navigator.serviceWorker;}catch{return null;}})();
const control=()=>service?.controller;
const release=()=>document.documentElement.dataset.atlasRelease;
const current=()=>control()?.scriptURL===new URL('../atlas-sw.js?v='+release(),import.meta.url).href;
const $=id=>document.getElementById(id);
const mb=n=>(n/1e6).toLocaleString('es-ES',{maximumFractionDigits:1})+' MB';
let downloading=false,pause=false,cleared=false,warming=false;
const warmed=new Set(),pending=new Set();

function send(type,paths){
 return new Promise((resolve,reject)=>{
  if(!current())return reject(Error('Sin almacenamiento local'));
  const {port1,port2}=new MessageChannel();
  const finish=value=>{
   clearTimeout(timer);
   port1.close();
   if(value&&!value.error)resolve(value);else reject(Error('Almacenamiento no disponible'));
  };
  const timer=setTimeout(()=>finish(null),90000);
  port1.onmessage=e=>finish(e.data);
  control().postMessage({type,paths,release:release()},[port2]);
 });
}

// Run only for a chosen destination. The worker shares in-flight requests
// with the renderer and validates both the photo and its ground mask.
export async function warmGround(plan,stillSelected){
 const skip=()=>!current()||cleared||downloading||document.hidden||!navigator.onLine||
  navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||'')||!stillSelected();
 if(skip())return;
 try{
  const paths=(await plan()).filter(path=>!warmed.has(path));
  if(!paths.length||skip())return;
  const {failed}=await send('save',paths);
  if(!failed)for(const path of paths)warmed.add(path);
 }catch{ /* The visible view always requests its own files. */ }
}

function idle(){
 if(warming||!pending.size||downloading||cleared||document.hidden||!current())return;
 warming=true;
 setTimeout(async()=>{
  try{
   if(document.hidden||downloading||cleared||!navigator.onLine)return;
   const paths=[...pending].slice(0,4);
   paths.forEach(p=>pending.delete(p));
   const {failed}=await send('save',paths);
   if(!failed)paths.forEach(p=>warmed.add(p));
  }catch{pending.clear();}
  finally{warming=false;if(navigator.onLine)idle();}
 },350);
}

// Keep only bytes, never a second city's textures or GPU scene. Two low
// priority transfers at a time. Respect explicit hints to save mobile data.
export function warmVisit(region,guide,stopId,nextPlace){
 if(!current()||cleared||navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||''))return;
 const add=path=>{if(!warmed.has(path))pending.add(path);};
 const later=[...pending];pending.clear();
 if(guide?.stops){
  const n=guide.stops.findIndex(s=>s.id===stopId);
  for(const stop of guide.stops.slice(Math.max(0,n),n+3)){
   const pictures=JSON.stringify(stop).match(/assets\/visitas\/[a-z0-9-]+\/fotos\/[a-z0-9-]+\.webp/g)||[];
   pictures.slice(0,2).forEach(add);
  }
 }
 const data=name=>add('assets/data/'+name+'.json'+(packedDocumentNames.includes(name)?'.gz':''));
 const context=atlasContextFiles[region]||[];
 const plans=new Set(context.map(n=>n.replace(/-context$/,'-plan')));
 if(region==='sagunto')plans.add('theatre-plan');
 if(region==='coast'){plans.delete('pantalan-plan');plans.add('pantalan-maritimo-plan');plans.add('pantalan-paseo-plan');}
 const names=[...plans,...context];
 names.filter(name=>nextPlace&&name.startsWith(nextPlace+'-')).forEach(data);
 // With an explicit cellular connection keep prefetching to the next stop.
 if(navigator.connection?.type!=='cellular'){
  // A direct link opens its native model, so its exterior may never have
  // been requested. Keep the return to the regional map available offline.
  if(region==='sagunto'){
   add('assets/territory/surface-photo/8_0.webp');
   for(const id of ['castle','theatre','ayuntamiento','diana',...context.map(n=>n.slice(0,-8))])
    add('assets/territory/atlas-relief/'+id+'-overview.bin');
  }
  if(region==='puerto')for(const name of context){
   const id=name==='barrio-context'?'barrio-obrero':name.slice(0,-8);
   add('assets/territory/atlas-relief/'+id+'-overview.bin');
  }
  names.forEach(data);
 }
 later.forEach(add);
 idle();
}

export function setupAtlasStorage(){
 const panel=$('atlas-storage'),info=$('storage-info'),status=$('storage-status');
 const save=$('storage-save'),clear=$('storage-clear'),bar=$('storage-progress');
 const progress=(bytes,total)=>{bar.max=total;bar.value=bytes;status.textContent=mb(bytes)+' de '+mb(total)+' guardados';};
 const failed=()=>{status.textContent='No se pudo guardar. Comprueba el espacio y la conexión.';};
 async function refresh(){
  const {bytes,total,missing}=await send('list');
  progress(bytes,total);
  info.textContent=missing.length?'Se guardan las zonas que visitas. Para descargar el resto te recomendamos usar wifi.':'El Atlas 3D está guardado en este navegador.';
  clear.disabled=!bytes;
  save.disabled=!missing.length;
  save.textContent='Guardar todo · '+mb(total-bytes);
  save.hidden=!missing.length;
 }
 panel.addEventListener('toggle',()=>{if(panel.open&&!downloading)refresh().catch(failed);});
 save.onclick=async()=>{
  if(downloading){pause=true;save.textContent='Pausando…';return;}
  downloading=true;cleared=pause=false;clear.disabled=true;save.textContent='Pausar descarga';
  let errors=0;
  try{
   let {missing,total,bytes}=await send('list');
   const estimate=await navigator.storage?.estimate?.().catch(()=>null);
   if(estimate&&estimate.quota-estimate.usage<total-bytes){
    info.textContent='Necesitas '+mb(total-bytes)+' libres para completar el Atlas en este navegador.';
    return;
   }
   info.textContent='Mantén abierta esta pestaña. Puedes seguir explorando o pausar y continuar después.';
   while(missing.length&&!pause&&navigator.onLine){
    const value=await send('save',missing.splice(0,8));
    errors+=value.failed;
    progress(bytes+=value.saved,total);
    if(errors>=8)break;
   }
   await refresh();
   if(errors||pause||!navigator.onLine)info.textContent='Descarga en pausa. Puedes continuar desde lo guardado.';
  }catch{failed();}
  finally{
   downloading=false;
   if(clear.disabled&&!save.hidden){save.textContent='Continuar descarga';clear.disabled=!bar.value;}
   idle();
  }
 };
 clear.onclick=async()=>{
  cleared=true;pending.clear();warmed.clear();save.disabled=clear.disabled=true;
  try{await send('clear');await refresh();}catch{failed();}
 };
 function connected(){
  if(!current())return;
  panel.hidden=false;
  // When installation took longer than the startup allowance, retain the
  // early module graph for the next launch without delaying the current one.
  if(window.atlasLateInstall&&!navigator.connection?.saveData){
   for(const entry of performance.getEntriesByType('resource')){
    const root=new URL('../',import.meta.url).href;
    if(entry.workerStart||!entry.name.startsWith(root))continue;
    const path=entry.name.slice(root.length);
    if(path==='js/entry.js?v='+release()||path==='js/atlas-packed.js?v='+release())
     pending.add(path.split('?')[0]);
    else if(/\.(js|css|woff2|json|gz|bin|jpg|webp)$/.test(path))pending.add(path);
   }
   idle();
  }
 }
 connected();
 service?.addEventListener('controllerchange',connected);
 window.addEventListener('online',idle);
 document.addEventListener('visibilitychange',idle);
}
