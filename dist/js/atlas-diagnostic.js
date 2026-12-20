// Local diagnostics only. Nothing is transmitted unless the visitor shares the text.
const key='saguntum-atlas-diagnostics-v56';
let events=[];
try{const old=JSON.parse(sessionStorage.getItem(key)||'[]');if(Array.isArray(old))events=old.slice(-7);}catch{}
export function noteAtlasFailure(stage,reason,detail){
 events.push({stage:String(stage).slice(0,80),reason:String(reason?.message||reason||'Sin detalle').slice(0,240),...detail});events=events.slice(-8);
 try{sessionStorage.setItem(key,JSON.stringify(events));}catch{}
}
export function atlasDiagnostic(){
 const atlas=window.atlasStatus,territory=window.territoryStatus,active=atlas||territory;
 const g=active?.graphics||{};
 return {release:document.documentElement.dataset.atlasRelease,presentation:active?.presentation||'atlas',mode:active?.mode||'inicio',ready:!!active?.ready,place:active?.selected||null,stop:active?.stop??null,
  viewport:[innerWidth,innerHeight],dpr:devicePixelRatio,touch:matchMedia('(any-pointer:coarse)').matches,deviceMemory:navigator.deviceMemory??null,threads:navigator.hardwareConcurrency??null,
  graphics:{backend:g.backend||atlas?.renderer||null,profile:g.profile??null,resolution:g.mode??null,bufferWidth:g.bufferWidth??null,bufferHeight:g.bufferHeight??null,pixelRatio:g.pixelRatio??territory?.pixelRatio??null,textureLimit:g.textureLimit??g.limits?.maxTextureDimension2D??null,geometries:g.geometries??territory?.geometries??null,textures:g.textures??territory?.textures??null,triangles:g.triangleCount??territory?.triangles??null,fps:g.fpsSample??null,frameMs:territory?.frameMs??null,orthoWarning:g.orthoWarning??null,reason:g.fallbackReason??active?.reason??null},
  events:[...events]};
}
export function attachAtlasDiagnostic(container){
 if(!container)return;const box=document.createElement('details');box.className='atlas-diagnostic';
 const summary=document.createElement('summary');summary.textContent='Diagnóstico gráfico';box.append(summary);
 const help=document.createElement('p');help.textContent='Si el 3D falla, copia este informe y envíalo a quien mantiene el Atlas. No se envía automáticamente.';box.append(help);
 const field=document.createElement('textarea');field.readOnly=true;field.rows=6;field.setAttribute('aria-label','Informe gráfico de SAGUNTUM');field.style.cssText='width:100%;max-width:100%;font-size:12px;box-sizing:border-box';box.append(field);
 const btn=document.createElement('button');btn.type='button';btn.className='text-button';btn.textContent='Copiar diagnóstico';box.append(btn);
 const refresh=()=>{field.value=JSON.stringify(atlasDiagnostic(),null,2);};
 box.addEventListener('toggle',()=>{if(box.open)refresh();});
 btn.onclick=async()=>{refresh();try{await navigator.clipboard.writeText(field.value);btn.textContent='Diagnóstico copiado';}catch{field.focus();field.select();btn.textContent='Seleccionado · copia el texto';}};
 container.append(box);
}
