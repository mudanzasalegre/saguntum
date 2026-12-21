import {createPiSquare} from './sagunto-pi-square.js';
import {createSantMiquel} from './sagunto-sant-miquel.js';
import {streetInfill} from './street-infill.js';
import {createInfantSchool} from './sagunto-blasco.js';
import {createAgermanats} from './sagunto-agermanats.js';
import {createMarigil} from './sagunto-marigil.js';
import {createFornas} from './puerto-fornas.js';
import {createDormidaGround,createSectorStreets} from './puerto-dormida-ground.js';
import {createHospitalPaving} from './sagunto-hospital-paving.js';
import {createDoctorPalosEnvelopes} from './sagunto-doctor-palos.js';
import {createGiletFrontage} from './sagunto-sector20-continuidad.js';
import {createCristReiLinks,createPedresBlavesLower} from './sagunto-pedres-blaves.js';
import {wantsPlan,markRendered,goToPlan,retry3D} from './render-session.js';
import * as T from 'three';
import {sectorBrowser} from './sector-browser.js';
import {readSector,sectorPose,sectorHash} from './atlas-sectors.js';
import {renderStopRelatedPlaces} from './visit-related-places.js';
import {renderStopPhotoCollection,renderTheatreHistoricalAlbums,changeTheatreHistoricalAlbum,CASTLE_OVERVIEW_ALBUM} from './castle-panel.js';
import {project} from './territory-coordinates.js';
import {beachSlope} from './puerto-orilla.js';
import {resource,territoryBase,networkBase,loadElevation,makeSampler,buildGround} from './territory-ground.js';
import {createHeritage} from './territory-heritage.js';
import {movementLead} from './territory-stream-policy.js';
import {qualityStep} from './territory-local-detail.js';
import {requestedBackend,chooseBackend,recoverWebGL} from './territory-backend-session.js';
import {loadHeritageCatalog,registerFrame,documentData,isMarjalTableStop,marjalTableLabel,marjalTablePose} from './territory-heritage-catalog.js';
import {createTerritorySea} from './territory-sea.js';
import {createBuildings} from './territory-stream.js';
import {createNetwork} from './territory-network.js';
import {atlasKeyboard} from './atlas-keyboard.js';
import {createNavigation} from './territory-camera.js';
import {createHeritageCollision} from './territory-collision-heritage.js';
import {createAtmosphere} from './territory-atmosphere.js';
import {contactRenderer} from './territory-contact.js';
import {createGpuTimer} from './territory-gpu-timer.js';
import {createTerritoryRenderer,pixelRatioFor,qualityNames} from './territory-graphics.js';
import {nightLighting} from './night-lighting.js';
import {sharedLight,rememberLight,pressLight} from './light-choice.js';
import {matchPhase,daylightChoice} from './territory-light-choice.js';
import {solarDateInSagunto,solarPreset,validSolarDate} from './territory-solar.js';
import {surfacePhotoMetrics,setTerrainAppearance} from './territory-surface-photo.js';
import {terrainMap} from './territory-map.js';
import {createCanopy} from './territory-canopy.js';
import {setTerritoryWeather,weatherState} from './territory-realism.js';
import {guidedTourPanel} from './territory-tour-panel.js';
import {modelId} from './territory-heritage-models.js';
import {cameraNearPlane} from './camera-depth.js';
import {requestedVisitMode} from './visit-presentation.js';
import {santaMariaSectionControls} from './santa-maria-section-control.js';
import {deferNearTreeCrownUntilDraw,warmNearTreeCrown} from './territory-street-trees.js';
import {atlasLink,progressiveRoute,compatibilityUrl,detailedPlanLink} from './atlas-render-policy.js';
import {attachAtlasDiagnostic,noteAtlasFailure} from './atlas-diagnostic.js';

const $=id=>document.getElementById('sim-'+id);
const mobile=matchMedia('(max-width:760px), (pointer:coarse)').matches;
const regions={sagunto:'Sagunto histórico',puerto:'Puerto de Sagunto',coast:'Grau Vell y litoral',palancia:'Río Palancia',marjal:'Marjal dels Moros',almarda:'Dunas de Almardà'};
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const simulatorSessionKey='saguntum-territorial-visit';
// Must match the generated visit-related-v1.json; the generator's check pins both.
const TERRITORY_RELATED_SHA256='f0a8fbffa98905a7d0b5d182bccdea296eca58985fc5d3850b84e0757b7001d5';

// Runtime-only projection for "Continuar en otro lugar". Full visit guides
// and their public files remain independent inputs to the authored models.
const companions=['juderia','berenguer','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','calvario'];
const sha256=/^[0-9a-f]{64}$/;
async function requestTerritoryRelated(revision,{fetcher=globalThis.fetch,subtle=globalThis.crypto?.subtle}={}){
 if(!sha256.test(revision)||!subtle)return null;
 try{
  const url=new URL('../assets/territory/visit-related-v1.json',import.meta.url);
  url.searchParams.set('rev',revision);
  const response=await fetcher(url);
  if(!response.ok)return null;
  const bytes=await response.arrayBuffer();
  if(!bytes.byteLength||bytes.byteLength>32768)return null;
  const hash=await subtle.digest('SHA-256',bytes);
  const hex=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
  if(hex!==revision)return null;
  return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 }catch{return null;}
}
function projectLinks(index,places,guides){
 if(index?.version!==1||!index.related||Object.keys(index.related).length!==companions.length)return null;
 const stops=new Map(places.map(p=>[p.id,new Set((p.guide??guides[p.id])?.stops?.map(s=>s.id)||[])]));
 const map=new Map();
 for(const id of companions){
  if(!Object.hasOwn(index.related,id))return null;
  const rows=index.related[id];
  if(!rows||Array.isArray(rows)||typeof rows!=='object'||!Object.keys(rows).length)return null;
  for(const [stop,links] of Object.entries(rows)){
   if(!stops.get(id)?.has(stop)||map.has(stop)||!Array.isArray(links)||!links.length)return null;
   const targets=new Set();
   for(const link of links){
    if(!stops.get(link?.place)?.has(link.stop)||typeof link.label!=='string'||!link.label.trim()||
       (link.note!==undefined&&typeof link.note!=='string'))return null;
    const target=link.place+'/'+link.stop;
    if(targets.has(target))return null;
    targets.add(target);
   }
   // This is intentionally keyed by stop ID. Diana reads two Berenguer links.
   map.set(stop,{relatedPlaces:links});
  }
 }
 return map;
}
async function territoryRelatedByStop(index,places,guides,loadDocument){
 const projected=projectLinks(index,places,guides);
 if(projected)return projected;
 // Preserve the deployment fallback and its isolated failures.
 const documents=await Promise.all(companions.map(id=>loadDocument(id+'-visit').catch(()=>null)));
 return new Map(documents.flatMap(g=>(g?.stops||[]).filter(s=>Array.isArray(s.relatedPlaces)).map(s=>[s.id,s])));
}

function imageAt(url){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=url;});}
export async function openSimulator({atlasMode=false}={}){
  const sessionKey=atlasMode?'saguntum-atlas-compatible-visit':simulatorSessionKey;
  function readVisit(){try{return JSON.parse(sessionStorage.getItem(sessionKey));}catch{return null;}}
  const start=performance.now(),brand=document.querySelector('.brand').cloneNode(true);
  const fragment=await resource('./simulator.html','text');
  document.body.innerHTML=fragment;$('brand').append(brand);
  let detailedLink,simulatorLink;
  if(atlasMode){document.documentElement.classList.add('atlas-compatible');document.querySelector('.sim-top h1').textContent='Atlas 3D compatible';detailedLink=document.querySelector('.sim-atlas');detailedLink.textContent='Atlas completo';simulatorLink=document.createElement('a');simulatorLink.className='sim-atlas';simulatorLink.textContent='Simulador';detailedLink.after(simulatorLink);$('visit').textContent='Guía detallada';document.querySelector('#sim-places .sim-heading h2').textContent='Lugares del Atlas';updateAtlasLinks();}
  if(!atlasMode)document.querySelector('.sim-atlas').href=atlasLink(location.href,'auto','#atlas');
  if(atlasMode)attachAtlasDiagnostic($('settings'));
  function updateAtlasLinks(){if(atlasMode){detailedLink.href=wantsPlan()?detailedPlanLink(location.href):atlasLink(location.href,'auto');detailedLink.textContent=wantsPlan()?'Atlas en plano':'Atlas completo';simulatorLink.href=compatibilityUrl(location.href);}}
  const relatedIndex=requestTerritoryRelated(TERRITORY_RELATED_SHA256);
  // The regional photo is a map background, not a prerequisite for either viewer.
  const mapImage=imageAt(territoryBase+'map.jpg').catch(()=>null);
  const explicitPlan=wantsPlan();
  const worldRequest=resource(territoryBase+'world.json'),networkRequest=resource(networkBase+'index.json');
  const planStopsRequest=explicitPlan?resource(territoryBase+'visit-stops.json'):null;
  const [world,index,openingInventory,frames,guides]=await Promise.all([worldRequest,networkRequest,
    loadHeritageCatalog(project,planStopsRequest?{planStopsRequest}:undefined),
    resource(territoryBase+'atlas-frames.json').catch(()=>({})),planStopsRequest||resource(territoryBase+'visit-stops.json')]);
  // If history changed the URL during opening, never pass plan rows to 3D.
  const inventory=explicitPlan&&!wantsPlan()?await loadHeritageCatalog(project):openingInventory;
  const {places}=inventory,byId=new Map(places.map(p=>[p.id,p]));
  const editorialGuides=new Map(),readyEditorialGuides=new Map();
  function requestEditorialGuide(place){
    if(!editorialGuides.has(place)){
      const promise=documentData(place+'-visit').then(data=>{readyEditorialGuides.set(place,data);return data;})
        .catch(error=>{editorialGuides.delete(place);throw error;});
      editorialGuides.set(place,promise);
    }
    return editorialGuides.get(place);
  }
  let theatreGuideData=null,cachedArchive=false;
  // The guide links do not gate the plan, renderer or route restoration.
  let relatedByStop=new Map();
  const relatedReady=relatedIndex.then(index=>territoryRelatedByStop(index,places,guides,documentData))
    .catch(()=>new Map());
  for(const p of places){
    p.guide??=guides[p.id];
    for(const [i,s] of (p.guide?.stops||[]).entries())Object.assign(s,project(...s.coordinate),{number:i+1});
  }
  let activeStop=null,cameras={},stopCamera,marjalTableView=false;
  let entornoViewMedia,marjalSceneMedia,entornoViewButton,entornoClean=null,entornoSelectDepth=0;
  const [sag,port,grau]=['plaza-mayor','horno','grau-vell'].map(id=>byId.get(id));
  const zones=[{...sag,name:'Sagunto histórico',short:'Sagunto'},{...port,name:'Puerto de Sagunto',short:'Puerto'},{...grau,name:'Grau Vell',short:'Grau Vell'}].map(p=>({...p,zone:true}));
  const core={x:(sag.x+port.x)/2,z:(sag.z+grau.z)/2,anchors:zones,range:Math.max(6100,Math.hypot(port.x-sag.x,grau.z-sag.z)*.94)};
  let nav,buildings,network,heritage,atmosphere,renderer,canopy,tourPanel,selected=null,historical=false;
  let focus2D={...core},budget=1,hour=15,markerButtons=[];
  let theatreEra='current',theatreEraToken=0,theatreSectionReturn=null,theatreDetailReturn=null,theatreDetailView=null,theatreDrainReturn=null,theatreEraReturnStop=null,theatreEraReturnReading=false;
  const theatreSectionSource='https://www.academiacolecciones.com/arquitectura/inventario.php?id=AA-013_10';
  // A separate comparison, not the generic Roman reconstruction or the
  // cutaway. Reuse styling, without changing the existing circus controls.
  const theatreToggle=document.createElement('div');theatreToggle.className='sim-circo-modes';theatreToggle.id='sim-theatre-presentation';theatreToggle.setAttribute('role','group');theatreToggle.setAttribute('aria-label','Estado del Teatro Romano');theatreToggle.hidden=true;
  const theatreCurrent=document.createElement('button'),theatreEarlier=document.createElement('button'),theatreCrossSection=document.createElement('button'),theatreAditus=document.createElement('button'),theatreWestAditus=document.createElement('button'),theatreMuseum=document.createElement('button'),theatreMuseumCourt=document.createElement('button'),theatreStageCavea=document.createElement('button'),theatreObliqueCavea=document.createElement('button'),theatrePassage=document.createElement('button'),theatreDrain=document.createElement('button');
  for(const [button,id,label] of [[theatreCurrent,'sim-theatre-current','Actual'],[theatreEarlier,'sim-theatre-earlier','Antes de la reforma'],[theatreCrossSection,'sim-theatre-cross-section','Corte D de Almagro'],[theatreAditus,'sim-theatre-east-aditus','Aditus este'],[theatreWestAditus,'sim-theatre-west-aditus','Aditus oeste'],[theatreMuseum,'sim-theatre-museum','Ver el antiguo museo'],[theatreMuseumCourt,'sim-theatre-museum-court','Ver el patio desde arriba'],[theatreStageCavea,'sim-theatre-stage-cavea','Mirar el graderío desde la escena'],[theatreObliqueCavea,'sim-theatre-oblique-cavea','Ver la cávea en oblicuo'],[theatrePassage,'sim-theatre-early-passage','Acercarse a la franja entre gradas'],[theatreDrain,'sim-theatre-drain-plan','Planta de las cloacas']]){
    button.type='button';button.id=id;button.textContent=label;theatreToggle.append(button);
  }
  const theatrePortrait=matchMedia('(max-width:620px) and (orientation:portrait)');
  const theatreClearPanel=document.createElement('button'),theatreRestorePanel=document.createElement('button');
  let theatrePanelCleared=false;
  for(const [button,id,text,expanded] of [
    [theatreClearPanel,'sim-theatre-clear-panel','Despejar la vista',true],
    [theatreRestorePanel,'sim-theatre-restore-panel','Mostrar información',false]
  ]){
    button.type='button';button.id=id;button.textContent=text;button.hidden=true;
    button.setAttribute('aria-controls','sim-location');button.setAttribute('aria-expanded',String(expanded));
  }
  theatreToggle.append(theatreClearPanel);
  $('location').after(theatreRestorePanel);
  function refreshTheatrePanel(){
    const available=theatrePortrait.matches&&selected?.id==='theatre'&&theatreEra==='historical'&&!!heritage&&!!theatreDetailReturn&&theatreDetailView==='oblique-cavea';
    if(!available)theatrePanelCleared=false;
    const restoreHadFocus=document.activeElement===theatreRestorePanel;
    $('location').classList.toggle('sim-theatre-panel-cleared',theatrePanelCleared);
    theatreClearPanel.hidden=!available||theatrePanelCleared;
    theatreRestorePanel.hidden=!available||!theatrePanelCleared;
    if(restoreHadFocus&&!available&&selected?.id==='theatre'&&!theatreObliqueCavea.hidden)theatreObliqueCavea.focus({preventScroll:true});
  }
  theatrePortrait.addEventListener('change',refreshTheatrePanel);
  theatreClearPanel.onclick=()=>{
    theatrePanelCleared=true;refreshTheatrePanel();if(!theatreRestorePanel.hidden)theatreRestorePanel.focus({preventScroll:true});
  };
  theatreRestorePanel.onclick=()=>{
    theatrePanelCleared=false;refreshTheatrePanel();if(!theatreClearPanel.hidden)theatreClearPanel.focus({preventScroll:true});
  };
  const theatrePlan=document.createElement('figure');theatrePlan.id='sim-theatre-plan';theatrePlan.hidden=true;theatrePlan.style.margin='.45rem 0';
  const theatreArchive=document.createElement('details');theatreArchive.hidden=true;
  const theatreArchiveHeading=document.createElement('summary');theatreArchiveHeading.textContent='Fuentes del Teatro anterior';
  const theatreArchiveList=document.createElement('ul');
  function populateTheatreArchive(){
    if(cachedArchive||!theatreGuideData)return;
    cachedArchive=true;
    for(const entry of theatreGuideData.historicalArchive||[]){
      const u=new URL(entry.url,location.href);
      if(u.protocol!=='https:')continue;
      const li=document.createElement('li'),a=document.createElement('a');
      a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=entry.label;li.append(a);theatreArchiveList.append(li);
    }
  }
  const fallbackDrain=document.createElement('img');
  fallbackDrain.alt='Plano de las cloacas y del postcenio con un detalle de los entrantes junto a la salida central';fallbackDrain.loading='lazy';
  fallbackDrain.style.cssText='max-width:100%;height:auto;margin:.45rem 0';fallbackDrain.hidden=true;
  theatreArchive.append(theatreArchiveHeading,theatreArchiveList,fallbackDrain);
  $('circo-presentation').after(theatreToggle,theatrePlan,theatreArchive);
  const theatrePhotos=document.createElement('div');theatrePhotos.id='sim-theatre-photos';theatrePhotos.hidden=true;
  $('stop-reading').after(theatrePhotos);
  theatrePhotos.addEventListener('change',event=>{if(theatreGuideData)changeTheatreHistoricalAlbum(event,theatreGuideData.stops);});
  let photoStop=null,photoToken=0;
  function showStopPhotos(collection,id){
    const key=collection&&id?collection+':'+id:null;
    if(key===photoStop)return;
    photoStop=key;
    const token=++photoToken;
    theatrePhotos.replaceChildren();
    theatrePhotos.hidden=!key;
    if(!key)return;
    const place=collection==='castle'?'castle':'theatre';
    const loading=document.createElement('p');
    loading.setAttribute('role','status');
    loading.textContent='Cargando fotografías y fuentes…';
    const applyGuide=guide=>{
      if(token!==photoToken||photoStop!==key||selected?.id!==place)return;
      if(place==='theatre'){
        theatreGuideData=guide;
        if(theatreEra==='historical'){
          populateTheatreArchive();
          theatreArchive.hidden=!theatreArchiveList.firstChild;
        }
      }
      const stop=guide.stops.find(s=>s.id===id);
      let gallery=collection==='theatre-historical'?stop?.historicalGallery:stop?.gallery;
      if(place==='castle'&&gallery?.variant!=='phototheque-v1'&&!gallery?.archiveLinks?.length)gallery=null;
      const albumOptions=place==='castle'&&id==='conjunto'?{summaryLabel:CASTLE_OVERVIEW_ALBUM}:undefined;
      theatrePhotos.innerHTML=renderStopPhotoCollection(gallery,albumOptions);
      if(collection==='theatre-historical'&&id==='teatro-conjunto'){
        theatrePhotos.insertAdjacentHTML('beforeend',renderTheatreHistoricalAlbums(guide.stops,{selectedId:theatreEraReturnStop}));
      }
      theatrePhotos.hidden=!theatrePhotos.firstElementChild;
    };
    if(readyEditorialGuides.has(place)){applyGuide(readyEditorialGuides.get(place));return;}
    theatrePhotos.append(loading);
    requestEditorialGuide(place).then(applyGuide).catch(()=>{
      if(token!==photoToken||photoStop!==key||selected?.id!==place)return;
      loading.textContent='No se han podido cargar las fotografías y fuentes. La visita sigue disponible.';
      const retry=document.createElement('button');retry.type='button';retry.textContent='Reintentar fotos y fuentes';
      retry.onclick=()=>{photoStop=null;showStopPhotos(collection,id);$('stop').focus({preventScroll:true});};
      theatrePhotos.append(retry);
    });
  }
  // The compact territorial stop registry intentionally does not carry photo
  // albums. Load only the editorial guide of the selected destination.
  const extraPhotoGuides=new Map([
    ['santa-maria','santa-maria'],['marjal-moros','marjal'],
    ['horno','horno'],['talleres','talleres'],['museo-industrial','museo-industrial'],
    ['gerencia','gerencia'],['casino','casino'],['begona','begona'],['economato','economato'],
    ['barrio-obrero','barrio'],['sanatorio','sanatorio'],['pantalan-paseo','pantalan-paseo']
  ]);
  function showExtraStopPhotos(placeId,stopId){
    const doc=extraPhotoGuides.get(placeId),key='extra-guide:'+placeId+':'+stopId;
    if(photoStop===key)return;
    photoStop=key;
    const token=++photoToken;
    theatrePhotos.replaceChildren();theatrePhotos.hidden=true;
    documentData(doc+'-visit').then(guide=>{
      if(token!==photoToken||photoStop!==key)return;
      const gallery=guide.stops.find(s=>s.id===stopId)?.gallery;
      if(gallery?.variant!=='phototheque-v1')return;
      theatrePhotos.innerHTML=renderStopPhotoCollection(gallery);
      theatrePhotos.hidden=!theatrePhotos.firstElementChild;
    }).catch(()=>{ /* The route and plan remain usable without the album. */ });
  }
  function showTheatreControls(note){
    const theatre=selected?.id==='theatre',old=theatreEra==='historical';
    if(theatre&&!theatreGuideData)void requestEditorialGuide('theatre').catch(()=>{});
    if(theatre&&old)populateTheatreArchive();
    // Before the reform uses an overview without a present-day stop or pose.
    // Keep its photographs available without selecting a stop or moving the camera.
    const photoId=activeStop?.id??(theatre&&old?'teatro-conjunto':selected?.id==='castle'?'conjunto':null);
    if(photoId&&extraPhotoGuides.has(selected?.id))showExtraStopPhotos(selected.id,photoId);
    else showStopPhotos(selected?.id==='castle'?'castle':theatre?(old?'theatre-historical':'theatre'):null,photoId);
    theatreToggle.hidden=!theatre;theatrePlan.hidden=!theatre||!old||!!heritage;
    const inCrossSection=theatre&&old&&!!heritage?.stats.theatreSectionD;
    theatreArchive.hidden=!theatre||!old||!theatreArchiveList.firstChild;
    if(theatreArchive.hidden)theatreArchive.open=false;
    const inDetail=theatre&&old&&!!theatreDetailReturn,inDrain=theatre&&old&&!!heritage?.stats.theatreDrainagePlan;
    fallbackDrain.hidden=!theatre||!old||!!heritage;
    if(!fallbackDrain.hidden&&!fallbackDrain.hasAttribute('src'))fallbackDrain.src='./assets/data/theatre-pre-reform-drainage.svg';
    theatreDrain.hidden=!theatre||!old||!heritage;
    theatreDrain.setAttribute('aria-pressed',String(inDrain));
    theatreDrain.textContent=inDrain?'Volver al conjunto anterior':'Planta de las cloacas';
    for(const [button,view,label] of [[theatreAditus,'east','Aditus este'],[theatreWestAditus,'west','Aditus oeste'],[theatreMuseum,'museum','Ver el antiguo museo'],[theatreMuseumCourt,'museum-courtyard','Ver el patio desde arriba'],[theatreStageCavea,'stage-cavea','Mirar el graderío desde la escena'],[theatreObliqueCavea,'oblique-cavea','Ver la cávea en oblicuo'],[theatrePassage,'early-passage','Acercarse a la franja entre gradas']]){
      button.hidden=!theatre||!old||!heritage;
      const active=inDetail&&theatreDetailView===view;
      button.setAttribute('aria-pressed',String(active));
      button.textContent=active?'Volver al conjunto anterior':label;
    }
    theatreCrossSection.hidden=!theatre||!old||!heritage;
    theatreCrossSection.setAttribute('aria-pressed',String(inCrossSection));
    theatreCrossSection.textContent=inCrossSection?'Volver al conjunto anterior':'Corte D de Almagro';
    status.theatreSectionD=inCrossSection;status.theatreDetail=inDetail?theatreDetailView:null;
    refreshTheatrePanel();
    theatreCurrent.setAttribute('aria-pressed',String(!old));theatreEarlier.setAttribute('aria-pressed',String(old));
    theatreEarlier.removeAttribute('aria-busy');
    map.setContemporaryBase(theatre&&old);
    network?.setTheatreRoadEra(theatre&&old);
    if(!theatre)return;
    const viewPresentation=cameras.theatre?.[activeStop?.id]?.presentation;
    const phase=viewPresentation?.requiresSection||activeStop?.requiresSection?'cut':requestedVisitMode(selected,activeStop,viewPresentation);
    const summary=inDetail&&theatreDetailView==='early-passage'?'Franja entre las gradas bajas y medias antes de 1990 · encuadre virtual, no un acceso.':inDetail&&theatreDetailView==='oblique-cavea'?'Vista elevada del graderío y los accesos laterales antes de 1990 · encuadre virtual, no un acceso.':inDetail&&theatreDetailView==='stage-cavea'?'Graderío anterior a 1990 · encuadre virtual desde el lado de la escena, no un acceso.':inDetail&&theatreDetailView==='museum'?'Antiguo museo antes de la reforma · fachada hacia la explanada, en un encuadre virtual. No se recrea el interior.':inDetail&&theatreDetailView==='museum-courtyard'?'Patio abierto del antiguo museo · vista aérea virtual. No es un acceso.':inDetail&&theatreDetailView==='west'?'Aditus oeste antes de la reforma · encuadre virtual del frente, no recorrido a pie.':inDrain?'Planta 5 de Almagro (1979). Gris verdoso: 3 m entre los muros del postcenio. Verde: eje central y ramales; ocre: lado este; círculo: salida. Líneas claras: entrantes. Cotas violetas: 2 m de ancho y 0,50 m de saliente. Sin cotas verticales ni paso a pie.':inCrossSection?'Corte de Almagro (1979). Tres huecos documentados, sin deducir su profundidad ni un paso a pie.':old?(heritage?'Antes de las obras de 1990 · observación, no recorrido a pie. El entorno exterior es actual.':'Esquema del Teatro antes de las obras de 1990 · el mapa territorial es actual.'):phase==='cut'?'Sección de la visita':phase==='historical'?'Reconstrucción histórica':'';
    $('history').hidden=true;$('era').hidden=!note&&!summary;
    $('era').textContent=note||(summary+(old&&theatreEraReturnStop?' Al volver a Actual se recuperará la parada.':''));
    if(old&&(inCrossSection||!heritage)&&!note){
      const citation=document.createElement('a');citation.href=theatreSectionSource;citation.target='_blank';citation.rel='noopener';
      citation.textContent=' Consultar el corte D original.';$('era').append(citation);
    }
    if(old&&!inCrossSection&&heritage?.stats.theatreTerrain==='icv1977'&&!note){
      const credit=document.createElement('a');credit.href='https://dadesobertes.gva.es/es/dataset/ortofoto-de-1977-interministerial-de-la-comunitat-valenciana-pancromatica-y-de-25-cm-de-resoluc';
      credit.target='_blank';credit.rel='noopener';credit.textContent=' Suelo: ICV, vuelo de 1977, recorte tonado.';$('era').append(credit);
    }
    if(!theatrePlan.hidden&&!theatrePlan.firstChild){
      const img=document.createElement('img');img.src='./assets/data/theatre-pre-reform-plan.svg';img.alt='Esquema de la planta del Teatro antes de las obras de 1990';img.width=280;img.height=175;img.style.cssText='max-width:100%;height:auto;display:block';
      const cut=document.createElement('img');cut.src='./assets/data/theatre-pre-reform-section-d.svg';
      cut.alt='Corte D de Almagro: tres huecos en sección antes de la reforma';cut.width=320;cut.height=190;cut.style.cssText='display:block;max-width:100%;height:auto;margin:.45rem 0';
      theatrePlan.append(img,cut);
    }
    status.theatreEra=theatreEra;
    if(old)status.presentationMode='theatre-pre-1990';
    else status.presentationMode=phase;
  }
  function pinEraView(view){
    if(!view||view.mode!=='orbit')return;
    nav.frame(new T.Vector3().fromArray(view.target),new T.Vector3().fromArray(view.eye),view.fov,true,true);
  }
  function clearTheatreEra(update=true,note,preserveFrame=false){
    const view=preserveFrame&&theatreEra==='historical'&&(theatreDrainReturn||theatreDetailReturn||theatreSectionReturn||nav?.snapshot());
    theatreDrainReturn=null;
    theatreDetailReturn=null;theatreDetailView=null;
    theatreSectionReturn=null;
    ++theatreEraToken;theatreEra='current';status.theatreEra='current';theatreEraReturnStop=null;theatreEraReturnReading=false;
    network?.setTheatreRoadEra(false);
    if(heritage)void heritage.setTheatreEarlier(false);
    if(view)pinEraView(view);
    if(update)showTheatreControls(note);
  }
  function returnToCurrentTheatre(note){
    if(theatreEraReturnStop&&selected?.id==='theatre'){
      const readingOpen=theatreEraReturnReading;
      // A pending load has not moved the camera. Only an opened historical
      // view needs reframing at the previously selected present-day stop.
      select(selected,theatreEra==='historical',theatreEraReturnStop);writeLink(true);
      $('stop-reading').open=readingOpen;
      if(note)showTheatreControls(note);
    }else clearTheatreEra(true,note,true);
  }
  async function changeTheatreEra(){
    const place=selected;
    // Repeated clicks must not replace the first stop with the waiting overview.
    if(place?.id!=='theatre'||theatreEra==='historical'||theatreEarlier.hasAttribute('aria-busy')||(!heritage&&!status.ready))return;
    const returnStop=activeStop?.id,readingOpen=$('stop-reading').open;
    if(returnStop){select(place,false);writeLink(true);}
    theatreEraReturnStop=returnStop||null;
    theatreEraReturnReading=!!returnStop&&readingOpen;
    const token=++theatreEraToken;
    if(!heritage){
      theatreEra='historical';showTheatreControls();return;
    }
    if(!flags.heritage){flags.heritage=true;applyFlags();}
    theatreEarlier.setAttribute('aria-busy','true');
    const failed='No se pudo cargar la maqueta anterior; el Teatro actual sigue disponible.';
    try{
      const pose=await heritage.setTheatreEarlier(true);
      if(token!==theatreEraToken||place!==selected)return;
      if(!pose){returnToCurrentTheatre(failed);return;}
      theatreEra='historical';
      const view=nav.snapshot(),eye=new T.Vector3().fromArray(view.eye),pivot=new T.Vector3().fromArray(view.target);
      const distance=eye.distanceTo(pose.target);
      // The exact viewpoint is preserved for an exterior overview. A modern
      // interior viewpoint can end up buried under an older grade.
      if(nav.mode!=='orbit'||pivot.distanceTo(pose.target)>38||distance<57||distance>530||eye.y<pose.target.y+8){
        const range=Math.max(150,145*innerHeight/Math.max(260,innerWidth));
        nav.frame(pose.target,pose.target.clone().addScaledVector(pose.direction,range),38,true,true);
      }else pinEraView(view);
      showTheatreControls();
    }catch(error){
      if(token===theatreEraToken&&place===selected){returnToCurrentTheatre(failed);console.warn('Teatro anterior a 1990 en el Simulador',error);}
    }finally{if(token===theatreEraToken)theatreEarlier.removeAttribute('aria-busy');}
  }
  theatreCurrent.onclick=()=>{
    const returning=theatreEraReturnStop&&selected?.id==='theatre';
    returnToCurrentTheatre();
    if(returning)theatreCurrent.focus({preventScroll:true});
  };
  theatreEarlier.onclick=()=>void changeTheatreEra();
  theatreCrossSection.onclick=()=>{
    if(selected?.id!=='theatre'||theatreEra!=='historical'||!heritage||!nav)return;
    const wasOpen=!!heritage.stats.theatreSectionD;
    if(wasOpen){
      heritage.setTheatreSectionD(false);
      if(theatreSectionReturn)pinEraView(theatreSectionReturn);
      theatreSectionReturn=null;
    }else{
      const previous=theatreDrainReturn||theatreDetailReturn||nav.snapshot(),pose=heritage.setTheatreSectionD(true);
      theatreDrainReturn=null;
      theatreDetailReturn=null;theatreDetailView=null;
      if(!pose)return;
      theatreSectionReturn=previous;
      const aspect=innerWidth/Math.max(1,innerHeight);
      const eye=pose.eye.clone().sub(pose.target).multiplyScalar(Math.max(1,1.04/aspect)).add(pose.target);
      nav.frame(pose.target,eye,pose.fov,true,true);
    }
    showTheatreControls();
  };
  // The eastern fronts must fit outside the existing information panel.
  // Read its rectangle once on the user's explicit click. No panel is hidden.
  function theatreEastAditusViewport(){
    const width=innerWidth,height=innerHeight,card=$('location').getBoundingClientRect();
    const portrait=width<=760&&height>width;
    const top=height<=520?58:86,right=width-(portrait?42:40),bottom=height-(height<=520?70:96);
    const usable={left:width<=760?16:24,right,top,bottom};
    const beside={...usable,left:Math.max(usable.left,card.right+12)};
    const above={...usable,bottom:Math.min(bottom,card.top-8)};
    const frames=(card.height>0?(portrait?[above,beside]:[beside,above]):[usable])
      .filter(f=>f.right-f.left>=120&&f.bottom-f.top>=74);
    return {width,height,frames,shiftAim:true};
  }
  function focusTheatreHistoricDetail(view){
    if(selected?.id!=='theatre'||theatreEra!=='historical'||!heritage||!nav)return;
    const pose=view==='early-passage'?heritage.theatreCaveaPassageView({width:innerWidth,height:innerHeight}):(view==='stage-cavea'||view==='oblique-cavea')?heritage.theatreCaveaFromStageView({width:innerWidth,height:innerHeight,oblique:view==='oblique-cavea',reserveLeft:!mobile&&view==='oblique-cavea'?$('location').getBoundingClientRect().right:0}):view==='museum'?heritage.theatreMuseumFacadeView():view==='museum-courtyard'?heritage.theatreMuseumCourtyardView({width:innerWidth,height:innerHeight}):view==='west'?heritage.theatreWestAditusView():heritage.theatreEastAditusView(theatreEastAditusViewport());
    if(!pose)return;
    if(theatreDetailReturn&&theatreDetailView===view){
      pinEraView(theatreDetailReturn);theatreDetailReturn=null;theatreDetailView=null;
    }else{
      // Changing detail keeps the original overview, not the previous close-up.
      theatreDetailReturn=theatreDetailReturn||theatreDrainReturn||theatreSectionReturn||nav.snapshot();
      theatreDetailView=view;theatreSectionReturn=null;theatreDrainReturn=null;
      heritage.setTheatreDrainagePlan(false);
      heritage.setTheatreSectionD(false);
      const k=view==='early-passage'||view==='stage-cavea'||view==='oblique-cavea'||view==='museum-courtyard'||view==='east'&&pose.fits?1:Math.max(1,(view==='west'?1.12:view==='museum'?1.03:1.08)/(innerWidth/Math.max(1,innerHeight)));
      const eye=pose.eye.clone().sub(pose.target).multiplyScalar(k).add(pose.target);
      nav.frame(pose.target,eye,pose.fov,true,true);
    }
    if(theatrePortrait.matches&&theatreDetailReturn&&theatreDetailView==='oblique-cavea')theatrePanelCleared=true;
    showTheatreControls();
    if(theatrePanelCleared)theatreRestorePanel.focus({preventScroll:true});
  }
  theatreAditus.onclick=()=>focusTheatreHistoricDetail('east');
  theatreWestAditus.onclick=()=>focusTheatreHistoricDetail('west');
  theatreMuseum.onclick=()=>focusTheatreHistoricDetail('museum');
  theatreMuseumCourt.onclick=()=>focusTheatreHistoricDetail('museum-courtyard');
  theatreStageCavea.onclick=()=>focusTheatreHistoricDetail('stage-cavea');
  theatreObliqueCavea.onclick=()=>focusTheatreHistoricDetail('oblique-cavea');
  theatrePassage.onclick=()=>focusTheatreHistoricDetail('early-passage');
  theatreDrain.onclick=()=>{
    if(selected?.id!=='theatre'||theatreEra!=='historical'||!heritage||!nav)return;
    if(theatreDrainReturn){
      heritage.setTheatreDrainagePlan(false);pinEraView(theatreDrainReturn);theatreDrainReturn=null;
    }else{
      const previous=theatreDetailReturn||theatreSectionReturn||nav.snapshot();
      const pose=heritage.setTheatreDrainagePlan(true);if(!pose)return;
      theatreDrainReturn=previous;theatreDetailReturn=null;theatreDetailView=null;theatreSectionReturn=null;
      const aspect=innerWidth/Math.max(1,innerHeight);
      const eye=pose.eye.clone().sub(pose.target).multiplyScalar(Math.max(1,1.30/aspect)).add(pose.target);
      nav.frame(pose.target,eye,pose.fov,true,true);
    }
    showTheatreControls();
  };
  let tier=1,pixelScale=1,peripheralPenalty=0,graphics,solarDate=solarDateInSagunto();
  let lighting='solar',lightPreference='auto',terrainPreference='auto',exterior=false;
  let weather=weatherState();
  let presentationReady=false;
  const flags={buildings:true,heritage:true,streets:true,land:true,labels:true,cars:true,people:true};
  const status={ready:false,mode:'cargando',presentation:atlasMode?'atlas-compatible':'simulator',places:places.length,registryIssues:inventory.issues,buildings:world.counts.buildingGeometries,routeMetres:index.routeLengthM};
  window.territoryStatus=status;
  const map=terrainMap({world,network:index,zones,places,onPoint(x,z,p,stopId){
    tourPanel?.close('map-selection',false);
    if(p)select(p,true,stopId);else{clear();nav?.relocate(x,z);focus2D={x,z};}
    writeLink();
    map.close();update2D();
  }});
  void mapImage.then(image=>{if(image)map.setImage(image);});
  // Every way of opening or inspecting the map pauses the same camera clock,
  // including the keyboard command and taps on the local minimap.
  for(const id of ['expand','extent'])$(id).addEventListener('click',()=>nav?.pauseTour('map'));
  const credits=document.createElement('span');credits.className='sim-attribution';
  credits.innerHTML='<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a> · <a href="https://www.ign.es/" target="_blank" rel="noopener">PNOA / IGN</a> · <a href="https://www.catastro.hacienda.gob.es/webinspire/" target="_blank" rel="noopener">Catastro</a> · <a href="https://icv.gva.es/" target="_blank" rel="noopener">ICV</a> · <a href="https://polyhaven.com/license" target="_blank" rel="noopener">Materiales CC0</a>';
  document.querySelector('.sim-foot').prepend(credits);
  $('credits').textContent='Huellas y límites de parcela de Catastro INSPIRE, modelos de elevación y ortofoto PNOA del IGN, límite municipal, ortofoto 2025 y MDSnE 2015 del ICV (CC BY 4.0) y red viaria de OpenStreetMap (ODbL). Las alturas derivan de LiDAR, plantas o estimación. Las fachadas, el reparto del espacio entre calzada y acera y la actividad urbana son interpretativos.';
  function panel(id,open){
    if(open){nav?.input.release();nav?.pauseTour('panel');$('instructions').hidden=true;}
    for(const name of ['places','settings']){
      const visible=name===id&&open;$(name).hidden=!visible;
      $(name==='places'?'search-open':'settings-open').setAttribute('aria-expanded',String(visible));
    }
    if(id==='places'&&open)$('query').focus();
  }
  const sectorUI=sectorBrowser({
    simulator:!atlasMode,region:()=>selected?.region,
    beforeOpen(){panel(null,false);map.close();nav?.input.release();nav?.pauseTour('panel');$('instructions').hidden=true;},
    repeat:()=>openLinkedPlace()
  });
  function hideSceneInterface(context=null){
    panel(null,false);
    document.documentElement.classList.add('sim-clean');
    const show=$('show-ui');show.hidden=false;
    if(context){
      entornoClean=context;
      show.dataset[context==='horno'?'hornoScene':'marjalPasarelaScene']='';
      show.focus({preventScroll:true});
    }
  }
  function showSceneInterface(){
    const context=entornoClean;entornoClean=null;
    document.documentElement.classList.remove('sim-clean');
    const show=$('show-ui');show.hidden=true;
    if(context)delete show.dataset[context==='horno'?'hornoScene':'marjalPasarelaScene'];
    return context;
  }
  function entornoViewKind(){
    if(nav?.mode!=='orbit'||!renderer||lost||!flags.heritage)return null;
    if(entornoViewMedia?.matches&&selected?.id==='horno'&&activeStop?.id==='horno-entorno')return 'horno';
    if(marjalSceneMedia?.matches&&selected?.id==='marjal-moros'&&activeStop?.id==='pasarela')return 'pasarela';
    return null;
  }
  function focusEntornoTarget(){
    const target=entornoViewKind()&&entornoViewButton?.isConnected?entornoViewButton:
      !$('location').hidden&&!$('guide').hidden?$('stop'):$('search-open');
    target.focus({preventScroll:true});
  }
  function syncEntornoView(){
    if(!entornoViewMedia||entornoSelectDepth)return;
    const kind=entornoViewKind(),restore=!!entornoClean&&entornoClean!==kind;
    if(restore)showSceneInterface();
    if(!kind){
      const wasFocused=!!entornoViewButton&&document.activeElement===entornoViewButton;
      entornoViewButton?.remove();
      if(restore||wasFocused)focusEntornoTarget();
      return;
    }
    if(!entornoViewButton){
      const button=document.createElement('button');
      button.type='button';button.textContent='Ver escena sin paneles';
      button.onclick=()=>{const context=entornoViewKind();if(context)hideSceneInterface(context);};
      entornoViewButton=button;
    }
    if(kind==='pasarela'){
      // A third action inside the visit card would cover more of the deck.
      const tools=$('search-open').parentElement;
      entornoViewButton.id='sim-marjal-pasarela-scene-view';
      if(entornoViewButton.parentElement!==tools)tools.append(entornoViewButton);
    }else{
      entornoViewButton.id='sim-horno-scene-view';
      if(entornoViewButton.parentElement!==$('frame').parentElement)$('frame').before(entornoViewButton);
    }
    if(restore)focusEntornoTarget();
  }
  $('search-open').onclick=()=>panel('places',$('places').hidden);
  $('settings-open').onclick=()=>panel('settings',$('settings').hidden);
  document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>panel(null,false));
  function save(){
    const previous=readVisit()||{};
    const state=nav?{camera:nav.snapshot(),flags,quality:$('quality').value,hour,solarDate,lighting,lightPreference,returnToDay,preset:$('sun-preset').value,terrain:terrainPreference,weather:weather.preset,wetness:weather.wetness,historical,jets:$('jets').checked,minimap:!$('map-box').hidden,torch:!!torch?.visible}:previous;
    // The alternate orbit is optional and is never embedded in the visit link.
    if((marjalTableView&&nav?.atVisitFrame)||!nav&&(previous.selected!==selected?.id||savedStop(previous)!==activeStop?.id))delete state.camera;
    try{sessionStorage.setItem(sessionKey,JSON.stringify({...state,selected:selected?.id,stop:activeStop?.id,exterior}));}catch{}
  }
  function savedStop(state){
    return state?.stop||(state?.exterior?frames[state.selected]?.exterior?.stop:undefined);
  }
  function writeLink(replace=false){
    const url=new URL(location.href);
    url.hash=selected?(atlasMode?'':'simulador/')+$('visit').hash.slice(1):(atlasMode?'atlas':'simulador');
    if(url.hash!==location.hash)history[replace?'replaceState':'pushState'](null,'',url);updateAtlasLinks();
  }
  function updateSantaSectionControls(){
    const state=santaMariaSectionControls({place:selected?.id,stop:activeStop?.id,cameraMode:nav?.mode,
      graphics:status.graphics?.active,heritageVisible:flags.heritage,visit:heritage?.stats.visit});
    $('santa-section-controls').hidden=!state.available;
    $('santa-section-note').hidden=!state.open;
    $('santa-section').setAttribute('aria-pressed',String(state.open));
    return state;
  }
  $('santa-section').onclick=()=>{
    const state=updateSantaSectionControls();
    if(state.available)heritage.setSantaMariaSection(!state.open);
    updateSantaSectionControls();
  };
  function clear(refresh=true){
    if(sectorUI.active){
      sectorUI.sync(null);status.sector=null;status.sectorAerial=false;
      if(!atlasMode)document.querySelector('.sim-atlas').href=atlasLink(location.href,'auto','#atlas');
    }
    clearTheatreEra(false);marjalTableView=false;
    if(historical)heritage?.setHistorical(selected.id,false);selected=null;activeStop=null;historical=false;
    status.stop=null;status.stopIndex=0;status.stopCount=0;status.presentationMode=null;
    if(refresh){heritage?.setVisitStop(null,null);map.setVisit(null);nav?.leaveVisit();}
    $('location').hidden=true;status.selected=null;updateSantaSectionControls();showTheatreControls();if(refresh&&presentationReady)applyPresentation();
    if(refresh)syncEntornoView();
  }
  function placePose(p,sample){
    if(!sample){
      const range=p.region==='sagunto'?180:p.region==='puerto'?230:650;
      const target=new T.Vector3(p.x,heightAt(p.x,p.z),p.z);
      return {target,eye:target.clone().add(new T.Vector3(range*.22,range*.72,range*.84)),fov:38};
    }
    const local=registerFrame(p,project),target=local.world(sample.target[0],sample.target[2]);
    const dy=heightAt(target.x,target.z)-sample.ground;
    const vector=([x,y,z])=>{const v=local.world(x,z);return new T.Vector3(v.x,y+dy,v.z);};
    return {target:vector(sample.target),eye:vector(sample.eye),fov:sample.fov};
  }
  function syncMarjalTableFrame(p){
    if(!isMarjalTableStop(p?.id,activeStop?.id))return false;
    const frame=$('frame');
    frame.hidden=!nav;frame.disabled=!nav||(!flags.heritage&&!marjalTableView);
    if(nav){frame.textContent=marjalTableLabel(marjalTableView);frame.setAttribute('aria-pressed',String(marjalTableView));}
    return true;
  }
  function framePlace(p,move,instant=false){
    const views=frames[p.id],which=exterior?views?.exterior:views;
    const sample=which?.[innerWidth/innerHeight<.85?'portrait':'wide'];
    const table=syncMarjalTableFrame(p);
    if(!table){
      const frame=$('frame');frame.hidden=!nav||(!activeStop&&!views?.exterior);
      frame.disabled=false;frame.removeAttribute('aria-pressed');
      frame.textContent=activeStop?'Vista del conjunto':(views?.exterior?.label||'Vista cercana');
    }
    const hash=p.href+(activeStop?'/'+activeStop.id:'');$('visit').href=atlasMode?detailedPlanLink(location.href,hash):atlasLink(location.href,'auto',hash);
    if(!move||!nav)return;
    // At a direct link no panorama has been shown. Start on its own frame,
    // including the right road and parcel tiles. Keep flights within a visit.
    instant=instant||!presentationReady;
    if(activeStop){
      if(table&&marjalTableView){
        // The portrait visit card shares the view. Take its actual top
        // after changing the button label (which can wrap on narrow screens).
        const card=innerWidth<=800&&innerWidth<innerHeight?$('location').getBoundingClientRect():null;
        const pose=marjalTablePose(heightAt,registerFrame(p,project).world,card?{top:card.top,height:innerHeight}:null);
        // This is a fixed observation, so do not animate across the fence.
        if(pose){nav.frame(new T.Vector3(...pose.target),new T.Vector3(...pose.eye),pose.fov,true,true);return;}
        marjalTableView=false;syncMarjalTableFrame(p);
      }
      const frame=cameras[p.id]?.[activeStop.id];
      if(frame){
        const pose=stopCamera(activeStop,p,{heightAt,project,aspect:innerWidth/innerHeight,frame});
        nav.frame(pose.target,pose.eye,pose.fov,instant,true);
      }else nav.flyTo(activeStop.x,activeStop.z,65,instant);
      return;
    }
    if(!sample){nav.flyTo(p.x,p.z,100,instant);return;}
    const pose=placePose(p,sample);nav.frame(pose.target,pose.eye,pose.fov,instant);
  }
  function foldPlaceCard(folded){
    $('location').classList.toggle('folded',folded);
    $('title').setAttribute('aria-expanded',String(!folded));
    $('title').title=folded?'Mostrar la ficha':'Plegar la ficha';
    $('location').scrollTop=0;
  }
  $('title').onclick=()=>foldPlaceCard($('title').getAttribute('aria-expanded')==='true');
  let renderedRelatedHtml=null;
  function refreshRelatedLinks(){
    const relatedId='sim-stop-related';
    let related=document.getElementById(relatedId);
    const links=renderStopRelatedPlaces(relatedByStop.get(activeStop?.id)||activeStop,{mode:atlasMode?'atlas':'simulator',
      isKnown:(site,id)=>byId.get(site)?.guide?.stops.some(stop=>stop.id===id)});
    if(links&&!related){related=document.createElement('div');related.id=relatedId;$('stop-reading').after(related);}
    if(related){
      // A late response must not recreate links which are already on screen.
      if(renderedRelatedHtml!==links){related.innerHTML=links;renderedRelatedHtml=links;}
      related.hidden=!links;
    }
  }
  void relatedReady.then(links=>{
    relatedByStop=links;
    if(activeStop)refreshRelatedLinks(); // Use the stop currently on screen, not the initial URL.
  });
  function select(p,move=true,stopId=null){
    if(!entornoViewMedia)return selectPlace(p,move,stopId);
    // framePlace can synchronously run onMode while clear(false) still hides
    // the new card. Restore the interface/focus only after selection settles.
    entornoSelectDepth++;
    try{return selectPlace(p,move,stopId);}
    finally{entornoSelectDepth--;syncEntornoView();}
  }
  function selectPlace(p,move,stopId){
    network?.prepareStreetMaterial();
    if(move)tourPanel?.close('selection',false);
    const previous=selected,previousStop=activeStop?.id;clear(false);panel(null,false);map.close();
    activeStop=p.guide?.stops.find(s=>s.id===stopId)||null;
    focus2D=activeStop||p;
    exterior=!!activeStop&&frames[p.id]?.exterior?.stop===activeStop.id;
    map.setVisit(p.zone?null:p,activeStop);
    const presentation=cameras[p.id]?.[stopId]?.presentation;
    if(activeStop&&move&&nav&&!flags.heritage){flags.heritage=true;applyFlags();}
    if(flags.heritage)heritage?.setVisitStop(p.zone?null:p.id,activeStop?.id||null,focus2D,presentation);
    if(move&&p.zone){if(nav&&nav.mode!=='orbit')nav.relocate(p.x,p.z);else nav?.flyTo(p.x,p.z,680);}
    if(!p.zone){
      selected=p;status.selected=p.id;$('title').textContent=p.name;$('zone').textContent=regions[p.region]||p.region;
      const stops=p.guide?.stops||[];
      status.stop=activeStop?.id||null;status.stopIndex=activeStop?.number||0;status.stopCount=stops.length;
      $('guide').hidden=!stops.length;
      if(previous!==p||!$('stop').options.length){
        $('stop').replaceChildren(new Option('Vista del conjunto',''));
        const groups=new Map((p.guide?.regions||[]).map(r=>{
          const g=document.createElement('optgroup');g.label=r.name;return [r.id,g];
        }));
        for(const s of stops)(groups.get(s.regionId)||$('stop')).append(new Option(s.number+'. '+s.title,s.id));
        $('stop').append(...groups.values());
      }
      $('stop').value=activeStop?.id||'';$('stop-label').textContent=activeStop?'Parada '+activeStop.number+' de '+stops.length:'Recorrido · '+stops.length+' paradas';
      $('prev').disabled=!activeStop;$('next').disabled=activeStop?.number===stops.length;
      $('stop-reading').hidden=!activeStop?.intro;$('stop-reading').open=false;$('stop-note').textContent=activeStop?.intro||'';
      refreshRelatedLinks();

      // The refractory viewpoint lies inside the complete vessel. An orbit
      // interpolated through its closed shell is not part of this visit.
      const closeFurnaceView=p.id==='horno'&&previous?.id===p.id&&previousStop&&activeStop&&previousStop!==activeStop.id&&
        (previousStop==='horno-revestimiento'||activeStop.id==='horno-revestimiento');
      framePlace(p,move,!!closeFurnaceView);
      const phase=requestedVisitMode(p,activeStop,presentation);status.presentationMode=phase;
      const circus=p.id==='circo',wholeCircus=circus&&phase==='historical';
      $('circo-presentation').hidden=!circus;
      $('circo-current').setAttribute('aria-pressed',String(!wholeCircus));$('circo-historical').setAttribute('aria-pressed',String(wholeCircus));
      $('history').hidden=circus?wholeCircus:!p.historical||!!activeStop;$('history').textContent=circus?'Ver el circo completo':'Reconstrucción histórica';
      $('era').hidden=!['historical','cut'].includes(phase);
      $('era').textContent=phase==='historical'?'Reconstrucción histórica · '+(p.historical?.period||'Interpretación del Atlas'):'Sección de la visita';
      $('location').hidden=false;foldPlaceCard(false);updateSantaSectionControls();showTheatreControls();
    }
    if(presentationReady)applyPresentation();update2D();
  }
  function chooseStop(id){
    if(!selected)return;
    select(selected,true,id);writeLink();
  }
  $('stop').onchange=e=>chooseStop(e.target.value);
  $('prev').onclick=()=>chooseStop(selected.guide.stops[activeStop.number-2]?.id);
  $('next').onclick=()=>chooseStop(selected.guide.stops[activeStop?.number||0]?.id);
  function frameSector(view){
    const {target,position,fov}=sectorPose(view,T,(x,z)=>({x,z}),heightAt,innerWidth/innerHeight,innerHeight);
    // The full-screen simulator keeps a toolbar over the top of the view.
    if(view.west&&!view.aerial&&innerWidth<innerHeight)target.y+=innerHeight<680?2:1.38;
    nav.frame(target,position,fov,true,true);
  }
  function openLinkedPlace(restored){
    const view=readSector(location.hash);
    if(view){
      tourPanel?.close('selection',false);panel(null,false);map.close();clear();
      sectorUI.sync(view);status.sector=view.id;status.sectorAerial=view.aerial;
      if(!atlasMode&&!view.grid)document.querySelector('.sim-atlas').href=atlasLink(location.href,'auto',sectorHash(view));
      $('instructions').hidden=true;
      const [x,z]=view.aerial?view.high:view.near;focus2D={x,z};
      if(nav){
        if(!flags.buildings){flags.buildings=true;applyFlags();}
        if(view.visit&&flags.heritage)heritage?.setVisitStop(...view.visit,focus2D);
        frameSector(view);
      }else update2D();
      updateAtlasLinks();return true;
    }
    const linked=atlasMode?progressiveRoute(location.hash):null;
    const [,simId,simStop]=location.hash.split('/');const id=atlasMode?linked.id:simId,stop=atlasMode?linked.stop:simStop;
    if(linked?.region){const zone=zones.find(p=>p.region===linked.region);if(zone){select(zone,true);updateAtlasLinks();return true;}}
    if(!byId.has(id))return false;
    const sameView=restored?.camera&&restored.selected===id&&savedStop(restored)===(stop||undefined);
    select(byId.get(id),!sameView,stop);
    if(stop&&!activeStop)writeLink(true);updateAtlasLinks();
    return true;
  }
  window.addEventListener('hashchange',()=>{if(!openLinkedPlace()&&(location.hash===(atlasMode?'#atlas':'#simulador')||atlasMode&&!location.hash)){clear();nav?.panorama();focus2D=core;update2D();}updateAtlasLinks();});
  $('visit').onclick=save;$('clear').onclick=()=>{tourPanel?.close('selection',false);clear();writeLink();};
  $('frame').onclick=()=>{
    if(!selected)return;
    if(isMarjalTableStop(selected.id,activeStop?.id)){
      if(!nav||$('frame').disabled)return;
      marjalTableView=!marjalTableView;framePlace(selected,true,true);return;
    }
    chooseStop(activeStop?null:frames[selected.id]?.exterior?.stop);
  };
  $('circo-current').onclick=()=>chooseStop('circo-conjunto');
  $('circo-historical').onclick=()=>chooseStop('circo-historica');
  $('history').onclick=()=>{
    const h=selected?.historical;if(!h)return;
    if(selected.id==='circo'){chooseStop('circo-historica');return;}
    if(!heritage||!h.inWorld){save();location.assign(atlasLink(location.href,'auto',h.href));return;}
    historical=!historical;heritage.setHistorical(selected.id,historical);
    $('era').hidden=!historical;$('era').textContent=[h.period,h.confidence].filter(Boolean).join(' · ');
    if(h.sources?.[0]?.url){const a=document.createElement('a');a.textContent=' Fuente';a.href=h.sources[0].url;a.target='_blank';a.rel='noopener';$('era').append(a);}
    $('history').textContent=historical?'Territorio actual':'Reconstrucción histórica';
  };
  for(const [key,label] of Object.entries(regions))$('region').append(new Option(label,key));
  let intentTimer;
  function results(){
    clearTimeout(intentTimer);
    const q=normalize($('query').value.trim()),reg=$('region').value;
    const items=[...zones,...places].filter(p=>(!reg||reg===p.region)&&normalize(p.name).includes(q));
    const nodes=[];
    function result(p,s){
      const b=document.createElement('button');b.textContent=s?s.title:p.zone?p.name:String(p.number).padStart(2,'0')+' · '+p.name;
      if(s){const sub=document.createElement('small');sub.textContent=p.name+' · '+s.number; b.append(sub);}
      const prepare=()=>{if(flags.heritage)heritage?.prepareDestination(p.id);};
      const anticipate=()=>{clearTimeout(intentTimer);intentTimer=setTimeout(prepare,140);};
      b.onpointerenter=b.onfocus=anticipate;
      b.onpointerleave=b.onblur=()=>clearTimeout(intentTimer);
      b.onclick=()=>{clearTimeout(intentTimer);prepare();select(p,true,s?.id);writeLink();};nodes.push(b);
    }
    for(const p of items)result(p);
    if(q)for(const p of places)if(!reg||reg===p.region)for(const s of p.guide?.stops||[]){
      if(normalize(s.title+' '+s.id).includes(q))result(p,s);
    }
    $('results').replaceChildren(...nodes);if(!nodes.length)$('results').textContent='Ningún lugar coincide con la búsqueda.';
  }
  $('query').oninput=results;$('region').onchange=results;results();
  const atlasKeysAvailable=()=>!lost&&!sectorUI.open&&$('settings').hidden&&$('places').hidden&&$('tour-panel').hidden&&$('instructions').hidden;
  function update2D(){if(!renderer)map.draw(focus2D,focus2D,{x:0,z:-1});}
  function fallback(message){
    document.body.classList.add('map-only');$('status').textContent=message;status.ready=true;status.mode='mapa 2D';
    $('expand').disabled=false;
    $('retry').hidden=false;$('retry').onclick=()=>{save();chooseBackend(requestedBackend());retry3D();};
    $('markers').hidden=true;$('stick').hidden=true;$('altitude').hidden=true;
    const previous=readVisit();if(!atlasMode&&previous?.selected&&byId.has(previous.selected))select(byId.get(previous.selected),false,savedStop(previous));
    if(!openLinkedPlace()&&selected)writeLink(true);
    if(atlasMode){
      $('help').textContent='Flechas o WASD para desplazar el plano';
      atlasKeyboard({enabled:()=>document.body.classList.contains('map-only')&&$('settings').hidden&&$('places').hidden,vertical:false,
        move:(right,forward,_y,dt)=>map.pan(right,forward,dt)});
    }
    map.draw(focus2D,focus2D,{x:0,z:-1});window.addEventListener('resize',()=>map.draw(focus2D,focus2D,{x:0,z:-1}));
  }
  let lost=false,native=null,closeRenderer;
  function failRender(reason){
    if(lost)return;lost=true;syncEntornoView();
    if(atlasMode)noteAtlasFailure('render progresivo',reason);
    if(presentationReady)save();
    if(native)recoverWebGL(reason);else goToPlan();
  }
  function changeEngine(){
    if(nav)save();chooseBackend($('engine').value);
    const url=new URL(location.href);url.searchParams.delete('recuperar');url.searchParams.delete('vista');
    if(url.href===location.href)location.reload();else location.replace(url);
  }
  $('engine').value=requestedBackend();$('engine').onchange=changeEngine;$('engine-retry').onclick=changeEngine;
  if(wantsPlan()){status.graphics={requested:requestedBackend(),active:'2d',backend:'Plano 2D'};$('engine-info').textContent='Motor activo · Plano 2D';fallback('Mapa 2D · Exploración en plano');return;}
  try{({renderer,info:graphics,native,dispose:closeRenderer}=await createTerritoryRenderer(mobile,reason=>queueMicrotask(()=>failRender(reason))));}
  catch(error){
    if(atlasMode){noteAtlasFailure('contexto progresivo',error);if(!wantsPlan()){goToPlan();return;}}
    status.graphics={...error.graphics,active:'2d',backend:'Plano 2D'};
    $('engine-info').textContent='Motor activo · Plano 2D';$('gpu-result').textContent=error.graphics?.fallbackReason||'No se pudo crear el contexto 3D.';
    const detail=error.graphics?.fallbackReason?.split('\n')[0].slice(0,130);
    fallback('Mapa 2D · '+(detail||'El navegador no pudo abrir un contexto WebGL 2.'));return;
  }
  $('quality').querySelector('[value="3"]').disabled=!graphics.ultra;
  tier=budget=graphics.initial;
  status.graphics=graphics;
  $('engine-info').textContent='Motor activo · '+graphics.backend+' · Three.js r'+graphics.three;
  $('gpu-result').textContent=graphics.fallbackReason||graphics.selectionReason||(native?'Adaptador, dispositivo y prueba de color TSL verificados.':'Se utiliza el motor elegido.');
  $('engine-retry').hidden=!graphics.fallbackReason;
  $('engine-detail').textContent='Textura máxima '+graphics.limits.maxTextureDimension2D+' px · Inicialización '+graphics.initMs+' ms';
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,innerWidth/innerHeight,.2,65000);
  renderer.info.autoReset=false;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.type=native?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.domElement.tabIndex=0;renderer.domElement.setAttribute('aria-label','Escena tridimensional de Sagunto');$('world').append(renderer.domElement);
  renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();failRender('Contexto WebGL perdido');});
  Object.defineProperty(status,'recover',{value:failRender});
  $('status').textContent='Preparando relieve, costa y edificios…';
  const [grids,stopModule,visitCameras]=await Promise.all([loadElevation(world.terrain),import('./territory-visit-frames.js'),resource(territoryBase+'visit-cameras.json')]);
  const heightAt=makeSampler(grids);stopCamera=stopModule.stopCamera;cameras=visitCameras;
  const sea=createTerritorySea({polygons:world.water,bounds:world.bounds,shorelines:world.shorelines,project,heightAt,mobile,nativeEnvironment:native?.environment,reduced:matchMedia('(prefers-reduced-motion:reduce)').matches});
  scene.add(sea.group);
  const sandHeight=beachSlope(heightAt);
  const underSea=sea.mask.groundHeight(sandHeight);
  // The Glorieta switches four local lamps together. Both renderers must
  // retain those light identities when their intensity returns to zero.
  const lightSlots=graphics.initial>=2?8:4;
  const [ground,heritageResult]=await Promise.all([buildGround(scene,grids,underSea,renderer),createHeritage({scene,renderer,project,heightAt,grids,mobile,lightSlots,onError:error=>{
    if(native&&error.cause?.name==='BackendCompatibilityError')failRender(error.message);else console.warn(error);
  },onChange:()=>{buildings?.changed();canopy?.changed();updateSantaSectionControls();if(renderer)renderer.shadowMap.needsUpdate=true;}})]);
  // A fresh wide panorama cannot display a network tile in its first draw.
  // Keep the eager path for a visit, a session restore or the native backend.
  let warmStreetAfterFirstDraw=!native&&readVisit()===null&&
    (atlasMode?['','#atlas','#overview'].includes(location.hash):location.hash==='#simulador');
  if(warmStreetAfterFirstDraw)deferNearTreeCrownUntilDraw();
  heritage=heritageResult;ground.setHeritage(heritage);buildings=createBuildings({scene,world,grids,heritage,photography:ground.photography,dockOptions:{sandHeight,projectUtm:(x,z)=>({x,z}),heightAt,compact:mobile}});
  network=createNetwork({scene,index,heightAt,heritage,mobile,getPathContact:ground.getPathContact,deferStreetMaterial:warmStreetAfterFirstDraw});
  network.streets.add(createPedresBlavesLower({T,project,heightAt:ground.grade}));
  network.streets.add(createPiSquare({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile}));
  network.streets.add(createSectorStreets({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile}));
  network.streets.add(createDormidaGround({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile}));
  network.streets.add(createCristReiLinks({T,project,heightAt:ground.grade,overlayOpacity:.46}));
  network.streets.add(createHospitalPaving({T,projectUtm:(x,z)=>({x,z}),heightAt:ground.grade}));
  network.streets.add(createGiletFrontage({T,project,heightAt:ground.grade,overlayOpacity:.40}));
  scene.add(createDoctorPalosEnvelopes({T,projectUtm:(x,z)=>({x,z}),heightAt:ground.grade}));
  buildings.group.add(streetInfill({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile}).group);
  const northOptions={projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile};
  buildings.group.add(createMarigil(northOptions),createInfantSchool(northOptions),createAgermanats(northOptions));
  buildings.group.add(createFornas({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile}));
  buildings.group.add(createSantMiquel({projectUtm:(x,z)=>({x,z}),heightAt:ground.grade,compact:mobile,pavedStreet:true}));
  atmosphere=createAtmosphere(scene,renderer,sea,buildings,network,registerFrame(sag,project),native?.environment,graphics.ultra);
  const nocturne=nightLighting({scene,renderer,native});
  status.illumination=nocturne.stats;
  canopy=createCanopy(scene,heightAt,heritage);
  const render=native?native.environment.contactRenderer(renderer):contactRenderer(renderer),gpuTimer=createGpuTimer(renderer);
  window.addEventListener('pagehide',e=>{
    if(presentationReady)save();
    if(e.persisted)return;
    lost=true;gpuTimer.dispose();render.dispose?.();
    try{
      nav?.controls.dispose();heritage.dispose();buildings.dispose();network.dispose();
      nocturne.dispose();atmosphere.dispose?.();sea.dispose?.();native?.materials.dispose();
    }finally{closeRenderer();}
  });
  function setLight(h){
    hour=Number(h);$('time').value=hour;$('hour').textContent=String(Math.floor(hour)).padStart(2,'0')+':'+String(Math.round((hour%1)*60)).padStart(2,'0');
    if(lighting==='solar')atmosphere.setHour(hour,solarDate);else atmosphere.atlas(lighting);
    heritage.setAtlasLighting(lighting!=='solar');
    $('date').value=solarDate;
    $('light').value=lightPreference;status.lighting=lighting;status.hour=hour;status.solarDate=solarDate;
    const dark=lighting==='solar'&&atmosphere.daylight<.45;
    status.night=dark;nocturne.set(atmosphere.night);pressLight($('night'),dark);
  }
  function changeLight(){
    applyPresentation();
    if(!status.night)returnToDay=null;
    rememberLight(status.night?'night':lighting==='solar'?'day':lighting);
  }
  let returnToDay=null;
  $('night').onclick=()=>{
    if(status.night){
      const choice=daylightChoice(returnToDay,solarDate);
      lightPreference=choice.light;hour=choice.hour;$('sun-preset').value=choice.preset;
      returnToDay=null;
    }else{
      returnToDay={light:lightPreference,hour,preset:$('sun-preset').value};
      lightPreference='solar';hour=solarPreset('night',solarDate);$('sun-preset').value='night';
    }
    changeLight();
  };
  function applyPresentation(){
    // A continuous world keeps one solar sky and environment while moving
    // between landmarks. The original Atlas looks remain explicit choices.
    lighting=lightPreference==='auto'?'solar':lightPreference;
    setLight(hour);
    const terrain=terrainPreference==='auto'?'photo':terrainPreference;
    setTerrainAppearance(terrain==='natural');status.terrain=terrain;$('terrain').value=terrainPreference;
  }
  function applyWeather(preset,wetness){
    const before=weather;
    weather=setTerritoryWeather(preset,wetness);
    $('weather').value=weather.preset;
    $('wetness').value=String(Math.round(weather.wetness*100));
    $('wetness-value').textContent=Math.round(weather.wetness*100)+' %';
    status.weather={...weather};
    if(weather.cloudiness!==before.cloudiness||weather.haze!==before.haze)atmosphere.refreshWeather();
  }
  const observationPoints=places.flatMap(place=>[place,...(place.guide?.stops||[])].map(pt=>({place,pt})));
  let nearby=null,torch=null,helpTimer=0;
  function updateNearby(){
    nearby=null;
    if(nav.mode!=='orbit'&&flags.heritage){
      let best=40;
      for(const {place,pt} of observationPoints){
        const dx=camera.position.x-pt.x,dz=camera.position.z-pt.z,dist2=dx*dx+dz*dz;
        if(dist2>=best*best)continue;
        const dist=Math.hypot(dx,dz,Math.max(0,camera.position.y-heightAt(pt.x,pt.z)-8));
        if(dist<best){best=dist;nearby=place;}
      }
    }
    $('nearby').hidden=!nearby;
    if(nearby)$('nearby').textContent=(mobile?'Explorar':nav.input.key('interact')+' · Explorar')+' '+nearby.name;
  }
  function command(action){
    if(action==='interact'&&nearby){save();nav.input.release();if(atlasMode){select(nearby,true);writeLink();}else location.assign(atlasLink(location.href,'auto',nearby.href));return;}
    if(action==='light'&&nav.mode!=='orbit'){
      if(!torch){
        torch=new T.SpotLight(0xffeccb,45,32,.48,.48,1.4);
        camera.add(torch,torch.target);torch.target.position.set(0,-.09,-1);scene.add(camera);
      }else torch.visible=!torch.visible;
    }
    if(action==='map'){
      nav.input.release();panel(null,false);$('map-box').hidden=false;$('show-map').checked=true;$('expand').click();
    }
    if(action==='escape'){
      const entorno=showSceneInterface();
      $('instructions').hidden=true;panel(null,false);map.close();tourPanel?.close('escape',false);
      if(entorno)focusEntornoTarget();
    }
  }
  function onMode(mode){
    if(mode!=='orbit'&&heritage?.stats.visit?.place==='santa-maria'&&heritage.stats.visit.section){
      heritage.setSantaMariaSection(false);
    }
    updateSantaSectionControls();
    if(mode==='walk'&&selected?.id==='theatre'&&(theatreEra==='historical'||theatreEarlier.hasAttribute('aria-busy'))){
      clearTheatreEra(true,'El recorrido a pie usa el Teatro actual.');
    }
    document.body.dataset.camera=mode;status.mode=mode;
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
    $('stick').hidden=mode==='orbit';$('altitude').hidden=mode!=='fly';
    $('walk-actions').hidden=mode!=='walk';$('north').disabled=mode!=='orbit';
    if(mode==='orbit'){nearby=null;$('nearby').hidden=true;if(torch)torch.visible=false;}
    const key=a=>nav?.input.key(a)||'';
    const move=['forward','left','back','right'].map(key).join(' ');
    const help=mode==='orbit'?(atlasMode?'Arrastre del ratón en Navegación y controles · WASD o flechas para moverte · E/Q altura · J/L izquierda y derecha · I/K arriba y abajo · U/O inclinar · 0 nivelar':'Arrastra para girar · Rueda o pellizco para acercar'):mobile
      ?'Muévete con el joystick. Arrastra sobre la escena para mirar.'
      :mode==='fly'?move+' para volar · '+key('up')+' / '+key('down')+' para cambiar la altura · Rueda para ajustar la velocidad'
      :move+' para caminar · '+key('run')+' para correr · '+key('up')+' para saltar';
    $('help').textContent=help;
    if(mode!=='orbit'&&nav){
      const id='saguntum-help-'+mode;
      let seen;try{seen=sessionStorage.getItem(id);sessionStorage.setItem(id,'1');}catch{}
      if(!seen){
        $('how').textContent=help+(mobile?'':' · Clic en la escena para mirar con el ratón. Esc para liberarlo.');
        $('instructions').hidden=false;clearTimeout(helpTimer);helpTimer=setTimeout(()=>$('instructions').hidden=true,9500);
      }
    }else $('instructions').hidden=true;
    syncEntornoView();
  }
  const walkingHeight=(x,z)=>heritage.walkSurface(x,z)??Math.max(
    ground.grade(x,z)+network.walkingHeight(x,z)-heightAt(x,z),
    buildings.group.visible?buildings.harbour?.walkTop(x,z)??-Infinity:-Infinity
  );
  const heritageCollision=createHeritageCollision(heritage);
  const safe=(x,z,radius=.32,feetY=walkingHeight(x,z))=>{
    if(heritage.theatreGroundContains(x,z))return false;
    if(sea.mask.isWater(x,z)&&heritage.publicDeckAt(x,z)===null&&network.bridgeHeight(x,z,true)===null)return false;
    return (heritage.historicalDeckAt(x,z)!==null||ground.canStand(x,z,heritage.publicDeckAt(x,z)!==null))&&buildings.safeToWalk(x,z,radius)&&network.safeToWalk(x,z,radius,feetY)&&heritageCollision.safeToWalk(x,z,radius,feetY);
  };
  nav=createNavigation({camera,element:renderer.domElement,
    atlasKeysEnabled:atlasMode?()=>atlasKeysAvailable()&&!$('map-box').classList.contains('expanded'):undefined,heightAt:ground.grade,walkingHeight,bounds:world.bounds,core,
    safe,nearest:network.nearestPublic,onMode,onCommand:command,
    tourReady:stop=>!flags.heritage||nav.range>1200||heritage.stats.loaded.includes(modelId(stop.id))||!!heritage.stats.failures[modelId(stop.id)],
    onRoute:(active,state)=>{
      status.touring=active;status.tour=state;
      const veil=active?Math.max(0,Math.min(1,state.veil||0)):0;
      $('tour-transfer').style.opacity=String(veil);
      if(veil>0)$('tour-transfer-label').textContent='Traslado a '+state.name;
      tourPanel?.update(active,state);
    }});
  Object.defineProperty(status,'framing',{get:()=>nav.framing});
  tourPanel=guidedTourPanel({places,nav,
    makeStops:list=>list.map(p=>{
      const sample=frames[p.id]?.[innerWidth/innerHeight<.85?'portrait':'wide'];
      const pose=placePose(p,sample);
      return {id:p.id,name:p.name,region:p.region,number:p.number,eye:pose.eye.toArray(),target:pose.target.toArray(),fov:pose.fov,dwell:14};
    }),
    onOpen(){panel(null,false);map.close();nav.input.release();$('instructions').hidden=true;},
    onBegin(){clear();if(!flags.heritage){flags.heritage=true;applyFlags();}},
    onDestination(p){heritage.prepareDestination(p.id);select(p,false);writeLink(true);},
    onClose(){if(presentationReady)save();}
  });
  $('nearby').onclick=()=>command('interact');
  $('dismiss-help').onclick=()=>$('instructions').hidden=true;
  $('show-map').onchange=e=>{map.close();$('map-box').hidden=!e.target.checked;};
  $('north').onclick=()=>nav.north();
  $('hide-ui').onclick=()=>hideSceneInterface();
  $('show-ui').onclick=()=>command('escape');
  entornoViewMedia=matchMedia('(max-width:760px), (pointer:coarse)');
  marjalSceneMedia=matchMedia('(max-width:760px)');
  entornoViewMedia.addEventListener('change',syncEntornoView);
  marjalSceneMedia.addEventListener('change',syncEntornoView);
  Object.defineProperty(status,'navigation',{get:()=>({...nav.snapshot(),speed:nav.speed,landing:nav.landing,locked:document.pointerLockElement===renderer.domElement})});
  function applyFlags(){
    nocturne.layers(flags.streets,flags.land,flags.heritage);
    ground.showBuildings?.(flags.buildings);
    if(heritage.group.visible!==flags.heritage)buildings.changed();
    buildings.group.visible=flags.buildings;heritage.group.visible=flags.heritage;$('markers').hidden=!flags.labels;
    if(!flags.heritage){clearTheatreEra();heritage.clear();if(historical)clear();}
    else if(sectorUI.active?.visit)heritage.setVisitStop(...sectorUI.active.visit,focus2D);
    else if(selected&&activeStop)heritage.setVisitStop(selected.id,activeStop.id,activeStop,cameras[selected.id]?.[activeStop.id]?.presentation);
    document.querySelectorAll('[data-flag]').forEach(b=>b.checked=flags[b.dataset.flag]);
    syncMarjalTableFrame(selected);updateSantaSectionControls();syncEntornoView();
  }
  let autoResizePending=false;
  function resize(){
    autoResizePending=false;
    if(!renderer)return;
    // Match the layout viewport and leave the canvas CSS responsive on rotation.
    const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;
    renderer.setPixelRatio(pixelRatioFor(tier,pixelScale,mobile));renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{nav.setMode(b.dataset.mode);renderer.domElement.focus({preventScroll:true});});
  document.querySelectorAll('[data-flag]').forEach(b=>b.onchange=()=>{flags[b.dataset.flag]=b.checked;applyFlags();});
  $('time').oninput=e=>{lightPreference='solar';$('sun-preset').value='';hour=Number(e.target.value);changeLight();};
  $('light').onchange=e=>{lightPreference=e.target.value;$('sun-preset').value='';changeLight();};
  $('date').onchange=e=>{
    if(!e.target.validity.valid||!validSolarDate(e.target.value)){e.target.value=solarDate;return;}
    solarDate=e.target.value;lightPreference='solar';
    if($('sun-preset').value)hour=solarPreset($('sun-preset').value,solarDate);
    changeLight();
  };
  $('sun-preset').onchange=e=>{if(e.target.value){hour=solarPreset(e.target.value,solarDate);lightPreference='solar';changeLight();}};
  $('weather').onchange=e=>{lightPreference='solar';applyWeather(e.target.value);changeLight();};
  $('wetness').oninput=e=>{
    applyWeather(weather.preset,Number(e.target.value)/100);
    if(lighting!=='solar'){lightPreference='solar';changeLight();}
  };
  $('rain-sunset').onclick=()=>{
    hour=solarPreset('blue',solarDate);lightPreference='solar';$('sun-preset').value='blue';
    applyWeather('after-rain');changeLight();
  };
  $('terrain').onchange=e=>{terrainPreference=e.target.value;applyPresentation();};
  $('quality').onchange=e=>{tier=e.target.value==='auto'?graphics.initial:Number(e.target.value);budget=Math.min(2,tier);pixelScale=1;peripheralPenalty=0;slow=0;resize();};
  $('home').onclick=()=>{tourPanel.close('panorama',false);clear();nav.panorama();writeLink();};
  window.addEventListener('resize',()=>{
    resize();
    if(!nav.atVisitFrame)return;
    if(sectorUI.active)frameSector(sectorUI.active);
    else if(selected&&activeStop)framePlace(selected,true);
  });
  for(const p of [...zones,...places]){
    const b=document.createElement('button');b.className='sim-marker'+(p.zone?' zone':'');b.textContent=p.name;b.hidden=true;b.onclick=()=>{select(p);writeLink();};
    $('markers').append(b);markerButtons.push({p,b});
  }
  let pinPlace=null,stopPins=[];
  const placeCard=$('location'),miniMap=$('map-box'),toolBar=document.querySelector('.sim-tools'),modeBar=document.querySelector('.sim-bottom');
  // Keep the surveyed eye, target and lens. A crop shift puts the target in
  // the opening between controls, including when a long note is expanded.
  function frameInOpening(card,tools,mapRect){
    const w=innerWidth,h=innerHeight;
    let dx=0,dy=0;
    if(selected&&nav.mode==='orbit'&&!nav.touring&&card.width&&
       !document.documentElement.classList.contains('sim-clean')){
      if(card.right>w*.57&&card.top<h*.8){
        dy=Math.round(Math.min(h*.19,Math.max(0,(h-tools.bottom-card.top)/2-8)));
        if(mapRect.width&&mapRect.left>w*.5&&mapRect.bottom>h/2-dy-40){
          dx=Math.round(Math.max(0,Math.min(w*.08,w*.73-mapRect.left)));
        }
      }else if(card.right>w*.29&&card.top<h*.66){
        const right=mapRect.width&&mapRect.left>w/2&&mapRect.bottom>h*.38?mapRect.left:w;
        dx=-Math.round(Math.min(w*.16,Math.max(0,(card.right+right-w)/2)));
      }
    }
    const view=camera.view;
    if(dx||dy){
      if(!view?.enabled||view.fullWidth!==w||view.fullHeight!==h||view.offsetX!==dx||view.offsetY!==dy)
        camera.setViewOffset(w,h,dx,dy,w,h);
    }else if(view?.enabled)camera.clearViewOffset();
  }
  function markers(range){
    const used=[];
    const card=placeCard.getBoundingClientRect(),tools=toolBar.getBoundingClientRect(),mapRect=miniMap.getBoundingClientRect();
    frameInOpening(card,tools,mapRect);
    const panels=[card,tools,mapRect,modeBar.getBoundingClientRect()].filter(r=>r.width&&r.height);
    const covered=(x,y,r)=>panels.some(box=>x+r>box.left-5&&x-r<box.right+5&&y+10>box.top&&y-32<box.bottom);
    const framed=activeStop&&nav.atVisitFrame;
    const focus=nav.focusPoint();
    const focused=selected&&nav.mode==='orbit'&&(nav.atVisitFrame||
      (range<450&&Math.hypot(focus.x-selected.x,focus.z-selected.z)<Math.min(125,range*.8)));
    if(pinPlace!==selected){
      for(const {b} of stopPins)b.remove();
      pinPlace=selected;
      stopPins=(selected?.guide?.stops||[]).map(s=>{
        const b=document.createElement('button');b.className='sim-marker sim-stop-marker';b.hidden=true;b.textContent=s.number;
        b.title=s.title;b.setAttribute('aria-label','Parada '+s.number+' · '+s.title);
        b.onclick=()=>chooseStop(s.id);$('markers').append(b);return {s,b};
      });
    }
    // Test the chosen stop first even if another stop shares its doorway.
    const order=activeStop?[...stopPins].sort((a,b)=>Math.abs(a.s.number-activeStop.number)-Math.abs(b.s.number-activeStop.number)):stopPins;
    for(const {s,b} of order){
      b.hidden=true;b.setAttribute('aria-current',String(s===activeStop));
      if(framed||used.length>=(mobile?2:4))continue;
      if(!flags.labels||!flags.heritage||theatreEra==='historical'||range<45||range>1800||nav.mode!=='orbit')continue;
      const v=new T.Vector3(s.x,heightAt(s.x,s.z)+1.8,s.z).project(camera);
      const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;
      if(v.z<0||v.z>1||x<22||x>innerWidth-22||y<90||y>innerHeight-85||covered(x,y,15)||used.some(pt=>Math.hypot(pt[0]-x,pt[1]-y)<(mobile?62:54)))continue;
      b.hidden=false;b.style.left=x+'px';b.style.top=y+'px';used.push([x,y]);
    }
    for(const {p,b} of markerButtons){
      if(focused||p===selected||(range>1550)!==!!p.zone||!flags.labels){b.hidden=true;continue;}
      const v=new T.Vector3(p.x,heightAt(p.x,p.z)+(p.zone?80:14),p.z);
      if(!p.zone&&camera.position.distanceTo(v)>Math.max(520,range*1.8)){b.hidden=true;continue;}
      v.project(camera);const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2;
      const blocked=used.some(pt=>Math.abs(pt[0]-x)<(mobile?90:155)&&Math.abs(pt[1]-y)<29);
      const half=p.zone?38:Math.max(38,p.name.length*3.3+12);
      b.hidden=v.z<0||v.z>1||x<half||x>innerWidth-half||y<84||y>innerHeight-96||blocked||(!p.zone&&covered(x,y,half));
      if(!b.hidden){b.style.left=x+'px';b.style.top=y+'px';used.push([x,y]);}
    }
  }
  const state=readVisit();
  if(state){
    Object.assign(flags,state.flags);
    const quality=String(state.quality);
    $('quality').value=quality==='3'&&graphics.ultra?'3':['0','1','2'].includes(quality)?quality:'auto';
    if($('quality').value!=='auto'){tier=Number(quality);budget=Math.min(2,tier);}
  }
  const oldLight=state?.lightPreference??state?.lighting;
  lightPreference=['golden','day','solar','auto'].includes(oldLight)?oldLight:(atlasMode?'golden':state?.hour!=null&&state.hour!==16?'solar':'auto');
  terrainPreference=['natural','photo','auto'].includes(state?.terrain)?state.terrain:atlasMode?'natural':'auto';
  hour=Number.isFinite(state?.hour)?state.hour:15;
  if(validSolarDate(state?.solarDate))solarDate=state.solarDate;
  const shared=sharedLight();
  const saved={light:lightPreference,hour,preset:state?.preset??(hour===23?'night':'')};
  const choice=matchPhase(saved,shared,solarDate);
  if(choice!==saved&&shared==='night')returnToDay=saved;
  else if(choice===saved&&state?.returnToDay)returnToDay=daylightChoice(state.returnToDay,solarDate);
  hour=choice.hour;lightPreference=choice.light;$('sun-preset').value=choice.preset;
  applyWeather(state?.weather,state?.wetness);
  $('jets').checked=state?.jets!==false;
  applyFlags();resize();nav.panorama(true);
  const linkedAtlas=atlasMode?progressiveRoute(location.hash):null;const restoreCamera=state?.camera&&(!atlasMode||linkedAtlas.id===state.selected&&(linkedAtlas.stop||undefined)===savedStop(state));
  if(restoreCamera)nav.restore(state.camera);
  if(!atlasMode&&byId.has(state?.selected))select(byId.get(state.selected),!state.camera,savedStop(state));
  if(!openLinkedPlace(restoreCamera?state:undefined)&&selected)writeLink(true);
  if((!atlasMode||restoreCamera)&&state?.historical&&selected?.id===state.selected&&selected.historical?.inWorld&&!activeStop)$('history').click();
  if((!atlasMode||restoreCamera)&&state?.torch&&nav.mode!=='orbit')command('light');
  if(state?.minimap===false){$('map-box').hidden=true;$('show-map').checked=false;}
  presentationReady=true;applyPresentation();onMode(nav.mode);
  try{sessionStorage.removeItem(sessionKey);}catch{}
  const direction=new T.Vector3(),foreground=new T.Vector3();
  // A low, near-horizontal orbit may look kilometres beyond a monument directly
  // under the camera. Stream the visible foreground instead of the distant pivot.
  function detailView(p,range){
    const eye=camera.position,above=Math.max(0,eye.y-heightAt(eye.x,eye.z));
    const horizontal=Math.hypot(p.x-eye.x,p.z-eye.z);
    const weight=nav.mode==='orbit'&&horizontal>1?T.MathUtils.smoothstep(range,450,850)*
      T.MathUtils.smoothstep(horizontal/(above+10),1.6,3.4)*(1-T.MathUtils.smoothstep(above,380,900)):0;
    if(!weight)return {point:p,range};
    const lead=Math.min(horizontal,Math.max(75,above*1.6));
    foreground.copy(eye).lerp(p,lead/horizontal).lerp(p,1-weight);
    foreground.y=heightAt(foreground.x,foreground.z);
    return {point:foreground,range:T.MathUtils.lerp(range,Math.max(130,Math.hypot(lead,above)),weight)};
  }
  let last=performance.now(),lastUpdate=-Infinity,prevStats=last,samples=[],slow=0,speed=0,lastFov=camera.fov;
  const previousEye=camera.position.clone();
  let previousFocus=null;
  await buildings.ready;status.ready=true;status.loadMs=Math.round(performance.now()-start);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)nav.pauseTour('hidden');
    last=prevStats=performance.now();samples=[];previousEye.copy(camera.position);previousFocus=null;
  });
  function frame(now){
    if(lost)return;requestAnimationFrame(frame);
    if(document.hidden){last=now;return;}
    if(autoResizePending)resize();
    const ms=now-last,dt=Math.max(0,Math.min(.1,ms/1000));last=now;nav.tick(dt);
    const p=nav.focusPoint(),range=nav.range,detail=detailView(p,range),near=detail.point;
    camera.getWorldDirection(direction);
    const view={x:camera.position.x,z:camera.position.z,dx:direction.x,dz:direction.z};
    const peripheral=Math.max(0,budget-peripheralPenalty);
    const measuredSpeed=camera.position.distanceTo(previousEye)/Math.max(.001,ms/1000);
    speed=T.MathUtils.lerp(speed,measuredSpeed,1-Math.exp(-dt*7));previousEye.copy(camera.position);
    if(now-lastUpdate>180){
      const lead=previousFocus?.mode===nav.mode?movementLead(near.x,near.z,near.x-previousFocus.x,near.z-previousFocus.z,
        (now-lastUpdate)/1000,nav.mode,budget,detail.range,detail.range-previousFocus.range,mobile):null;
      previousFocus={x:near.x,z:near.z,range:detail.range,mode:nav.mode};
      ground.update(near.x,near.z,detail.range);
      // At territorial flight speed a neighbourhood can pass before a new
      // exhibit is built. Keep streaming the road corridor and actual view.
      const overflying=native&&nav.mode==='fly'&&nav.speed>180&&detail.range>120;
      const approach=flags.heritage&&heritage.update(near.x,near.z,detail.range,selected?.id||sectorUI.active?.visit?.[0],budget,overflying?null:lead,nav.atVisitFrame);
      const corridor=approach?{...(lead||{x:near.x,z:near.z,length:0,range:detail.range}),site:approach.site}:lead;
      buildings.update(near.x,near.z,detail.range,budget,corridor,view,peripheral);network.update(near.x,near.z,detail.range,peripheral,flags,corridor);
      status.approach=approach?{...approach,buildings:buildings.stream.live.has(buildings.stream.approachSector),
        streets:network.stream.live.has(network.stream.approachSector),facades:buildings.approachStats}:null;
      canopy.update(near,detail.range,peripheral,flags.land);
      map.follow(camera.position,nav.mode!=='orbit'&&detail.range<700,network.stream.live);
      map.draw(camera.position,p,camera.getWorldDirection(direction));updateNearby();markers(range);lastUpdate=now;
    }
    sea.setInspection(flags.heritage&&heritage.stats.visit?.waterCut);
    canopy.animate(now/1000,peripheral);
    heritage.animateGlorieta(now/1000,$('jets').checked,lighting==='solar'&&atmosphere.daylight<.45);
    atmosphere.update(camera,near,detail.range,tier);sea.update(dt,tier,speed);network.animate(dt,flags,nav.mode==='walk'?camera.position:null);
    const nearPlane=cameraNearPlane({range,clearance:camera.position.y-ground.grade(camera.position.x,camera.position.z),interior:!!heritage.stats.visit?.interior,pedestrian:nav.mode==='walk'});
    if(Math.abs(camera.near-nearPlane)>1e-5||lastFov!==camera.fov){camera.near=nearPlane;lastFov=camera.fov;camera.updateProjectionMatrix();}
    const contact=lighting==='solar'&&tier>=2&&peripheralPenalty<2&&(!mobile||tier===3)&&detail.range<520&&speed<65;
    renderer.info.reset();gpuTimer.begin();
    try{
      if(native)native.materials.draw(scene,()=>render(scene,camera,contact,tier));
      else render(scene,camera,contact,tier,heritage.stats.loaded,buildings.stream.revision+network.stream.revision);
    }catch(error){console.error('Render territorial',error);failRender(error.message);return;}
    finally{gpuTimer.end();}
    markRendered();if(ms>0)samples.push(ms);
    if(warmStreetAfterFirstDraw){
      warmStreetAfterFirstDraw=false;
      try{warmNearTreeCrown();network.prepareStreetMaterial();}catch(error){failRender(error.message);return;}
    }
    if(now-prevStats>900){
      const sorted=samples.sort((a,b)=>a-b),median=sorted[Math.floor(sorted.length/2)]||16;
      const pending=buildings.stream.pending.size+network.stream.pending.size+Number(heritage.stats.loading)+Number(buildings.fabricStats.loading);
      Object.assign(status,{mode:nav.mode,range:Math.round(range),detailRange:Math.round(detail.range),camera:nav.snapshot(),sectors:buildings.stream.live.size,networkSectors:network.stream.live.size,
        traffic:network.traffic,avenues:network.avenues?.stats,localLights:network.lightStats,photo:surfacePhotoMetrics(),aerial:buildings.aerialStats,fabric:buildings.fabricStats,canopy:canopy.stats,localTerrain:grids.regional.length,quality:tier,pixelRatio:renderer.getPixelRatio(),drawCalls:renderer.info.render.drawCalls??renderer.info.render.calls,triangles:renderer.info.render.triangles,
        geometries:renderer.info.memory.geometries,textures:renderer.info.memory.textures,frameMs:Math.round(median*10)/10,
        frameP95Ms:Math.round((sorted[Math.floor(sorted.length*.95)]||median)*10)/10,
        heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,heritage:heritage.stats,pending,localQuality:budget,peripheralQuality:peripheral,pixelScale});
      Object.assign(graphics,{profile:qualityNames[tier],shadowSize:atmosphere.shadowSize,contact:render.stats?.active===true,contactStats:render.stats,gpu:gpuTimer.stats,
        viewport:[renderer.domElement.width,renderer.domElement.height],workers:{edificios:buildings.workerStats,patrimonio:heritage.stats.worker}});
      status.frameMaxMs=Math.round((sorted.at(-1)||0)*10)/10;
      status.framesOver100Ms=sorted.filter(duration=>duration>100).length;
      if(native)graphics.materials=native.materials.stats;
      $('stats').textContent=graphics.backend+' · '+graphics.profile+' · '+status.frameMs+' ms/fotograma · '+status.drawCalls+' llamadas · '+status.triangles.toLocaleString('es-ES')+' triángulos · '+status.geometries+' geometrías · '+status.textures+' texturas'+(status.heapMiB?' · JS '+status.heapMiB+' MiB':'')+(gpuTimer.stats.p50Ms!==null?' · GPU '+gpuTimer.stats.p50Ms.toFixed(1)+' ms (render)':'')+' · carga inicial '+(status.loadMs/1000).toFixed(1)+' s';
      $('engine-detail').textContent=graphics.limits.maxTextureDimension2D+' px de textura máxima · '+graphics.initMs+' ms de arranque · '+graphics.viewport.join(' × ')+' px de render · p95 '+status.frameP95Ms+' ms · '+status.sectors+' sectores · '+(status.fabric.bytes/1048576).toFixed(1)+' MiB de geometría en caché';
      const visit=heritage.stats.visit;
      const reading=theatreEra==='historical'?'Teatro anterior a 1990':visit?.inspection?'Inspección marina':visit?.section?'Sección de la visita':visit?.mode==='historical'||historical?'Reconstrucción histórica':visit?.interior?'Interior de la visita':'Territorio actual';
      const unavailable=selected&&heritage.stats.failures[selected.id];
      const loadingVisit=activeStop&&flags.heritage&&nav.atVisitFrame&&!visit&&heritage.stats.loading;
      const height=Math.round(camera.position.y-heightAt(camera.position.x,camera.position.z));
      status.speedKmh=Math.round(nav.speed*36)/10;status.heightAGL=height;status.nearby=nearby?.id||null;
      const movement=nav.mode==='orbit'?'':(nav.mode==='walk'?'A pie':'Vuelo libre')+' · '+status.speedKmh.toLocaleString('es-ES')+' km/h · ';
      $('status').textContent=(nav.landing?'Buscando suelo transitable':loadingVisit?'Cargando la visita':pending?'Cargando sectores':reading)+' · '+movement+Math.abs(height).toLocaleString('es-ES')+(height<0?' m bajo el terreno':' m sobre terreno');
      if(unavailable)$('status').textContent='Visita 3D no disponible · '+unavailable;
      else if(status.night&&nocturne.stats.error)$('status').textContent='Alumbrado sin conexión. Vuelve a activar Noche para reintentar.';
      if($('quality').value==='auto'){
        const result=qualityStep({tier,scale:pixelScale,penalty:peripheralPenalty,slow},{median,p95:status.frameP95Ms,target:mobile?33.4:16.7,pending,maxTier:graphics.autoLimit});
        const resized=result.tier!==tier||result.scale!==pixelScale;
        tier=result.tier;budget=Math.min(2,tier);pixelScale=result.scale;peripheralPenalty=result.penalty;slow=result.slow;
        if(resized){
          if(native)resize();
          else autoResizePending=true; // Keep this frame intact for the compositor.
        }
      }
      samples=[];prevStats=now;
    }
  }
  requestAnimationFrame(frame);
}
