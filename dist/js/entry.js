import {startRenderSession,wantsPlan,retry3D,atlasSafeMode,chooseAtlasProfile,chooseProgressiveAtlas,recoverAtlas3D,goToPlan} from './render-session.js';
import {atlasEngine,atlasLink,compatibilityUrl} from './atlas-render-policy.js';
import {attachAtlasDiagnostic,noteAtlasFailure} from './atlas-diagnostic.js';
import {useMobileAtlas,mobileAtlasUrl,stageVisits} from './mobile-entry-policy.js';
// Old bookmarks resolve to the regular visit, stop or regional overview.
// The modelling references are not part of the visitor interface.
const legacy=/^#(simulador\/)?sector(?:\/|$)/;
if(legacy.test(location.hash)){
 const view=await import('./atlas-sectors.js').then(m=>m.readSector(location.hash)).catch(()=>null);
 const canonical=new URL(location.href);
 canonical.hash=view?.visit?.join('/')||view?.region||'atlas';
 if(location.hash.startsWith('#simulador/'))canonical.hash=new URL(compatibilityUrl(canonical.href)).hash;
 history.replaceState(history.state,'',canonical);
}
window.addEventListener('hashchange',e=>{
 if(legacy.test(location.hash)){e.stopImmediatePropagation();location.reload();}
},true);
const mobileBoot=useMobileAtlas();
// Recovery may change the selected engine. Resolve it before preloading any data.
if(!mobileBoot)startRenderSession();
// Keep the individually editable modules on a local HTTP server. The published
// edition sends the same constructors together, without waterfall requests.
const modules=new URL(location.href).searchParams.get('modules');
// A previous worker or the module preload cache may still own the unversioned
// URL while an existing tab upgrades. The HTML selects both modules together.
const atlasBundle='./atlas-packed.js?v='+document.documentElement.dataset.atlasRelease;
const packedAtlas=modules==='packed'||(modules!=='source'&&location.protocol==='https:');
if(packedAtlas&&!mobileBoot&&atlasEngine(location.href)==='atlas'){
 const preload=(path,data=false)=>{
  const link=document.createElement('link');
  link.rel=data?'preload':'modulepreload';link.href=new URL(path,import.meta.url).href;
  if(data){link.as='fetch';link.crossOrigin='anonymous';}
  document.head.append(link);
 };
 preload(atlasBundle);
 preload('./sagunto-north-visits.js');
 if(!atlasSafeMode()&&!wantsPlan()){
  if(['','#atlas','#sagunto'].includes(location.hash)){
   preload('../assets/data/cartography.json.gz',true);
   preload('../assets/data/elevation.json.gz',true);
  }
  const phone=stageVisits();
  const touch=matchMedia('(pointer:coarse), (any-pointer:coarse)').matches;
  import('./atlas-opening.js').then(api=>api.beginOpening(phone,phone||touch?4:8)).catch(()=>{});
 }
}
const styles=mobileBoot?['./mobile-atlas.css']:Array.from(document.querySelectorAll('[data-full-style]'),el=>el.dataset.fullStyle);
await Promise.all(styles.map(href=>new Promise(resolve=>{
 const link=document.createElement('link');link.rel='stylesheet';link.href=href;link.onload=link.onerror=resolve;document.head.append(link);
})));
document.getElementById('boot-style')?.remove();
if(mobileBoot){
 const mobile=await import('./mobile-atlas.js');
 mobile.openMobileAtlas();
}else{
 openEditorialAtlas();
}
function openEditorialAtlas(){
// Each reading of the atlas owns the single WebGL context of its document.
// A full transition also releases GPU resources on memory-constrained Safari.
const engine=atlasEngine(location.href),simulator=engine==='simulator',progressive=engine==='progressive';
const back = document.getElementById('sim-return');
const inVisit = () => {
  try { return !!sessionStorage.getItem('saguntum-territorial-visit') && !['', '#atlas'].includes(location.hash); }
  catch { return false; }
};
if (!simulator&&!progressive) back.hidden = !inVisit();
window.addEventListener('hashchange', event => {
  if (atlasEngine(location.href)!==engine) {
    event.stopImmediatePropagation();
    location.reload();
  } else if (!simulator&&!progressive) back.hidden = !inVisit();
}, true);
if (simulator||progressive) {
  document.documentElement.classList.add('territorial');
  import('./territory.js').then(module => module.openSimulator({atlasMode:progressive})).catch(error => {
    console.error(error);
    if(window.territoryStatus?.recover){window.territoryStatus.recover(error.message);return;}
    if(progressive&&!wantsPlan()){noteAtlasFailure('inicio progresivo',error);goToPlan();return;}
    const status = document.getElementById('sim-status') || document.getElementById('loading-status');
    status.textContent = 'No se pudo abrir el territorio. Comprueba la conexión.';
    const link = document.createElement('a');
    link.href=atlasLink(location.href,'auto',progressive?location.hash:'#atlas');link.textContent=' Volver al Atlas completo';
    status.append(link);
  });
} else {
  const fallback=document.getElementById('fallback');
  const retry=document.createElement('button');
  retry.id='retry-atlas-3d';retry.type='button';retry.className='text-button';retry.textContent='Reintentar vista 3D';retry.onclick=retry3D;fallback.append(retry);
  const streamed=document.createElement('button');streamed.id='atlas-streamed-3d';streamed.type='button';streamed.className='text-button';streamed.textContent='Abrir esta visita en Atlas 3D compatible';streamed.onclick=chooseProgressiveAtlas;fallback.append(streamed);
  const profile=document.createElement('button');profile.type='button';profile.className='text-button';profile.textContent=atlasSafeMode()?'Calidad 3D: segura · volver a automática':'Calidad 3D: automática · probar modo seguro';profile.onclick=()=>chooseAtlasProfile(!atlasSafeMode());document.getElementById('layers-panel')?.append(profile);
  const compat=document.createElement('button');compat.type='button';compat.className='text-button';compat.textContent='Atlas 3D compatible · motor progresivo';compat.onclick=chooseProgressiveAtlas;document.getElementById('layers-panel')?.append(compat);
  for(const parent of [document.getElementById('layers-panel'),fallback]){
   const mobile=document.createElement('button');mobile.className='text-button';mobile.type='button';mobile.textContent='Abrir el Atlas móvil ligero';
   mobile.onclick=()=>location.assign(mobileAtlasUrl(location.href));parent?.append(mobile);
  }
  attachAtlasDiagnostic(document.getElementById('layers-panel'));attachAtlasDiagnostic(fallback);
  if(wantsPlan()){
    fallback.querySelector('h2').textContent='Visita en plano';
    fallback.querySelector('p').textContent='Puedes recorrer las paradas y consultar su historia en el plano.';
  }
  const start=packedAtlas?import(atlasBundle).catch(error=>{
   // A missing file or an unsupported syntax fails *before* app evaluation.
   // An error in the actual WebGL session must go through its recovery guard.
   if(error.name==='SyntaxError'||(error.name==='TypeError'&&/load|fetch|import/i.test(error.message)))return import('./app.js');
   throw error;
  }):import('./app.js');
  start.catch(error=>{console.error('Atlas module',error);if(!wantsPlan()){recoverAtlas3D(error.message);return;}
    document.getElementById('loading').classList.add('loaded');fallback.hidden=false;
    fallback.querySelector('h2').textContent='No se pudo abrir el Atlas';
    fallback.querySelector('p').textContent='Comprueba la conexión, reintenta el 3D o abre esta visita en el Atlas compatible.';
  });
}

}
