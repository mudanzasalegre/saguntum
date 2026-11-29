import {startRenderSession,wantsPlan,retry3D,atlasSafeMode,chooseAtlasProfile} from './render-session.js';
import {compatibilityUrl} from './atlas-render-policy.js';
startRenderSession();
// Each reading of the atlas owns the single WebGL context of its document.
// A full transition also releases GPU resources on memory-constrained Safari.
const simulatorRoute = () => /^#simulador(?:\/|$)/.test(location.hash);
const simulator = simulatorRoute();
const back = document.getElementById('sim-return');
const inVisit = () => {
  try { return !!sessionStorage.getItem('saguntum-territorial-visit') && !['', '#atlas'].includes(location.hash); }
  catch { return false; }
};
if (!simulator) back.hidden = !inVisit();
window.addEventListener('hashchange', event => {
  if (simulatorRoute() !== simulator) {
    event.stopImmediatePropagation();
    location.reload();
  } else if (!simulator) back.hidden = !inVisit();
}, true);
if (simulator) {
  document.documentElement.classList.add('territorial');
  import('./territory.js').then(module => module.openSimulator()).catch(error => {
    console.error(error);
    if(window.territoryStatus?.recover){window.territoryStatus.recover(error.message);return;}
    const status = document.getElementById('sim-status') || document.getElementById('loading-status');
    status.textContent = 'No se pudo abrir el territorio. Comprueba la conexión.';
    const link = document.createElement('a');
    link.href = '#atlas'; link.textContent = ' Volver al Atlas';
    status.append(link);
  });
} else {
  const fallback=document.getElementById('fallback');
  const retry=document.createElement('button');
  retry.id='retry-atlas-3d';retry.type='button';retry.className='text-button';retry.textContent='Reintentar vista 3D';retry.onclick=retry3D;fallback.append(retry);
  const streamed=document.createElement('button');streamed.id='atlas-streamed-3d';streamed.type='button';streamed.className='text-button';streamed.textContent='Abrir esta visita en 3D progresivo (Simulador)';streamed.onclick=()=>location.assign(compatibilityUrl(location.href));fallback.append(streamed);
  const profile=document.createElement('button');profile.type='button';profile.className='text-button';profile.textContent=atlasSafeMode()?'Calidad 3D: segura · volver a automática':'Calidad 3D: automática · probar modo seguro';profile.onclick=()=>chooseAtlasProfile(!atlasSafeMode());document.getElementById('layers-panel')?.append(profile);
  if(wantsPlan()){
    fallback.querySelector('h2').textContent='Visita en plano';
    fallback.querySelector('p').textContent='Puedes recorrer las paradas y consultar su historia en el plano.';
  }
  import('./app.js').catch(()=>{
    document.getElementById('loading').classList.add('loaded');fallback.hidden=false;
    fallback.querySelector('h2').textContent='No se pudo abrir el Atlas';
    fallback.querySelector('p').textContent='Comprueba la conexión, reintenta el 3D o abre esta visita en el Simulador.';
  });
}
