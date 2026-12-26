import {readAtlasDocument} from './atlas-runtime-json.js';
import {blenderKey,blenderVisit} from './blender-visit.js';
import {roomSession} from './interior-session.js';
import {northAtlasTerrain,composeSaguntoPhoto,primeNorthTerrain} from './sagunto-north-terrain.js';
import {CASTELL_PAVING,setCastellPavingEra} from './theatre-castell-paving.js';
import {fitTheatreGraniteTerrain} from './theatre-road-rigola.js';
import {phoneScreen,stageVisits,compactVisit} from './mobile-entry-policy.js';
import {partitionStreets} from './atlas-street-tiles.js';
import {proximityVisitor} from './atlas-proximity.js';
import {setupAtlasStorage,warmVisit,warmGround} from './atlas-cache.js';
import {phoneDetailPlaces,phoneContextNames,addDistantPlaces} from './atlas-phone-detail.js';
import {packVisitBuffers,prepareVisitBuffers} from './atlas-visit-buffers.js';
import {wantsPlan,armAtlasVisit,markRendered,recoverAtlas3D,atlasSafeMode} from './render-session.js';
import {openAtlasRenderer,atlasResolution,deviceProfile,loadAtlasFiles} from './atlas-graphics.js';
import {loadRegionContexts} from './atlas-context-loader.js';
import {takeOpening} from './atlas-opening.js';
import {atlasHorizon} from './atlas-horizon.js';
import {regionalBackdrop} from './atlas-backdrop.js';
import {streetReader} from './atlas-castle-overview.js';
import {prepareCastleFinishes} from './atlas-castle-finishes.js';
import {nightLighting} from './night-lighting.js';
import {sharedLight,rememberLight,pressLight} from './light-choice.js';
import {realismUniforms} from './territory-realism.js';
import {atlasLights,atlasRim,applyAtlasLighting} from './atlas-appearance.js';
import {cameraNearPlane} from './camera-depth.js';
import {primeRegionTextures,queueVisiblePrograms,queueDestination} from './visible-programs.js';
import {lightRooms} from './atlas-interior-light.js';
import * as THREE from 'three';
import {localDrawing} from './context-road-fragments.js';
import {atlasGlorietaBuildings} from './atlas-glorieta-overlaps.js';
import {enableCastlePhoto} from './castle-west-photo.js';
import {bindAtlasMouseLook} from './atlas-mouse-look.js';
import {atlasLook,settleAtlasOrbit} from './atlas-look.js';
import {atlasKeyboard,moveAtlasCamera} from './atlas-keyboard.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {createMonuments,theatreRoadIds,theatreBuildingIds} from './monuments.js';
import {createSacredHeritage} from './heritage-sacred.js';
import {createCivicHeritage} from './heritage-civic.js';
import {createCity,prepareCity} from './city.js';
import {nextOutsideGroup,visitPreparation,canPrepare,manualChoices,mapHint,manualDrawing} from './atlas-preparation.js';
import {loadSaguntoFacades} from './sagunto-fachadas.js';
import {applySaguntoRoofPhotography} from './sagunto-roof-photography.js';
import {createArchaeology,registerArchaeology} from './archaeology.js';
import {createExcavationController,openPermanentExcavations} from './excavation.js';
import {evidenceContent,renderArchaeologyPanel} from './archaeology-panel.js';
import {createHeightSampler,createTerrain,inBounds} from './terrain.js';
import {createUrbanSurface} from './urban-surface.js';
import {drawRegionalMap} from './map.js';
import {drawHistoricMap} from './historic-map.js';
import {catalog,byId,tourOrder,normalize} from './catalog.js';
import {atlasArea,orderAtlasPlaces} from './atlas-order.js';
import {documentData} from './territory-heritage-catalog.js';
import {atlasRegisteredScenes,preloadAtlasVisit} from './territory-heritage-registry.js';
const registeredScenes=atlasRegisteredScenes();
import {registerCoastHeritage,createCoastHeritage,coastEvidence,coastShape,coastMeshOptions,inCoastBounds,coastalPeriods,applyCoastContextRoads} from './coast.js';
import {createCoastEnvironment,createWaterMask} from './coast-environment.js';
import {registerLandscapes,createLandscapeHeritage,landscapeEvidence,landscapeRegions,isLandscape,inLandscapeBounds,landscapeRoadExclusions} from './landscapes.js';
import {prepareLandscape,landscapeDetail} from './landscape-detail.js';
import {ceacvVisualClaims} from './territory-marjal-ceacv-claim.js';
import {eraVisualClaim,senillarVisualClaim,fotgesVisualClaim} from './territory-marjal-era-claim.js';
import {createLandscapeWaterMask,createLandscapeEnvironment} from './landscape-environment.js';
import {registerPortHeritage,createPortHeritage,industrialEvidence,portShape,portMeshOptions,inPortBounds} from './port.js';
import {REFECTORIO_STOP,refectorioMark,refectorioMarkView} from './castle-refectorio-view.js';
import {createCastleVisit,createMonumentVisit,castlePeriodLabel,renderStopPhotoCollection} from './castle-panel.js';
import {drawCastleMap} from './castle-map.js';
import {drawTheatreMap} from './theatre-map.js';
import {drawSantaMariaMap} from './santa-maria-map.js';
import {drawPlazaMayorMap} from './plaza-mayor-map.js';
import {drawJuderiaMap} from './juderia-map.js';
import {drawCalvarioMap} from './calvario-map.js';
import {drawBerenguerMap} from './berenguer-map.js';
import {drawSangreMap} from './sangre-map.js';
import {drawSalvadorMap} from './salvador-map.js';
import {drawMuseoMap} from './museo-map.js';
import {drawAyuntamientoMap} from './ayuntamiento-map.js';
import {drawGlorietaMap} from './glorieta-map.js';
import {prepareGlorietaVisit} from './glorieta-guide.js';
import {drawPorticMap} from './portic-map.js';
import {drawDomusMap} from './domus-map.js';
import {drawCircoMap} from './circo-map.js';
import {drawForumPlazaMap} from './forum-plaza-map.js';
import {drawNecropolisMap} from './necropolis-map.js';
import {drawHornoMap} from './horno-map.js';
import {drawTalleresMap} from './talleres-map.js';
import {drawMuseoIndustrialMap} from './museo-industrial-map.js';
import {drawGerenciaMap} from './gerencia-map.js';
import {drawCasinoMap} from './casino-map.js';
import {drawBegonaMap} from './begona-map.js';
import {drawEconomatoMap} from './economato-map.js';
import {drawBarrioMap} from './barrio-map.js';
import {drawSanatorioMap} from './sanatorio-map.js';
import {drawPantalanMap} from './pantalan-map.js';
import {drawGrauMap} from './grau-map.js';
import {createDianaVisit} from './berenguer-visit.js';
import {initTheme,getTheme,getMapPalette} from './theme.js';
import {createEditorialVisibility,editorialSceneFrame} from './editorial-visibility.js';
let editorialVisibility,resolution,graphicsDetails,renderFailure=null;

const $=id=>document.getElementById(id),mobile=()=>innerWidth<=700,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
let saguntoInside=inBounds;
// Night lighting keeps this function between visits. Capture four numbers
// here, never the buildRegion scope with its meshes, canvases and map data.
function saguntoBoundary({cx,cz,rx,rz}){
 return (x,z,m=0)=>((x-cx)/(rx-m))**2+((z-cz)/(rz-m))**2<1;
}
let saguntoBridges=null,saguntoStation=null;
let renderer,scene,camera,controls,terrain,monuments,city,sacred,civic,urban,sun,ambient,regional,geo,elevation,landmarks={},rawHeight,animation,archaeology,excavation,archaeologyRecords={};
let ready=false,selected='overview',tourStep=-1,closeView=false,showLabels=true,filter='all',toastTimer,lightMode=sharedLight()||'golden',mapSites=[],points={},views={},modelBounds={},roofOpen=false,fallbackCanvas,mapFocus=null;
let activeRegion='sagunto',atlasHome=true,portGeo,portElevation,portHeight,portRecords={},portHeritage,portTerrain,portCity,portUrban,portSea,portFocus=null,activeTour=[];
let coastGeo,coastElevation,coastHeight,coastWater,waterMask,coastRecords={},coastHeritage,coastTerrain,coastCity,coastUrban,coastEnvironment,coastFocus=null,marineInspection=false;
const phone=phoneScreen(),compactScene=compactVisit(atlasSafeMode()),stagedVisits=stageVisits(atlasSafeMode()),builtPlace=new Map();
let modelBuilds=0,readStreet,streetRegion;
const coastModes={},regionsBuilt=new Set(),regionLoads=new Map(),regionRoots=new Map(),regionUsed=new Map();let focusSerial=0,landmarkData,buildQueue=Promise.resolve(),tourSerial=0;
const landscapes={},landscapeDataLoads=new Map(),baseDataLoads=new Map();let historicContext;let landscapeConfig={},landscapeRecords={},landscapeFocus=null,lastLandscape='marjal',dataSummary={};
let refectorioDetail=false;
let castleData=null,castleGuide=null,castleStopId=null,castleReadingMode='materials',castleFallbackMap=null,redrawDialogMap=null;
let theatreData=null,theatreGuide=null,theatreStopId=null,theatreReadingMode='materials',theatreFallbackMap=null,theatreSectionOpen=false;
let theatreEra='current',theatreEraToken=0,theatreEarlierLayer=null,theatreEraReturnStop=null;
let churchData=null,churchGuide=null,churchStopId=null,churchReadingMode='materials',churchFallbackMap=null,churchSectionOpen=false;
let plazaData=null,plazaGuide=null,plazaStopId=null,plazaReadingMode='materials',plazaFallbackMap=null,plazaSectionOpen=false;
let juderiaData=null,juderiaGuide=null,juderiaStopId=null,juderiaReadingMode='materials',juderiaFallbackMap=null;
let calvarioData=null,calvarioGuide=null,calvarioStopId=null,calvarioReadingMode='materials',calvarioFallbackMap=null;
let ayuntamientoData;
let glorietaData,glorietaSite,glorietaLayout,glorietaBuildings,glorietaNight=false,glorietaWater=true;
let berenguerData=null,dianaData=null,sangreData=null,salvadorData=null,museoData=null,porticData=null,domusData=null,circoData=null,forumPlazaData=null,necropolisData=null,hornoData=null,talleresData=null,museoIndustrialData=null,gerenciaData=null,casinoData=null,begonaData=null,economatoData=null,barrioData=null,sanatorioData=null,pantalanPaseoData=null,pantalanMaritimoData=null,grauData=null;
const northVisits=new Map();
const visitStates=Object.fromEntries(['ayuntamiento','glorieta','berenguer','diana','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','horno','talleres','museo-industrial','gerencia','casino','begona','economato','barrio-obrero','sanatorio','pantalan-paseo','pantalan-maritimo','grau-vell'].map(id=>[id,{guide:null,stopId:null,readingMode:'materials',sectionOpen:false,fallbackMap:null}]));
const guidedIds=['ayuntamiento','glorieta','castle','theatre','santa-maria','plaza-mayor','juderia','calvario','berenguer','diana','sangre','salvador','museo','portic','domus','circo','forum-plaza','necropolis','horno','talleres','museo-industrial','gerencia','casino','begona','economato','barrio-obrero','sanatorio','pantalan-paseo','pantalan-maritimo','grau-vell'];
const archaeologicalVisitIds=new Set(['portic','domus','circo','necropolis']);
const castleVisit=()=>monuments?.castle?.userData?.visit;
const theatreVisit=()=>monuments?.theatre?.userData?.visit;
const churchVisit=()=>sacred?.sites?.['santa-maria']?.userData?.visit;
const plazaVisit=()=>civic?.sites?.['plaza-mayor']?.userData?.visit;
const juderiaVisit=()=>civic?.sites?.juderia?.userData?.visit;
const calvarioVisit=()=>sacred?.sites?.calvario?.userData?.visit;
const berenguerVisit=()=>civic?.sites?.berenguer?.userData?.visit;
const sangreVisit=()=>sacred?.sites?.sangre?.userData?.visit;
const salvadorVisit=()=>sacred?.sites?.salvador?.userData?.visit;
const museoVisit=()=>civic?.sites?.museo?.userData?.visit;
const porticVisit=()=>archaeology?.sites?.portic?.visit;
const domusVisit=()=>archaeology?.sites?.domus?.visit;
const circoVisit=()=>archaeology?.sites?.circo?.visit;
const forumPlazaVisit=()=>archaeology?.sites?.['forum-plaza']?.visit;
const necropolisVisit=()=>archaeology?.sites?.necropolis?.visit;
const hornoVisit=()=>portHeritage?.sites?.horno?.visit;
const talleresVisit=()=>portHeritage?.sites?.talleres?.visit;
const museoIndustrialVisit=()=>portHeritage?.sites?.['museo-industrial']?.visit;
const gerenciaVisit=()=>portHeritage?.sites?.gerencia?.visit;
const casinoVisit=()=>portHeritage?.sites?.casino?.visit;
const begonaVisit=()=>portHeritage?.sites?.begona?.visit;
const economatoVisit=()=>portHeritage?.sites?.economato?.visit;
const barrioVisit=()=>portHeritage?.sites?.['barrio-obrero']?.visit;
const sanatorioVisit=()=>portHeritage?.sites?.sanatorio?.visit;
const visitDataFor=id=>northVisits.get(id)?.data||({ayuntamiento:ayuntamientoData,glorieta:glorietaData,berenguer:berenguerData,diana:dianaData,sangre:sangreData,salvador:salvadorData,museo:museoData,portic:porticData,domus:domusData,circo:circoData,'forum-plaza':forumPlazaData,necropolis:necropolisData,horno:hornoData,talleres:talleresData,'museo-industrial':museoIndustrialData,gerencia:gerenciaData,casino:casinoData,begona:begonaData,economato:economatoData,'barrio-obrero':barrioData,sanatorio:sanatorioData,'pantalan-paseo':pantalanPaseoData,'pantalan-maritimo':pantalanMaritimoData,'grau-vell':grauData})[id];
const pantalanIds=new Set(['pantalan-paseo','pantalan-maritimo']);
function guidedVisit(id=selected){
 if(northVisits.has(id)){
  const {record,data,draw}=northVisits.get(id),label=record.name.toUpperCase();
  return {...visitStates[id],id,data,model:registeredScenes.visit(id),label,subtitle:record.era,
   drawMap:(canvas,cartography,guide,options)=>draw(canvas,cartography,guide,options,record),
   mapTitle:label,mapHeading:'Edificio y entorno',mapAria:'Abrir plano de '+record.name,scale:20,overviewId:'conjunto'};
 }
 if(id==='ayuntamiento')return {...visitStates[id],id,data:ayuntamientoData,model:registeredScenes.visit(id),drawMap:drawAyuntamientoMap,label:'AYUNTAMIENTO DE SAGUNTO',subtitle:'El Palacio Municipal y la Glorieta',mapTitle:'AYUNTAMIENTO Y ENTORNO',mapHeading:'Del Camí Reial al salón de plenos',mapAria:'Abrir el plano del Ayuntamiento',overviewId:'conjunto',scale:10};

 if(id==='glorieta'){const s=visitStates.glorieta;return {...s,id,data:glorietaData,model:glorietaSite?.visit,drawMap:drawGlorietaMap,label:'LA GLORIETA',subtitle:'Plaza del Cronista Chabret',mapTitle:'LA GLORIETA · PLAZA Y ENTORNO',mapHeading:'Una plaza entre la ciudad y la huerta.',mapAria:'Abrir el plano de la Glorieta',scale:20,overviewId:'glorieta-conjunto'};}
 if(id==='grau-vell'){const state=visitStates[id];return{id,data:grauData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:coastHeritage?.sites[id]?.visit,drawMap:drawGrauMap,label:'FORTÍN DEL GRAU VELL',subtitle:'La torre, los almacenes y el poblado junto al mar',mapTitle:'GRAU VELL · FORTÍN Y POBLADO',mapHeading:'La memoria de la costa.',mapAria:'Abrir plano del Fortín del Grau Vell, sus interiores y el poblado',scale:25,overviewId:'grau-conjunto'};}
 if(pantalanIds.has(id)){const state=visitStates[id],sea=id==='pantalan-maritimo';return{id,data:sea?pantalanMaritimoData:pantalanPaseoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:coastHeritage?.sites[id]?.visit,drawMap:drawPantalanMap,label:sea?'PANTALÁN MARÍTIMO':'PASEO DEL PANTALÁN Y MIRADOR',subtitle:sea?'La estructura, el mar y la memoria del mineral':'De la ciudad al mirador, entre sombra y mar',mapTitle:sea?'PANTALÁN MARÍTIMO · ESTRUCTURA Y COSTA':'PASEO DEL PANTALÁN · PLAYA Y MIRADOR',mapHeading:sea?'La memoria sobre el agua.':'Un paseo hacia el Mediterráneo.',mapAria:sea?'Abrir plano del pantalán marítimo y sus épocas':'Abrir plano del paseo terrestre y el mirador',scale:sea?100:50,overviewId:id+'-conjunto'};}

 if(id==='sanatorio'){const state=visitStates[id];return{id,data:sanatorioData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:sanatorioVisit(),drawMap:drawSanatorioMap,label:'ANTIGUO SANATORIO',subtitle:'El edificio, sus jardines y la memoria de los cuidados',mapTitle:'ANTIGUO SANATORIO · EDIFICIO Y JARDINES',mapHeading:'La salud entre jardines.',mapAria:'Abrir plano del Antiguo Sanatorio, sus jardines y la planta baja histórica',scale:50,overviewId:'sanatorio-conjunto'};}
 if(id==='barrio-obrero'){const state=visitStates[id];return{id,data:barrioData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:barrioVisit(),drawMap:drawBarrioMap,label:'BARRIO OBRERO',subtitle:'Las casas, los patios y la vida del barrio',mapTitle:'BARRIO OBRERO · CASAS Y CALLES',mapHeading:'La vida entre las casas.',mapAria:'Abrir plano del Barrio Obrero y sus viviendas de referencia',scale:50,overviewId:'barrio-conjunto'};}
 if(id==='economato'){const state=visitStates[id];return{id,data:economatoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:economatoVisit(),drawMap:drawEconomatoMap,label:'ANTIGUO ECONOMATO',subtitle:'La cooperativa, sus naves y la vida cotidiana',mapTitle:'ECONOMATO · PLANTAS Y ENTORNO',mapHeading:'La casa del abastecimiento.',mapAria:'Abrir plano del Economato, sus plantas y sus accesos',scale:20,overviewId:'economato-conjunto'};}
 if(id==='begona'){const state=visitStates[id];return{id,data:begonaData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:begonaVisit(),drawMap:drawBegonaMap,label:'NUESTRA SEÑORA DE BEGOÑA Y LA ALAMEDA',subtitle:'El templo, sus naves y la vida de la Alameda',mapTitle:'BEGOÑA · IGLESIA Y ALAMEDA',mapHeading:'Un templo frente a la Alameda.',mapAria:'Abrir plano de Begoña, sus naves y la Alameda',scale:20,overviewId:'begona-conjunto'};}
 if(id==='casino'){const state=visitStates[id];return{id,data:casinoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:casinoVisit(),drawMap:drawCasinoMap,label:'CASINO RECREATIVO Y CULTURAL',subtitle:'El edificio, el patio y los jardines de la vida social',mapTitle:'CASINO · EDIFICIO Y JARDÍN',mapHeading:'La casa del encuentro.',mapAria:'Abrir plano del Casino, sus plantas y su jardín',scale:20,overviewId:'casino-conjunto'};}
 if(id==='gerencia'){const state=visitStates[id];return{id,data:gerenciaData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:gerenciaVisit(),drawMap:drawGerenciaMap,label:'GERENCIA Y CIUDAD JARDÍN',subtitle:'Oficinas, viviendas y jardines de la ciudad factoría',mapTitle:'GERENCIA · EDIFICIOS Y JARDINES',mapHeading:'Una ciudad dentro de la ciudad.',mapAria:'Abrir plano de la Gerencia, las oficinas y la ciudad jardín',scale:50,overviewId:'gerencia-conjunto'};}
 if(id==='museo-industrial'){const state=visitStates[id];return{id,data:museoIndustrialData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:museoIndustrialVisit(),drawMap:drawMuseoIndustrialMap,label:'MUSEO INDUSTRIAL Y DE LA MEMORIA OBRERA',subtitle:'La nave, el ferrocarril y las voces del trabajo',mapTitle:'MUSEO INDUSTRIAL · PLANTAS Y ENTORNO',mapHeading:'Del almacén a la memoria compartida.',mapAria:'Abrir plano del Museo Industrial, sus plantas y su entorno',scale:20,overviewId:'museo-industrial-conjunto'};}
 if(id==='talleres'){const state=visitStates.talleres;return{id,data:talleresData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:talleresVisit(),drawMap:drawTalleresMap,label:'NAVE DE TALLERES GENERALES',subtitle:'Cuatro naves, luz y memoria de los oficios',mapTitle:'TALLERES GENERALES · PLANTA Y RECINTO',mapHeading:'Cuatro naves, un espacio continuo.',mapAria:'Abrir planta de Talleres Generales y su entorno',scale:20,overviewId:'talleres-conjunto'};}
 if(id==='horno'){const state=visitStates.horno;return{id,data:hornoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:hornoVisit(),drawMap:drawHornoMap,label:'ALTO HORNO N.º 2',subtitle:'La máquina, su interior y la ciudad factoría',mapTitle:'ALTO HORNO · ALZADO Y RECINTO',mapHeading:'Leer la máquina por dentro.',mapAria:'Abrir alzado y planta del Alto Horno número 2',scale:10,overviewId:'horno-conjunto'};}
 if(id==='necropolis'){const state=visitStates.necropolis;return{id,data:necropolisData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:necropolisVisit(),drawMap:drawNecropolisMap,label:'NECRÓPOLIS JUDÍA E HIPOGEOS',subtitle:'Dos lugares de memoria en la ladera',mapTitle:'NECRÓPOLIS · CEMENTERIO E HIPOGEOS',mapHeading:'La memoria en la ladera.',mapAria:'Abrir plano de la necrópolis judía y los hipogeos',scale:10,overviewId:'necro-conjunto'};}
 if(id==='circo'){const state=visitStates.circo;return{id,data:circoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:circoVisit(),drawMap:drawCircoMap,label:'PUERTA DEL CIRCO ROMANO',subtitle:'Un umbral, la huella de un circo',mapTitle:'CIRCO ROMANO · PUERTA Y CIUDAD',mapHeading:'Del umbral a la arena.',mapAria:'Abrir plano de la Puerta del Circo Romano y su entorno',scale:10,overviewId:'circo-conjunto'};}
 if(id==='forum-plaza'){const state=visitStates['forum-plaza'];return{id,data:forumPlazaData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:false,model:forumPlazaVisit(),drawMap:drawForumPlazaMap,label:'PLAZA DEL FÓRUM',subtitle:'Un parque sobre las capas de la ciudad',mapTitle:'PLAZA DEL FÓRUM · PARQUE ARQUEOLÓGICO',mapHeading:'La ciudad bajo el jardín.',mapAria:'Abrir el plano de la Plaza del Fórum',scale:10,overviewId:'forum-plaza-conjunto'};}
 if(id==='domus'){const state=visitStates.domus;return{id,data:domusData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:domusVisit(),drawMap:drawDomusMap,label:'DOMUS DELS PEIXOS',subtitle:'Una casa alrededor del agua',mapTitle:'DOMUS DELS PEIXOS · CASA Y ENTORNO',mapHeading:'El agua en el centro de la casa.',mapAria:'Abrir plano de la Domus dels Peixos y sus estancias',scale:10,overviewId:'domus-conjunto'};}
 if(id==='portic'){const state=visitStates.portic;return{id,data:porticData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:porticVisit(),drawMap:drawPorticMap,label:'VÍA DEL PÒRTIC',subtitle:'Una calle bajo la ciudad',mapTitle:'VÍA DEL PÒRTIC · YACIMIENTO Y ENTORNO',mapHeading:'Una calle, muchas épocas.',mapAria:'Abrir plano de la Vía del Pòrtic y su entorno',scale:20,overviewId:'portic-conjunto'};}
 if(id==='museo'){const state=visitStates.museo;return{id,data:museoData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:museoVisit(),drawMap:drawMuseoMap,label:'CASA DEL MESTRE PENYA · MUSEO ARQUEOLÓGICO',subtitle:'La casa, la colección y la Judería',mapTitle:'MESTRE PENYA · MUSEO Y ENTORNO',mapHeading:'Una casa, dos plantas y una plaza.',mapAria:'Abrir plano del Museo Arqueológico y su entorno',scale:20,overviewId:'museo-conjunto'};}
 if(id==='salvador'){const state=visitStates.salvador;return{id,data:salvadorData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:salvadorVisit(),drawMap:drawSalvadorMap,label:'IGLESIA DEL SALVADOR',subtitle:'El templo, la plaza y el Raval',mapTitle:'EL SALVADOR · IGLESIA Y ENTORNO',mapHeading:'El templo y su plaza.',mapAria:'Abrir plano de la iglesia del Salvador y su entorno',scale:20,overviewId:'salvador-conjunto'};}
 if(id==='sangre'){const state=visitStates.sangre;return{id,data:sangreData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:sangreVisit(),drawMap:drawSangreMap,label:'ERMITA DE LA SANGRE',subtitle:'La plaza, el templo y su memoria',mapTitle:'LA SANGRE · ERMITA Y ENTORNO',mapHeading:'La ermita y su plaza.',mapAria:'Abrir plano de la ermita de la Sangre y su entorno',scale:20,overviewId:'sangre-conjunto'};}
 if(visitStates[id]){const state=visitStates[id],wall=id==='diana';return{id,data:wall?dianaData:berenguerData,guide:state.guide,stopId:state.stopId,readingMode:state.readingMode,sectionOpen:state.sectionOpen,model:berenguerVisit(),drawMap:drawBerenguerMap,label:wall?'MURO DE DIANA':'CASA DELS BERENGUER Y MURO DE DIANA',subtitle:wall?'La piedra y sus interpretaciones':'Patios, agua y memoria',mapTitle:'BERENGUER Y DIANA · EL CONJUNTO',mapHeading:'La casa y el muro.',mapAria:'Abrir plano de la Casa dels Berenguer y el muro de Diana',scale:10,overviewId:wall?'diana-conjunto':'berenguer-conjunto'};}
 if(id==='castle')return{id,data:castleData,guide:castleGuide,overviewId:'conjunto',stopId:castleStopId,readingMode:castleReadingMode,sectionOpen:false,model:castleVisit(),drawMap:drawCastleMap,label:'CASTILLO DE SAGUNTO',subtitle:'Plazas y épocas del Castillo',mapTitle:'PLANO DEL CASTILLO',mapHeading:'Recinto a recinto.',mapAria:'Abrir plano del castillo',scale:100};
 if(id==='theatre'){
  const history=theatreEra==='historical';
  return{id,data:theatreData,guide:theatreGuide,overviewId:'teatro-conjunto',stopId:theatreStopId,readingMode:theatreReadingMode,sectionOpen:theatreSectionOpen,model:theatreVisit(),drawMap:drawTheatreMap,label:'TEATRO ROMANO DE SAGUNTO',subtitle:'Arquitectura, memoria y escena',
   mapTitle:history?'PLANO ACTUAL':'PLANO DEL TEATRO',mapHeading:history?'Plano del Teatro actual':'La arquitectura de la escena.',mapAria:history?'Abrir plano del Teatro actual':'Abrir plano del teatro',mapEpoch:history?'Teatro actual':null,
   mapInstructions:history?'Este mapa sitúa las paradas en el Teatro actual, no en el anterior a la reforma. Si eliges una parada distinta de «El conjunto», volverás al Teatro actual. Los números no indican un itinerario peatonal.':null,scale:20};
 }
 if(id==='santa-maria')return{id,data:churchData,guide:churchGuide,stopId:churchStopId,readingMode:churchReadingMode,sectionOpen:churchSectionOpen,model:churchVisit(),drawMap:drawSantaMariaMap,label:'IGLESIA DE SANTA MARÍA',subtitle:'Piedra, espacio y ciudad',mapTitle:'SANTA MARÍA Y SU ENTORNO',mapHeading:'El templo y la ciudad.',mapAria:'Abrir plano de Santa María',scale:20};
 if(id==='plaza-mayor')return{id,data:plazaData,guide:plazaGuide,stopId:plazaStopId,readingMode:plazaReadingMode,sectionOpen:plazaSectionOpen,model:plazaVisit(),drawMap:drawPlazaMayorMap,label:'PLAÇA MAJOR Y PUERTA DEL ALMUDÍN',subtitle:'Mercado, soportales y memoria',mapTitle:'PLAÇA MAJOR Y SU ENTORNO',mapHeading:'La plaza y sus calles.',mapAria:'Abrir plano de la Plaça Major',scale:20};
 if(id==='juderia')return{id,data:juderiaData,guide:juderiaGuide,stopId:juderiaStopId,readingMode:juderiaReadingMode,sectionOpen:false,model:juderiaVisit(),drawMap:drawJuderiaMap,label:'JUDERÍA Y PORTALET DE LA SANG',subtitle:'Calles, umbrales y memoria sefardí',mapTitle:'LA JUDERÍA Y SU ENTORNO',mapHeading:'Las calles de la memoria.',mapAria:'Abrir plano de la judería',scale:20};
 if(id==='calvario')return{id,data:calvarioData,guide:calvarioGuide,stopId:calvarioStopId,readingMode:calvarioReadingMode,sectionOpen:false,model:calvarioVisit(),drawMap:drawCalvarioMap,label:'CALVARIO Y ERMITA DE LA SOLEDAD',subtitle:'La subida, el paisaje y la memoria',mapTitle:'EL CALVARIO Y SU ENTORNO',mapHeading:'Un camino hacia la ermita.',mapAria:'Abrir plano del Calvario',scale:20};
 return null;
}
function setVisitStop(id,stopId){if(visitStates[id])visitStates[id].stopId=stopId;else if(id==='castle')castleStopId=stopId;else if(id==='theatre')theatreStopId=stopId;else if(id==='santa-maria')churchStopId=stopId;else if(id==='plaza-mayor')plazaStopId=stopId;else if(id==='juderia')juderiaStopId=stopId;else if(id==='calvario')calvarioStopId=stopId;}
function setVisitSection(id,open){if(visitStates[id])visitStates[id].sectionOpen=!!open;else if(id==='theatre')theatreSectionOpen=!!open;else if(id==='santa-maria')churchSectionOpen=!!open;else if(id==='plaza-mayor')plazaSectionOpen=!!open;}
function visitFallback(id){return visitStates[id]?visitStates[id].fallbackMap:id==='castle'?castleFallbackMap:id==='theatre'?theatreFallbackMap:id==='santa-maria'?churchFallbackMap:id==='plaza-mayor'?plazaFallbackMap:id==='juderia'?juderiaFallbackMap:id==='calvario'?calvarioFallbackMap:null;}
function visitPresentationMode(v){
 if(!v)return 'current';
 if(v.id==='theatre')return theatreEra;
 if(pantalanIds.has(v.id))return coastModes[v.id]||'current';
 if(archaeologicalVisitIds.has(v.id)&&excavation?.state.selected===v.id)return excavation.state.mode;
 const stop=v.data?.stops.find(s=>s.id===v.stopId),focus=v.model?.focuses?.[v.stopId];
 return focus?.recommendedMode||stop?.recommendedMode||stop?.mode||(v.id==='circo'&&stop?.mapScope==='circus'?'historical':'current');
}
function releaseTheatreEarlierLayer(){
 theatreEraToken++;theatreEra='current';theatreEraReturnStop=null;
 const live=theatreEarlierLayer;theatreEarlierLayer=null;
 if(live){$('close-view').setAttribute('aria-pressed','false');$('close-view').textContent='Vista cercana';}
 if(!live)return;
 if(live.rigola)live.rigola.visible=live.rigolaWasVisible;
 if(live.castell)setCastellPavingEra(live.castell,false);
 live.ground.dispose();live.root.removeFromParent();live.present.visible=live.wasVisible;
 const geometries=new Set(),materials=new Set(),textures=new Set();
 live.root.traverse(o=>{
  if(o.geometry)geometries.add(o.geometry);
  for(const mat of Array.isArray(o.material)?o.material:o.material?[o.material]:[])materials.add(mat);
  for(const tex of o.userData.ownedResources?.textures||[])textures.add(tex);
 });
 for(const g of geometries)g.dispose();for(const m of materials)m.dispose();
 for(const tex of textures)tex.dispose();
}
async function changeTheatrePresentation(mode){
 if(selected!=='theatre'||!['current','historical'].includes(mode))return;
 if(mode==='current'){
  const comparison=theatreEarlierLayer?.comparisonFrame,returnStop=theatreEraReturnStop;
  releaseTheatreEarlierLayer();
  if(returnStop)selectVisitStop('theatre',returnStop);
  else if(comparison&&renderer){
   animation=null;controls.autoRotate=false;$('rotate-button').setAttribute('aria-pressed','false');
   viewLook?.reset();camera.position.copy(comparison.eye);controls.target.copy(comparison.target);camera.fov=comparison.fov;
   camera.updateProjectionMatrix();controls.update();setShadowFraming();
  }
  castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();
  $('theatre-panel').querySelector('[data-visit-presentation="current"]')?.focus({preventScroll:true});
  return;
 }
 if(theatreEra==='historical')return;
 if(!renderer){
  theatreEraReturnStop=theatreStopId!=='teatro-conjunto'?theatreStopId:null;
  if(theatreStopId&&theatreStopId!=='teatro-conjunto')selectVisitStop('theatre',null);
  theatreEra='historical';theatreSectionOpen=false;castlePanel();updateStatus();$('theatre-panel').querySelector('[data-visit-presentation="historical"]')?.focus({preventScroll:true});return;
 }
 if(!ready||!regionsBuilt.has('sagunto')||!monuments?.theatre||!terrain?.mesh){toast('Espera a que termine de cargar la maqueta del Teatro.');return;}
 const token=++theatreEraToken,original=monuments.theatre,initialGround=terrain.mesh;
 try{
  const [{createPreReformTheatre},{preReformAtlasGround}]=await Promise.all([import('./theatre-pre-reform-assembly.js'),import('./theatre-pre-reform-atlas-ground.js')]);
  if(token!==theatreEraToken||selected!=='theatre'||original!==monuments?.theatre||initialGround!==terrain?.mesh)return;
  // A modern detail stop can sit inside the missing scene wall. Use the
  // shared outside overview, not the current cut camera in the old epoch.
  if((theatreStopId&&theatreStopId!=='teatro-conjunto')||closeView||theatreSectionOpen){
   theatreEraReturnStop=theatreStopId;selectVisitStop('theatre',null);toast('La comparación anterior a 1990 se abre en la vista del conjunto.');
  }
  const old=createPreReformTheatre({project,heightAt:rawHeight});
  const ground=preReformAtlasGround(initialGround,old,{sampleRaw:rawHeight,project});
  const rigola=city?.roads?.children.find(mesh=>mesh.userData.component==='theatre-rear-rigola');
  const castell={modern:city?.roads?.children.find(mesh=>mesh.userData.component===CASTELL_PAVING),
    legacy:city?.roads?.children.find(mesh=>mesh.userData.component===CASTELL_PAVING+'-legacy')};
  theatreEarlierLayer={root:old.root,sheet:old.sheet,sectionD:old.sectionD,drainPlan:old.drainPlan,eastAditusView:old.eastAditusView,westAditusView:old.westAditusView,museumFacadeView:old.museumFacadeView,museumCourtyardView:old.museumCourtyardView,caveaFromStageView:old.caveaFromStageView,caveaPassageView:old.caveaPassageView,ground,present:original,wasVisible:original.visible,rigola,rigolaWasVisible:rigola?.visible,castell};
  if(rigola)rigola.visible=false;
  setCastellPavingEra(castell,true);
  monuments.group.add(old.root);original.visible=false;ground.setEnabled(true);
  void ground.enableIcvTexture();
  theatreEra='historical';theatreSectionOpen=false;
  // Preserve a usable comparison camera; otherwise establish a shared
  // exterior view instead of showing the old geometry under the phone panel.
  const target=old.sheet.localToWorld(new THREE.Vector3(0,5,-3)),where=target.clone().project(camera),frame=castleFrame();
  const x=(where.x*.5+.5)*innerWidth,y=(.5-where.y*.5)*innerHeight;
  const marginX=(frame.right-frame.left)*.16,marginY=(frame.bottom-frame.top)*.15;
  if(animation||where.z<-1||where.z>1||x<frame.left+marginX||x>frame.right-marginX||y<frame.top+marginY||y>frame.bottom-marginY){
   const sight=old.sheet.localToWorld(new THREE.Vector3(-65,42,-60)).sub(target).normalize();
   const range=Math.max(138,78*innerHeight/Math.max(230,frame.bottom-frame.top));
   animation=null;controls.autoRotate=false;$('rotate-button').setAttribute('aria-pressed','false');
   viewLook?.reset();camera.position.copy(target).addScaledVector(sight,range);controls.target.copy(target);camera.fov=38;
   camera.updateProjectionMatrix();controls.update();setShadowFraming();
  }
  castlePanel();refreshMap();renderer.shadowMap.needsUpdate=true;updateStatus();
  $('theatre-panel').querySelector('[data-visit-presentation="historical"]')?.focus({preventScroll:true});
 }catch(error){if(token!==theatreEraToken||selected!=='theatre')return;releaseTheatreEarlierLayer();console.warn('Teatro anterior a la reforma',error);toast('No se pudo abrir la vista anterior. El Teatro actual sigue disponible.');castlePanel();updateStatus();}
}
function focusEarlierTheatreView(id){
 if(selected!=='theatre'||theatreEra!=='historical'||!theatreEarlierLayer||!renderer)return;
 const {sheet,sectionD,drainPlan,eastAditusView,westAditusView,museumFacadeView,museumCourtyardView,caveaFromStageView,caveaPassageView}=theatreEarlierLayer;
 if(id!=='section-d')sectionD.set(false);
 if(id!=='drain-plan')drainPlan.set(false);
 const d=id==='section-d'?sectionD.set(true):id==='drain-plan'?drainPlan.set(true):null;
 const frame=d??(id==='east-aditus'?eastAditusView({width:innerWidth,height:innerHeight,frames:[castleFrame()]}):id==='west-aditus'?westAditusView():id==='museum'?museumFacadeView({width:innerWidth,height:innerHeight,frame:castleFrame()}):id==='museum-courtyard'?museumCourtyardView({width:innerWidth,height:innerHeight,frame:castleFrame()}):(id==='stage-cavea'||id==='oblique-cavea')?caveaFromStageView({width:innerWidth,height:innerHeight,frame:castleFrame(),oblique:id==='oblique-cavea'}):id==='early-passage'?caveaPassageView({width:innerWidth,height:innerHeight,frame:castleFrame()}):id==='overview'?{eye:[-65,42,-60],target:[0,5,-3],fov:38}:null);
 if(!frame)return;
 theatreEarlierLayer.viewId=id;
 // Close-up is a camera choice in the old model, never a new walking stop.
 const near=id==='early-passage';
 $('close-view').setAttribute('aria-pressed',String(near));$('close-view').textContent=near?'Volver al conjunto anterior':'Vista cercana';
 const panelNear=$('theatre-panel').querySelector('[data-castle-near]');
 if(panelNear){panelNear.setAttribute('aria-pressed',String(near));panelNear.textContent=near?'Volver al conjunto anterior':'Acercar al detalle';}
 // A detail is for the earlier model only. Keep the outside comparison view
 // so returning to today's theatre does not leave the camera inside a wall.
 if(id==='overview')theatreEarlierLayer.comparisonFrame=null;
 else if(!theatreEarlierLayer.comparisonFrame)theatreEarlierLayer.comparisonFrame={eye:camera.position.clone(),target:controls.target.clone(),fov:camera.fov};
 const target=frame.target.isVector3?frame.target:sheet.localToWorld(new THREE.Vector3(...frame.target));
 const eye=frame.eye.isVector3?frame.eye:sheet.localToWorld(new THREE.Vector3(...frame.eye));
 if(id==='west-aditus'||id==='drain-plan'||id==='east-aditus'&&!frame.fits){
  const screen=castleFrame(),w=Math.max(1,screen.right-screen.left);
  const k=Math.max(1,.70*innerHeight/Math.max(1,screen.bottom-screen.top),
   id==='drain-plan' ? 1.26*innerHeight/w : id==='west-aditus' ? .89*innerHeight/w : 1);
  eye.sub(target).multiplyScalar(k).add(target);
 }
 if(id==='overview'){
  const screen=castleFrame(),distance=Math.max(138,78*innerHeight/Math.max(230,screen.bottom-screen.top));
  eye.sub(target).normalize().multiplyScalar(distance).add(target);
 }
 animation=null;controls.autoRotate=false;$('rotate-button').setAttribute('aria-pressed','false');
 viewLook?.reset();camera.position.copy(eye);controls.target.copy(target);camera.fov=frame.fov;
 camera.updateProjectionMatrix();controls.update();setShadowFraming();updateStatus();
}
function changeCircoPresentation(mode){selectVisitStop('circo',mode==='historical'?'circo-historica':'circo-conjunto');}
function visitMapOptions(v,extra={}){return{selected:v.stopId,heightAt:v.id==='castle'&&terrain?terrain.meshHeightAt:regionOf(byId[v.id])==='coast'?coastHeight:regionOf(byId[v.id])==='puerto'?portHeight:rawHeight,sectionOpen:v.sectionOpen,palette:getMapPalette(),readingMode:v.readingMode,water:coastWater,presentationMode:visitPresentationMode(v),regionGeometry:v.model?.regions,modelGeometry:v.model?.plan,...extra};}
const regionCounts={sagunto:18,puerto:9,coast:4,marjal:1,almarda:1,palancia:1};
const regionalCity=region=>isLandscape(region)?landscapes[region]?.city:region==='coast'?coastCity:region==='puerto'?portCity:city;
let idleRegionalGround,horizon;
const regionalFog=()=>isLandscape(activeRegion)?.000035:activeRegion==='coast'?.000075:.00014;
const regionTerrain=region=>isLandscape(region)?landscapes[region]?.terrain:region==='coast'?coastTerrain:region==='puerto'?portTerrain:terrain;
const regionGround=region=>isLandscape(region)?landscapes[region]?.urban:region==='coast'?coastUrban:region==='puerto'?portUrban:urban;
const regionInside=region=>isLandscape(region)?inLandscapeBounds(landscapeConfig[region].shape):region==='coast'?inCoastBounds:region==='puerto'?inPortBounds:saguntoInside;
const landscapeSite=()=>landscapes[activeRegion]?.heritage?.sites[selected];
const pause=()=>new Promise(resolve=>{if(document.hidden)setTimeout(resolve,0);else requestAnimationFrame(()=>setTimeout(resolve,0));});
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function toast(message){$('toast').textContent=message;$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3500);}
function dialog(html){$('dialog-content').innerHTML=html;if(!$('info-dialog').open)$('info-dialog').showModal();}
function closeDialog(){$('info-dialog').close();redrawDialogMap=null;}
function closeCatalog(){$('catalog-panel').hidden=true;document.body.classList.remove('catalog-mode');$('nav-catalog').setAttribute('aria-expanded','false');}
function openCatalog(){stopTour();$('catalog-panel').hidden=false;document.body.classList.add('catalog-mode');$('nav-catalog').setAttribute('aria-expanded','true');renderCatalog();$('catalog-search').focus();}
function renderCatalog(){
 const query=normalize($('catalog-search').value),matches=catalog.filter(c=>(filter==='all'||c.category===filter)&&normalize(`${c.name} ${c.category} ${c.description}`).includes(query));
 if(allowPrediction&&!$('catalog-panel').hidden){
  clearTimeout(hintTimer);
  const names=query.length>=3?matches.filter(c=>normalize(c.name).includes(query)):[];
  const choice=matches.length===1?matches[0]:names.length===1?names[0]:null;
  if(query&&choice)hintTimer=setTimeout(()=>scheduleVisit(choice.id),160);
 }
 const groups=new Map();for(const c of matches){const area=atlasArea(c);if(!groups.has(area.id))groups.set(area.id,{...area,places:[]});groups.get(area.id).places.push(c);}
 $('catalog-results').innerHTML=matches.length?[...groups.values()].map(group=>`<section class="catalog-group" aria-labelledby="catalog-area-${group.id}"><h3 class="catalog-group-heading" id="catalog-area-${group.id}"><span>${group.label}</span><small>${group.places.length} ${group.places.length===1?'visita':'visitas'}</small></h3>${group.places.map(c=>`<button class="catalog-item ${selected===c.id?'selected':''}" data-place="${c.id}" aria-label="Visita ${c.number} · Explorar ${escapeHtml(c.name)}"><span class="catalog-number">${c.number}</span><span><strong>${escapeHtml(c.name)}</strong><small>${escapeHtml(c.category)}</small></span><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4"/></svg></button>`).join('')}</section>`).join(''):'<p class="empty-results">No hay lugares con ese nombre. Prueba «iglesia», «casa» o «castillo».</p>';
 $('catalog-results').querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>focus(b.dataset.place));
 $('catalog-count').textContent=`${matches.length} de ${catalog.length} lugares · ${query?'Búsqueda activa':'Selecciona para acercarte'}`;
}
const regionOf=c=>Object.hasOwn(regionCounts,c?.region)?c.region:'sagunto';
// The atlas identity and home stay general across individual monument editions.
const atlasIntro={title:'Sagunto<br><em>y su puerto.</em>',copy:'Monumentos, memoria industrial y paisajes de Sagunto y Puerto de Sagunto. Explora su historia en 3D, del casco antiguo al Mediterráneo.'};
const regionInfo={
 marjal:{title:'Donde el agua<br>se vuelve<br><em>refugio.</em>',copy:'Lagunas, carrizales y pasarelas junto al Mediterráneo. Explora la Marjal dels Moros desde el territorio hasta sus observatorios.',count:8,label:'la marjal',map:'MARJAL DELS MOROS',caption:'MARJAL DELS MOROS · AGUA Y SAL',subtitle:'Un mosaico vivo junto al Mediterráneo',scale:500},
 almarda:{title:'La arena dibuja<br><em>otro horizonte.</em>',copy:'De Almardà a Casablanca, en Almenara. Descubre la playa, sus pasarelas y las comunidades de las dunas.',count:6,label:'el litoral norte',map:'ALMARDÀ · ALMENARA',caption:'ALMARDÀ–ALMENARA · ENTRE DUNAS Y MAR',subtitle:'Arena, gravas y vegetación litoral',scale:1000},
 palancia:{title:'Un río que une<br><em>el territorio.</em>',copy:'El cauce del Palancia conecta Sagunto, la huerta y el Mediterráneo. Sigue sus puentes, sus dos brazos y la restinga del delta.',count:7,label:'el Palancia',map:'PALANCIA · DE LA CIUDAD AL MAR',caption:'PALANCIA · UN CORREDOR MEDITERRÁNEO',subtitle:'De los puentes de Sagunto a la restinga litoral',scale:1000},
 sagunto:{title:'Cada calle,<br>otra<br><em>historia.</em>',copy:'Dieciocho lugares para descubrir Sagunto. Acércate. Gira. Mira de nuevo.',count:18,label:'Sagunto',map:'CASCO HISTÓRICO',caption:'SAGUNTO · CASCO HISTÓRICO',subtitle:'Dieciocho lugares, muchas épocas',scale:100},
 puerto:{title:'Una ciudad<br>nacida<br><em>del hierro.</em>',copy:'Nueve lugares para descubrir la ciudad factoría junto al Mediterráneo. Acércate. Gira. Mira de nuevo.',count:9,label:'el Puerto',map:'PUERTO DE SAGUNTO',caption:'PUERTO DE SAGUNTO · CIUDAD FACTORÍA',subtitle:'Nueve lugares, una memoria compartida',scale:200},
 coast:{title:'Donde el mar<br>guarda<br><em>la memoria.</em>',copy:'Del pantalán al Grau Vell. Cuatro lugares para explorar la costa y comparar sus distintas épocas.',count:4,label:'la costa',map:'PANTALÁN · GRAU VELL',caption:'COSTA DE SAGUNTO · ENTRE DOS PUERTOS',subtitle:'Cuatro lugares, dos milenios junto al mar',scale:500}
};
function currentMap(){const land=landscapes[activeRegion];return{data:isLandscape(activeRegion)?land?.geo:activeRegion==='coast'?coastGeo:activeRegion==='puerto'?portGeo:geo,sites:mapSites.filter(c=>regionOf(c)===activeRegion),options:{selected,selectedFocus:mapFocus,heightAt:isLandscape(activeRegion)?land?.height:activeRegion==='coast'?coastHeight:activeRegion==='puerto'?portHeight:rawHeight,region:activeRegion,water:isLandscape(activeRegion)?land?.water:activeRegion==='coast'?coastWater:null,modes:coastModes,palette:getMapPalette()}};}
function refreshMap(){
 const m=currentMap();if(!m.data)return;const v=guidedVisit();
 if(v?.data){const plan=v.drawMap($('minimap'),m.data,v.data,visitMapOptions(v));if(v.id==='ayuntamiento'&&plan?.floorLabel){$('map-region-title').textContent=plan.floorLabel.toUpperCase();$('map-place-count').textContent=plan.targets.length+' paradas en este plano';}if(v.id==='castle'&&['west','refectorio'].includes(plan?.mapScope)){$('map-region-title').textContent=plan.mapScope==='refectorio'?'RECINTO DEL REFECTORIO':'SAN FERNANDO Y LA CIUDADELA';$('map-place-count').textContent=plan.targets.length+' paradas en este sector';}if(v.id==='grau-vell'&&plan){$('minimap').setAttribute('aria-label','Plano del Grau Vell: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(pantalanIds.has(v.id)&&plan){$('minimap').setAttribute('aria-label','Plano del pantalán: '+plan.floorLabel);$('map-place-count').textContent=(coastModes[v.id]==='historical'?'Histórico':'Actual')+' · '+plan.targets.length+' paradas';}if(v.id==='horno'&&plan){$('minimap').setAttribute('aria-label','Alzado del Alto Horno número 2 con veinte paradas');$('map-place-count').textContent='Alzado · '+v.data.stops.length+' paradas';}if(v.id==='talleres'&&plan){$('minimap').setAttribute('aria-label','Planta de Talleres Generales con veinte paradas');$('map-place-count').textContent='Planta · '+v.data.stops.length+' paradas';}if(v.id==='sanatorio'&&plan){$('minimap').setAttribute('aria-label','Plano del Antiguo Sanatorio: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='barrio-obrero'&&plan){$('minimap').setAttribute('aria-label','Plano del Barrio Obrero: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='economato'&&plan){$('minimap').setAttribute('aria-label','Plano del Economato: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='begona'&&plan){$('minimap').setAttribute('aria-label','Plano de Begoña: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='casino'&&plan){$('minimap').setAttribute('aria-label','Plano del Casino: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='gerencia'&&plan){$('minimap').setAttribute('aria-label','Plano de la Gerencia: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(v.id==='museo-industrial'&&plan){$('minimap').setAttribute('aria-label','Plano del Museo Industrial: '+plan.floorLabel);$('map-place-count').textContent=plan.floorLabel+' · '+plan.targets.length+' paradas';}if(plan?.scaleMetres)$('map-scale-label').textContent=plan.scaleLabel||plan.scaleMetres+' m';if(['museo','portic','domus','circo','forum-plaza','necropolis'].includes(v.id)&&plan?.floorLabel){$('minimap').setAttribute('aria-label',(v.id==='portic'?'Plano de la Vía del Pòrtic: ':v.id==='domus'?'Plano de la Domus dels Peixos: ':v.id==='necropolis'?'Plano de la necrópolis: ':v.id==='circo'?'Plano del circo romano: ':v.id==='forum-plaza'?'Plano de la Plaza del Fórum: ':'Plano del Museo Arqueológico: ')+plan.floorLabel);$('map-place-count').textContent=v.id==='circo'&&plan.mapScope==='circus'?'Circo completo · '+plan.historicalStops+' paradas históricas':plan.floorLabel+' · '+(plan.targets?.length||v.data.stops.length)+' paradas';}}
 else drawHistoricMap($('minimap'),m.data,m.sites,m.options);
 if(fallbackCanvas){
  const ratio=1.3;fallbackCanvas.width=innerWidth*ratio;fallbackCanvas.height=innerHeight*ratio;
  castleFallbackMap=theatreFallbackMap=churchFallbackMap=plazaFallbackMap=juderiaFallbackMap=calvarioFallbackMap=null;for(const state of Object.values(visitStates))state.fallbackMap=null;
  if(v?.data){
   const frame=castleFrame(),insets={left:frame.left*ratio,right:(innerWidth-frame.right)*ratio,top:frame.top*ratio,bottom:(innerHeight-frame.bottom)*ratio};
   const plan=v.drawMap(fallbackCanvas,m.data,v.data,visitMapOptions(v,{large:true,insets,showLabels:false}));
   if(visitStates[v.id])visitStates[v.id].fallbackMap=plan;else if(v.id==='castle')castleFallbackMap=plan;else if(v.id==='theatre')theatreFallbackMap=plan;else if(v.id==='santa-maria')churchFallbackMap=plan;else if(v.id==='plaza-mayor')plazaFallbackMap=plan;else if(v.id==='juderia')juderiaFallbackMap=plan;else if(v.id==='calvario')calvarioFallbackMap=plan;
  }else drawHistoricMap(fallbackCanvas,m.data,m.sites,{...m.options,large:true});
 }
}
import {minimapToggle} from './minimap-toggle.js';
import {utmToAtlas as sectorToAtlas,atlasToUtm,extendSaguntoUrban,atlasBridgeDecks} from './sagunto-urban-extension.js';
let activeAvenues=null;
function selectionFromHash(){
 let value;try{value=decodeURIComponent(location.hash.slice(1));}catch{return{name:'atlas',stopId:null};}
 if(!value||value==='atlas')return{name:'atlas',stopId:null};
 for(const name of guidedIds)if(value===name||value.startsWith(name+'/')){const stop=value.split('/')[1];return{name,stopId:guidedVisit(name)?.data?.stops.some(s=>s.id===stop)?stop:null};}
 const [place,point]=value.split('/');
 if(point&&byId[place]?.observationPoints)return{name:place,stopId:byId[place].observationPoints.some(p=>p.id===point)?point:null};
 if(regionInfo[value])return{name:'overview',region:value,stopId:null};
 return{name:byId[value]||value==='forum'?value:'atlas',stopId:null};
}
function updateSimulatorEntry(){
 const link=document.querySelector('.simulator-entry');
 if(link)link.href=byId[selected]?'#simulador/'+location.hash.slice(1):'#simulador';
}
function observationLink(id){
 window.history.replaceState(window.history.state,'','#'+selected+(id?'/'+encodeURIComponent(id):''));
 updateSimulatorEntry();
}
let blenderDetail=null;
const rooms=roomSession(()=>{stopTour();resetAtlasKeys?.();});
function syncRoomAction(){
 const v=guidedVisit(),offer=blenderDetail?.room(selected);
 const button=rooms.action(selected,v?.stopId,offer);
 v?.guide?.setRoomAction?.(button);
}
function syncBlenderDetail(){
 const key=blenderKey(selected),visit=key&&guidedVisit();
 if(blenderDetail&&blenderDetail.state.id!==key){
  blenderDetail.dispose();blenderDetail=null;
 }
 if(!key||!renderer||atlasSafeMode()||!visit?.model||!hasVisit(activeRegion,selected)){syncRoomAction();return;}
 blenderDetail??=blenderVisit(scene,key,()=>{
  if(renderer?.shadowMap)renderer.shadowMap.needsUpdate=true;
  syncRoomAction();updateStatus();
 });
 const stop=visit.data?.stops.find(s=>s.id===visit.stopId),focus=visit.model.focuses?.[visit.stopId];
 blenderDetail?.show({readingMode:visit.readingMode,section:visit.sectionOpen,
  interior:stop?.interiorView||focus?.interiorView,mode:stop?.mode});
 syncRoomAction();
}
function castlePanel(){
 document.body.classList.toggle('north-visit-mode',northVisits.has(selected));
 if(selected==='castle'&&terrain)enableCastlePhoto(terrain,project);
 for(const id of guidedIds){
  const v=guidedVisit(id),active=selected===id;document.body.classList.toggle(id+'-mode',active);

  const preparing=active&&!!renderer&&!hasVisit(regionOf(byId[id]),id);
  v.guide?.setState({active,stopId:v.stopId,preparing,ready:ready&&!preparing&&regionsBuilt.has(regionOf(byId[id])),readingMode:v.readingMode,near:id==='theatre'&&theatreEra==='historical'?theatreEarlierLayer?.viewId==='early-passage':closeView,detailView:active&&id==='castle'&&refectorioDetail,sectionOpen:v.sectionOpen,presentationMode:visitPresentationMode(v),archiveStopId:id==='theatre'?theatreEraReturnStop:null});
  const sharedActive=guidedVisit()?.model===v.model;
  if(!preparing&&(active||!sharedActive)){v.model?.setReadingMode(active?v.readingMode:'materials');v.model?.selectFocus(active?v.stopId:null);if(!archaeologicalVisitIds.has(id))v.model?.setSection?.(active&&v.sectionOpen);}
  if(active&&v.data){const stop=v.data.stops.find(s=>s.id===v.stopId);$('scene-caption-title').textContent=stop?stop.title.toUpperCase():v.label;$('scene-caption-subtitle').textContent=id==='theatre'&&theatreEra==='historical'?'Antes de la reforma de 1990':stop?castlePeriodLabel(stop.period):v.subtitle;$('map-region-title').textContent=v.mapTitle;$('map-place-count').textContent=v.data.stops.length+' paradas · '+v.data.regions.length+(id==='castle'?' plaza':' ámbito')+(v.data.regions.length===1?'':'s');$('map-scale-label').textContent=v.scale+' m';$('map-open').setAttribute('aria-label',v.mapAria);$('minimap').setAttribute('aria-label','Plano de las paradas: '+(v.mapEpoch||v.label));}
  document.querySelectorAll('[data-'+id+'-marker]').forEach(el=>{if(!active)el.style.display='none';});
 }
 syncBlenderDetail();
 if(selected==='berenguer'&&excavation&&berenguerVisit()?.sectionMask){const mode=visitStates.berenguer.sectionOpen?'cut':'current';if(excavation.state.selected!=='berenguer'||excavation.state.mode!==mode)excavation.select('berenguer',{mode});if(mode==='cut')excavation.setCoverShown(false);}
}
function archaeologicalSelection(v,id){
 const key=id||v?.overviewId,f=v?.model?.focuses?.[key],stop=v?.data?.stops.find(s=>s.id===key);
 return{mode:f?.recommendedMode||stop?.recommendedMode||stop?.mode||(v?.id==='circo'&&stop?.mapScope==='circus'?'historical':'current'),focus:f?.archFocus||stop?.archFocus};
}
function prepareNextStop(){
 scheduleVisit();
 const visit=guidedVisit();
 warmVisit(activeRegion,visit?.data,visit?.stopId,activeTour?.[tourStep+1]?.id);
}
function selectVisitStop(monumentId,id){
 const v=guidedVisit(monumentId);if(selected!==monumentId||!v?.data||id&&!v.data.stops.some(s=>s.id===id))return;
 if(monumentId==='theatre'&&theatreEra==='historical'&&id&&id!=='teatro-conjunto'){releaseTheatreEarlierLayer();toast('Las paradas del recorrido se muestran en el Teatro actual.');}
 dismissMapNotice();stopTour();setVisitStop(monumentId,id||null);mapFocus=id||null;closeView=false;refectorioDetail=false;
 // The guide is already readable while an exterior becomes interactive.
 // Record an early tap without focusing the old city or resetting its canvas.
 if(renderer&&!hasVisit(activeRegion,monumentId)){
  castlePanel();window.history.replaceState(null,'','#'+monumentId+(id?'/'+encodeURIComponent(id):''));
  updateSimulatorEntry();prepareNextStop();
  return;
 }
 setVisitSection(monumentId,!!v.model?.focuses?.[id]?.requiresSection);
 if(pantalanIds.has(monumentId)){marineInspection=false;coastEnvironment?.setInspection(false);const mode=v.data.stops.find(stop=>stop.id===id)?.mode;if(mode)applyPantalanMode(monumentId,mode);}

 if(archaeologicalVisitIds.has(monumentId)&&excavation){const options=archaeologicalSelection(v,id),mode=options.mode;excavation.select(monumentId,options);if(id==='domus-compluvium'||(monumentId==='necropolis'&&mode==='historical'))excavation.setRoofOpen(false);visitStates[monumentId].sectionOpen=mode==='cut';archaeologyPanel();}
 $('close-view').setAttribute('aria-pressed','false');$('close-view').textContent='Vista cercana';
 castlePanel();window.history.replaceState(null,'','#'+monumentId+(id?'/'+encodeURIComponent(id):''));
 updateSimulatorEntry();
 $('editorial').scrollTop=0;resize();fly(monumentId,{stop:true});refreshMap();updateStatus();prepareNextStop();
 if(id)$(monumentId+'-panel').querySelector('.castle-stop-title')?.focus({preventScroll:true});
}
function selectCastleStop(id){selectVisitStop('castle',id);}
function toggleRefectorioDetail(){
 if(selected!=='castle'||castleStopId!==REFECTORIO_STOP||!ready||!refectorioMark(monuments?.castle))return;
 refectorioDetail=!refectorioDetail;castlePanel();fly('castle',{instant:true});updateStatus();
 $('castle-panel').querySelector('[data-refectorio-detail]')?.focus({preventScroll:true});
}
function selectTheatreStop(id){
 if(theatreEra==='historical'&&id&&id!=='teatro-conjunto'){releaseTheatreEarlierLayer();toast('Las paradas del recorrido se muestran en el Teatro actual.');}
 selectVisitStop('theatre',id);
}
function selectChurchStop(id){selectVisitStop('santa-maria',id);}
function selectPlazaStop(id){selectVisitStop('plaza-mayor',id);}
function selectJuderiaStop(id){selectVisitStop('juderia',id);}
function selectCalvarioStop(id){selectVisitStop('calvario',id);}
function visitMapDialog(monumentId){
 const v=guidedVisit(monumentId);if(!v?.data)return;
 const legend=v.readingMode==='periods'?'<div class="castle-map-key" aria-label="Leyenda de las capas">'+(v.data.readingLegend||[]).map(item=>{const color=monumentId==='castle'?(getMapPalette()[item.id]||item.color):item.color;return '<span><i aria-hidden="true" style="background:'+(/^#[0-9a-f]{6}$/i.test(color)?color:'#8c9c98')+'"></i>'+escapeHtml(item.label)+'</span>';}).join('')+'</div>':'';
 dialog('<p class="eyebrow">'+v.label+'</p><h2>'+escapeHtml(v.mapHeading)+'</h2><p>'+escapeHtml(v.mapInstructions||v.data.mapInstructions||'Selecciona una parada. Los números sitúan los temas de la visita sobre la planta cartografiada; no trazan un itinerario peatonal.')+'</p><canvas class="big-map" id="'+monumentId+'-plan" width="1200" height="650" aria-label="Plano de las '+v.data.stops.length+' paradas: '+escapeHtml(v.mapEpoch||v.label)+'"></canvas>'+legend+'<div class="map-place-list">'+v.data.stops.map((s,i)=>'<button data-visit-plan-stop="'+escapeHtml(s.id)+'"><span>'+(i+1)+'</span>'+escapeHtml(s.title)+'</button>').join('')+'</div><p class="map-credit">Planta y calles © OpenStreetMap contributors · Edificios Catastro · Relieve IGN · Componentes y localizaciones interpretados a partir de documentación histórica y arquitectónica</p>');
 if(pantalanIds.has(monumentId))$('dialog-content').insertAdjacentHTML('beforeend','<p class="map-credit">Los puntos con borde discontinuo pertenecen a la otra época; al elegirlos cambia la escena. El perfil es explicativo y exagera la altura.</p>');
 const canvas=$(monumentId+'-plan');let map;
 if(monumentId==='glorieta'){
  const label=document.createElement('label');label.className='map-credit';label.textContent='Configuración de la plaza ';
  const epoch=document.createElement('select');epoch.setAttribute('aria-label','Configuración de la plaza');
  epoch.append(new Option('Plaza actual','current'),new Option('Antes de la reforma · 1986–2009','old'));
  epoch.value=v.readingMode==='periods'?'old':'current';canvas.dataset.epoch=epoch.value;
  epoch.onchange=()=>{canvas.dataset.epoch=epoch.value;redrawDialogMap?.();};label.append(epoch);canvas.before(label);
 }
 redrawDialogMap=()=>{if(!canvas.isConnected)return;const width=Math.max(200,Math.round(canvas.getBoundingClientRect().width)),height=innerWidth<=700?Math.max(300,Math.round(width*.85)):Math.round(width*.54);if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}map=v.drawMap(canvas,regionOf(byId[monumentId])==='coast'?coastGeo:regionOf(byId[monumentId])==='puerto'?portGeo:geo,v.data,visitMapOptions(guidedVisit(monumentId),{large:true}));if(['museo','portic','domus','circo','necropolis','casino','gerencia','museo-industrial','begona','economato','barrio-obrero','sanatorio','grau-vell'].includes(monumentId)&&map?.floorLabel)canvas.setAttribute('aria-label',(monumentId==='grau-vell'?'Plano del Grau Vell: ':monumentId==='sanatorio'?'Plano del Antiguo Sanatorio: ':monumentId==='barrio-obrero'?'Plano del Barrio Obrero: ':monumentId==='economato'?'Plano del Economato: ':monumentId==='begona'?'Plano de Begoña: ':monumentId==='casino'?'Plano del Casino: ':monumentId==='gerencia'?'Plano de la Gerencia: ':monumentId==='museo-industrial'?'Plano del Museo Industrial: ':monumentId==='portic'?'Plano de la Vía del Pòrtic: ':monumentId==='domus'?'Plano de la Domus dels Peixos: ':monumentId==='necropolis'?'Plano de la necrópolis: ':monumentId==='circo'?'Plano del circo romano: ':'Plano del Museo Arqueológico: ')+map.floorLabel+' · '+(map.targets?.length||v.data.stops.length)+' paradas en el plano');};redrawDialogMap();
 const go=id=>{closeDialog();selectVisitStop(monumentId,id);};
 canvas.onclick=e=>{const r=canvas.getBoundingClientRect(),id=map?.hitTarget((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);if(id)go(id);};
 $('dialog-content').querySelectorAll('[data-visit-plan-stop]').forEach(b=>b.onclick=()=>go(b.dataset.visitPlanStop));
}
function castleMapDialog(){visitMapDialog('castle');}
function theatreMapDialog(){visitMapDialog('theatre');}
function applyRegionVisibility(){
 const visible=key=>document.querySelector(`[data-layer="${key}"]`).checked;
 const streets=visible('city'),places=visible('monuments');
 nocturne?.layers(streets,streets,places,activeRegion==='puerto'?streets:places);
 registeredScenes.visibility(activeRegion,places);
 for(const item of [monuments,sacred,civic,archaeology,glorietaSite])if(item)item.group.visible=activeRegion==='sagunto'&&visible('monuments');
 if(excavation)excavation.group.visible=activeRegion==='sagunto'&&visible('monuments');
 glorietaSite?.setVegetation(visible('vegetation'));
 monuments?.square?.setVegetation(visible('vegetation'));
 if(sacred?.sites?.calvario?.userData.vegetation)sacred.sites.calvario.userData.vegetation.visible=visible('vegetation');
 for(const id of ['berenguer','museo'])if(civic?.sites?.[id]?.userData.vegetation)civic.sites[id].userData.vegetation.visible=visible('vegetation');
 for(const id of [...archaeologicalVisitIds,'forum-plaza'])if(archaeology?.sites?.[id]?.group.userData.vegetation)archaeology.sites[id].group.userData.vegetation.visible=visible('vegetation');
 for(const layer of archaeology?.sites?.['forum-plaza']?.group.userData.vegetationLayers||[])layer.visible=visible('vegetation');
 for(const id of ['sangre','salvador'])if(sacred?.sites?.[id]?.userData.vegetation)sacred.sites[id].userData.vegetation.visible=visible('vegetation');
 for(const group of [saguntoStation?.group,saguntoBridges?.group])if(group)group.visible=activeRegion==='sagunto'&&visible('city');
 for(const[item,region]of[[terrain,'sagunto'],[portTerrain,'puerto'],[coastTerrain,'coast']])if(item)item.group.visible=activeRegion===region;
 for(const[item,region]of[[portHeritage,'puerto']])if(item)item.group.visible=activeRegion===region&&visible('monuments');
 if(coastHeritage){coastHeritage.group.visible=activeRegion==='coast';for(const site of Object.values(coastHeritage.sites)){site.group.visible=visible('monuments');site.group.traverse(o=>{if(o.userData.component==='vegetacion')o.visible=visible('vegetation');});}for(const context of [coastHeritage.pantalanContext,coastHeritage.grauContext])if(context)for(const layer of [context.buildings,context.surfaces,context.details])if(layer)layer.visible=visible('city');}
 for(const[item,region]of[[city,'sagunto'],[portCity,'puerto'],[coastCity,'coast']])if(item){item.group.visible=activeRegion===region;item.buildings.visible=item.roads.visible=visible('city');item.vegetation.visible=visible('vegetation');}
 for(const context of [portHeritage?.hornoContext,portHeritage?.talleresContext,portHeritage?.museoIndustrialContext,portHeritage?.gerenciaContext,portHeritage?.casinoContext,portHeritage?.begonaContext,portHeritage?.economatoContext,portHeritage?.barrioContext,portHeritage?.sanatorioContext,coastHeritage?.pantalanContext,coastHeritage?.grauContext])if(context?.vegetation)context.vegetation.visible=visible('vegetation');
 for(const id of ['barrio-obrero','sanatorio'])if(portHeritage?.sites?.[id]?.vegetation)portHeritage.sites[id].vegetation.visible=visible('vegetation');
 if(portSea){
   portSea.group.visible=activeRegion==='puerto';
   portSea.access.group.visible=visible('city');
   portSea.access.vegetation.visible=visible('vegetation');
   portSea.invalidate();
 }
 if(coastEnvironment){coastEnvironment.group.visible=activeRegion==='coast';coastEnvironment.vegetation.visible=visible('vegetation');coastEnvironment.invalidate();}
 for(const[region,land]of Object.entries(landscapes)){const active=region===activeRegion;if(land.terrain)land.terrain.group.visible=active;if(land.city){land.city.group.visible=active;land.city.buildings.visible=land.city.roads.visible=visible('city');land.city.vegetation.visible=visible('vegetation');}if(land.heritage){land.heritage.group.visible=active;for(const site of Object.values(land.heritage.sites)){site.currentGroup.visible=visible('monuments');if(site.vegetation)site.vegetation.visible=visible('vegetation');}}if(land.context)land.context.group.visible=active&&visible('monuments');if(land.environment){land.environment.group.visible=active;land.environment.invalidate();}}
 const marjal=landscapes.marjal,marjalModel=marjal?.heritage?.sites?.['marjal-moros']?.group;
 if(marjal?.city?.fraresFallback){
  const mounted=ceacvVisualClaims(marjalModel);
  for(const [id,reserve] of marjal.city.fraresFallback)reserve.visible=!mounted.includes(id);
 }
 if(marjal?.city?.eraFallback)marjal.city.eraFallback.visible=!eraVisualClaim(marjalModel);
 if(marjal?.city?.senillarFallback)marjal.city.senillarFallback.visible=!senillarVisualClaim(marjalModel);
 if(marjal?.city?.fotgesFallback)marjal.city.fotgesFallback.visible=!fotgesVisualClaim(marjalModel);
 if(renderer)renderer.shadowMap.needsUpdate=true;
}
function setRegion(region){
 activeRegion=regionInfo[region]?region:'marjal';const info=regionInfo[activeRegion],land=isLandscape(activeRegion);if(land)lastLandscape=activeRegion;document.body.classList.toggle('landscape-region',land);$('landscape-switch').hidden=!land;$('landscapes-tab').setAttribute('aria-pressed',String(land));
 document.body.classList.toggle('port-region',activeRegion==='puerto');document.body.classList.toggle('coast-region',activeRegion==='coast');document.querySelectorAll('[data-region]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.region===activeRegion)));
 const intro=atlasHome?atlasIntro:info;$('intro-title').innerHTML=intro.title;$('intro-copy').textContent=intro.copy;$('start-tour-label').textContent=atlasHome?'Explorar el atlas':'Iniciar recorrido';$('journey-count').textContent=atlasHome?`${catalog.length} lugares · ${Object.keys(regionInfo).length} ámbitos`:land?`${info.count} puntos de observación`:`${info.count} paradas por ${info.label}`;$('map-region-title').textContent=info.map;$('map-place-count').textContent=land?`${info.count} puntos de observación`:`${info.count} lugares para explorar`;$('map-scale-label').textContent=`${info.scale} m`;
 const mapArea=activeRegion==='puerto'?'del Puerto':info.label.startsWith('el ')?`del ${info.label.slice(3)}`:`de ${info.label}`;$('map-open').setAttribute('aria-label',`Abrir mapa ${mapArea}`);$('minimap').setAttribute('aria-label',`Mapa de ${info.count} ${land?'puntos de observación':'lugares'} ${mapArea}`);
 if(scene)scene.fog.density=regionalFog();
 nocturne?.set(realismUniforms.night.value,regionInside(activeRegion));
 if(controls){viewLook?.reset();controls.maxDistance=land?22000:activeRegion==='coast'?9000:6500;controls.maxPolarAngle=Math.PI*(land||activeRegion==='coast'?.499:.485);}
 applyRegionVisibility();refreshMap();
}
function changeRegion(region){setRegion(region);focus('overview',{instant:true});}
function historicDialog(){
 if(guidedVisit()){visitMapDialog(selected);return;}
 const m=currentMap(),info=regionInfo[activeRegion],land=isLandscape(activeRegion),isPort=activeRegion==='puerto',isCoast=activeRegion==='coast';
 const title=land?info.map:isCoast?'El mar y sus dos puertos.':isPort?'La ciudad de la industria.':`${info.count} lugares. Muchas épocas.`;
 const range=m.sites.length?m.sites[0].number+'–'+m.sites.at(-1).number:'';
 const copy=land?'Elige un punto para observar este paisaje. Las posiciones comparten la cartografía de la maqueta; los saltos entre vistas son un recorrido virtual, sin calcular un itinerario físico.':isCoast?`Las visitas ${range} conectan el paseo del pantalán, sus estructuras marítimas, el fortín y el antiguo puerto de Arse/Saguntum.`:isPort?`Las visitas ${range} conectan la siderurgia con sus viviendas, jardines y equipamientos.`:`Las visitas ${range} reúnen el casco histórico y sus conjuntos arqueológicos, el teatro, el castillo y la Glorieta.`;
 const buttons=m.sites.map(c=>`<button data-map-place="${c.id}"><span>${c.number}</span>${c.short}</button>${(c.observationPoints||c.secondaryLocations||[]).map((f,i)=>`<button data-map-place="${c.id}" data-map-focus="${f.id}"><span>${land?i+1:c.number+'h'}</span>${escapeHtml(f.label||'Hipogeos · ámbito de la visita '+c.number)}</button>`).join('')}`).join('');
 dialog(`<p class="eyebrow">${info.caption}</p><h2>${title}</h2><p>${copy}</p><canvas class="big-map" id="historic-map" width="1100" height="860" aria-label="Mapa de ${escapeHtml(info.map)}"></canvas><div class="map-place-list">${buttons}</div><p class="map-credit">Relieve IGN · Calles © OpenStreetMap contributors · Volúmenes derivados de Catastro${land?' · Números pequeños: puntos de observación':''}</p>`);
 async function go(id,focusId){closeDialog();dismissMapNotice();await focus(id);if(selected===id&&focusId){if(byId[id]?.landscape||byId[id]?.scene)selectLandscapeFocus(focusId);else selectArchaeologyFocus(focusId);}}
 if(m.data){const canvas=$('historic-map'),map=drawHistoricMap(canvas,m.data,m.sites,{...m.options,large:true});canvas.onclick=e=>{const rect=canvas.getBoundingClientRect(),target=map.hitTarget((e.clientX-rect.left)*canvas.width/rect.width,(e.clientY-rect.top)*canvas.height/rect.height);if(target)go(target.id,target.focusId);};}
 document.querySelectorAll('[data-map-place]').forEach(b=>b.onclick=()=>go(b.dataset.mapPlace,b.dataset.mapFocus));
}
function territoryDialog(){
 dialog(`<p class="eyebrow">ENTRE LA SIERRA Y EL MAR</p><h2>Una historia.<br>Muchos paisajes.</h2><p>El cerro de Sagunto, la ciudad factoría y sus puertos conviven con la marjal, las dunas y el corredor del Palancia. Seis ámbitos comparten coordenadas y escala métrica.</p><canvas class="big-map" id="territory-map" width="1100" height="1000" aria-label="Mapa territorial de Sagunto, Puerto, Marjal dels Moros, Almardà–Almenara y Palancia"></canvas><div class="territory-choices"><button class="primary-button" data-go-region="sagunto">Sagunto · ${regionCounts.sagunto} lugares</button><button class="primary-button" data-go-region="puerto">Puerto · ${regionCounts.puerto} lugares</button><button class="primary-button" data-go-region="coast">Costa · ${regionCounts.coast} lugares</button><button class="primary-button" data-go-region="marjal">Marjal dels Moros</button><button class="primary-button" data-go-region="almarda">Almardà–Almenara</button><button class="primary-button" data-go-region="palancia">Palancia</button></div><p>Los paisajes incorporan puntos de observación cercanos y recorridos virtuales a tu ritmo. Los cambios de escena no calculan una ruta peatonal real.</p><button class="text-button" id="tour-all">Recorrer los ${catalog.length} lugares y paisajes</button>`);
 if(regional){const canvas=$('territory-map'),map=drawRegionalMap(canvas,regional,{large:true,focus:activeRegion,palette:getMapPalette()});canvas.onclick=e=>{const hit=map.hitTest(e.clientX,e.clientY);if(hit){closeDialog();changeRegion(({hill:'sagunto',port:'puerto'}[hit.id])||hit.id);}};}
 document.querySelectorAll('[data-go-region]').forEach(b=>b.onclick=()=>{closeDialog();changeRegion(b.dataset.goRegion);});$('tour-all').onclick=()=>{closeDialog();startTour('all');};
}
function aboutDialog(){dialog(`<p class="eyebrow">SAGUNTUM · ATLAS VIVO</p><h2>Del cerro<br>al Mediterráneo.</h2><p>${catalog.length} lugares y paisajes para explorar: ${regionCounts.sagunto} visitas en Sagunto, ${regionCounts.puerto} en el Puerto y ${catalog.length-regionCounts.sagunto-regionCounts.puerto} en la costa y sus paisajes. La numeración sigue ese orden y se conserva al buscar o filtrar.</p><div class="fact-banner"><p><strong>Geografía documentada, arquitectura interpretada.</strong><br>Relieve e imagen aérea del IGN, calles y plantas de OpenStreetMap, y volúmenes urbanos derivados de Catastro. Cada conjunto combina esas bases con documentación patrimonial.</p></div><h3>Plaza del Fórum, la ciudad bajo el jardín</h3><p>El parque arqueológico de Huertos, Ordóñez y Remedio enlaza los restos de un edificio público romano, la cloaca y las estructuras de épocas posteriores con rampas, jardines y lugares de estancia. La visita distingue las fábricas conservadas de la intervención contemporánea y reúne sus fuentes en cada parada.</p><h3>Vía del Pòrtic, una calle bajo la ciudad</h3><p>Veinte paradas enlazan la plaza con la calzada romana, los pórticos, la cloaca y las estructuras de distintas épocas. La visita actual explica el espacio musealizado bajo los edificios; Corte permite levantar su cobertura y la vista Histórica propone la fase altoimperial. Los alzados perdidos y el arco se distinguen como hipótesis. La cronología y cada parada incluyen referencias arqueológicas.</p><h3>Casa del Mestre Penya y Museo Arqueológico</h3><p>La visita conecta la pequeña plaza y el arco próximo a la Judería con las dos plantas del museo. La arquitectura medieval y la rehabilitación contemporánea se leen a través de los arcos, la estructura de madera, las salas y los espacios de la calle Dolors. Las piezas seleccionadas y la distribución expositiva se presentan con sus referencias y límites de representación.</p><h3>El Salvador, templo y Raval</h3><p>El recorrido enlaza la plaza con la portada, el campanario, la nave de arcos diafragma, el ábside y las capillas. Las cámaras interiores y la sección arquitectónica permiten estudiar su distribución. La visita distingue la cubierta actual del artesonado antiguo y relaciona las transformaciones del templo con su barrio, mediante fuentes específicas.</p><h3>La Sangre, ermita y plaza</h3><p>Dieciséis paradas relacionan la plaza, la portada, la nave, las capillas, el crucero y el presbiterio con la historia de la Cofradía. La sección arquitectónica abre la cubierta para observar el interior. Los planos publicados y la documentación de la restauración de 2024 guían la interpretación, con sus referencias y límites.</p><h3>Casa dels Berenguer y muro de Diana</h3><p>Una visita de dieciocho paradas enlaza la portada, los patios a distinta cota, las galerías, el aljibe y la fábrica antigua contigua. El muro tiene también su propio recorrido de cinco paradas. La sección didáctica permite observar el espacio abovedado; las lecturas de arquitectura, agua y conservación distinguen las evidencias de las propuestas históricas.</p><h3>El Calvario, la subida y el paisaje</h3><p>Las catorce estaciones y las dieciocho paradas patrimoniales enlazan el camino en zigzag, los casalicios del vía crucis y la ermita de la Soledad. Los encuadres próximos permiten observar la portada, las hornacinas cerámicas, las capillas laterales y la espadaña. La visita reúne historia, restauración, Semana Santa y memoria artística, con referencias y límites de interpretación.</p><h3>La judería, calles y memoria sefardí</h3><p>La visita enlaza el Portalet de la Sang con Sang Vella y las calles del barrio. El modelo conserva la trama cartografiada, distingue los diferentes accesos y acerca la cámara a la piedra, las fachadas y los desniveles. La historia de la aljama se acompaña de fuentes; las atribuciones de la sinagoga y del posible baño ritual se explican con sus límites documentales.</p><h3>Plaça Major, mercado y memoria</h3><p>La visita relaciona la Puerta del Almudín con los soportales, las fachadas y las calles del casco antiguo. Los puntos de observación permiten leer la arquitectura y conocer la historia del mercado, el grano y la vida municipal. La documentación distingue el portal conservado del almacén posterior de la calle Abril y explica los límites de su reconstrucción.</p><h3>Santa María, piedra y ciudad</h3><p>Dieciséis paradas enlazan las plazas y los accesos con naves, bóvedas, capillas y campanario. La sección abre las cubiertas para leer la organización del templo; cada elemento se acompaña de su base documental.</p><h3>El teatro, de la cávea a la escena</h3><p>Dieciséis paradas enlazan graderíos, accesos, orchestra y edificio escénico con su historia. La lectura por épocas distingue fábrica antigua, intervención contemporánea y formas interpretadas. Una sección didáctica retira cubierta y tablado actuales para observar el esquema del subsuelo escénico. Cada parada incorpora referencias y una nota sobre lo que representa el modelo.</p><h3>El castillo, recinto a recinto</h3><p>La visita recorre siete plazas y muestra el foro, las cisternas y las puertas. Recorrido, Cronología y Fuentes conectan los restos conservados con los estudios arqueológicos y documentos históricos. «Leer las épocas» distingue las estructuras identificadas; los muros de cronología mixta se mantienen diferenciados. La apariencia Atlas oscuro o Lectura clara se conserva para próximas visitas.</p><h3>De la maqueta al detalle</h3><p>«Vista cercana» prepara un encuadre del lugar. Los conjuntos industriales incorporan puntos de observación y cubiertas desmontables cuando el modelo lo permite. En los yacimientos puedes comparar Actual e Histórica, o levantar el suelo con Corte.</p><h3>Explorar a tu ritmo</h3><p>El selector Sagunto / Puerto / Costa / Paisajes cambia de ámbito. En Paisajes puedes elegir Marjal, Dunas o Palancia y recorrer sus puntos de observación. Desde «El territorio» puedes iniciar las 31 paradas. El avance es manual y no representa una ruta peatonal calculada.</p><h3>La costa a través del tiempo</h3><p>El pantalán compara el paseo actual y los restos marítimos con una restitución industrial de hacia 1984–1987. En el antiguo puerto, la vista histórica muestra una fase romana de los siglos I–II d.C. El fortín mantiene su estado restaurado. Las fases no reconstruyen la costa ni la ciudad completa de cada época.</p><h3>Tres paisajes vivos</h3><p>La Marjal dels Moros reúne lagunas, carrizales, saladares y observatorios. Almardà–Almenara enlaza las pasarelas de playa, las golas y la microrreserva. El Palancia conserva su cauce predominantemente seco, sus puentes y el mosaico del delta. La vegetación representa comunidades documentadas con distribución interpretativa.</p><h3>Una base para caminar en el futuro</h3><p>Las calles, los edificios y el relieve comparten coordenadas y escala. Las consultas de suelo y obstáculos sirven como base para una futura vista a pie. La navegación de esta edición es orbital, con encuadres bajos en las pasarelas, las dunas y la senda litoral del delta. No se calcula todavía un recorrido libre en primera persona.</p><button class="primary-button" id="about-sources">Fuentes y metodología</button>`);$('about-sources').onclick=sourcesDialog;}

function sourcesDialog(){
 const n=value=>(value||0).toLocaleString('es-ES'),labels={sagunto:'Sagunto',puerto:'Puerto',coast:'Costa',marjal:'Marjal',almarda:'Almardà–Almenara',palancia:'Palancia'};
 const rows=Object.entries(dataSummary).map(([id,d])=>`<tr><th>${labels[id]}</th><td>${n(d.mappedParts)}</td><td>${n(d.heightEstimates)}</td></tr>`).join('');
 dialog(`<p class="eyebrow">FUENTES Y METODOLOGÍA</p><h2>La geografía<br>detrás del atlas.</h2><p>Edición del <strong>20 de diciembre de 2026</strong>. La ortofoto verdadera ICV 2025 cubre el núcleo de Sagunto. El Atlas combina PNOA con recortes locales de la <a href="https://dadesobertes.gva.es/es/dataset/ortofoto-de-2025-de-la-provincia-de-valencia-en-rgbi-y-de-15-cm-de-resolucion" target="_blank" rel="noopener">ortofoto ICV 2025</a> (CC BY 4.0). La fecha de descarga no equivale a la fecha de vuelo ni certifica el estado actual de cada edificio.</p><h3>Relieve y ortofotografía</h3><p>El servicio del IGN deriva del MDT05, con una malla de origen de 5 m. Las seis escenas mantienen la escala vertical real; las mallas de visualización concentran más detalle en los ámbitos de interés. Los nuevos paisajes usan muestras a intervalos de 5 m. Bordillos, peldaños y transiciones junto a construcciones son interpretaciones para integrar la maqueta.</p><p>Las ortofotos PNOA se sirven con hasta 4.096 píxeles en el lado mayor. Su fecha de vuelo no se ha verificado. El recorte elíptico de cada base es un recurso expositivo. Las dunas conservan el relieve de origen; no se aumenta artificialmente su altura.</p><h3>Calles y edificios</h3><p>Los 53.434 cuerpos edificados del modelo incluyen anexos y volúmenes de distintas alturas en una misma parcela. En 925 se ha ajustado el perfil de cubierta con datos de elevación del IGN y del <a href="https://dadesobertes.gva.es/es/dataset/modelo-digital-de-superficies-normalizado-de-edificaciones-mdsne-de-lidar-de-1-metro-de-re-2015" target="_blank" rel="noopener">ICV, MDSnE 2015</a> (CC BY 4.0).</p><p>El <a href="https://aytosagunto.es/media/u1ip2u2f/03-97_catalogo_proteccion_patrimonio_puerto_sagunto_2-de-9_opt.pdf#page=109" target="_blank" rel="noopener">catálogo municipal del Puerto</a> guía los alzados de Ciudad Dormida. En el carrer de la Gola, la ortofoto marca los nueve patios. En Cavallers y José Lerma, la piedra sigue la <a href="https://aytosagunto.es/es/actualidad/2025-11-26-finalizan-las-obras-en-las-calles-caballeros-jose-lerma-y-gilet/" target="_blank" rel="noopener">reforma de 2025</a>. La planta y los usos catastrales ayudan a distinguir las viviendas de los comercios. Las persianas, los acabados, los vehículos y muchas posiciones de puertas y ventanas son interpretaciones.</p><h3>Edificios de contexto en todo el atlas</h3><p>Las seis escenas incorporan cuerpos edificados derivados de INSPIRE de la Dirección General del Catastro, complementados con OpenStreetMap. Se utilizan los municipios necesarios para cada recorte: Sagunto, Canet d’en Berenguer, Puçol y Almenara. Los cuerpos conservan cambios de plantas y patios, con simplificación ligera del contorno.</p><table class="evidence-table"><thead><tr><th>Ámbito</th><th>Cuerpos en los datos</th><th>Con estimación IGN</th></tr></thead><tbody>${rows}</tbody></table><p>Los recortes se solapan y sus cifras no deben sumarse como un inventario de edificios únicos. La escena representa los cuerpos situados dentro de su base, retirando los que duplican monumentos detallados. Las plantas de un mismo edificio pueden generar varios cuerpos.</p><p>Las alturas priorizan valores explícitos, después estimaciones del MDSnE de 2,5 m de la primera cobertura PNOA-LiDAR, número de plantas y, finalmente, alturas interpretadas. Las estimaciones pueden diferir de construcciones posteriores. Los tonos de las cubiertas se muestrean en PNOA; sus faldones y los huecos de las fachadas de contexto son aproximados. Los monumentos conservan sus modelos específicos.</p><h3>Casa del Mestre Penya y Museo Arqueológico</h3><p>La memoria de los arquitectos y las plantas del proyecto de conservación de 2025 permiten distinguir el cuerpo principal y la franja de Dolors dentro de la parcela del museo. La visita separa arquitectura documentada, usos históricos propuestos e interpretación expositiva. Vitrinas, piezas y posiciones son aproximaciones; las reparaciones anunciadas en 2026 no se presentan como ejecutadas. El arco ante el museo se comparte con la visita de la Judería y se distingue del Portalet de la Sang.</p><h3>Iglesia del Salvador y plaza</h3><p>La planta cartográfica se contrasta con la descripción patrimonial oficial, la publicación de las excavaciones de 1992 y referencias visuales del templo. Se diferencia la cubierta actual del artesonado medieval disperso. La sección estudia la arquitectura del edificio; las noticias del subsuelo se explican en el cuaderno sin convertirlas en una excavación visible actual. Las alturas y los detalles interiores sin medición son interpretativos.</p><h3>Ermita de la Sangre y entorno</h3><p>La planta catastral se contrasta con el levantamiento de plantas, alzados y secciones publicado en 2001, las fotografías de la Cofradía y el estudio de la intervención de 2024. El interior incorpora los acabados grises y la nueva clave documentados en esa restauración. Las molduras, la imaginería y las dimensiones menores se simplifican: la escena no es una digitalización fotogramétrica. La plaza y los encuentros del pavimento se adaptan a la malla final del terreno.</p><h3>Casa dels Berenguer y muro de Diana</h3><p>Las huellas de Catastro y OpenStreetMap se contrastan con documentación turística municipal, fotografías institucionales, los planos publicados del acondicionamiento de la plaza y estudios arqueológicos. Las proporciones interiores, los detalles menores y la sección del aljibe son interpretativos. La identificación del depósito como micvé y la atribución del muro a un templo se presentan como propuestas, con sus referencias. El anexo occidental sigue la intervención documentada en 2025; los trámites de 2026 no acreditan por sí solos una obra terminada.</p><h3>Calvario y ermita de la Soledad</h3><p>El recorrido, los muros y la planta cartografiada se combinan con descripciones de Turismo Sagunto, documentación de la Cofradía y el inventario de Campaners. Los alzados se interpretan a partir de fotografías; los detalles cerámicos y la distribución vegetal no constituyen un levantamiento. La cronología diferencia el trazado decimonónico, las atribuciones de la ermita y sus restauraciones.</p><h3>Judería y Portalet de la Sang</h3><p>La documentación municipal, la Red de Juderías y los estudios históricos permiten relacionar el portal conservado con el trazado de Sang Vella y las calles del barrio. Las huellas de los edificios proceden de Catastro y OpenStreetMap; alturas, alzados y acabados sin levantamiento son aproximaciones. La visita diferencia los accesos conservados, las transformaciones posteriores y las localizaciones históricas propuestas.</p><h3>Plaça Major y el entorno de Santa María</h3><p>Las fichas del Plan Especial de Protección, estudios históricos y fotografías institucionales permiten diferenciar las fachadas y localizar la Puerta del Almudín en el número 17. Las plantas del caserío proceden de Catastro y OpenStreetMap; las alturas urbanas siguen siendo estimaciones. Las notas de cada parada separan la fábrica visible, la memoria de usos desaparecidos y los detalles interpretados.</p><h3>Paisajes · lugares 27–29</h3><p>La Marjal dels Moros combina los polígonos húmedos, caminos y observatorios cartografiados con las comunidades vegetales descritas por CEACV y Generalitat. La gran zona estacional no se rellena como laguna permanente. Almardà–Almenara utiliza las pasarelas OSM, envolventes vegetales interpretadas sobre PNOA y el límite publicado de la microrreserva. Las obras de regeneración de 2026 están documentadas en la ficha, pero no se atribuye su perfil final a una ortofoto de vuelo no verificado.</p><p>El Palancia se representa como cauce mediterráneo predominantemente seco. Se conservan sus ejes, puentes y brazos del delta; sólo se añade agua en superficies delimitadas. La vegetación representa comunidades y no un inventario de ejemplares. Los puntos bajos son encuadres orbitales; el recorrido virtual no acredita transitabilidad física, accesos abiertos ni un itinerario señalizado vigente.</p><h3>Agua y ambiente</h3><p>El mar y las lagunas principales incorporan reflejos y ondulación suave. Los niveles de las lagunas son estimaciones visuales a partir del borde del relieve, sin información hidrológica en directo. El fondo rebajado bajo las superficies de agua es expositivo y no una batimetría. Se respetan los huecos de islas y las zonas secas. La animación respeta la preferencia de movimiento reducido del navegador.</p><h3>Nave de Talleres Generales</h3><p>La planta cartográfica y la ortofoto se contrastan con la descripción del BOE, fotografías institucionales del interior y estudios de patrimonio industrial. Se conservan las cuatro naves comunicadas, las dos centrales más altas, las cubiertas y sus lucernarios longitudinales. La apertura de las cubiertas es un recurso de lectura. La posición exacta de cada cercha, las alturas no medidas y los detalles de los oficios son interpretativos; no se reconstruye como conservada la maquinaria desaparecida ni se acredita apertura física actual con la visita digital.</p><h3>Nave de Efectos y Repuestos · Museo Industrial</h3><p>La nave de 1927 se interpreta a partir de la ficha de la Fundació, fotografías de la rehabilitación, el porfolio de espacios y la documentación municipal de apertura en octubre de 2026. La huella cartográfica actual difiere de las dimensiones nominales publicadas; ambas se identifican. El eje ferroviario bajo vidrio, los andenes y las galerías explican el almacén, mientras las paradas relacionan el edificio con las colecciones y la memoria obrera. Alturas no levantadas, escaleras y soportes expositivos son aproximaciones. La sección retira cubiertas y forjados superiores como recurso de lectura, sin describir una transformación física del edificio.</p><h3>Antiguo Economato · la cooperativa y sus plantas</h3><p>La configuración posterior a la reforma de 1954 se contrasta con la documentación de la Universitat de València, las fotografías históricas de CONTRAST y las imágenes municipales del interior de enero de 2026. Se representan los tres cuerpos, los dos pórticos, los pilares octogonales, la galería transversal y las dos plantas sobre rasante. La sección retira las cubiertas y los techos superiores, conservando el forjado intermedio. Los detalles sin medición y el mobiliario comercial son interpretativos. El semisótano se explica desde el exterior; las propuestas del futuro CEAM se distinguen de la fábrica histórica. Los edificios y la avenida del entorno mantienen la cartografía contemporánea.</p><h3>Barrio Obrero · manzanas y viviendas tipo</h3><p>Las siete manzanas del catálogo municipal se contrastan con las huellas actuales de Catastro y la ortofotografía. Las plantas y secciones históricas permiten estudiar una vivienda baja y un extremo de dos alturas. Sus interiores representan tipologías documentadas: los usos propuestos de las habitaciones, el mobiliario y las alturas sin cota son interpretativos. Los planos distinguen las casas de referencia del conjunto del barrio. Las sustituciones, ampliaciones y cambios de los espacios delanteros forman parte de su evolución urbana.</p><h3>Antiguo Sanatorio · edificio, jardines y planta histórica</h3><p>Las huellas de Catastro, la ortofotografía y las fotografías de archivo orientan el edificio en T, sus accesos, pabellones, chalets y jardines. Un plano histórico permite interpretar el fragmento central de la planta baja, con vestíbulo, escalera, capilla y sacristía. Esa lectura histórica se identifica dentro del Centro Cívico actual, cuyo interior ha sido remodelado. Las cotas sin levantamiento, materiales, mobiliario y distribución de la vegetación son aproximaciones documentadas; los elementos desaparecidos no se incorporan a la imagen exterior actual.</p><h3>Patrimonio industrial · lugares 14–22</h3><p>Se contrastan BOE, catálogo municipal, Fundació Port de Sagunt, estudios universitarios, Catastro y ortofotos. Cada ficha indica el respaldo de las formas y las estimaciones. Las rehabilitaciones se describen con la última noticia oficial contrastada. No se representan como conservadas las instalaciones desaparecidas del horno.</p><h3>Costa · lugares 23–26</h3><p>El pantalán compara el paseo y los restos marítimos con una restitución industrial hacia 1984–1987, contrastada con Valenciaport y FHECOR/ACHE. El Grau Vell combina levantamientos UPV y documentación municipal. El antiguo puerto incorpora publicaciones arqueológicas y la consolidación de 2025. El mar, la ciudad y el terreno de contexto mantienen la cartografía contemporánea al cambiar de época.</p><h3>Vía del Pòrtic · calzada y museo bajo la ciudad</h3><p>Las memorias de excavación de ARSE, los estudios de arquitectura doméstica en Pyrenae y las plantas publicadas guían la calzada, los pórticos, la cloaca y la secuencia de ocupación. Las huellas de los dos edificios actuales proceden de Catastro; la museografía se interpreta mediante documentación del proyecto y de las mejoras de accesibilidad de 2022. Las cotas del subsuelo, la posición de cada losa y los alzados perdidos no son un levantamiento. La vista histórica representa una propuesta del siglo II; el arco y la envolvente monumental hipotéticos pueden ocultarse. El proyecto de espacio inmersivo anunciado en 2026 se describe como proyecto, sin representarlo como construido.</p><h3>Arqueología · lugares 9–13</h3><p>Las publicaciones de excavación y la documentación patrimonial distinguen restos, restituciones e hipótesis. Los cortes desplazan el contexto actual; sus bandas de suelo son expositivas y no estratigrafías medidas. Los hipogeos se localizan en su ámbito de visita, con cámaras interpretativas.</p><p>Este atlas es una reproducción interpretativa, no una fotogrametría ni un levantamiento arquitectónico. Los volúmenes derivados de Catastro forman una obra transformada y no constituyen cartografía catastral oficial.</p><div class="sources-list"><a href="https://www.ign.es/web/ign/portal/ide-area-nodo-ide-ign" target="_blank" rel="noopener noreferrer">IGN / CNIG<small>Relieve y servicios oficiales</small></a><a href="https://datos.gob.es/es/catalogo/e00125901-spaignmds-normalizado" target="_blank" rel="noopener noreferrer">MDS normalizado<small>Altura sobre el terreno · PNOA-LiDAR</small></a><a href="https://pnoa.ign.es/" target="_blank" rel="noopener noreferrer">PNOA<small>Ortofotografía aérea</small></a><a href="https://www.catastro.hacienda.gob.es/webinspire/" target="_blank" rel="noopener noreferrer">Dirección General del Catastro<small>Edificios INSPIRE</small></a><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap<small>Cartografía colaborativa · ODbL</small></a>${catalog.map(c=>`<a href="${c.sources[0]}" target="_blank" rel="noopener noreferrer">${c.name}<small>${c.landscape?'Documentación del paisaje':'Referencia patrimonial'}</small></a>`).join('')}</div><p>Obra derivada de IGN / PNOA, <a href="https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>. Edificación derivada de DGC bajo su <a href="https://www.catastro.hacienda.gob.es/webinspire/documentos/Licencia.pdf" target="_blank" rel="noopener noreferrer">licencia INSPIRE</a>. © OpenStreetMap contributors. Three.js · MIT. Texturas arquitectónicas originales del atlas.</p>`);
}
function helpDialog(){dialog(`<p class="eyebrow">GUÍA DE EXPLORACIÓN</p><h2>Acércate a la historia.</h2><div class="control-grid"><div><h3>Elegir</h3><p>Abre «Lugares», filtra o busca un nombre. También puedes pulsar una etiqueta de la maqueta.</p></div><div><h3>Orbitar y mirar</h3><p>Arrastra con el botón izquierdo para rodear el punto de interés. En «Mirar», junto al zoom, elige «Mirar desde aquí» para girar la vista desde una posición fija. J y L giran la mirada a izquierda y derecha. I y K miran arriba y abajo. U y O inclinan el horizonte y 0 lo nivela. Da un toque para ajustar el encuadre o mantén la tecla para seguir girando. En una pantalla táctil, arrastra con un dedo para orbitar.</p></div><div><h3>Acercarte</h3><p>Rueda del ratón, pellizco con dos dedos o botones + y −. «Vista cercana» prepara un encuadre del edificio.</p></div><div><h3>Desplazarte</h3><p>Usa las flechas o W, A, S y D para desplazarte por el terreno según la dirección de la cámara. E eleva la vista y Q la baja. Mantén pulsada una tecla para continuar. También puedes arrastrar con el botón derecho o con dos dedos.</p></div></div><h3>Descubrir más</h3><p>La Vía del Pòrtic ofrece veinte paradas entre la plaza y el yacimiento. Las vistas del interior conservan la cubierta actual; Corte permite levantar los edificios y descubrir la cloaca. Histórica propone la calle del siglo II y permite mostrar u ocultar alzados hipotéticos. El plano distingue el espacio arqueológico de la ciudad actual. En la Casa del Mestre Penya, las paradas enlazan las dos plantas del Museo Arqueológico con la plaza y los accesos de la Judería. El plano sitúa los temas del recorrido y «Abrir sección» permite estudiar la organización del edificio. En la Casa dels Berenguer, «Abrir sección» despeja las cubiertas y el aljibe. Las paradas del agua abren la sección automáticamente; al cerrarla se vuelve al conjunto. El Salvador ofrece cámaras de la nave, la cabecera y las capillas, junto con una sección arquitectónica opcional. La ermita de la Sangre incorpora una sección arquitectónica y encuadres interiores para leer la nave, las capillas y el presbiterio. El muro de Diana tiene un recorrido enlazado y una comparación de la fábrica actual con su lectura antigua. En «Capas» puedes elegir edificios, monumentos, vegetación y ortofoto. Pulsa «Ocultar interfaz» o H para ver la escena sin paneles. Para volver, pulsa el botón de la esquina, H o Escape. En los lugares arqueológicos, compara Actual e Histórica; Corte levanta el suelo con un deslizador. «Hipótesis» controla las partes restituidas que no se conservan. La necrópolis y los hipogeos tienen un selector de ámbito. Los conjuntos industriales ofrecen puntos de observación dentro de sus recintos. Begoña incorpora veinte paradas: la fachada y el campanario, las tres naves, el coro y la Alameda. «Abrir sección» descubre la organización del templo; los puntos interiores conservan la cubierta en su vista habitual. El Economato añade veinte paradas por sus pórticos, naves, plantas y entorno. Su plano permite leer la planta principal y el primer piso; «Abrir sección» retira las cubiertas superiores y conserva el suelo entre ambas plantas. Las seis vistas interiores permiten observar la organización y los soportes a una altura próxima a la mirada. El Barrio Obrero incorpora veinte paradas por sus siete manzanas, viviendas y calles. El plano se acerca a la casa y planta de cada parada interior. Desde la vista general, «Abrir sección» lleva a la vivienda baja de referencia; las cubiertas de los ejemplos históricos pueden abrirse para estudiar su distribución. El Antiguo Sanatorio incorpora una visita al edificio, sus pabellones y jardines. La sección abre el fragmento central documentado de la planta baja histórica, con plano y paradas interiores. Cambia Sagunto / Puerto / Costa / Paisajes para explorar cada ámbito. En los paisajes, los botones numerados acercan la cámara a observatorios, accesos de playa, puentes y delta. «El territorio» reúne las ${catalog.length} visitas, sin avance automático.</p><p><strong>Teclas:</strong> Home vuelve al inicio del atlas; + / − cambian el zoom; Escape cierra el panel activo. En Costa, Actual e Histórica comparan fases del monumento. «Leer restos bajo el agua» retira la lámina marina para observar los bloques; «Sección del almacén» abre la restitución romana.</p>`);}
function monumentDialog(){const c=byId[selected];if(!c)return;if(guidedVisit()){guidedVisit().guide?.showSources();$('editorial').scrollTop=0;return;}if(c.landscape){dialog(landscapeEvidence(c));return;}if(c.coastal){dialog(coastEvidence(c));return;}if(c.industrial){dialog(industrialEvidence(c));return;}if(c.archaeological){dialog(evidenceContent(c));return;}dialog(`<p class="eyebrow">${c.era}</p><h2>${c.name}</h2><p>${c.history}</p><div class="fact-banner"><p>${c.look}</p></div><h3>En esta maqueta</h3><ul>${c.features.map(f=>`<li>${f}</li>`).join('')}</ul><p class="model-note">Modelo arquitectónico interpretativo. La posición y la planta se apoyan en cartografía; los detalles sin medición se han estimado.</p><div class="sources-list">${c.sources.map((url,i)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${i?'Referencia complementaria':'Historia y documentación'}<small>${new URL(url).hostname}</small></a>`).join('')}</div>`);}

function selectArchaeologyFocus(id){const v=guidedVisit();if(v?.data?.sectorOverviews?.[id]){selectVisitStop(selected,v.data.sectorOverviews[id]);return;}mapFocus=id;excavation?.setFocus(id);closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');archaeologyPanel();fly(selected);refreshMap();}
function archaeologyPanel(){renderArchaeologyPanel({entry:byId[selected],controller:excavation,ready,onFocus:selectArchaeologyFocus,presentationMode:visitPresentationMode(guidedVisit())});}
function archaeologyMode(mode){
 if(!excavation)return;
 if(archaeologicalVisitIds.has(selected)&&mode==='historical'){const v=guidedVisit(),scope=excavation.state.focusId;selectVisitStop(selected,v?.data?.historicalStops?.[scope]||selected+'-historica');return;}
 if(archaeologicalVisitIds.has(selected)&&mode==='current'){const v=guidedVisit(),focus=v?.model?.focuses?.[visitStates[selected].stopId];if(focus?.requiresSection||['cut','historical'].includes(focus?.recommendedMode)){selectVisitStop(selected,v?.data?.sectorOverviews?.[excavation.state.focusId]||null);return;}}
 excavation.setMode(mode);closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');
 if(archaeologicalVisitIds.has(selected)){visitStates[selected].sectionOpen=mode==='cut';castlePanel();}
 if(selected==='diana'&&mode==='historical')selectVisitStop('diana','diana-conjunto');
 archaeologyPanel();fly(selected);refreshMap();updateStatus();
}
function buildPlaceUI(){
 $('hotspots').innerHTML=catalog.map(c=>`<button class="hotspot" id="spot-${c.id}" aria-label="Visita ${c.number} · Explorar ${escapeHtml(c.name)}" style="display:none"><span class="spot-dot">${c.number}</span><span>${c.short}</span></button>`).join('');catalog.forEach(c=>$(`spot-${c.id}`).onclick=()=>focus(c.id));
 document.querySelector('.tour-progress').innerHTML=tourOrder.map(()=>'<i></i>').join('');renderCatalog();
 for(const id of guidedIds)for(const [index,stop] of (guidedVisit(id)?.data?.stops||[]).entries()){
  const button=document.createElement('button');button.className='hotspot castle-hotspot '+id+'-hotspot';button.id=id+'-marker-'+stop.id;button.setAttribute('data-'+id+'-marker',stop.id);button.style.display='none';button.setAttribute('aria-label','Explorar '+stop.title);button.title=stop.title;
  button.innerHTML='<span class="spot-dot">'+(index+1)+'</span><span>'+escapeHtml(stop.title)+'</span>';button.onclick=()=>selectVisitStop(id,stop.id);$('hotspots').appendChild(button);
 }
}

function castleFrame(w=innerWidth,h=innerHeight){
 const collapsed=editorialVisibility?.collapsed;
 const frame=editorialSceneFrame(w,h,{collapsed,place:selected});
 // Keep the skyline in the open space between the lighting controls and
 // the guide. Individual stops keep their documented camera and framing.
 if(!collapsed&&w<=540&&h>w&&
   ((selected==='santa-maria'&&!churchStopId)||(selected==='theatre'&&!theatreStopId))){
  frame.offsetY-=30;
  frame.offsetX+=20;
  if(selected==='santa-maria')frame.height=Math.max(80,h*.5-168);
 }
 return frame;
}
// The regional buttons always frame the entire territory. Opening a named
// landscape shows its characteristic meeting of land, water and buildings.
const scenicOutlook={
 'rio-palancia':[[3478,-1232,49],[3526,-1109,4.9],55],
 'dunas-almarda':[[10436,-3813,31],[10402,-3929,1.5],51],
 'marjal-moros':[[5495,5916,20.5],[5465,5940,1.9],51]
};
function scenicPreset(name,near){
 const [eye,aim,angle]=scenicOutlook[name];
 const point=([u,v,level])=>{
  const {x,z}=project(...sectorToAtlas(u,v));
  const y=cameraFloor(x,z);
  return new THREE.Vector3(x,(Number.isFinite(y)?y:0)+level,z);
 };
 const target=point(aim),position=point(eye);
 if(near)position.lerp(target,.42);
 return {target,position,fov:angle+(innerWidth<innerHeight?9:0)};
}
function preset(name,near=false){

 if(name==='castle'&&castleStopId===REFECTORIO_STOP&&refectorioDetail){
  const frame=castleFrame(),view=refectorioMarkView(THREE,refectorioMark(monuments?.castle),frame.width/Math.max(1,frame.height));
  if(view)return {target:view.target,position:view.eye,fov:view.fov,minDistance:view.minDistance};
 }
 if(name==='overview'&&isLandscape(activeRegion)){const sh=landscapeConfig[activeRegion].shape,t=new THREE.Vector3(sh.cx,5,sh.cz),r=Math.max(sh.rx,sh.rz),factor=mobile()?1.85:1.0,off=new THREE.Vector3(r*.75,r*1.45,r*1.2).multiplyScalar(factor);return{target:t,position:t.clone().add(off)};}
 if(name==='overview'&&activeRegion==='coast'){const t=new THREE.Vector3(5250,0,4140),off=new THREE.Vector3(mobile()?2250:1850,mobile()?5300:3500,mobile()?3800:3200);return{target:t,position:t.clone().add(off)};}
 if(name==='overview'&&activeRegion==='puerto'){const t=new THREE.Vector3(4800,20,2250),d=new THREE.Vector3(mobile()?1150:1150,mobile()?1950:1300,mobile()?1700:1550);return{target:t,position:t.clone().add(d)};}
 if(name==='overview')return{target:new THREE.Vector3(-20,75,150),position:new THREE.Vector3(mobile()?920:850,mobile()?1350:1010,mobile()?-1350:-1250)};
 if(name==='forum'){const t=points.forum.clone();return{target:t,position:t.clone().add(new THREE.Vector3(-210,240,-300))};}
 if(guidedIds.includes(name)){
  const v=guidedVisit(name),visit=v.model,part=visit?.getFocus?.(v.stopId||v.overviewId,pantalanIds.has(name)?coastModes[name]||'current':excavation?.state.selected===name?excavation.state.mode:'current')||visit?.focuses?.[v.stopId||v.overviewId||(name==='juderia'?'juderia-conjunto':name==='calvario'?'calvario-conjunto':'')],bounds=part?.bounds||visit?.bounds,isTheatre=name==='theatre',isChurch=name==='santa-maria',isPlaza=name==='plaza-mayor',isJuderia=name==='juderia',isCalvario=name==='calvario';
  const target=(near&&part?.closeTarget||part?.target)?.clone()||points[name]?.clone()||new THREE.Vector3(...(isTheatre?[0,94,235]:isChurch?[-94,85,-4]:isPlaza?[-54,55,-48]:isJuderia?[-45,72,89]:isCalvario?[-250,95,95]:[-110,143,345]));
  const off=new THREE.Vector3(...(near?(part?.closeOffset||part?.offset||(isTheatre?[58,55,-75]:isChurch?[-56,45,-65]:isPlaza?[15,16,-27]:isJuderia?[24,26,-32]:isCalvario?[32,24,-48]:[220,260,-330])):part?.offset||(isTheatre?[110,140,-175]:isChurch?[-110,135,-150]:isPlaza?[60,72,-80]:isJuderia?[92,115,-112]:isCalvario?[85,95,-135]:[350,420,-530])));
  if(part?.axialView){
   const {eye,aim,angle}=part.axialView[near?'near':'wide'];
   return {position:eye.clone(),target:aim.clone(),fov:angle+(innerWidth<innerHeight?10:0)};
  }
  // The regional composition includes the whole plaza. On a narrow touch
  // display the temple and its bell tower are the subject of the first view.
  const temple=isChurch&&(!v.stopId||v.stopId==='santa-maria-conjunto')&&renderer?.atlasProfile.mobile&&
   sacred?.sites?.[name]?.userData.layout;
  if(temple)target.copy(temple.localWorld(-1,20,-3));
  let fov=part?.fov||38;
  if(isChurch&&part?.interiorView){
   // Open up the aisle and the vault on portrait screens without moving the visitor.
   const t=Math.max(0,Math.min(1,(innerHeight/innerWidth-.625)/(844/390-.625)));
   fov+=t*(part.id==='santa-maria-capillas'?19:16);
  }
  if((selected==='glorieta'||selected==='ayuntamiento'||northVisits.has(selected)||part?.id==='plaza-carrer-major')&&part?.fitBounds===false){
   // The guide and navigation occupy part of the canvas. Preserve the authored
   // pedestrian viewpoint while the visible part of the image gets its intended angle.
   const frame=castleFrame(),rural=northVisits.has(selected);
   const wide=rural&&(v.stopId||v.overviewId)!=='torre'&&!editorialVisibility?.collapsed;
   const ratio=Math.min(1,frame.width/innerHeight/(wide?1.22:1),frame.height/innerHeight);
   const tangent=Math.tan(THREE.MathUtils.degToRad(fov/2))/ratio;
   if(rural)off.multiplyScalar(Math.max(1,tangent/Math.tan(THREE.MathUtils.degToRad(46))));
   fov=Math.min(92,THREE.MathUtils.radToDeg(2*Math.atan(tangent)));
  }
  if(bounds&&!near&&part?.fitBounds!==false){
   if(!part&&!temple)bounds.getCenter(target);
   const dir=off.clone().normalize(),right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),dir).normalize(),up=new THREE.Vector3().crossVectors(dir,right).normalize(),tan=Math.tan(THREE.MathUtils.degToRad(fov/2));
   const frame=castleFrame(),tx=tan*(frame.width/innerHeight)*.91,ty=tan*(frame.height/innerHeight)*.90;let distance=Math.max(1,part?.minDistance??20);
   const fitPoint=p=>{const rel=p.clone().sub(target);distance=Math.max(distance,rel.dot(dir)+Math.max(Math.abs(rel.dot(right))/tx,Math.abs(rel.dot(up))/ty));};
   if(temple){
    for(const {x,z} of temple.worldOutline){
     fitPoint(new THREE.Vector3(x,temple.base-3,z));
     fitPoint(new THREE.Vector3(x,temple.base+25,z));
    }
    for(const coordinate of landmarks[name].towerFootprint){
     const {x,z}=project(...coordinate);
     fitPoint(new THREE.Vector3(x,visit.qa.tower.top,z));
    }
   }else if(part?.framePoints)part.framePoints.forEach(fitPoint);
   else for(const x of[bounds.min.x,bounds.max.x])for(const y of[bounds.min.y,bounds.max.y])for(const z of[bounds.min.z,bounds.max.z])fitPoint(new THREE.Vector3(x,y,z));
   return{target,position:target.clone().addScaledVector(dir,distance*1.08),fov};
  }
  // Interior and narrow-street observations stay at their documented free-space camera.
  if(part?.fitBounds!==false&&!(near&&part?.closeScale===false))off.multiplyScalar(Math.max(1,(near?.9:1.25)/(innerWidth/innerHeight)));return{target,position:target.clone().add(off),fov};
 }
 if(byId[name]?.scene){
  const record=byId[name],stop=record.observationPoints.find(s=>s.id===landscapeFocus);
  const p=project(...(stop?.coordinate||record.coordinate));
  const y=(regionTerrain(activeRegion)?.meshHeightAt(p.x,p.z)||0)+(stop?.eyeHeight??2);
  const target=new THREE.Vector3(p.x,y,p.z),offset=new THREE.Vector3(...(stop?.offset||record.angle));
  return {target,position:target.clone().addScaledVector(offset,near?.6:1)};
 }
 const c=byId[name],arch=c?.archaeological?excavation?.state:null,part=c?.landscape&&landscapeFocus?landscapeSite()?.focuses?.[landscapeFocus]:c?.coastal&&coastFocus?coastHeritage?.sites[name]?.focuses?.[coastFocus]:c?.industrial&&portFocus?portHeritage?.sites[name]?.focuses?.[portFocus]:null,t=(part?.point||arch?.focus?.point||points[name])?.clone()||new THREE.Vector3(),v=part?{offset:part.offset||views[name]?.offset,closeOffset:part.closeOffset||part.offset}:arch?.focus?.views||views[name],a=near?(v?.closeOffset||c.angle.map(n=>n*.6)):(v?.offset||c.angle),off=new THREE.Vector3(...a);
 if(c?.landscape&&!part&&scenicOutlook[name])return scenicPreset(name,near);
 if(c?.landscape&&!part&&!near)return preset('overview');
 if(part?.position){const position=part.position.isVector3?part.position.clone():new THREE.Vector3(...part.position),target=part.target?(part.target.isVector3?part.target.clone():new THREE.Vector3(...part.target)):t;return{target,position};}
 if(arch?.mode==='current'&&['portic','domus'].includes(name)){t.y=rawHeight(t.x,t.z)+9;if(near)off.multiplyScalar(1.75);}
 // Clear the cadastral host roof just outside the Domus section window.
 if(name==='domus'&&arch?.mode==='cut'&&!near)off.y=Math.max(off.y,55);
 const bounds=part?(part.bounds||null):arch?excavation.bounds():c?.coastal?coastHeritage?.visibleBounds(name):modelBounds[name];
 if(!near&&bounds){
   const box=bounds;box.getCenter(t);const dir=off.clone().normalize(),right=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),dir).normalize(),up=new THREE.Vector3().crossVectors(dir,right).normalize();
   const tan=Math.tan(THREE.MathUtils.degToRad(19)),tx=tan*(innerWidth/innerHeight)*(mobile()?.90:Math.max(.58,(innerWidth-430)/innerWidth)),ty=tan*(mobile()?((c.archaeological||c.coastal||c.landscape)?.32:.50):.74);let distance=20;
   for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){const rel=new THREE.Vector3(x,y,z).sub(t);distance=Math.max(distance,rel.dot(dir)+Math.max(Math.abs(rel.dot(right))/tx,Math.abs(rel.dot(up))/ty));}
   return{target:t,position:t.clone().addScaledVector(dir,distance*1.08)};
 }
 off.multiplyScalar(Math.max(1,(near?.75:1.0)/(innerWidth/innerHeight)));
 return{target:t,position:t.clone().add(off)};
}
function setShadowFraming(){if(!sun||!controls)return;let span=isLandscape(activeRegion)?(landscapeFocus?Math.min(850,Math.max(90,camera.position.distanceTo(controls.target))):Math.max(landscapeConfig[activeRegion].shape.rx,landscapeConfig[activeRegion].shape.rz)):selected==='overview'?(activeRegion==='coast'?2900:activeRegion==='puerto'?1950:1200):selected==='castle'?(castleStopId?Math.max(110,Math.min(520,camera.position.distanceTo(controls.target)*.65)):850):['juderia','calvario'].includes(selected)?((selected==='calvario'?calvarioStopId:juderiaStopId)?Math.max(35,Math.min(210,camera.position.distanceTo(controls.target)*.8)):250):Math.max(90,(byId[selected]?.radius||70)*2.5);if(pantalanIds.has(selected)){const v=guidedVisit();span=v?.stopId&&v.stopId!==v.overviewId?Math.max(28,Math.min(240,camera.position.distanceTo(controls.target)*.85)):(selected==='pantalan-maritimo'?820:430);}if(selected==='grau-vell'){const v=guidedVisit();span=v?.stopId&&v.stopId!==v.overviewId?Math.max(18,Math.min(150,camera.position.distanceTo(controls.target)*.9)):190;}if(selected==='overview'){
  const distance=camera.position.distanceTo(controls.target);
  span=Math.min(span,Math.max(46,distance*1.35));
 }
 // Keep a street-sized shadow map when walking out of a wide visit.
 // Coarse texels at the size of an entire district produced diagonal bands
 // across doors and walls, even when the camera was a few metres away.
 span=Math.min(span,Math.max(34,camera.position.distanceTo(controls.target)*1.45));
 sun.shadow.normalBias=span<75?.021:span<160?.056:.22;
 sun.shadow.bias=span<160?-.000014:-.00008;
 sun.target.position.copy(controls.target);sun.position.copy(controls.target).add(new THREE.Vector3(...atlasLights[lightMode].direction));Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:Math.max(4000,span*3)});sun.shadow.camera.updateProjectionMatrix();renderer.shadowMap.needsUpdate=true;}
function activeTravelBounds(){
 const b=landscapeConfig[activeRegion]?.bounds;
 if(b)return [b.minX,b.minZ,b.maxX,b.maxZ];
 if(activeRegion==='coast')return [2750,2350,7900,6100];
 if(activeRegion==='puerto')return [3550,500,7150,4000];
 return [-1470,-1425,1570,1100];
}
function cameraFloor(x,z){
 const ground=regionGround(activeRegion);
 if(!ground||!regionInside(activeRegion)(x,z))return -Infinity;
 const surface=regionTerrain(activeRegion);
 let y=(isLandscape(activeRegion)||guidedVisit())&&surface?surface.meshHeightAt(x,z):ground.groundHeight(x,z);
 if(activeRegion==='sagunto'){
  y=Math.max(y,saguntoBridges?.heightAt(x,z)??-Infinity);
  y=excavation?.groundAt(x,z,y)??y;
  y=archaeology?.forumGround?.surfaceHeight(x,z,y)??y;
  if(sacred?.group.visible&&sacred.sites.calvario?.visible)y=calvarioVisit()?.piso?.at(x,z)??y;
 }
 if(activeRegion==='puerto'||activeRegion==='coast'){
   if(x>4700&&x<6370&&z>2480&&z<3630){
     const u=atlasToUtm(x,z),harbour=regionalCity(activeRegion)?.harbour;
     if(harbour?.group.visible&&regionalCity(activeRegion).buildings.visible)y=Math.max(y,harbour.walkTop(u.x,u.z));
   }
   y=Math.max(0,y);
 }
 if(activeRegion==='sagunto'||activeRegion==='palancia')y=Math.max(y,regionalCity(activeRegion)?.avenues?.walkTop(x,z)??-Infinity);
 if(activeRegion==='palancia'){
  const site=landscapes.palancia?.heritage?.sites['rio-palancia'];
  if(site?.group.visible)y=Math.max(y,site.bridgeHeightAt(x,z));
 }
 return Math.max(activeRegion==='coast'||isLandscape(activeRegion)?0:-Infinity,y);
}
let resetAtlasKeys,centrePlan,viewLook,cancelMouseLook;
const atlasPanelsClosed=()=>!$('info-dialog').open&&$('catalog-panel').hidden&&$('layers-panel').hidden;
function enableCleanView(){
 const hide=$('atlas-hide-ui'),show=$('atlas-show-ui');
 if(!hide||!show)return;
 hide.hidden=false;
 function change(clean,focus=true){
  if(clean===!show.hidden)return;
  if(clean){
   if($('info-dialog').open||!$('loading').classList.contains('loaded'))return;
   closeCatalog();
   $('layers-panel').hidden=true;
   $('layers-button').setAttribute('aria-expanded','false');
  }
  resetAtlasKeys?.();
  document.body.classList.toggle('atlas-clean',clean);
  show.hidden=!clean;
  if(focus)$(clean?'world':'layers-button').focus({preventScroll:true});
 }
 hide.onclick=()=>change(true);
 show.onclick=()=>change(false);
 document.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||e.repeat||
   e.target.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||
   $('info-dialog').open)return;
  if(e.key?.toLowerCase()==='h'||(!show.hidden&&e.key==='Escape')){
   e.preventDefault();
   change(show.hidden);
  }
 },true);
 window.addEventListener('hashchange',()=>change(false,false));
 renderer.domElement.addEventListener('webglcontextlost',()=>change(false,false));
}
function enablePlanKeys(canvas){
 $('world').setAttribute('aria-label','Plano interactivo. Flechas o WASD para desplazarte.');
 $('world').setAttribute('aria-keyshortcuts','ArrowUp ArrowDown ArrowLeft ArrowRight W A S D');
 document.querySelector('.desktop-help').textContent='Flechas o WASD para desplazar el plano';
 let x=0,y=0;
 centrePlan=()=>{x=y=0;canvas.style.translate='';};
 resetAtlasKeys=atlasKeyboard({enabled:atlasPanelsClosed,vertical:false,move:(right,forward,_y,dt)=>{
  const step=dt*.58*Math.min(canvas.clientWidth,canvas.clientHeight);
  const boundX=canvas.clientWidth*.36,boundY=canvas.clientHeight*.36;
  x=THREE.MathUtils.clamp(x-right*step,-boundX,boundX);
  y=THREE.MathUtils.clamp(y+forward*step,-boundY,boundY);
  canvas.style.translate=x+'px '+y+'px';
 }});
}
function fly(name,{instant=false,stop=false,manualMs=null}={}){
 resetAtlasKeys?.();cancelMouseLook?.();centrePlan?.();
 if(!ready||!regionsBuilt.has(activeRegion))return;
 controls.autoRotate=false;$('rotate-button').setAttribute('aria-pressed','false');
 const dest=preset(name,closeView),v=guidedVisit(name),part=v?.model?.getFocus?.(v.stopId||v.overviewId,pantalanIds.has(name)?coastModes[name]||'current':excavation?.state.selected===name?excavation.state.mode:'current')||v?.model?.focuses?.[v.stopId||v.overviewId];
 controls.minDistance=dest.minDistance??(part?.fitBounds===false||part?.closeScale===false?1:4);
 // Do not add a full camera flight after a manual visit has already
 // taken time to assemble. Preserve the tour and individual stop timings.
 const duration=instant||reduced||manualMs>=900?0:stop?950:manualMs!==null?750:1700;
 animation={fromPos:camera.position.clone(),fromTarget:controls.target.clone(),fromFov:camera.fov,toFov:dest.fov||38,toPos:dest.position,toTarget:dest.target,start:performance.now(),duration};
 if(!animation.duration){viewLook?.reset();camera.position.copy(dest.position);controls.target.copy(dest.target);camera.fov=animation.toFov;camera.updateProjectionMatrix();animation=null;controls.update();setShadowFraming();
  if(manualMs!==null)resolution?.arrive(camera);
 }
 else if(name==='domus'||name==='portic')queueDestination(renderer,scene,camera,animation);
}

function portPanel(){
 const c=byId[selected],site=portHeritage?.sites[selected];$('industrial-panel').hidden=!c?.industrial||!!guidedVisit();document.body.classList.toggle('industrial-mode',!!c?.industrial&&!guidedVisit());
 if(!c?.industrial||guidedVisit())return;
 const entries=Object.entries(site?.focuses||{}).filter(([id])=>id!=='conjunto');$('industrial-focuses').innerHTML=entries.length?`<button data-port-focus="" aria-pressed="${!portFocus}">Conjunto</button>${entries.map(([id,f])=>`<button data-port-focus="${id}" aria-pressed="${id===portFocus}">${escapeHtml(f.label)}</button>`).join('')}`:'';
 $('industrial-focuses').querySelectorAll('button').forEach(b=>b.onclick=()=>{portFocus=b.dataset.portFocus||null;closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');portPanel();fly(selected);});
 $('industrial-note').textContent=ready?(portFocus?site.focuses[portFocus].note||'Punto de observación del conjunto. Arrastra para girar y explorar sus detalles.':'Selecciona un ámbito o acércate al modelo para explorar sus detalles.'):'La ficha, la documentación y la ubicación están disponibles. La exploración tridimensional requiere WebGL.';
 $('industrial-state').textContent=c.currentState||c.statusNote||'Estado y documentación revisados · noviembre de 2026';
}
function syncRoofButton(){
 const site=byId[selected]?.coastal?coastHeritage?.sites[selected]:portHeritage?.sites[selected],mode=coastModes[selected]||'current',allowed=!guidedVisit()&&(site?.roof&&(!site.roofModes||site.roofModes.includes(mode)));
 $('roof-toggle').hidden=!allowed;$('roof-toggle').disabled=!ready;$('roof-toggle').textContent=roofOpen?'Restituir cubierta':site?.roofLabel||'Abrir cubierta';$('roof-toggle').setAttribute('aria-pressed',String(roofOpen));
}
function coastPanel(){
 const c=byId[selected],site=coastHeritage?.sites[selected],mode=coastModes[selected]||'current';$('coast-panel').hidden=!c?.coastal||!!guidedVisit();document.body.classList.toggle('coastal-mode',!!c?.coastal&&!guidedVisit());if(!c?.coastal||guidedVisit())return;
 const periods=coastalPeriods[c.id];$('coast-modes').hidden=!periods?.historical;document.querySelectorAll('[data-coast-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.coastMode===mode)));
 $('coast-period').textContent=periods?.[mode]||'Estado documentado';$('coast-state').textContent=mode==='historical'?(c.historicalNote||'Restitución interpretativa apoyada en documentación. El contexto territorial mantiene su cartografía contemporánea.'):(c.currentState||c.statusNote||'Estado conservado documentado.');
 const entries=Object.entries(site?.focuses||{}).filter(([id,f])=>id!=='conjunto'&&(!f.modes||f.modes.includes(mode)));
 $('coast-focuses').innerHTML=entries.length?`<button data-coast-focus="" aria-pressed="${!coastFocus}">Conjunto</button>${entries.map(([id,f])=>`<button data-coast-focus="${id}" aria-pressed="${id===coastFocus}">${escapeHtml(f.label)}</button>`).join('')}`:'';
 $('coast-focuses').querySelectorAll('button').forEach(b=>b.onclick=()=>{coastFocus=b.dataset.coastFocus||null;observationLink(coastFocus);closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');coastPanel();fly(selected);});
 $('coast-note').textContent=ready?(coastFocus?site.focuses[coastFocus].note||'Punto de observación orbital. Arrastra para explorar.':'Selecciona un encuadre o acércate para descubrir sus detalles.'):(periods?.historical?'Puedes comparar las fases en el mapa y consultar las evidencias.':'Puedes consultar la ubicación y las evidencias del conjunto restaurado.')+' Los encuadres tridimensionales necesitan WebGL.';
 $('marine-option').hidden=c.id!=='puerto-antiguo';$('marine-label').textContent=mode==='historical'?(c.marineHistoricalLabel||'Leer hipótesis marina'):'Leer restos bajo el agua';$('marine-inspection').checked=marineInspection;$('marine-inspection').disabled=!ready;$('marine-note').hidden=!marineInspection||c.id!=='puerto-antiguo';$('marine-note').textContent=(mode==='historical'?c.marineHistoricalNote:c.marineNote)||'Lámina de agua retirada para leer los restos. Posiciones y profundidades aproximadas; fondo expositivo.';
 syncRoofButton();
}
function applyPantalanMode(id,mode){
 if(!pantalanIds.has(id)||!['current','historical'].includes(mode))return;
 for(const name of pantalanIds){coastModes[name]=mode;visitStates[name].sectionOpen=false;}
 coastHeritage?.setMode(id,mode);marineInspection=false;coastEnvironment?.setInspection(false);coastEnvironment?.invalidate();if(renderer)renderer.shadowMap.needsUpdate=true;
}
function changeCoastMode(mode){
 if(!['current','historical'].includes(mode))return;
 if(pantalanIds.has(selected)){
  applyPantalanMode(selected,mode);const v=guidedVisit(),stop=v.data?.stops.find(s=>s.id===v.stopId),focus=v.model?.focuses?.[v.stopId];
  if((focus?.modes&&!focus.modes.includes(mode))||(stop?.mode&&stop.mode!==mode)){setVisitStop(selected,null);mapFocus=null;window.history.replaceState(null,'','#'+selected);}
  updateSimulatorEntry();
  closeView=false;castlePanel();refreshMap();resize();fly(selected);updateStatus();return;
 }
 marineInspection=false;coastEnvironment?.setInspection(false);
 observationLink(null);
 const ids=selected.startsWith('pantalan-')?['pantalan-paseo','pantalan-maritimo']:[selected];for(const id of ids)coastModes[id]=mode;coastHeritage?.setMode(selected,mode);roofOpen=false;coastFocus=null;closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');coastPanel();refreshMap();fly(selected);if(renderer)renderer.shadowMap.needsUpdate=true;coastEnvironment?.invalidate();updateStatus();
}
function selectLandscapeFocus(id){
 registeredScenes.select(selected,id);observationLink(id);
 landscapeFocus=id||null;mapFocus=landscapeFocus;closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');landscapePanel();castlePanel();resize();fly(selected);refreshMap();updateStatus();
}
let marjalPhotoStop='';
function refreshMarjalPhoto(stop){
 let host=$('marjal-stop-photos');
 if(!host&&!stop)return;
 if(!host){
  host=document.createElement('div');host.id='marjal-stop-photos';host.hidden=true;
  $('landscape-note').after(host);
 }
 if(marjalPhotoStop===stop)return;
 marjalPhotoStop=stop;host.replaceChildren();host.hidden=true;
 if(!stop)return;
 documentData('marjal-visit').then(guide=>{
  if(marjalPhotoStop!==stop)return;
  const gallery=guide.stops.find(s=>s.id===stop)?.gallery;
  if(gallery?.variant!=='phototheque-v1')return;
  host.innerHTML=renderStopPhotoCollection(gallery);
  host.hidden=!host.firstElementChild;
 }).catch(()=>{if(marjalPhotoStop===stop)marjalPhotoStop='';});
}
const observationNames={
 pasarela:'Pasarela',barron:'Flora dunar',quartell:'Quartell',queralt:'Queralt',
 microrreserva:'Microrreserva',casablanca:'Casablanca',estany:'L’Estany',
 saladar:'El saladar',senillar:'Senillar',panoramica:'Mirador',fotges:'Les Fotges',
 era:'L’Era',ceacv:'Els Frares',urbano:'Cauce urbano',puentes:'Puentes',
 aluvial:'Cauce y huerta',canet:'Canet',delta:'Delta',restinga:'La restinga','a-pie':'Junto al mar'
};
function landscapeStepper(c){
 const step=$('landscape-step'),select=$('landscape-select');
 step.hidden=!c?.landscape;
 document.body.classList.toggle('landscape-guide',!step.hidden);
 if(step.hidden)return;
 if(step.dataset.site!==c.id){
   step.dataset.site=c.id;
   const opts=[new Option('Conjunto',''),...(c.observationPoints||[]).map((p,i)=>{
     const option=new Option((i+1)+' · '+(observationNames[p.id]||p.label),p.id);
     option.title=p.label;return option;
   })];
   select.replaceChildren(...opts);
 }
 select.value=landscapeFocus||'';
 const prev=$('landscape-prev'),next=$('landscape-next');
 prev.disabled=select.selectedIndex<=0;next.disabled=select.selectedIndex>=select.length-1;
 const go=id=>{
   selectLandscapeFocus(id);
   if(document.activeElement===document.body)select.focus({preventScroll:true});
 };
 select.onchange=()=>go(select.value);
 prev.onclick=()=>go(select.options[select.selectedIndex-1].value);
 next.onclick=()=>go(select.options[select.selectedIndex+1].value);
}
function landscapePanel(){
 const c=byId[selected],site=landscapeSite(),observations=!!(c?.landscape||c?.scene&&!guidedIds.includes(c.id)&&c.observationPoints.length);landscapeStepper(c);$('landscape-panel').hidden=!observations;document.body.classList.toggle('landscape-mode',observations);refreshMarjalPhoto(c?.id==='marjal-moros'?landscapeFocus||'':'');if(!observations)return;
 const list=c.observationPoints||[];$('landscape-focuses').innerHTML=`<button data-landscape-focus="" aria-pressed="${!landscapeFocus}">Conjunto</button>${list.map((p,i)=>`<button data-landscape-focus="${p.id}" aria-pressed="${p.id===landscapeFocus}"><span>${i+1}</span> ${escapeHtml(p.label)}</button>`).join('')}`;
 $('landscape-focuses').querySelectorAll('button').forEach(b=>b.onclick=()=>selectLandscapeFocus(b.dataset.landscapeFocus));
 const note=site?.focuses[landscapeFocus]?.note||list.find(p=>p.id===landscapeFocus)?.note;
 $('landscape-note').textContent=note||(ready?'Elige un punto de observación o inicia el recorrido. Arrastra para girar y explorar a tu ritmo.':'Elige un punto para localizarlo en el mapa y consultar su documentación. La vista tridimensional requiere WebGL.');
}

const phonePlanLoads=new Map(),deferredPlans=new Set();
async function ensureVisitPlans(place){
 // Keep the guide and its original drawn plan paired, including shared monuments.
 if(!stagedVisits||place==='overview')return;
 const plans=[];
 for(const id of phoneDetailPlaces(place)){
  const guide=guidedVisit(id)?.data;
  if(!guide||guide.plan)continue;
  const file=({'grau-vell':'grau','barrio-obrero':'barrio'})[id]||id;
  // Registered visits such as the northern chapels supply their own map.
  // Request only plans actually deferred by the startup loader.
  if(!deferredPlans.has(file+'-plan'))continue;
  if(!phonePlanLoads.has(id)){
   const pending=loadAtlasFiles([file+'-plan']).then(([plan])=>{
    guide.plan=plan;if(id==='berenguer')dianaData.plan=plan;
   }).finally(()=>phonePlanLoads.delete(id));
   phonePlanLoads.set(id,pending);
  }
  plans.push(phonePlanLoads.get(id));
 }
 await Promise.all(plans);
}
async function focus(name,{instant=false,keepTour=false,castleFocus=null,theatreFocus=null,santaMariaFocus=null,plazaMayorFocus=null,juderiaFocus=null,calvarioFocus=null,visitFocus=null}={}){
 atlasHome=name==='atlas';if(atlasHome)name='overview';
 const serial=++focusSerial;if(name!=='overview'&&name!=='forum'&&!byId[name])name='overview';if(!keepTour)stopTour();closeCatalog();
 if(selected==='theatre'&&(name!=='theatre'||theatreFocus&&theatreFocus!=='teatro-conjunto'))releaseTheatreEarlierLayer();
 registeredScenes.select(selected,null);
 const previous=portHeritage?.sites[selected]||coastHeritage?.sites[selected];if(previous?.roof)previous.roof.visible=true;if(civic)civic.roofs.forEach(r=>r.object.visible=true);roofOpen=false;portFocus=null;coastFocus=null;landscapeFocus=null;marineInspection=false;coastEnvironment?.setInspection(false);
 const from=selected,startedAt=performance.now();
 const c=byId[name],nextRegion=(c?regionOf(c):atlasHome||name==='forum'?'sagunto':activeRegion),changed=nextRegion!==activeRegion;selected=name;
 // The launch screen belongs to the first frame only. Keep the last frame
 // presented during a scene swap, including a change of geographical area.
 const transition=renderer&&$('loading').classList.contains('loaded')&&!hasVisit(nextRegion,name);
 clearTimeout(visitProgressTimer);
 clearTimeout(hintTimer);
 if(transition&&preparation.status().target!==name)preparation.cancel();
 if(transition&&stagedVisits&&c&&!isLandscape(nextRegion)&&!renderer.atlasProfile.safe){
  const coordinate=mapSites.find(site=>site.id===name)?.coordinate;
  if(coordinate)void warmGround(async()=>{
   const {x,z}=project(...coordinate);
   const {visitSurfaceFiles}=await import('./atlas-regional-buildings.js');
   return visitSurfaceFiles(renderer,x,z);
  },()=>serial===focusSerial);
 }
 $('visit-progress').hidden=true;
 $('world').setAttribute('aria-busy',String(!!transition));
 const prepared=preparation.status();
 if(transition&&!(prepared.ready&&prepared.target===name))visitProgressTimer=setTimeout(()=>{$('visit-progress').hidden=false;},240);
 try{
 if(stagedVisits){
  try{await ensureVisitPlans(name);}catch(error){console.warn('Plano de visita',error.message);}
  if(serial!==focusSerial)return;
 }
 refectorioDetail=false;castleStopId=name==='castle'&&castleData?.stops.some(s=>s.id===castleFocus)?castleFocus:null;theatreStopId=name==='theatre'&&theatreData?.stops.some(s=>s.id===theatreFocus)?theatreFocus:null;churchStopId=name==='santa-maria'&&churchData?.stops.some(s=>s.id===santaMariaFocus)?santaMariaFocus:null;plazaStopId=name==='plaza-mayor'&&plazaData?.stops.some(s=>s.id===plazaMayorFocus)?plazaMayorFocus:null;juderiaStopId=name==='juderia'&&juderiaData?.stops.some(s=>s.id===juderiaFocus)?juderiaFocus:null;calvarioStopId=name==='calvario'&&calvarioData?.stops.some(s=>s.id===calvarioFocus)?calvarioFocus:null;theatreSectionOpen=churchSectionOpen=plazaSectionOpen=false;for(const id of Object.keys(visitStates)){const state=visitStates[id],data=visitDataFor(id);state.stopId=name===id&&data?.stops.some(stop=>stop.id===visitFocus)?visitFocus:null;state.sectionOpen=false;}setRegion(nextRegion);closeView=false;mapFocus=guidedVisit()?.stopId||null;
 $('editorial').scrollTop=0;
 document.body.classList.toggle('detail-mode',!!c);$('intro-content').hidden=!!c;$('detail-content').hidden=!c;editorialVisibility?.sync();
 if(c){$('detail-era').textContent='Visita '+c.number+(c.era?' · '+c.era:'');$('detail-title').innerHTML=c.title;$('detail-copy').textContent=c.description;$('detail-facts').innerHTML=c.facts.map(([a,b])=>`<div><strong>${a}</strong><small>${b}</small></div>`).join('');$('detail-look').textContent=c.features.join(' · ');$('scene-caption-title').textContent=c.name.toUpperCase();$('scene-caption-subtitle').textContent=c.subCategory||c.category;}
 else{$('scene-caption-title').textContent=name==='forum'?'LA PLAZA DE ARMAS':regionInfo[activeRegion].caption;$('scene-caption-subtitle').textContent=regionInfo[activeRegion].subtitle;}
 $('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');$('close-view').disabled=!ready||!hasVisit(nextRegion,name);$('roof-toggle').disabled=!ready;archaeologyPanel();portPanel();coastPanel();landscapePanel();castlePanel();renderCatalog();refreshMap();window.history.replaceState(null,'',atlasHome?'#atlas':name==='overview'?'#'+activeRegion:'#'+name+(guidedVisit()?.stopId?'/'+encodeURIComponent(guidedVisit().stopId):''));
 if(stagedVisits&&renderer){
  await buildQueue;
  if(serial!==focusSerial)return;
  for(const region of regionsBuilt)if(region!==nextRegion){
   disposeRegion(region);
   if(region==='sagunto'){geo=elevation=rawHeight=null;}
   else if(region==='puerto'){portGeo=portElevation=portHeight=null;}
   else if(region==='coast'){coastGeo=coastElevation=coastWater=coastHeight=waterMask=null;}
   else delete landscapes[region];
  }
 }
 if((isLandscape(nextRegion)&&!landscapes[nextRegion]?.geo)||(!isLandscape(nextRegion)&&!(nextRegion==='sagunto'?geo:nextRegion==='puerto'?portGeo:coastGeo))){
  $('loading-status').textContent='Cargando cartografía · '+regionInfo[nextRegion].map+'…';try{await ensureRegionData(nextRegion);}catch(error){console.error('Region data failed',error);if(serial===focusSerial){$('loading').classList.add('loaded');toast('No se pudieron cargar los datos. Vuelve a seleccionar este ámbito para reintentar.');}return;}
 }
 if(serial!==focusSerial)return;
 if(renderer&&!hasVisit(nextRegion,name)){
  try{await ensureRegion(nextRegion,name);}catch(error){console.error('Region loading failed',error);if(serial===focusSerial){$('loading').classList.add('loaded');toast('No se pudo preparar este ámbito. Vuelve a seleccionarlo para reintentar.');}return;}
 }
 if(serial!==focusSerial)return;
 const guided=guidedVisit(name);if(pantalanIds.has(name)){const phase=guided?.data?.stops.find(s=>s.id===guided.stopId)?.mode;if(phase)applyPantalanMode(name,phase);}if(guided?.model?.focuses?.[guided.stopId]?.requiresSection)setVisitSection(name,true);
 const observation=c?.observationPoints?.find(p=>p.id===visitFocus);
 if(observation){
  mapFocus=observation.id;
  if(c.landscape||c.scene)landscapeFocus=observation.id;
  if(c.scene)registeredScenes.select(name,observation.id);
  if(c.coastal){
   coastFocus=observation.id;
   if(observation.mode){coastModes[name]=observation.mode;coastHeritage?.setMode(name,observation.mode);}
   if(observation.id==='almacen'){roofOpen=true;const roof=coastHeritage?.sites[name]?.roof;if(roof)roof.visible=false;}
   marineInspection=['marina','gola','derrumbe'].includes(observation.id);
   coastEnvironment?.setInspection(marineInspection);
  }
  observationLink(observation.id);
 }else updateSimulatorEntry();
 excavation?.select(name,archaeologicalVisitIds.has(name)?archaeologicalSelection(guided,visitStates[name].stopId):name==='berenguer'?{mode:visitStates.berenguer.sectionOpen?'cut':'current'}:{});if((name==='domus'&&guided?.stopId==='domus-compluvium')||(name==='necropolis'&&excavation?.state.mode==='historical'))excavation?.setRoofOpen(false);applyRegionVisibility();$('close-view').disabled=!ready;archaeologyPanel();portPanel();coastPanel();landscapePanel();castlePanel();syncRoofButton();resize();
 const manualMs=stagedVisits&&transition&&!keepTour&&c?performance.now()-startedAt:null;
 fly(name,{instant:instant||changed,manualMs});refreshMap();$('loading').classList.add('loaded');updateStatus();
 if(renderer){
  if(allowPrediction&&!keepTour&&tourStep<0&&transition&&byId[from]&&c&&
     regionOf(byId[from])===nextRegion&&hasVisit(nextRegion,name))choices.record(from,name);
  prepareNextStop();
 }
 }finally{
  if(serial===focusSerial){
   clearTimeout(visitProgressTimer);$('visit-progress').hidden=true;
   $('world').setAttribute('aria-busy','false');
  }
 }
}
let visitProgressTimer;
async function resumeTour(pendingTour){
 if(pendingTour?.stops?.[pendingTour.index]?.id===selected){
  activeTour=pendingTour.stops;
  document.querySelector('.tour-progress').innerHTML=activeTour.map(()=>'<i></i>').join('');
  await stepTour(pendingTour.index);
 }
}
function stopTour(){tourSerial++;if(tourStep<0)return;tourStep=-1;$('tour-panel').hidden=true;document.body.classList.remove('tour-mode');resize();}
function startTour(scope=activeRegion){
 if(isLandscape(scope)){const c=catalog.find(c=>c.region===scope);activeTour=(c.observationPoints||[]).map(p=>({id:c.id,focusId:p.id,label:p.label,note:p.note}));}
 else activeTour=tourOrder.filter(id=>scope==='all'||regionOf(byId[id])===scope).map(id=>({id}));
 document.querySelector('.tour-progress').innerHTML=activeTour.map(()=>'<i></i>').join('');stepTour(0);
}
async function stepTour(n){
 const serial=++tourSerial;closeCatalog();tourStep=n;document.body.classList.add('tour-mode');$('tour-panel').hidden=false;const stop=activeTour[n],c=byId[stop.id];document.querySelector('.tour-topline>span').textContent=atlasArea(c).label+' · Visita '+c.number;$('tour-title').textContent=stop.label||c.name;$('tour-copy').textContent=stop.note||c.description;$('tour-count').textContent=`${n+1} / ${activeTour.length}`;$('tour-prev').disabled=n===0;$('tour-next').textContent=n===activeTour.length-1?'Finalizar':'Siguiente';document.querySelectorAll('.tour-progress i').forEach((el,i)=>el.classList.toggle('done',i<=n));await focus(c.id,{keepTour:true});if(serial===tourSerial&&tourStep===n&&stop.focusId)selectLandscapeFocus(stop.focusId);
}
let previousLight='golden',rimLight,nocturne;
function setLight(mode,persist=false){
 if(!Object.hasOwn(atlasLights,mode))return;
 if(persist)rememberLight(mode);
 if(mode!=='night')previousLight=mode;
 lightMode=mode;glorietaNight=mode==='night';
 pressLight($('glorieta-night'),glorietaNight);
 document.querySelectorAll('[data-light]').forEach(b=>pressLight(b,b.dataset.light===mode));
 if(!sun)return;
 realismUniforms.night.value=glorietaNight?1:0;
 nocturne?.set(realismUniforms.night.value,regionInside(activeRegion));
 if(rimLight)rimLight.intensity=glorietaNight?.095:atlasRim.intensity;
 applyAtlasLighting(mode,scene,renderer,sun,ambient);
 setShadowFraming();
 portSea?.setLight(mode);coastEnvironment?.setLight(mode);
 for(const land of Object.values(landscapes))land.environment?.setLight(mode);
 if(window.atlasStatus)window.atlasStatus.lighting=mode;
}
function dismissMapNotice(){
 $('fallback').hidden=true;
 const retry=$('retry-atlas-3d');
 if(document.body.classList.contains('map-mode')&&retry&&!$('editorial').contains(retry)){
  $('editorial').prepend(retry);const streamed=$('atlas-streamed-3d');if(streamed)$('editorial').prepend(streamed);
 }
}
function continueAtlasPlan(){
 dismissMapNotice();
 if(guidedVisit()){
  $(selected+'-panel')?.querySelector('[data-castle-start],.castle-stop-title')?.focus({preventScroll:true});
  return;
 }
 if(!Object.hasOwn(byId,selected)){openCatalog();return;}
 // A landscape or other unguided ficha is already open. Do not cover it
 // with the catalogue, and respect the reader's folded notebook preference.
 const panel=$('editorial');
 if(panel.inert){
  const show=$('editorial-show');if(show&&!show.hidden)show.focus({preventScroll:true});
  return;
 }
 const clip=panel.getBoundingClientRect();
 const natural=[
  $('marjal-stop-photos')?.querySelector('details > summary'),
  $('landscape-focuses')?.querySelector('button[aria-pressed="true"]'),
  $('detail-back')
 ].find(control=>{
  if(!control||control.disabled||control.closest('[hidden],[inert]'))return false;
  const r=control.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  return r.width>0&&r.height>0&&x>=Math.max(0,clip.left)&&x<=Math.min(innerWidth,clip.right)&&
   y>=Math.max(0,clip.top)&&y<=Math.min(innerHeight,clip.bottom);
 });
 (natural||$('detail-back'))?.focus({preventScroll:true});
}
function toggleNearView(name=selected){if(!ready)return;refectorioDetail=false;if(name==='theatre'&&theatreEra==='historical'){
 // The modern observation pose may be inside the modern stage front. Keep the
 // selected period and use a measured, period-specific framing instead.
 if(theatreEarlierLayer)focusEarlierTheatreView(theatreEarlierLayer.viewId==='early-passage'?'overview':'early-passage');
 return;
 }closeView=!closeView;$('close-view').textContent=closeView?'Vista del conjunto':'Vista cercana';$('close-view').setAttribute('aria-pressed',String(closeView));castlePanel();fly(name);updateStatus();}
function zoom(factor){if(!controls)return;animation=null;const d=camera.position.clone().sub(controls.target),len=Math.max(controls.minDistance,Math.min(controls.maxDistance,d.length()*factor));camera.position.copy(controls.target).add(d.setLength(len));controls.update();}
// CSS owns the canvas box. A landscape width written inline can enlarge
// the mobile viewport again when the device returns to portrait.
let viewportWidth,viewportHeight,viewportRatio;
function resize(){trimRegionCache();if(renderer){const w=document.documentElement.clientWidth||innerWidth,h=document.documentElement.clientHeight||innerHeight;// A stop changes the view offset, not the WebGL framebuffer.
 if(w!==viewportWidth||h!==viewportHeight||devicePixelRatio!==viewportRatio){
  viewportWidth=w;viewportHeight=h;viewportRatio=devicePixelRatio;
  resolution?.resize();renderer.setSize(w,h,false);
 }
 camera.aspect=w/h;const frame=(guidedVisit()||editorialVisibility?.collapsed)?castleFrame(w,h):null,offset=frame?frame.offsetX:mobile()?0:tourStep>=0?0:-Math.min(180,w*.12),vertical=frame?frame.offsetY:mobile()?-h*(selected==='overview'?(activeRegion==='sagunto'?THREE.MathUtils.clamp(374/h-.41,.06,.17):.06):byId[selected]?.landscape?.112:(byId[selected]?.archaeological||byId[selected]?.industrial||byId[selected]?.coastal)?.21:.12):0;camera.setViewOffset(w,h,offset,vertical,w,h);camera.updateProjectionMatrix();}if(fallbackCanvas)refreshMap();redrawDialogMap?.();}
function setupUI(){
 minimapToggle($('map-card'),$('map-toggle'),refreshMap);
 editorialVisibility=createEditorialVisibility({onChange:resize});
 $('brand-home').onclick=e=>{e.preventDefault();focus('atlas');};$('nav-explore').onclick=()=>{closeDialog();focus('atlas');};$('nav-about').onclick=aboutDialog;$('nav-territory').onclick=territoryDialog;$('nav-catalog').onclick=openCatalog;$('open-catalog').onclick=openCatalog;$('catalog-close').onclick=closeCatalog;$('catalog-search').oninput=renderCatalog;
 document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(el=>{el.classList.toggle('active',el===b);el.setAttribute('aria-pressed',String(el===b));});renderCatalog();});
 $('help-button').onclick=helpDialog;$('source-button').onclick=sourcesDialog;$('detail-more').onclick=monumentDialog;$('detail-back').onclick=()=>focus('overview');$('reset-view').onclick=()=>focus(atlasHome?'atlas':'overview');
 document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>focus(b.dataset.focus));
 $('close-view').onclick=()=>toggleNearView();
 $('roof-toggle').onclick=()=>{if(!ready)return;roofOpen=!roofOpen;const roof=(byId[selected]?.coastal?coastHeritage?.sites[selected]:portHeritage?.sites[selected])?.roof;if(roof)roof.visible=!roofOpen;else if(selected==='berenguer')civic.roofs.forEach(r=>r.object.visible=!roofOpen);if(roofOpen&&byId[selected]?.coastal){const site=coastHeritage?.sites[selected];coastFocus=site?.roofFocus||coastFocus;observationLink(coastFocus);coastPanel();}syncRoofButton();renderer.shadowMap.needsUpdate=true;coastEnvironment?.invalidate();if(roofOpen){closeView=true;$('close-view').textContent='Vista del conjunto';$('close-view').setAttribute('aria-pressed','true');fly(selected);}};
 $('landscape-tour').onclick=()=>startTour(activeRegion);$('landscape-evidence').onclick=monumentDialog;$('landscapes-tab').onclick=()=>changeRegion(lastLandscape);$('start-tour').onclick=()=>atlasHome?territoryDialog():startTour();$('tour-close').onclick=()=>{stopTour();focus('overview');};$('tour-prev').onclick=()=>{if(tourStep>0)stepTour(tourStep-1);};$('tour-next').onclick=()=>{if(tourStep<activeTour.length-1)stepTour(tourStep+1);else{stopTour();focus('overview');toast('Has completado el recorrido. Puedes seguir explorando a tu ritmo.');}};
 $('tour-explore').onclick=()=>{stopTour();archaeologyPanel();portPanel();coastPanel();landscapePanel();castlePanel();resize();};
 $('coast-evidence').onclick=monumentDialog;document.querySelectorAll('[data-coast-mode]').forEach(b=>b.onclick=()=>changeCoastMode(b.dataset.coastMode));$('marine-inspection').onchange=e=>{marineInspection=e.target.checked;closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');coastEnvironment?.setInspection(marineInspection);coastPanel();if(marineInspection){const f=Object.entries(coastHeritage?.sites[selected]?.focuses||{}).find(([id,f])=>/marin|sumerg|bloques|trencatimons/i.test(id+' '+f.label));if(f){coastFocus=f[0];observationLink(coastFocus);coastPanel();fly(selected);}}};
 $('archaeology-evidence').onclick=monumentDialog;document.querySelectorAll('[data-arch-mode]').forEach(b=>b.onclick=()=>archaeologyMode(b.dataset.archMode));
 $('cut-opening').oninput=e=>{excavation?.setOpening(Number(e.target.value)/100);$('cut-opening-value').textContent=e.target.value+' %';};
 $('show-cut-cover').onchange=e=>excavation?.setCoverShown(e.target.checked);
 $('show-hypotheses').onchange=e=>{excavation?.setHypotheses(e.target.checked);fly(selected);};$('historic-roof').onchange=e=>excavation?.setRoofOpen(e.target.checked);
 $('map-open').onclick=historicDialog;$('minimap').onclick=historicDialog;$('fallback-map').onclick=historicDialog;$('fallback-dismiss').onclick=continueAtlasPlan;
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('La pantalla completa no está disponible en este navegador.');}};
 $('zoom-in').onclick=()=>zoom(.8);$('zoom-out').onclick=()=>zoom(1.25);$('north-button').onclick=()=>{if(!controls)return;animation=null;const d=camera.position.distanceTo(controls.target),p=controls.getPolarAngle();camera.position.copy(controls.target).add(new THREE.Vector3(0,Math.cos(p)*d,-Math.sin(p)*d));controls.update();toast('Vista orientada al norte');};
 document.querySelectorAll('[data-light]').forEach(b=>b.onclick=()=>setLight(b.dataset.light,true));$('rotate-button').onclick=()=>{if(!controls)return;animation=null;controls.autoRotate=!controls.autoRotate;$('rotate-button').setAttribute('aria-pressed',String(controls.autoRotate));};
 $('layers-button').onclick=()=>{const open=$('layers-panel').hidden;$('layers-panel').hidden=!open;$('layers-button').setAttribute('aria-expanded',String(open));};$('layers-close').onclick=()=>{$('layers-panel').hidden=true;$('layers-button').setAttribute('aria-expanded','false');};
 document.querySelectorAll('[data-layer]').forEach(el=>el.onchange=()=>{if(el.dataset.layer==='labels')showLabels=el.checked;excavation?.syncVisibility();applyRegionVisibility();});
 for(const id of ['terrain-art','terrain-photo'])$(id).onclick=()=>{const mode=id==='terrain-photo'?'photo':'art';if(terrain){if(excavation)excavation.updateContext(()=>terrain.setMode(mode));else terrain.setMode(mode);}portTerrain?.setMode(mode);coastTerrain?.setMode(mode);coastEnvironment?.invalidate();for(const land of Object.values(landscapes)){land.terrain?.setMode(mode);land.environment?.invalidate();}$('terrain-art').classList.toggle('active',id==='terrain-art');$('terrain-photo').classList.toggle('active',id==='terrain-photo');};
 document.querySelectorAll('[data-region]').forEach(b=>b.onclick=()=>changeRegion(b.dataset.region));
 document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeDialog);$('info-dialog').onclick=e=>{if(e.target===$('info-dialog')){const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeDialog();}};
 window.addEventListener('resize',()=>{
  resize();
 });
 window.addEventListener('hashchange',()=>{const request=selectionFromHash();if(request.region){changeRegion(request.region);return;}if(request.name!==selected||request.stopId!==(guidedVisit()?.stopId||null))focus(request.name,{castleFocus:request.stopId,theatreFocus:request.stopId,santaMariaFocus:request.stopId,plazaMayorFocus:request.stopId,juderiaFocus:request.stopId,calvarioFocus:request.stopId,visitFocus:request.stopId});});
 document.addEventListener('keydown',e=>{if(e.defaultPrevented||$('info-dialog').open)return;if(e.key==='Escape'){closeCatalog();$('layers-panel').hidden=true;$('layers-button').setAttribute('aria-expanded','false');if(tourStep>=0){stopTour();focus('overview');}return;}if(['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)||e.target.isContentEditable)return;if(e.key==='+'||e.key==='=')zoom(.85);if(e.key==='-')zoom(1.18);if(e.key==='Home')focus('atlas');if(e.key==='Escape'){closeCatalog();$('layers-panel').hidden=true;$('layers-button').setAttribute('aria-expanded','false');if(tourStep>=0){stopTour();focus('overview');}}});
 buildPlaceUI();
}
const marker=new THREE.Vector3();
function updateMarkers(){const occupied=[];
 camera.updateMatrixWorld();
 const v=guidedVisit(),compactPins=!!v||innerWidth<360||camera.position.distanceTo(controls.target)<350;
 $('hotspots').classList.toggle('compact-pins',compactPins);
 function positionPin(el,x,y){
  el.style.left=x+'px';el.style.top=y+'px';
  if(compactPins)el.classList.toggle('pin-left',x>innerWidth/2);
 }
 let markerTop=360,markerBottom=innerHeight-170,tools;
 if(phone&&!byId[selected]){
  const editor=$('editorial').getBoundingClientRect(),intro=$('intro-content').getBoundingClientRect();
  markerTop=Math.max(100,Math.min(editor.bottom,intro.bottom)+39);
  markerBottom=document.querySelector('.view-toolbar').getBoundingClientRect().top-10;
  tools=document.querySelector('.right-tools').getBoundingClientRect();
 }
 const priority=['glorieta','marjal-moros','dunas-almarda','rio-palancia','pantalan-paseo','pantalan-maritimo','grau-vell','puerto-antiguo','horno','talleres','gerencia','sanatorio','barrio-obrero','museo-industrial','casino','begona','economato','castle','theatre','portic','circo','forum-plaza','domus','necropolis','santa-maria','calvario','salvador','plaza-mayor','sangre','museo','juderia','berenguer','diana'];
 for(const id of [...priority,...registeredScenes.ids()]){const el=$(`spot-${id}`),pt=points[id];if(!el)continue;if(!pt){el.style.display='none';continue;}marker.copy(pt);marker.y+=id==='castle'?0:id==='theatre'?18:8;marker.project(camera);
 const x=(marker.x*.5+.5)*innerWidth,width=compactPins?44:byId[id].short.length*6.5+55;
 const y=(-marker.y*.5+.5)*innerHeight-(id==='castle'?(compactPins?6:20):0);
 let show=!v&&showLabels&&document.querySelector('[data-layer=monuments]').checked&&regionOf(byId[id])===activeRegion&&marker.z>-1&&marker.z<1&&x>width/2+10&&x<innerWidth-width/2-30&&y>115&&y<innerHeight-(mobile()?170:190)&&id!==selected;
 if(!mobile()&&tourStep<0&&x-width/2<390)show=false;if(mobile()&&tourStep<0&&(y<markerTop||y>markerBottom))show=false;
 if(tools?.width&&x+width/2>tools.left-10&&y>tools.top&&y-48<tools.bottom)show=false;
 if(occupied.some(r=>Math.abs(r.x-x)<(r.w+width)/2+8&&Math.abs(r.y-y)<55))show=false;
 el.style.display=show?'flex':'none';if(show){positionPin(el,x,y);occupied.push({x,y,w:width});}
 }
 if(v?.data){
  const visit=v.model,frame=castleFrame(),visible=!(v.id==='theatre'&&theatreEra==='historical')&&showLabels&&document.querySelector('[data-layer=monuments]').checked;
  const plazaOverview=(selected==='glorieta')&&(!v.stopId||['glorieta-conjunto','glorieta-despedida','glorieta-comparar'].includes(v.stopId));
  const pinLimit=plazaOverview?3:(selected==='glorieta'||frame.width<500||v.stopId?2:4);
  const candidates=v.data.stops.map(stop=>({stop,focus:visit?.focuses?.[stop.id]})).filter(p=>p.focus).sort((a,b)=>a.focus.target.distanceTo(camera.position)-b.focus.target.distanceTo(camera.position));
  let shown=0;for(const {stop,focus:part}of candidates){const el=$(v.id+'-marker-'+stop.id);if(!el)continue;marker.copy(part.markerTarget||part.target);marker.y+=part.interiorView?.25:4;marker.project(camera);const x=(marker.x*.5+.5)*innerWidth,y=(-marker.y*.5+.5)*innerHeight,width=44;
   const inStation=selected==='calvario'&&v.stopId?.startsWith('calvario-estacion-');
   const insideGallery=(selected==='castle'||selected==='ayuntamiento'||selected==='santa-maria')&&v.model?.focuses?.[v.stopId]?.interiorView;
   const includeMarker=!insideGallery&&(!['castle','ayuntamiento','santa-maria'].includes(selected)||!part.interiorView)&&(selected!=='calvario'||(!inStation&&stop.regionId!=='estaciones'));
   let show=includeMarker&&visible&&shown<pinLimit&&stop.id!==v.stopId&&stop.id!==v.data.stops[0]?.id&&marker.z>-1&&marker.z<1&&x>frame.left+width/2&&x<frame.right-width/2&&y>frame.top+20&&y<frame.bottom-20;
   if(occupied.some(r=>Math.abs(r.x-x)<(r.w+width)/2+10&&Math.abs(r.y-y)<44))show=false;
   if(!v.stopId&&selected==='santa-maria'&&renderer.atlasProfile.mobile&&
     (part.interiorView||Math.hypot(x-innerWidth/2+frame.offsetX,y-22-innerHeight/2+frame.offsetY)<72))show=false;
   el.style.display=show?'flex':'none';if(show){positionPin(el,x,y);occupied.push({x,y,w:width});shown++;}
  }
 }
 $('compass-needle').style.transform=`rotate(${controls.getAzimuthalAngle()*180/Math.PI-180}deg)`;
}

async function ensureRegionData(region){
 if(isLandscape(region))return ensureLandscapeData(region);
 if(region==='sagunto'&&geo||region==='puerto'&&portGeo||region==='coast'&&coastGeo)return;
 if(baseDataLoads.has(region))return baseDataLoads.get(region);
 const prefix=region==='sagunto'?'':region==='puerto'?'port-':'coast-',names=['cartography','elevation',...(region==='coast'?['water']:[])];
 const task=(async()=>{const data=await Promise.all(names.map(name=>readAtlasDocument(prefix+name)));
 if(region==='sagunto'){[geo,elevation]=data;rawHeight=createHeightSampler(elevation);}else if(region==='puerto'){[portGeo,portElevation]=data;portHeight=createHeightSampler(portElevation);}else{[coastGeo,coastElevation,coastWater]=data;coastHeight=createHeightSampler(coastElevation);waterMask=createWaterMask(coastWater,project);}})();
 baseDataLoads.set(region,task);try{await task;}finally{baseDataLoads.delete(region);}
}

async function ensureLandscapeData(region){
 if(landscapes[region]?.geo)return landscapes[region];if(landscapeDataLoads.has(region))return landscapeDataLoads.get(region);
 const task=(async()=>{const [geo,elevation,water]=await Promise.all(['cartography','elevation','water'].map(name=>readAtlasDocument(region+'-'+name)));const land={geo,elevation,water,height:createHeightSampler(elevation)};landscapes[region]=land;return land;})();landscapeDataLoads.set(region,task);try{return await task;}finally{landscapeDataLoads.delete(region);}
}
const roomLights=new Map();
// Borrow immutable data only inside one region. Port and coast use a
// single full orthophoto. Sagunto's mosaic depends on the new focus.
function districtResources(region){
 const district=regionalCity(region);
 const shared={blocks:district?.reuse?.blocks,stadium:district?.stadium};
 if(region==='puerto'||region==='coast'){
  const surface=regionTerrain(region);
  if(surface?.photo&&!surface.group.userData.textureWarning)
   shared.photography={photo:surface.photo,natural:surface.natural};
 }
 return shared;
}

function releaseTransfer(transfer,drawing){
 if(!transfer)return;
 // The next visit can replace a street silhouette with its native model.
 // Retire that specific GPU allocation, even on an interrupted navigation.
 for(const model of drawing?.streets?.baked.values()??[])transfer.retained.delete(model.mesh.geometry);
 if(drawing?.skyline)transfer.retained.delete(drawing.skyline.mesh.geometry);
 const district=drawing?.portCity??drawing?.coastCity;
 if(district)district.buildings.traverse(o=>transfer.retained.delete(o.geometry));
 for(const geometry of transfer.retained)geometry.dispose();
 transfer.retained.clear();
 if(!drawing&&transfer.photography){
  for(const tex of new Set(Object.values(transfer.photography))){
   tex?.dispose();
   const image=tex?.image;
   if(image instanceof HTMLCanvasElement){image.width=0;image.height=0;}
  }
 }
}

function disposeRegion(region,successor){
 if(blenderDetail&&region===regionOf(byId[blenderDetail.state.id])){
  blenderDetail.dispose();blenderDetail=null;
 }
 roomLights.delete(region);
 if(activeAvenues===regionalCity(region)?.avenues)activeAvenues=null;
 if(stagedVisits)renderer.renderLists.dispose();
 regionalCity(region)?.avenues?.dispose();
 regionalCity(region)?.backdrop?.dispose();
 registeredScenes.dispose(region);
 if(region==='sagunto'){releaseTheatreEarlierLayer();excavation?.dispose();}if(region==='puerto')portSea?.dispose();if(region==='coast')coastEnvironment?.dispose?.();
 const roots=regionRoots.get(region)||[],geometries=new Set(),materials=new Set(),textures=new Set(),surface=regionTerrain(region);if(surface?.photo)textures.add(surface.photo);if(surface?.natural)textures.add(surface.natural);
 for(const root of roots){scene.remove(root);root.traverse(o=>{for(const m of o.userData?.ownedResources?.materials||[])materials.add(m);for(const t of o.userData?.ownedResources?.textures||[])textures.add(t);if(o.isInstancedMesh)o.dispose();if(o.userData?.sharedCrown)return;if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);for(const u of Object.values(m.uniforms||{}))if(u.value?.isTexture)textures.add(u.value);}});}
 // Transfer ownership only for immutable buffers used by both drawings.
 // Street materials, interiors and edited ground geometry are visit-specific.
 if(successor?.retained){
  readStreet.retain(geometries,successor.retained);
  for(const {geometry} of successor.blocks?.values()??[])
   if(geometries.delete(geometry))successor.retained.add(geometry);
  if(successor.stadium&&geometries.delete(successor.stadium.geometry))
   successor.retained.add(successor.stadium.geometry);
 }else{
  const district=successor?.portCity??successor?.coastCity;
  if(district)district.buildings.traverse(o=>geometries.delete(o.geometry));
 }
 for(const model of successor?.streets?.baked.values()??[])geometries.delete(model.mesh.geometry);
 if(successor?.skyline)geometries.delete(successor.skyline.mesh.geometry);
 if(successor?.photography){
  textures.delete(surface.photo);textures.delete(surface.natural);
 }
 for(const g of geometries)g.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
 if(stagedVisits&&surface&&!successor?.photography){
  for(const tex of new Set([surface.photo,surface.natural])){
   const image=tex?.image;if(image instanceof HTMLCanvasElement){image.width=0;image.height=0;}
  }
 }
 const ids=catalog.filter(c=>regionOf(c)===region).map(c=>c.id);if(region==='sagunto')ids.push('forum');for(const id of ids){delete points[id];delete views[id];delete modelBounds[id];}
 if(region==='sagunto'){glorietaSite=monuments=sacred=civic=archaeology=terrain=city=urban=excavation=saguntoStation=saguntoBridges=undefined;}else if(region==='puerto'){portHeritage=portTerrain=portCity=portUrban=portSea=undefined;}else if(region==='coast'){coastHeritage=coastTerrain=coastCity=coastUrban=coastEnvironment=undefined;}else{const l=landscapes[region];l.environment?.dispose?.();l.heritage=l.terrain=l.city=l.urban=l.environment=l.context=undefined;}
 regionsBuilt.delete(region);builtPlace.delete(region);regionRoots.delete(region);regionUsed.delete(region);
}
function trimRegionCache(keep=activeRegion,reserve=0){
 const capacity=deviceProfile().mobile||atlasSafeMode()?1:2;while(regionsBuilt.size+reserve>capacity){const victim=[...regionsBuilt].filter(r=>r!==keep).sort((a,b)=>(regionUsed.get(a)||0)-(regionUsed.get(b)||0))[0];if(!victim)break;disposeRegion(victim);}
}
// Each staged scene includes all street exteriors. Going back to the map,
// changing stops or entering the other half of a shared site uses that scene.
function hasVisit(region,place){
 if(!regionsBuilt.has(region))return false;
 if(!stagedVisits||place==='overview')return true;
 const group=builtPlace.get(region);
 return group?.has(place==='forum'?'castle':place)??false;
}
function drawingIds(region,place){
 if(!stagedVisits)return null;
 const ids=place!=='overview'?phoneDetailPlaces(place):
   region==='sagunto'?new Set(['theatre']):region==='coast'?new Set(['grau-vell']):phoneDetailPlaces(place);
 if(region==='sagunto')for(const id of northVisits.keys())ids.add(id);
 return ids;
}

function releaseDrawing(drawing){
 // Never dispose meshes from a drawing that has not been uploaded. Some
 // use the same street geometry and tree crowns as the visible visit.
 drawing.portSea?.dispose();
 drawing.coastEnvironment?.dispose?.();
 if(drawing.photography)return;
 const surface=drawing.terrain??drawing.portTerrain??drawing.coastTerrain;
 for(const tex of new Set([surface?.natural,surface?.photo])){
  const image=tex?.image;
  if(image instanceof HTMLCanvasElement){image.width=0;image.height=0;}
 }
}

// If the browser killed the tab with a spare drawing in memory, give the
// next session the full foreground budget. Normal pagehide clears this flag.
const preparationKey='saguntum-visit-preparation-v1';
let interrupted=false;
try{interrupted=sessionStorage.getItem(preparationKey)==='pending';}catch{}
const allowPrediction=stagedVisits&&!interrupted&&!atlasSafeMode()&&
 new URL(location.href).searchParams.get('preparar')!=='0';
function markPreparation(active){
 try{
  if(active)sessionStorage.setItem(preparationKey,'pending');
  else sessionStorage.removeItem(preparationKey);
 }catch{}
}
let deferUntil=0,hintTimer;
function cameraAtRest(){
 return !animation&&!regionLoads.size&&performance.now()>deferUntil&&resolution?.status().settled;
}
const preparation=visitPreparation({
 idle:()=>!document.hidden&&cameraAtRest()&&$('loading').classList.contains('loaded'),
 release:releaseDrawing,mark:markPreparation,
 async draw(place,job){
  const region=regionOf(byId[place]),ids=drawingIds(region,place);
  const [context]=await Promise.all([
   loadRegionContexts(region,loadAtlasFiles,phoneContextNames(ids)),ensureVisitPlans(place)
  ]);
  await job.checkpoint('model');
  return drawRegion(region,ids,place,context,job);
 }
});

const choices=manualChoices();
function scheduleVisit(hint){
 if(!allowPrediction||!renderer||isLandscape(activeRegion)||!hasVisit(activeRegion,selected)||document.hidden)return;
 if(renderer.capabilities.maxTextureSize<4096||!canPrepare({memory:navigator.deviceMemory,threads:navigator.hardwareConcurrency,connection:navigator.connection,
    safe:renderer.atlasProfile.safe,mode:resolution?.status().mode})){
  preparation.cancel();return;
 }
 const order=tourStep>=0?activeTour.map(stop=>stop.id):tourOrder;
 const from=tourStep>=0?tourStep+1:order.indexOf(selected)+1;
 const learned=tourStep<0?choices.choose(selected,id=>regionOf(byId[id])===activeRegion&&
    !hasVisit(activeRegion,id)&&id!=='castle'):null;
 // Warming files is cheap. Building a whole second district without a
 // destination blocked the first seconds of camera movement on the cover.
 if(!hint&&!learned&&tourStep<0)return;
 const target=hint??learned??nextOutsideGroup(order,from,id=>regionOf(byId[id])!==activeRegion||hasVisit(activeRegion,id));
 // The full castle is exceptionally large. Keep its file cache warm but
 // never overlap its scene with another model in a mobile browser.
 if(!target||target==='castle'||hasVisit(activeRegion,'castle')){
  preparation.cancel();return;
 }
 if(!byId[target]||regionOf(byId[target])!==activeRegion||hasVisit(activeRegion,target))return;
 preparation.schedule(target,hint?400:900);
}

if(interrupted)window.addEventListener('pagehide',()=>markPreparation(false),{once:true});
if(allowPrediction){
 const postpone=()=>{deferUntil=performance.now()+550;};
 for(const event of ['pointerdown','pointerup','wheel','keydown','scroll','resize'])
  window.addEventListener(event,postpone,{capture:true,passive:true});
 window.addEventListener('pointermove',event=>{if(event.buttons)postpone();},{passive:true});
 const hint=event=>{
  const button=event.target.closest?.('[data-place],.hotspot');
  if(!button||button.contains(event.relatedTarget)||event.pointerType==='touch')return;
  const id=button.dataset.place??button.id.slice(5);
  clearTimeout(hintTimer);
  hintTimer=setTimeout(()=>scheduleVisit(id),220);
 };
 document.addEventListener('pointerover',hint);
 document.addEventListener('focusin',hint);
 const drop=()=>{clearTimeout(hintTimer);preparation.cancel();};
 window.addEventListener('pagehide',drop);
 window.addEventListener('pageshow',e=>{if(e.persisted)scheduleVisit();});
 document.addEventListener('webglcontextlost',drop,true);
 navigator.connection?.addEventListener?.('change',()=>scheduleVisit());
 document.addEventListener('visibilitychange',()=>document.hidden?drop():scheduleVisit());
}

async function ensureRegion(region,place,freeView=false){
 if(hasVisit(region,place)){regionUsed.set(region,performance.now());trimRegionCache(region);return;}
 const key=stagedVisits?region+'/'+place:region;
 if(regionLoads.has(key))return regionLoads.get(key);
 const task=buildQueue.then(async()=>{
  const needed=()=>region===activeRegion&&(!stagedVisits||place===selected||(freeView&&selected==='overview'));
  if(!needed())return;
  if(hasVisit(region,place))return;
  const ids=drawingIds(region,place);
  const staged=await preparation.take(place);
  if(!needed()){if(staged)releaseDrawing(staged);return;}
  // Keep the existing city interactive until the next site's documents are ready.
  const context=staged?null:await loadRegionContexts(region,loadAtlasFiles,ids&&phoneContextNames(ids));
  if(!staged&&!needed())return;
  if(stagedVisits)armAtlasVisit(place);
  let transfer;
  if(regionsBuilt.has(region)){
   if(stagedVisits&&!staged&&!isLandscape(region))
    transfer={...districtResources(region),retained:new Set()};
   disposeRegion(region,staged||transfer);
   if(!staged){
    // Give the browser a frame to retire resources before an on-demand build.
    await pause();
    if(!needed()){releaseTransfer(transfer);return;}
   }
  }
  trimRegionCache(region,1);
  $('loading-status').textContent='Preparando la visita…';
  const manual=!staged&&stagedVisits&&!isLandscape(region)&&$('loading').classList.contains('loaded')
   ?manualDrawing(needed):null;
  try{await buildRegion(region,ids,place,context,staged,transfer,manual);}
  catch(error){if(!manual||error!==manual.discarded)throw error;}
 });
 buildQueue=task.catch(()=>{});regionLoads.set(key,task);
 try{await task;}finally{regionLoads.delete(key);}
}

// Start the independent local maps while the monument models are being
// built. Their data still meet in the same order at the ground/streets step.
function prepareSaguntoMap(place,focus){
 const extend=!compactScene||northVisits.has(place);
 const limit=Math.min(renderer.capabilities.maxTextureSize,renderer.atlasProfile?.textureSize??4096);
 const north=northAtlasTerrain(elevation,rawHeight);
 const extension=north.then(async extended=>{
  if(extend){
   try{return await extendSaguntoUrban(geo,extended.data.bounds,extended.sectors,focus);}
   catch(error){console.warn('Contexto de Sagunto',error);}
  }
  return {geo,decks:[]};
 });
 const mosaic=north.then(extended=>extended.photo?
  composeSaguntoPhoto(limit,elevation.bounds,extended.data.bounds,extended.photo,focus):null)
  .catch(error=>({error}));
 const photoCanvas=async()=>{
  const value=await mosaic;
  if(value?.error)throw value.error;
  return value;
 };
 const facades=Promise.all([loadSaguntoFacades(),atlasSafeMode()?null:import('./atlas-regional-buildings.js').catch(()=>null)]);
 // Warm the same modules whose exports are consumed below. In particular
 // the fifteen small ditch refinements no longer wait on fifteen round trips.
 Promise.all([import('./sagunto-west-ground.js'),import('./sagunto-station-context.js'),
  import('./sagunto-sant-miquel.js'),import('./sagunto-doctor-palos.js')]).catch(()=>{});
 return {north,extension,photoCanvas,facades};
}

// Use the very same constructors on demand and in idle slices. Until the
// handoff, even ground bindings and label targets belong to this drawing.
async function drawRegion(region,ids,place,context,job,shared=job?districtResources(region):{}){
 const points={},views={},modelBounds={},added=[];
 const addToRegion=group=>{group.visible=false;added.push(group);};
 const step=async text=>{
  if(!job||job.foreground)$('loading-status').textContent=text;
  if(job)return job.checkpoint(text);
  await pause();
 };
 const cooperate=job?.checkpoint;
 const yieldWork=cooperate||pause;
 let ground;
 const {photography}=shared;
 let saguntoInside,saguntoBridges,saguntoStation,terrain,monuments,city,sacred,civic,urban,glorietaSite,archaeology;
 let portHeritage,portTerrain,portCity,portUrban,portSea;
 let coastHeritage,coastTerrain,coastCity,coastUrban,coastEnvironment;
 const surfaceOf=()=>region==='sagunto'?terrain:region==='puerto'?portTerrain:region==='coast'?coastTerrain:landscapes[region].terrain;
 try{
 const include=id=>!ids||ids.has(id);
 for(const id of registeredScenes.ids()){
  if(include(id)&&regionOf(id)===region)preloadAtlasVisit(byId[id]).catch(()=>{});
 }
 if(streetRegion!==region){readStreet=streetReader();streetRegion=region;}
 const distantCastle=region==='sagunto'&&!include('castle')?readStreet('castle'):null;
 // Prepare the same local ground for the default foreground as for a direct visit.
 const focusPlace=place==='overview'?(region==='sagunto'?'theatre':region==='coast'?'grau-vell':place):
   place==='forum'?'castle':place;
 const locationOnMap=mapSites.find(site=>site.id===focusPlace)?.coordinate;
 const focus=ids&&locationOnMap?project(...locationOnMap):null;
 const terrainOptions={atlasFocus:focus,atlasPhone:compactScene,capabilities:renderer.capabilities,atlasProfile:renderer.atlasProfile};
 const selectedRecords=records=>ids?Object.fromEntries(Object.entries(records).filter(([id])=>include(id))):records;
 const buildingsReady=region==='sagunto'?null:import('./atlas-regional-buildings.js')
   .then(({loadRegionalBuildings})=>loadRegionalBuildings(region,{compact:deviceProfile().mobile,safe:atlasSafeMode(),
     reuse:stagedVisits&&!isLandscape(region),previous:shared.blocks}))
   .catch(error=>{console.warn('Arquitectura regional · se mantiene la cartografía',error);return null;});
 const quay=async(heritage,heightAt,meshHeightAt)=>{
   const {harbour,dockParts}=await import('./puerto-darsena.js');
   const model=harbour({projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt,meshHeightAt,compact:compactScene});
   for(const id of dockParts)heritage.excludedIds.add(id);
   return model;
 };
 const regionCity=async options=>{
  if(ids){
   const anchor=focus;
   options={...options,reserveReplacedBuildings:true,detailBounds:anchor?[{minX:anchor.x-95,maxX:anchor.x+95,minZ:anchor.z-95,maxZ:anchor.z+95}]:[]};
  }else if(atlasSafeMode())options={...options,detailBounds:[],treeLimit:Math.min(options.treeLimit??580,200)};
  const config=registeredScenes.city(options,region,include);
  const result=job?await prepareCity(config,cooperate):createCity(config);
  result.avenues?.maskRoad(surfaceOf().mesh.material,true);
  if(region!=='sagunto'){
    const surface=surfaceOf();
    applySaguntoRoofPhotography(result.buildings,surface.photo,options.data.bounds);
    const adapter=options.regionalBuildings;
    if(adapter){
      ground={features:adapter,adapter};
      const reuse=adapter.takeBlocks?.();
      if(reuse){
        result.reuse=reuse;
        result.buildings.userData.reuse={hits:reuse.hits,blocks:reuse.blocks.size,bytes:reuse.bytes};
      }
    }
  }
  return result;
 };
 let streets;
 if(ids&&!isLandscape(region)){
  const {phoneStreets}=await import('./atlas-phone-streets.js');
  const sites=mapSites.filter(site=>regionOf(site)===region);
  const records={...byId,...landmarks,...portRecords,...coastRecords,theatre:{coordinate:mapSites.find(s=>s.id==='theatre').coordinate}};
  streets=await phoneStreets({read:readStreet,sites,records,area:historicContext,project,include,glorieta:glorietaLayout,
   heightAt:region==='sagunto'?rawHeight:region==='puerto'?portHeight:coastHeight});
 }
 if(region==='sagunto'){
 const {
  'santa-maria-context':churchContextData=null,
  'plaza-mayor-context':plazaContextData=null,
  'juderia-context':juderiaContextData=null,
  'calvario-context':calvarioContextData=null,
  'berenguer-context':berenguerContextData=null,
  'sangre-context':sangreContextData=null,
  'salvador-context':salvadorContextData=null,
  'museo-context':museoContextData=null,
  'portic-context':porticContextData=null,
  'domus-context':domusContextData=null,
  'circo-context':circoContextData=null,
  'necropolis-context':necropolisContextData=null,
  'forum-plaza-context':forumPlazaContextData=null
 }=context;
 const castleFinishes=include('castle')&&!atlasSafeMode()?prepareCastleFinishes():null;
 const mapReady=prepareSaguntoMap(place,compactScene?focus:null);
 if(include('glorieta'))import('./glorieta.js').catch(()=>{});
 await step('Modelando el patrimonio del casco histórico…');
 if(job)await cooperate();
 monuments=createMonuments({include,heightAt:rawHeight,project,data:geo,castleVisit:castleData,theatreVisit:theatreData,deferCastle:true});addToRegion(monuments.group);
 if(job)await cooperate();
 sacred=createSacredHeritage({include,waitForGround:true,heightAt:rawHeight,project,landmarks,data:geo,santaMariaVisit:churchData,santaMariaContext:churchContextData,plazaContext:plazaContextData,calvarioVisit:calvarioData,calvarioContext:calvarioContextData,berenguerContext:berenguerContextData,sangreVisit:sangreData,sangreContext:sangreContextData,salvadorVisit:salvadorData,salvadorContext:salvadorContextData});addToRegion(sacred.group);
 await yieldWork();
 civic=createCivicHeritage({include,waitForGround:true,heightAt:rawHeight,project,landmarks,data:geo,plazaVisit:plazaData,plazaContext:plazaContextData,santaMariaContext:churchContextData,juderiaVisit:juderiaData,juderiaContext:juderiaContextData,berenguerVisit:berenguerData,berenguerContext:berenguerContextData,museoVisit:museoData,museoContext:museoContextData});addToRegion(civic.group);await yieldWork();
 archaeology=createArchaeology({include,waitForGround:true,heightAt:rawHeight,project,records:archaeologyRecords,data:geo,dianaSite:civic.dianaSite,porticVisit:porticData,porticContext:porticContextData,domusVisit:domusData,domusContext:domusContextData,circoVisit:circoData,circoContext:circoContextData,forumPlazaVisit:forumPlazaData,forumPlazaContext:forumPlazaContextData,necropolisVisit:necropolisData,necropolisContext:necropolisContextData});addToRegion(archaeology.group);
 Object.assign(points,monuments.points,sacred.points,civic.points,archaeology.points);Object.assign(views,sacred.views,civic.views,archaeology.views);
 if(include('glorieta')){
 const {createGlorieta}=await import('./glorieta.js');
 glorietaSite=createGlorieta({heightAt:rawHeight,project,layout:glorietaLayout,buildings:atlasGlorietaBuildings(glorietaBuildings),visitData:glorietaData,includeTownHall:!include('ayuntamiento')});
 addToRegion(glorietaSite.group);points.glorieta=glorietaSite.visit.focuses['glorieta-conjunto'].target;
 }
 if(!job&&!regionsBuilt.size)primeRegionTextures(renderer,added);
 const excludeBuildingIds=new Set(landmarkData.sites.flatMap(s=>s.osmIds||[]).filter(id=>id.startsWith('way/')).map(id=>id.split('/')[1]));civic.group.children.forEach(g=>(g.userData.osmContextFootprints||[]).forEach(id=>excludeBuildingIds.add(String(id))));
 for(const id of glorietaSite?.excludedBuildingIds||[])excludeBuildingIds.add(String(id));
 for(const id of streets?.parts||[])excludeBuildingIds.add(id);
 for(const id of [...theatreBuildingIds,...monuments.castleBuildingIds,...(sacred.excludedBuildingIds||[]),...(civic.excludedBuildingIds||[]),...(archaeology.excludedBuildingIds||[])])excludeBuildingIds.add(String(id));
 const excludedRoads=new Set([...(glorietaBuildings.excludedRoadIds||[]).map(String),'733321149','733321150','1419281599',...theatreRoadIds,...monuments.castleRoadIds,...(sacred.excludedRoadIds||[]),...(civic.excludedRoadIds||[]),...(archaeology.excludedRoadIds||[])].map(String));
 const [extended,extension]=await Promise.all([mapReady.north,mapReady.extension]);
 saguntoInside=saguntoBoundary(extended.shape);
 // Only the final approach is redrawn above the hairpin. Keep the two
 // stretches downhill and the reserve road when the visit isn't loaded.
 const summit=include('ermita-sant-cristofol');
 if(job)await cooperate();
 const urbanData={...extension.geo,roads:extension.geo.roads.filter(r=>
  !(summit&&r.id==='733358392:0')&&!excludedRoads.has(String(r.osmId||r.id)))};
 const {westGround}=await import('./sagunto-west-ground.js');
 const {castleWestMeshDetail,neckDetail,westLocalGrade,westOverlay,tresCastelletsLowerGround}=westGround(project,monuments,include('castle'));
 archaeology.forumGround=archaeology.sites['forum-plaza']?.group.userData.ground??streets?.forum;
 if(streets){
  archaeology.exclusions.push(...streets.excavations.exclusions);
  archaeology.vegetationExclusions.push(...streets.excavations.exclusions);
  if(streets.circus)archaeology.vegetationExclusions.push(streets.circus.square.map(ll=>project(...ll)));
  archaeology.vegetationExclusions.push(...streets.streetMasks);
  if(streets.court){
   archaeology.patches.push(streets.court);
   archaeology.exclusions.push(streets.court.polygon);
   archaeology.vegetationExclusions.push(streets.court.polygon);
  }
 }
 const saguntoGround=(x,z)=>{const raw=monuments.surfaceHeight(x,z,extended.heightAt(x,z));return archaeology.forumGround?.terrainHeight(x,z,raw)??raw;};
 if(job)await cooperate();
 urban=createUrbanSurface({data:urbanData,project,heightAt:saguntoGround,patches:[...sacred.patches,...civic.patches,...archaeology.patches],exclusions:[...sacred.exclusions,...civic.exclusions,...archaeology.exclusions,...(glorietaSite?.exclusions||streets?.gardens||[])],openPassageIds:new Set([...(landmarks.juderia.osmIds||[]).map(s=>s.split('/')[1]),...(landmarks.juderia.secondaryGates||[]).map(s=>String(s.id))]),collisionPolygons:landmarkData.sites.filter(s=>s.id!=='juderia'&&s.footprint.length>=3).map(s=>s.footprint.map(c=>project(...c)))});
 await step('Dibujando el relieve y la ortofoto…');terrain=await createTerrain({data:extended.data,shape:extended.shape,photoCanvas:extended.photo?mapReady.photoCanvas:null,meshOptions:{outerStep:14,localDetail:castleWestMeshDetail,phoneCoreMinX:focusPlace==='castle'?-413:undefined},localSurface:{detail:neckDetail,grade:westLocalGrade,overlay:westOverlay},heightAt:urban.groundHeight,patches:[...sacred.patches,...civic.patches,...archaeology.patches],renderer:terrainOptions,cooperate});addToRegion(terrain.group);monuments.buildCastle((x,z)=>tresCastelletsLowerGround.sourceAt(x,z)?terrain.meshHeightAt(x,z):terrain.architectureHeightAt(x,z),terrain.meshHeightAt,castleFinishes?.());
 const groundVisits=[
  monuments?.theatre?.userData?.visit,
  sacred?.sites?.['santa-maria']?.userData?.visit,
  civic?.sites?.['plaza-mayor']?.userData?.visit,
  civic?.sites?.juderia?.userData?.visit,
  sacred?.sites?.calvario?.userData?.visit,
  civic?.sites?.berenguer?.userData?.visit,
  sacred?.sites?.sangre?.userData?.visit,
  sacred?.sites?.salvador?.userData?.visit,
  civic?.sites?.museo?.userData?.visit,
  archaeology?.sites?.portic?.visit,
  archaeology?.sites?.domus?.visit,
  archaeology?.sites?.circo?.visit,
  archaeology?.sites?.['forum-plaza']?.visit,
  archaeology?.sites?.necropolis?.visit
 ];
 for(const visit of groundVisits)if(visit?.bindGround){
  if(job)await cooperate();
  visit.bindGround(terrain.meshHeightAt);
 }
 if(job)await cooperate();
 sacred.measureSites();
 for(const model of [...sacred.group.children,...civic.group.children]){model.updateMatrixWorld(true);modelBounds[model.userData.id||model.name]=new THREE.Box3().setFromObject(model);}
 if(!job&&!regionsBuilt.size)primeRegionTextures(renderer,[terrain.group,monuments.group]);
 const {createStationContext}=await import('./sagunto-station-context.js');
 const {santMiquelPart,createSantMiquel}=await import('./sagunto-sant-miquel.js');
 const {marigilParts,createMarigil}=await import('./sagunto-marigil.js');
 const {infantSchoolParts,createInfantSchool}=await import('./sagunto-blasco.js');
 const {agermanatsParts,createAgermanats}=await import('./sagunto-agermanats.js');
 for(const id of [...marigilParts,...infantSchoolParts,...agermanatsParts])excludeBuildingIds.add(id);
 excludeBuildingIds.add(santMiquelPart);
 if(streets?.paving)streets.paving.add(streets,streets.paving.data,project,urban.groundHeight,terrain.meshHeightAt);
 saguntoBridges=atlasBridgeDecks(extension.decks,project,saguntoInside,terrain.meshHeightAt);
 if(saguntoBridges.segments.length)addToRegion(saguntoBridges.group);
 if(job)await cooperate();
 const stationContext=saguntoStation=createStationContext({buildings:urbanData.buildings,rail:extension.rail||[],project,heightAt:terrain.meshHeightAt,inside:saguntoInside});
 for(const id of stationContext.usedIds)excludeBuildingIds.add(id);
 if(stationContext.group.children.length){applySaguntoRoofPhotography(stationContext.group,terrain.photo,extended.data.bounds);addToRegion(stationContext.group);}
 await step('Preparando las calles de Sagunto…');const [facades,features]=await mapReady.facades;
 const relief=facades&&features?.saguntoRelief(deviceProfile().mobile);
 city=await regionCity({data:urbanData,streetMasks:streets?.streetMasks,saguntoFabric:facades,saguntoRelief:relief,project,heightAt:urban.groundHeight,urban:localDrawing(urban,sacred.group,civic.group,archaeology.group),terrainHeightAt:terrain.meshHeightAt,castlePhoneSlope:compactScene&&focusPlace==='castle',inBounds:saguntoInside,excludeBuildingIds,exclusions:[...sacred.exclusions,...civic.exclusions,...archaeology.exclusions,...(glorietaSite?.exclusions||streets?.gardens||[])],vegetationExclusions:[...saguntoBridges.vegetationExclusions,...(archaeology.vegetationExclusions||[]),...(glorietaSite?.exclusions||streets?.gardens||[]),...(monuments.theatre?.userData.vegetationExclusions||[]),...(monuments.castle?.userData.vegetationExclusions||[])]});
 if(relief)ground={features,adapter:relief};
 if(job)await cooperate();
 if(streets?.circus)streets.paving.plant(city.vegetation,streets.circus.trees,project,terrain.meshHeightAt);
 applySaguntoRoofPhotography(city.buildings,terrain.photo,extended.data.bounds);addToRegion(city.group);
 // Anchor only the existing low Castell railing to the street actually
 // drawn in this Atlas. The territorial street already follows its DEM.
 if(monuments.theatre&&city.castellMountHeight)monuments.theatre.userData.environs.bindGround(monuments.theatre,terrain.meshHeightAt,city.castellMountHeight);
 const {createDoctorPalosEnvelopes}=await import('./sagunto-doctor-palos.js');
 fitTheatreGraniteTerrain(terrain.mesh.geometry,city.roads);
 if(job)await cooperate();
 const palos=createDoctorPalosEnvelopes({T:THREE,projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt:terrain.meshHeightAt,inside:saguntoInside});
 if(palos.children.length)city.buildings.add(palos);
 const northOptions={projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt:terrain.meshHeightAt,compact:compactScene};
 city.buildings.add(createMarigil(northOptions),createInfantSchool(northOptions),createAgermanats(northOptions));
 city.buildings.add(createSantMiquel({projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt:terrain.meshHeightAt,compact:compactScene}));
 const cuts=Object.values(archaeology.sites).flatMap(s=>s.currentMasks||[s.currentMask]).filter(mask=>mask&&mask.permanent!==false);
 if(streets){
  cuts.push(...streets.excavations.cuts);
  streets.excavations.seal(streets.group,terrain.meshHeightAt);
 }
 if(job)await cooperate();
 openPermanentExcavations([terrain.mesh,city.group,monuments.group,sacred.group,civic.group],cuts);
 // Open the small present-day Almenara deposit in the terrain only.
 openPermanentExcavations([terrain.mesh],monuments.castle?.userData.currentMasks||[]);


 }else if(region==='puerto'){
 const {
  'horno-context':hornoContextData=null,
  'talleres-context':talleresContextData=null,
  'museo-industrial-context':museoIndustrialContextData=null,
  'gerencia-context':gerenciaContextData=null,
  'casino-context':casinoContextData=null,
  'begona-context':begonaContextData=null,
  'economato-context':economatoContextData=null,
  'barrio-context':barrioContextData=null,
  'sanatorio-context':sanatorioContextData=null
 }=context;
 const edgeReady=Promise.all([import('./puerto-mar.js'),import('./puerto-orilla.js'),
   import('./ciudad-litoral.js').then(async m=>{await m.prepareLonja();return m;}),readAtlasDocument('pantalan-context').catch(error=>{
   console.warn('Acceso al Pantalán con cartografía general',error);return {};
 })]);
 await step('Modelando el patrimonio industrial del Puerto…');
 portHeritage=createPortHeritage({heightAt:portHeight,project,records:selectedRecords(portRecords),data:portGeo,hornoVisit:hornoData,hornoContext:hornoContextData,talleresVisit:talleresData,talleresContext:talleresContextData,museoIndustrialVisit:museoIndustrialData,museoIndustrialContext:museoIndustrialContextData,gerenciaVisit:gerenciaData,gerenciaContext:gerenciaContextData,casinoVisit:casinoData,casinoContext:casinoContextData,begonaVisit:begonaData,begonaContext:begonaContextData,economatoVisit:economatoData,economatoContext:economatoContextData,barrioVisit:barrioData,barrioContext:barrioContextData,sanatorioVisit:sanatorioData,sanatorioContext:sanatorioContextData});addToRegion(portHeritage.group);
 Object.assign(points,portHeritage.points);Object.assign(views,portHeritage.views);Object.assign(modelBounds,portHeritage.bounds);
 const excludedParents=new Set(Object.values(portRecords).flatMap(r=>r.catastroBuildingIds||[]));
 for(const b of portGeo.buildings)if(String(b.id).startsWith('cat-')&&excludedParents.has(String(b.id).slice(4).split('_part')[0]))portHeritage.excludedIds.add(String(b.id));
 const {createFornas,stadiumParts}=await import('./puerto-fornas.js');
 if(job)await cooperate();
 // The stadium uses the unmodified regional DEM, independent of visit cuts.
 const stadium=createFornas({projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt:portHeight,compact:compactScene},shared.stadium);
 for(const id of stadiumParts)portHeritage.excludedIds.add(id);
 const portExcludedRoads=new Set(['447370841',...(portHeritage.excludedRoadIds||[])].map(String));
 const [{portEdge},{beachSlope},{lonjaGrade,lonjaDetail},contextData]=await edgeReady;
 const waterfront=portEdge({heightAt:portHeight,project,records:coastRecords,geo:portGeo,contextData});
 const portUrbanData={...portGeo,roads:waterfront.roads.filter(r=>!portExcludedRoads.has(String(r.osmId||r.id)))};
 if(job)await cooperate();
 portUrban=createUrbanSurface({data:portUrbanData,project,heightAt:portHeight,patches:portHeritage.patches,exclusions:portHeritage.exclusions,collisionPolygons:Object.values(portHeritage.sites).flatMap(s=>s.collisionPolygons||[])});
 await step('Dibujando la llanura del Puerto…');
 const dockHeight=lonjaGrade(portUrban.groundHeight,project,atlasToUtm),sandHeight=beachSlope(dockHeight,project,atlasToUtm);
 portTerrain=await createTerrain({data:portElevation,heightAt:beachSlope(dockHeight,project,atlasToUtm,true),renderer:terrainOptions,cooperate,photography,patches:portHeritage.patches,shape:portShape,meshOptions:{...portMeshOptions,localDetail:[...(portMeshOptions.localDetail||[]),...lonjaDetail(project)]},photoUrl:'./assets/data/port-orthophoto.jpg'});addToRegion(portTerrain.group);portHeritage.bindGround?.(portTerrain.meshHeightAt);
 if(job)await cooperate();
 portSea=waterfront.attach(portTerrain,portHeritage,mobile(),reduced);
 addToRegion(portSea.group);
 await step('Levantando las manzanas de la ciudad factoría…');
 const [{beachfront},{shoreIds},docks]=await Promise.all([
   import('./puerto-playa.js'),import('./puerto-playa-data.js'),quay(portHeritage,portHeight,portTerrain.meshHeightAt)]);
 if(job)await cooperate();
 const beach=beachfront({sandHeight,projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),heightAt:portHeight,meshHeightAt:portTerrain.meshHeightAt,compact:compactScene});
 for(const id of shoreIds)portHeritage.excludedIds.add(id);
 portCity=await regionCity({regionalBuildings:await buildingsReady,data:portUrbanData,project,heightAt:portUrban.groundHeight,urban:portUrban,terrainHeightAt:portTerrain.meshHeightAt,inBounds:(x,z,m=0)=>inPortBounds(x,z,m)&&!waterfront.mask.isWater(x,z),excludeBuildingIds:portHeritage.excludedIds,exclusions:portHeritage.exclusions,vegetationExclusions:portHeritage.vegetationExclusions,detailBounds:portMeshOptions.core,treeLimit:720});addToRegion(portCity.group);

 portCity.stadium={geometry:stadium.geometry,parts:stadium.userData.parts};
 portCity.harbour=docks;portCity.beach=beach;portCity.buildings.add(stadium,docks.group,beach.group);portCity.group.add(portSea.access.group);
 }else if(region==='coast'){

 const {
  'pantalan-context':pantalanContextData=null,
  'grau-context':grauContextData=null
 }=context;
 await step('Modelando el pantalán y el Grau Vell…');
 coastHeritage=createCoastHeritage({heightAt:coastHeight,project,records:selectedRecords(coastRecords),data:coastGeo,pantalanPaseoVisit:pantalanPaseoData,pantalanMaritimoVisit:pantalanMaritimoData,pantalanContextData,grauVisit:grauData,grauContextData});addToRegion(coastHeritage.group);Object.assign(points,coastHeritage.points);Object.assign(views,coastHeritage.views);Object.assign(modelBounds,coastHeritage.bounds);
 const parents=new Set(Object.values(coastRecords).flatMap(r=>r.catastroBuildingIds||[]));for(const b of coastGeo.buildings)if(String(b.id).startsWith('cat-')&&parents.has(String(b.id).slice(4).split('_part')[0]))coastHeritage.excludedIds.add(String(b.id));
 const ground=waterMask.groundHeight(coastHeight);
 const excludedRoadIds=new Set(Object.values(coastHeritage.sites).flatMap(s=>s.excludedRoadIds||[]).map(String));
 const coastalSource=applyCoastContextRoads(applyCoastContextRoads(coastGeo,pantalanContextData),grauContextData);
 const coastalUrbanData={...coastalSource,roads:coastalSource.roads.filter(r=>!excludedRoadIds.has(String(r.osmId||r.id))&&!r.coordinates.some(c=>{const p=project(...c);return waterMask.isWater(p.x,p.z);}))};
 if(job)await cooperate();
 coastUrban=createUrbanSurface({data:coastalUrbanData,project,heightAt:ground,patches:coastHeritage.patches,collisionPolygons:Object.values(coastHeritage.sites).flatMap(s=>s.collisionPolygons||[])});
 await step('Dibujando la costa y sus reflejos…');
 coastTerrain=await createTerrain({data:coastElevation,heightAt:coastUrban.groundHeight,renderer:terrainOptions,cooperate,photography,patches:coastHeritage.patches,shape:coastShape,meshOptions:coastMeshOptions,photoUrl:'./assets/data/coast-orthophoto.jpg'});addToRegion(coastTerrain.group);coastHeritage.bindGround(coastTerrain.meshHeightAt);
 if(job)await cooperate();
 const docks=await quay(coastHeritage,coastHeight,coastTerrain.meshHeightAt);
 coastCity=await regionCity({regionalBuildings:await buildingsReady,data:coastalUrbanData,project,heightAt:coastUrban.groundHeight,urban:coastUrban,terrainHeightAt:coastTerrain.meshHeightAt,inBounds:(x,z,m=0)=>inCoastBounds(x,z,m)&&!waterMask.isWater(x,z),excludeBuildingIds:coastHeritage.excludedIds,exclusions:coastHeritage.exclusions,vegetationExclusions:coastHeritage.vegetationExclusions,detailBounds:[{minX:3150,maxX:4100,minZ:4450,maxZ:5100},{minX:5250,maxX:6200,minZ:2350,maxZ:3050}],treeLimit:320});addToRegion(coastCity.group);
 coastCity.harbour=docks;coastCity.buildings.add(docks.group);
 if(job)await cooperate();
 coastEnvironment=createCoastEnvironment({data:coastWater,project,heightAt:coastHeight,mask:waterMask,mobile:mobile(),reduced});addToRegion(coastEnvironment.group);coastHeritage.grauContext?.applyCoastalVegetationMask?.(coastEnvironment.vegetation);

 }else if(isLandscape(region)){
 const land=await ensureLandscapeData(region),cfg=landscapeConfig[region],record=Object.values(landscapeRecords).find(r=>r.region===region);
 await step('Dibujando el relieve de '+cfg.title+'…');
 let regionHeight=land.height;
 if(region==='palancia'){
  const [relief,plants]=await Promise.all([import('./ciudad-litoral.js'),import('./ciudad-palancia.js')]);
  await Promise.all([relief.prepareLonja(),plants.preparePalancia()]);
  regionHeight=relief.deltaGrade(regionHeight,project,atlasToUtm);
 }
 land.mask=createLandscapeWaterMask(land.water,project);const excludedRoads=landscapeRoadExclusions(record),ground=land.mask.groundHeight(regionHeight,region==='almarda');
 if(region==='palancia'&&!ids){
  land.context=createMonuments({heightAt:ground,project,data:historicContext,castleVisit:castleData,theatreVisit:theatreData,deferCastle:true});addToRegion(land.context.group);
  for(const id of [...theatreRoadIds,...land.context.castleRoadIds])excludedRoads.add(String(id));
 }
 const cityData={...land.geo,castlePolygon:region==='palancia'?historicContext.castlePolygon:[],theatrePolygon:region==='palancia'?historicContext.theatrePolygon:[],roads:land.geo.roads.filter(r=>!excludedRoads.has(String(r.osmId||r.id)))};
 land.urban=createUrbanSurface({data:cityData,project,heightAt:land.context?(x,z)=>land.context.surfaceHeight(x,z,ground(x,z)):ground,roadSampleStep:5});
 land.terrain=await createTerrain({data:land.elevation,heightAt:land.urban.groundHeight,renderer:terrainOptions,cooperate,shape:cfg.shape,meshOptions:{core:cfg.core,coreStep:cfg.coreStep,outerStep:cfg.outerStep},photoUrl:`./assets/data/${region}-orthophoto.jpg`});addToRegion(land.terrain.group);
 if(region==='almarda'||region==='marjal'){
  const {channelBed,channelReaches,lagoonReaches}=await import('./channel-bed.js');
  const reaches=region==='marjal'?lagoonReaches(land.mask.surfaces):channelReaches(project);
  channelBed(land.terrain.mesh.geometry,reaches);
 }
 if(land.context){land.context.buildCastle(land.terrain.meshHeightAt);land.context.theatre.userData.visit.bindGround(land.terrain.meshHeightAt);}
 await step('Preparando la vegetación y los puntos de observación…');
 land.heritage=createLandscapeHeritage(region,{heightAt:land.terrain.meshHeightAt,project,records:landscapeRecords,data:land.geo});addToRegion(land.heritage.group);Object.assign(points,land.heritage.points);Object.assign(views,land.heritage.views);Object.assign(modelBounds,land.heritage.bounds);
 for(const site of Object.values(land.heritage.sites))prepareLandscape(site);
 land.density=landscapeDetail(land.heritage.group);
 if(land.context)for(const id of [...theatreBuildingIds,...land.context.castleBuildingIds])land.heritage.excludedIds.add(String(id));
 await step('Levantando los edificios del entorno…');
 let banks;
 if(region==='palancia'){
  const {palanciaNeighbours}=await import('./palancia-neighbours.js');
  banks=palanciaNeighbours({project,projectUtm:(x,z)=>project(...sectorToAtlas(x,z)),northVisits,
    renderer,compact:compactScene,heightAt:land.terrain.meshHeightAt});
  for(const key of banks.parts)land.heritage.excludedIds.add(key);
  land.heritage.sites['rio-palancia'].currentGroup.add(banks.monuments);
 }
 // Natural landscapes keep fine architectural details concentrated near mapped settlements.
 const detailBounds=region==='marjal'?{minX:850,maxX:1110,minZ:5090,maxZ:5320}:region==='almarda'?{minX:6650,maxX:7200,minZ:-3500,maxZ:-2700}:{minX:-300,maxX:600,minZ:-800,maxZ:200};
 land.city=await regionCity({regionalBuildings:await buildingsReady,data:cityData,project,heightAt:land.urban.groundHeight,urban:land.urban,terrainHeightAt:land.terrain.meshHeightAt,inBounds:(x,z,m=0)=>inLandscapeBounds(cfg.shape)(x,z,m)&&!land.mask.isWater(x,z),excludeBuildingIds:land.heritage.excludedIds,exclusions:land.heritage.exclusions,vegetationExclusions:[...land.heritage.vegetationExclusions,...(land.context?.theatre?.userData.vegetationExclusions||[])],detailBounds,treeLimit:region==='palancia'?850:240,marjalEraReserve:region==='marjal'});addToRegion(land.city.group);
 if(banks)land.city.buildings.add(banks.buildings);
 land.environment=createLandscapeEnvironment({data:land.water,project,mask:land.mask,mobile:mobile(),reduced});addToRegion(land.environment.group);land.environment.setLight(lightMode);
 }

 const district=region==='sagunto'?city:region==='puerto'?portCity:region==='coast'?coastCity:landscapes[region].city;
 if(job){
  if(!job.foreground&&surfaceOf().group.userData.textureWarning)throw Error('Ortofoto incompleta');
  await cooperate('buffers');
  await prepareVisitBuffers(added,cooperate);
  district.buildings.userData.streetBlocks=partitionStreets(district);
  if(job.foreground)await cooperate();
 }
 return {focus,focusPlace,include,added,points,views,modelBounds,ground,streets,photography,skyline:await distantCastle,
  saguntoInside,saguntoBridges,saguntoStation,terrain,monuments,city,sacred,civic,urban,glorietaSite,archaeology,
  portHeritage,portTerrain,portCity,portUrban,portSea,
  coastHeritage,coastTerrain,coastCity,coastUrban,coastEnvironment
 };
 }catch(error){
  if(!isLandscape(region))releaseDrawing({terrain,portTerrain,coastTerrain,portSea,coastEnvironment,photography});
  throw error;
 }finally{
  // Some scene callbacks outlive this scope. Never chain old districts.
  shared.blocks=shared.stadium=undefined;
 }
}

async function buildRegion(region,ids,place,context,staged,transfer,manual){
 renderer.atlasPhone=compactScene;
 let drawing;
 try{drawing=staged||await drawRegion(region,ids,place,context,manual,transfer);}
 finally{releaseTransfer(transfer,drawing);}
 const {focus,focusPlace,include,added,ground,streets,skyline}=drawing;
 const beforeAttach=added.length;
 const addToRegion=group=>{group.visible=false;scene.add(group);added.push(group);};
 const task=(async()=>{
 renderer.atlasFocus=focus;
 Object.assign(points,drawing.points);Object.assign(views,drawing.views);Object.assign(modelBounds,drawing.modelBounds);
 for(const group of added)scene.add(group);
 if(region==='sagunto'){
  ({saguntoInside,saguntoBridges,saguntoStation,terrain,monuments,city,sacred,civic,urban,glorietaSite,archaeology}=drawing);
  nocturne?.set(realismUniforms.night.value,saguntoInside);
  excavation=createExcavationController({scene,renderer,sites:{...Object.fromEntries(Object.entries(archaeology.sites).filter(([id])=>id!=='forum-plaza')),...(berenguerVisit()?.sectionMask?{berenguer:{id:'berenguer',cut:berenguerVisit().sectionMask,point:civic.points.berenguer,views:civic.views.berenguer}}:{})},contextRoots:(site,mask)=>[city.group,monuments.group,sacred.group,civic.group,...(site?.id==='circo'&&mask.includeSiteContext?Object.values(archaeology.sites).filter(other=>other!==site).map(other=>other.group):[])],terrainMeshes:[terrain.mesh,...terrain.group.children.filter(o=>o.name==='Zócalos bajo las cimentaciones')],heightAt:urban.groundHeight});excavation.group.visible=false;added.push(excavation.group);
 }else if(region==='puerto'){
  ({portHeritage,portTerrain,portCity,portUrban,portSea}=drawing);
  portSea.setLight(lightMode);
 }else if(region==='coast'){
  ({coastHeritage,coastTerrain,coastCity,coastUrban,coastEnvironment}=drawing);
  for(const[id,mode]of Object.entries(coastModes))coastHeritage.setMode(id,mode);
  coastEnvironment.setLight(lightMode);
 }
 if(ground){
  regionalCity(region).updatePhotography=ground.features.registerRegionalGround(ground.adapter,regionTerrain(region),renderer);
  idleRegionalGround=ground.features.idleRegionalGround;
 }
 // The markings and palace threshold share the street surface drawn by the Glorieta.
 await registeredScenes.build(region,{project,renderer,heightAt:regionTerrain(region).meshHeightAt,
  heightFor:id=>id==='ayuntamiento'?rawHeight:null},addToRegion,points,include);
 if(ids&&!isLandscape(region)){
  // Attach the distant landmarks to the same layer and lifetime as the native geometry.
  const group=(region==='sagunto'?monuments:region==='puerto'?portHeritage:coastHeritage).group;
  if(skyline){
    group.add(skyline.mesh);points.castle=skyline.anchor;
    group.userData.castleOverviewTriangles=skyline.triangles;
  }
  if(streets){
    group.add(streets.group);
    if(streets.square)monuments.square=streets.square;
    group.userData.streetModels=[...streets.models,...(skyline?['castle']:[])];
    for(const id of streets.models){
     const site=mapSites.find(s=>s.id===id),p=project(...site.coordinate);
     points[id]=streets.baked.get(id)?.anchor||new THREE.Vector3(p.x,regionTerrain(region).meshHeightAt(p.x,p.z)+3,p.z);
    }
  }
  const complete=id=>id==='castle'&&skyline||streets?.models.has(id)||include(id);
  if(catalog.some(c=>regionOf(c)===region&&!complete(c.id)))await addDistantPlaces({region,include:complete,project,heightAt:regionTerrain(region).meshHeightAt,group,points});
 }
 const rooms=region==='sagunto'?[sacred?.sites?.salvador,civic?.sites?.museo,glorietaSite?.group,
   archaeology?.sites?.portic?.group,archaeology?.sites?.domus?.group]:
  region==='puerto'?['museo-industrial','talleres','horno'].map(id=>portHeritage?.sites?.[id]?.group):[];
 if(rooms.length&&renderer.isWebGLRenderer)roomLights.set(region,lightRooms(rooms));
 const district=regionalCity(region);
 if(district&&ids&&!isLandscape(region)&&!renderer.atlasProfile.safe){
  district.closeSites=mapSites.filter(site=>regionOf(site)===region&&points[site.id]).map(site=>({
   id:site.id,...project(...site.coordinate),radius:site.id==='castle'?110:site.id.startsWith('pantalan-')?85:48
  }));
 }
 if(district&&!renderer.atlasProfile.safe){
   const land=landscapes[region],data=land?.geo??(region==='puerto'?portGeo:region==='coast'?coastGeo:geo);
   const environment=land?.environment??(region==='puerto'?portSea:region==='coast'?coastEnvironment:null);
   district.backdrop=regionalBackdrop({region,project,terrain:regionTerrain(region),city:district,environment,data,compact:mobile()});
 }
 // Both the full model and the skyline store a cinematic look-at point.
 // The label belongs to the surveyed castle, on the rendered hill itself.
 if(region==='sagunto'){
  const site=mapSites.find(site=>site.id==='castle'),{x,z}=project(...site.coordinate);
  points.castle=new THREE.Vector3(x,terrain.meshHeightAt(x,z)+3,z);
 }
 if(stagedVisits){
  // The cooperative district is packed and partitioned. Only the newly attached
  // registered visits and the exterior layer still need the same treatment.
  packVisitBuffers(staged||manual?[...added.slice(beforeAttach),streets.group]:added);
 }
 if(district&&stagedVisits&&!staged&&!manual)district.buildings.userData.streetBlocks=partitionStreets(district);
 builtPlace.set(region,place==='overview'?new Set([focusPlace]):phoneDetailPlaces(place));
 modelBuilds++;
 const surfaceMode=$('terrain-photo').classList.contains('active')?'photo':'art';regionTerrain(region)?.setMode(surfaceMode);
 regionsBuilt.add(region);regionRoots.set(region,added);regionUsed.set(region,performance.now());applyRegionVisibility();updateStatus();
 })();try{await task;}catch(error){
  // Retry owns only the partial roots built during this attempt.
  regionalCity(region)?.backdrop?.dispose();
  registeredScenes.dispose(region);
  if(region==='sagunto')excavation?.dispose();if(region==='puerto')portSea?.dispose();if(region==='coast')coastEnvironment?.dispose?.();if(isLandscape(region))landscapes[region]?.environment?.dispose?.();
  const geometries=new Set(),materials=new Set(),textures=new Set();for(const root of added){scene.remove(root);root.traverse(o=>{for(const m of o.userData?.ownedResources?.materials||[])materials.add(m);for(const t of o.userData?.ownedResources?.textures||[])textures.add(t);if(o.isInstancedMesh)o.dispose();if(o.userData?.sharedCrown)return;if(o.geometry)geometries.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:o.material?[o.material]:[]){materials.add(m);for(const v of Object.values(m))if(v?.isTexture)textures.add(v);}});}for(const geometry of geometries)geometry.dispose();for(const m of materials)m.dispose();for(const t of textures)t.dispose();
  const ids=catalog.filter(c=>regionOf(c)===region).map(c=>c.id);if(region==='sagunto')ids.push('forum');for(const id of ids){delete points[id];delete views[id];delete modelBounds[id];}
  if(region==='sagunto'){glorietaSite=monuments=sacred=civic=archaeology=terrain=city=urban=excavation=saguntoStation=saguntoBridges=undefined;}else if(region==='puerto'){portHeritage=portTerrain=portCity=portUrban=portSea=undefined;}else if(region==='coast'){coastHeritage=coastTerrain=coastCity=coastUrban=coastEnvironment=undefined;}else{const l=landscapes[region];if(l){l.heritage=l.terrain=l.city=l.urban=l.environment=l.context=undefined;}}
  regionsBuilt.delete(region);applyRegionVisibility();updateStatus();throw error;
 }
}
// Report sites with a constructed model, never count a marker or a distant mesh.
function nativePlaces(){
 if(!regionsBuilt.has(activeRegion))return [];
 const sites=isLandscape(activeRegion)?landscapes[activeRegion]?.heritage?.sites:
   activeRegion==='coast'?coastHeritage?.sites:null;
 return catalog.filter(c=>regionOf(c)===activeRegion&&(guidedVisit(c.id)?.model||sites?.[c.id])).map(c=>c.id);
}
function streetPlaces(){
 if(!regionsBuilt.has(activeRegion)||!stagedVisits)return [];
 const side=activeRegion==='sagunto'?monuments:activeRegion==='puerto'?portHeritage:activeRegion==='coast'?coastHeritage:null;
 return side?.group?.userData.streetModels?.slice()||[];
}
function updateStatus(){
 window.atlasStatus={get blender(){return blenderDetail?.state;},get preparation(){return preparation.status();},programReuse:renderer?.streamPrograms,illumination:nocturne?.stats,lighting:lightMode,beach:regionalCity(activeRegion)?.beach?.stats,horizon:regionalCity(activeRegion)?.backdrop?.stats,harbour:regionalCity(activeRegion)?.harbour?.stats,portWater:portSea?.stats,get avenues(){return activeAvenues?.stats;},get nativePlaces(){return nativePlaces();},get streetPlaces(){return streetPlaces();},buildings:regionalCity(activeRegion)?.buildings.userData,saguntoStation:saguntoStation?{...saguntoStation.stats,visible:saguntoStation.group.visible,bridgeSegments:saguntoBridges?.segments.length??0}:null,get stop(){return guidedVisit()?.stopId??landscapeFocus??coastFocus??null;},ready,theme:getTheme(),forumPlaza:{selected:visitStates['forum-plaza'].stopId,readingMode:visitStates['forum-plaza'].readingMode,visit:visitStates['forum-plaza'].guide?.getState(),geometry:forumPlazaVisit()?.stats},grauVell:{selected:visitStates['grau-vell'].stopId,readingMode:visitStates['grau-vell'].readingMode,sectionOpen:visitStates['grau-vell'].sectionOpen,visit:visitStates['grau-vell'].guide?.getState(),geometry:coastHeritage?.sites['grau-vell']?.visit?.stats,context:coastHeritage?.grauContext?.stats},pantalan:Object.fromEntries([...pantalanIds].map(id=>[id,{selected:visitStates[id].stopId,readingMode:visitStates[id].readingMode,mode:coastModes[id],inspection:visitStates[id].sectionOpen,visit:visitStates[id].guide?.getState(),geometry:coastHeritage?.sites[id]?.visit?.stats}])),sanatorio:{selected:visitStates.sanatorio.stopId,readingMode:visitStates.sanatorio.readingMode,sectionOpen:visitStates.sanatorio.sectionOpen,visit:visitStates.sanatorio.guide?.getState(),geometry:sanatorioVisit()?.stats,context:portHeritage?.sanatorioContext?.stats},barrioObrero:{selected:visitStates['barrio-obrero'].stopId,readingMode:visitStates['barrio-obrero'].readingMode,sectionOpen:visitStates['barrio-obrero'].sectionOpen,visit:visitStates['barrio-obrero'].guide?.getState(),geometry:barrioVisit()?.stats,context:portHeritage?.barrioContext?.stats},economato:{selected:visitStates.economato.stopId,readingMode:visitStates.economato.readingMode,sectionOpen:visitStates.economato.sectionOpen,visit:visitStates.economato.guide?.getState(),geometry:economatoVisit()?.stats,context:portHeritage?.economatoContext?.stats},begona:{selected:visitStates.begona.stopId,readingMode:visitStates.begona.readingMode,sectionOpen:visitStates.begona.sectionOpen,visit:visitStates.begona.guide?.getState(),geometry:begonaVisit()?.stats,context:portHeritage?.begonaContext?.stats},casino:{selected:visitStates.casino.stopId,readingMode:visitStates.casino.readingMode,sectionOpen:visitStates.casino.sectionOpen,visit:visitStates.casino.guide?.getState(),geometry:casinoVisit()?.stats,context:portHeritage?.casinoContext?.stats},gerencia:{selected:visitStates.gerencia.stopId,readingMode:visitStates.gerencia.readingMode,sectionOpen:visitStates.gerencia.sectionOpen,visit:visitStates.gerencia.guide?.getState(),geometry:gerenciaVisit()?.stats,context:portHeritage?.gerenciaContext?.stats},museoIndustrial:{selected:visitStates['museo-industrial'].stopId,readingMode:visitStates['museo-industrial'].readingMode,sectionOpen:visitStates['museo-industrial'].sectionOpen,visit:visitStates['museo-industrial'].guide?.getState(),geometry:museoIndustrialVisit()?.stats,context:portHeritage?.museoIndustrialContext?.stats},talleres:{selected:visitStates.talleres.stopId,readingMode:visitStates.talleres.readingMode,sectionOpen:visitStates.talleres.sectionOpen,visit:visitStates.talleres.guide?.getState(),geometry:talleresVisit()?.stats,context:portHeritage?.talleresContext?.stats},horno:{selected:visitStates.horno.stopId,readingMode:visitStates.horno.readingMode,sectionOpen:visitStates.horno.sectionOpen,visit:visitStates.horno.guide?.getState(),geometry:hornoVisit()?.stats,context:portHeritage?.hornoContext?.stats},necropolis:{selected:visitStates.necropolis.stopId,readingMode:visitStates.necropolis.readingMode,mode:excavation?.state.selected==='necropolis'?excavation.state.mode:'current',sector:excavation?.state.selected==='necropolis'?excavation.state.focusId:null,visit:visitStates.necropolis.guide?.getState(),geometry:necropolisVisit()?.stats},circo:{selected:visitStates.circo.stopId,readingMode:visitStates.circo.readingMode,mode:excavation?.state.selected==='circo'?excavation.state.mode:'current',visit:visitStates.circo.guide?.getState(),geometry:circoVisit()?.stats},domus:{selected:visitStates.domus.stopId,readingMode:visitStates.domus.readingMode,mode:excavation?.state.selected==='domus'?excavation.state.mode:'current',visit:visitStates.domus.guide?.getState(),geometry:domusVisit()?.stats},portic:{selected:visitStates.portic.stopId,readingMode:visitStates.portic.readingMode,mode:excavation?.state.selected==='portic'?excavation.state.mode:'current',visit:visitStates.portic.guide?.getState(),geometry:porticVisit()?.stats},museo:{selected:visitStates.museo.stopId,readingMode:visitStates.museo.readingMode,sectionOpen:visitStates.museo.sectionOpen,visit:visitStates.museo.guide?.getState(),geometry:museoVisit()?.stats},salvador:{selected:visitStates.salvador.stopId,readingMode:visitStates.salvador.readingMode,sectionOpen:visitStates.salvador.sectionOpen,visit:visitStates.salvador.guide?.getState(),geometry:salvadorVisit()?.stats},sangre:{selected:visitStates.sangre.stopId,readingMode:visitStates.sangre.readingMode,sectionOpen:visitStates.sangre.sectionOpen,visit:visitStates.sangre.guide?.getState(),geometry:sangreVisit()?.stats},berenguer:{selected:visitStates.berenguer.stopId,readingMode:visitStates.berenguer.readingMode,sectionOpen:visitStates.berenguer.sectionOpen,visit:visitStates.berenguer.guide?.getState(),geometry:berenguerVisit()?.stats},diana:{selected:visitStates.diana.stopId,visit:visitStates.diana.guide?.getState(),mode:excavation?.state.selected==='diana'?excavation.state.mode:'current'},castle:{selected:castleStopId,readingMode:castleReadingMode,visit:castleGuide?.getState(),geometry:castleVisit()?.stats},theatre:{selected:theatreStopId,presentationMode:theatreEra,historicalView:theatreEarlierLayer?.viewId??null,get earlierGroundSource(){return theatreEarlierLayer?.ground.patch.userData.terrainSource??null;},earlierGroundTriangles:theatreEarlierLayer?.ground.counts.near??0,readingMode:theatreReadingMode,sectionOpen:theatreSectionOpen,visit:theatreGuide?.getState(),geometry:theatreVisit()?.stats},santaMaria:{selected:churchStopId,readingMode:churchReadingMode,sectionOpen:churchSectionOpen,visit:churchGuide?.getState(),geometry:churchVisit()?.stats},plazaMayor:{selected:plazaStopId,readingMode:plazaReadingMode,sectionOpen:plazaSectionOpen,visit:plazaGuide?.getState(),geometry:plazaVisit()?.stats},juderia:{selected:juderiaStopId,readingMode:juderiaReadingMode,visit:juderiaGuide?.getState(),geometry:juderiaVisit()?.stats},calvario:{selected:calvarioStopId,readingMode:calvarioReadingMode,visit:calvarioGuide?.getState(),geometry:calvarioVisit()?.stats},mode:renderer?'3d':'2d',renderer:renderer?'Three.js r180':null,places:catalog.length,regions:regionCounts,activeRegion,loadedRegions:[...regionsBuilt],selected,landscapeFocus,coastalModes:{...coastModes},memoryPolicy:{modelBuilds,detail:stagedVisits&&hasVisit(activeRegion,selected)?selected:null,maximumBuiltRegions:deviceProfile().mobile||atlasSafeMode()?1:2},landscapes:Object.fromEntries(Object.entries(landscapes).map(([r,l])=>[r,{loaded:!!l.geo,built:regionsBuilt.has(r),buildings:l.city?.buildings.userData,roads:l.city?.roads.userData,heritage:l.heritage?.stats,water:l.environment?.stats}])),navigation:'Orbit with low observation viewpoints',coast:coastHeritage?{terrain:{samples:coastElevation.width*coastElevation.height,mesh:coastTerrain?.mesh.geometry.userData},buildings:coastCity?.buildings.userData,roads:coastCity?.roads.userData,heritage:coastHeritage.stats,ground:coastUrban?.stats,water:coastEnvironment?.stats}:null};
}

const approaching=proximityVisitor();
let proximityPending=false,proximityFailed=false,nextMapHint=0;
function approachExterior(district,now){
 if(!district?.closeSites||proximityFailed||proximityPending||regionLoads.size||selected!=='overview'||
  tourStep>=0||!controls.enabled||!$('visit-progress').hidden||!atlasPanelsClosed()||
  !document.querySelector('[data-layer=monuments]').checked)return;
 const region=activeRegion;
 const range=camera.position.distanceTo(controls.target);
 if(allowPrediction&&range>140&&now>=nextMapHint&&cameraAtRest()){
  nextMapHint=now+400;
  const target=mapHint({sites:district.closeSites,target:controls.target,range,hasDetail:id=>hasVisit(region,id)});
  if(target)scheduleVisit(target);
 }
 const id=approaching({now,sites:district.closeSites,target:controls.target,range,
  settled:!animation&&resolution.status().settled,hasDetail:id=>hasVisit(region,id)});
 if(!id)return;
 // No tour, URL change, selection, zoom or second WebGL scene. A visitor can
 // enter the resulting full-detail drawing without rebuilding it.
 proximityPending=true;
 ensureRegion(region,id,true).catch(async error=>{
  proximityFailed=true;
  console.warn('Detalle de proximidad',error);
  if(region===activeRegion&&selected==='overview'&&!regionsBuilt.has(region))
   await ensureRegion(region,'overview').catch(()=>toast('Vuelve a elegir la zona para recuperar la vista.'));
 }).finally(()=>{proximityPending=false;});
}
async function init(){
 if(!wantsPlan()&&['','#atlas','#sagunto'].includes(location.hash)){
  ensureRegionData('sagunto').catch(()=>{});
  primeNorthTerrain(!compactScene);
 }
 setupUI();initTheme({onChange:()=>{refreshMap();redrawDialogMap?.();updateStatus();}});
 const {files,inventories,entries,loaded,square}=await takeOpening(stagedVisits,loadAtlasFiles);
 if(stagedVisits)for(const file of files)if(file.endsWith('-plan'))deferredPlans.add(file);
 $('glorieta-water').onclick=e=>{glorietaWater=!glorietaWater;e.currentTarget.setAttribute('aria-pressed',String(glorietaWater));};
 $('glorieta-night').onclick=()=>setLight(glorietaNight?previousLight:'night',true);
 const [glorietaRecord,glorietaHistory,stops,layout,buildings]=square;
 glorietaLayout=layout;glorietaBuildings=buildings;
 glorietaData=prepareGlorietaVisit(stops,glorietaHistory,layout,buildings);
 const entry={...glorietaRecord.sites[0]};catalog.push(entry);byId.glorieta=entry;tourOrder.push('glorieta');
 regional=loaded[0];landmarkData=loaded[1];landmarks=Object.fromEntries(landmarkData.sites.map(s=>[s.id,s]));archaeologyRecords=registerArchaeology(loaded.slice(2,5),catalog,byId,tourOrder);portRecords=registerPortHeritage(loaded.slice(5,8),catalog,byId,tourOrder);coastRecords=registerCoastHeritage(loaded.slice(8,11),catalog,byId,tourOrder);landscapeConfig=loaded[11];landscapeRecords=registerLandscapes(loaded.slice(12,15),catalog,byId,tourOrder);regional={...regional,...loaded[15]};dataSummary=loaded[16];historicContext=loaded[17];
 Object.assign(archaeologyRecords,registerArchaeology([loaded[files.indexOf(inventories.forumPlaza)]],catalog,byId,tourOrder));
 registeredScenes.register(entries,catalog,byId,tourOrder);
 for(const record of entries.filter(r=>r.scene.factory==='createNorthVisit')){
  const {drawNorthVisitMap}=await import('./sagunto-north-visits.js');
  const panel=document.createElement('section');panel.id=record.id+'-panel';panel.hidden=true;
  panel.className='castle-panel';panel.setAttribute('aria-label','Visita: '+record.name);
  $('ayuntamiento-panel').before(panel);
  northVisits.set(record.id,{record,data:record.guide,draw:drawNorthVisitMap});
  visitStates[record.id]={guide:null,stopId:null,readingMode:'materials',sectionOpen:false,fallbackMap:null};
  guidedIds.push(record.id);
 }
 ayuntamientoData=byId.ayuntamiento?.guide;
 if(ayuntamientoData)ayuntamientoData.plan={layout,buildings};
 glorietaData.relatedVisits=[...(glorietaData.relatedVisits||[]),{id:'ayuntamiento',label:'Entrar en el Ayuntamiento'}];
 // Apply the public itinerary after every inventory and extension has registered.
 // Source numbers remain in their records; only visitor-facing entries are numbered.
 orderAtlasPlaces(catalog);tourOrder.splice(0,tourOrder.length,...catalog.map(c=>c.id));
 for(const region of Object.keys(regionCounts)){
  regionCounts[region]=catalog.filter(c=>regionOf(c)===region).length;
  if(!isLandscape(region))regionInfo[region].count=regionCounts[region];
 }
 regionInfo.sagunto.copy=`${regionCounts.sagunto} lugares para descubrir Sagunto. Acércate. Gira. Mira de nuevo.`;
 regionInfo.sagunto.subtitle=`${regionCounts.sagunto} lugares, muchas épocas`;
 document.querySelector('.place-count').textContent=catalog.length;
 document.querySelector('.catalog-intro').textContent=`${catalog.length} visitas, en orden: Sagunto, Puerto de Sagunto y costa y paisajes.`;

 forumPlazaData=loaded[files.indexOf('forum-plaza-visit')];forumPlazaData.plan=loaded[files.indexOf('forum-plaza-plan')];forumPlazaData.relatedVisits=[{id:'circo',label:'Visitar la Puerta del Circo Romano'},{id:'portic',label:'Explorar la Vía del Pòrtic'}];
 castleData=loaded[18];theatreData=loaded[19];theatreData.plan=loaded[20];theatreData.presentationAriaLabel='Época del Teatro Romano';
 const earlyTheatrePhotos=[
  ['teatro-almagro-corte-d','Consultar el corte D original · 1979'],
  ['teatro-comparativa-cavea-1989','Graderío en 1989 · foto derecha'],
  ['teatro-prosopon-panorama-preobra','Panorámica anterior a las obras · Prósopon p. 82'],
  ['teatro-museo-1952-llueca','Fachada del antiguo museo · fotografía publicada en 1984']
 ].flatMap(([id,label])=>{const source=theatreData.sources.find(item=>item.id===id);return source?[{label,url:source.url}]:[];});
 theatreData.presentationModes=[
  {id:'current',label:'Actual',note:'El Teatro tras la rehabilitación de Grassi y Portaceli.'},
  {id:'historical',label:'Antes de la reforma',note:'Estado anterior a las obras de 1990, a partir de Almagro y del vuelo del ICV. El entorno más allá de la huella es actual. El corte D muestra tres huecos en el plano medido. En la planta, la franja gris verdosa muestra los 3 m del postcenio; verde: cloaca central; ocre: lado este; círculo: salida. Las líneas claras marcan los entrantes medidos a sus lados. Los trazos discontinuos no fijan el perfil del muro. Sin cotas verticales ni paso a pie.',archiveLinks:[...earlyTheatrePhotos,...(theatreData.historicalArchive||[])],viewpoints:[{id:'section-d',label:'Ver el corte D de Almagro'},{id:'museum',label:'Ver el antiguo museo'},{id:'museum-courtyard',label:'Ver el patio desde arriba'},{id:'stage-cavea',label:'Mirar el graderío desde la escena'},{id:'oblique-cavea',label:'Ver la cávea en oblicuo'},{id:'early-passage',label:'Acercarse a la franja entre gradas'},{id:'east-aditus',label:'Ver el aditus este'},{id:'west-aditus',label:'Ver el aditus oeste'},{id:'drain-plan',label:'Ver planta de las cloacas'},{id:'overview',label:'Ver el conjunto'}],fallbackFigure:'./assets/data/theatre-pre-reform-plan.svg',fallbackAlt:'Esquema del Teatro anterior a 1990: graderío sin cubierta, escenario de hormigón de 1970 y antiguo museo con patio.',drainFigure:'./assets/data/theatre-pre-reform-drainage.svg',sectionFigure:'./assets/data/theatre-pre-reform-section-d.svg',sectionAlt:'Corte D del graderío anterior a la reforma: dos huecos inferiores y uno superior, sin reconstruir su profundidad.'}
 ];churchData=loaded[21];churchData.plan=loaded[22];plazaData=loaded[24];plazaData.plan=loaded[25];juderiaData=loaded[27];juderiaData.plan=loaded[28];calvarioData=loaded[30];calvarioData.plan=loaded[31];berenguerData=loaded[33];berenguerData.plan=loaded[34];berenguerData.sectionOnOverview=true;berenguerData.relatedVisits=[{id:'diana',label:'Explorar el muro de Diana'}];dianaData=createDianaVisit(berenguerData);sangreData=loaded[36];sangreData.plan=loaded[37];sangreData.sectionOnOverview=true;salvadorData=loaded[39];salvadorData.plan=loaded[40];salvadorData.sectionOnOverview=true;museoData=loaded[42];museoData.plan=loaded[43];museoData.sectionOnOverview=true;museoData.relatedVisits=[{id:'juderia',label:'Recorrer la Judería'}];juderiaData.relatedVisits=[...(juderiaData.relatedVisits||[]),{id:'museo',label:'Explorar el Museo Arqueológico'}];porticData=loaded[45];porticData.plan=loaded[46];domusData=loaded[48];domusData.plan=loaded[49];circoData=loaded[51];circoData.plan=loaded[52];necropolisData=loaded[54];necropolisData.plan=loaded[55];hornoData=loaded[57];hornoData.plan=loaded[58];hornoData.sectionOnOverview=true;talleresData=loaded[60];talleresData.plan=loaded[61];talleresData.sectionOnOverview=true;museoIndustrialData=loaded[63];museoIndustrialData.plan=loaded[64];museoIndustrialData.sectionOnOverview=true;gerenciaData=loaded[66];gerenciaData.plan=loaded[67];gerenciaData.sectionOnOverview=true;casinoData=loaded[69];casinoData.plan=loaded[70];casinoData.sectionOnOverview=true;begonaData=loaded[72];begonaData.plan=loaded[73];begonaData.sectionOnOverview=true;economatoData=loaded[75];economatoData.plan=loaded[76];barrioData=loaded[78];barrioData.plan=loaded[79];sanatorioData=loaded[81];sanatorioData.plan=loaded[82];sanatorioData.sectionOnOverview=true;sanatorioData.relatedVisits=[{id:'barrio-obrero',label:'Recorrer el Barrio Obrero'},{id:'gerencia',label:'Explorar la ciudad jardín'},{id:'museo-industrial',label:'Conocer el Museo Industrial'}];barrioData.sectionOnOverview=true;barrioData.relatedVisits=[{id:'economato',label:'Conocer el antiguo Economato'},{id:'gerencia',label:'Recorrer la ciudad jardín'},{id:'sanatorio',label:'Conocer el antiguo Sanatorio'}];economatoData.sectionOnOverview=true;economatoData.relatedVisits=[{id:'begona',label:'Explorar Begoña y la Alameda'},{id:'gerencia',label:'Recorrer la ciudad jardín'},{id:'casino',label:'Explorar el Casino'},{id:'barrio-obrero',label:'Conocer el Barrio Obrero'}];begonaData.relatedVisits=[{id:'casino',label:'Explorar el Casino'},{id:'gerencia',label:'Recorrer la ciudad jardín'},{id:'economato',label:'Conocer el antiguo Economato'}];casinoData.relatedVisits=[{id:'gerencia',label:'Recorrer la ciudad jardín'},{id:'begona',label:'Explorar Begoña y la Alameda'},{id:'museo-industrial',label:'Visitar el Museo Industrial'}];gerenciaData.relatedVisits=[{id:'economato',label:'Conocer el antiguo Economato'},{id:'casino',label:'Explorar el Casino'},{id:'museo-industrial',label:'Visitar el Museo Industrial'},{id:'barrio-obrero',label:'Conocer el Barrio Obrero'}];museoIndustrialData.relatedVisits=[{id:'talleres',label:'Explorar Talleres Generales'},{id:'horno',label:'Explorar el Alto Horno n.º 2'},{id:'gerencia',label:'Recorrer la Gerencia'}];talleresData.relatedVisits=[{id:'horno',label:'Explorar el Alto Horno n.º 2'},{id:'museo-industrial',label:'Visitar el Museo Industrial'},{id:'gerencia',label:'Recorrer la Gerencia'}];hornoData.relatedVisits=[{id:'talleres',label:'Explorar Talleres Generales'},{id:'museo-industrial',label:'Visitar el Museo Industrial'},{id:'gerencia',label:'Recorrer la Gerencia'}];necropolisData.relatedVisits=[{id:'juderia',label:'Recorrer la Judería'},{id:'castle',label:'Explorar el Castillo'},{id:'theatre',label:'Visitar el Teatro Romano'}];circoData.relatedVisits=[{id:'forum-plaza',label:'Explorar la Plaza del Fórum'},{id:'portic',label:'Explorar la Vía del Pòrtic'},{id:'domus',label:'Explorar la Domus dels Peixos'}];domusData.relatedVisits=[{id:'portic',label:'Explorar la Vía del Pòrtic'},{id:'museo',label:'Explorar el Museo Arqueológico'}];porticData.relatedVisits=[{id:'domus',label:'Explorar la Domus dels Peixos'},{id:'museo',label:'Explorar el Museo Arqueológico'}];
 pantalanPaseoData=loaded[84];pantalanPaseoData.plan=loaded[85];pantalanMaritimoData=loaded[86];pantalanMaritimoData.plan=loaded[87];
 grauData=loaded[89];grauData.plan=loaded[90];
 Object.assign(byId.castle,{era:'PLAZAS Y MURALLAS · MUCHAS ÉPOCAS',title:'Castillo<br><em>de Sagunto.</em>',description:castleData.subtitle||castleData.introduction,facts:[[String(castleData.regions.length)+' plazas','En el recorrido virtual'],[String(castleData.stops.length)+' paradas','Visita documentada']],features:['Recintos y puertas','Foro y cisternas','Lectura por épocas'],sources:castleData.sources.map(s=>s.url)});
 Object.assign(byId.theatre,{era:'ARQUITECTURA ROMANA · TEATRO VIVO',title:'Teatro<br><em>Romano.</em>',description:theatreData.subtitle||theatreData.introduction,facts:[['Siglo I d. C.','Origen romano'],[String(theatreData.stops.length)+' paradas','Visita documentada']],features:['Cávea y accesos','Escena y subsuelo','Lectura por épocas'],sources:theatreData.sources.map(s=>s.url)});
 Object.assign(byId['santa-maria'],{era:'ARQUITECTURA, MEMORIA Y CIUDAD',title:'Santa<br><em>María.</em>',description:churchData.subtitle||churchData.introduction,facts:[['1334','Inicio documentado'],[String(churchData.stops.length)+' paradas','Templo y entorno']],features:['Naves y bóvedas','Portadas y campanario','Plazas y calles'],sources:churchData.sources.map(s=>s.url)});
 Object.assign(byId['plaza-mayor'],{era:'PLAZA, MERCADO Y MEMORIA',title:'Plaça<br><em>Major.</em>',description:plazaData.subtitle||plazaData.introduction,facts:[['Almudín','La memoria del grano'],[String(plazaData.stops.length)+' paradas','Plaza y entorno']],features:['Soportales y fachadas','Puerta del Almudín','Historia y vida urbana'],sources:plazaData.sources.map(s=>s.url)});
 Object.assign(byId.juderia,{era:'CALLES, UMBRALES Y MEMORIA SEFARDÍ',title:'La<br><em>judería.</em>',description:juderiaData.subtitle||juderiaData.introduction,facts:[['Portalet de la Sang','Un umbral conservado'],[String(juderiaData.stops.length)+' paradas','Barrio y entorno']],features:['Portalet y callejuelas','Arquitectura y vida cotidiana','Historia documentada'],sources:juderiaData.sources.map(s=>s.url)});
 Object.assign(byId.calvario,{era:'LA SUBIDA, EL PAISAJE Y LA MEMORIA',title:'El<br><em>Calvario.</em>',description:calvarioData.subtitle||calvarioData.introduction,facts:[['Ermita de la Soledad','El final de la subida'],[String(calvarioData.stops.length)+' paradas','Recorrido y paisaje']],features:['Ermita y casalicios','Muros y cipreses','Historia y memoria viva'],sources:calvarioData.sources.map(s=>s.url)});
 castleGuide=createCastleVisit({element:$('castle-panel'),data:castleData,onSelect:selectCastleStop,onNear:()=>toggleNearView('castle'),onRefectorioDetail:toggleRefectorioDetail,onMap:castleMapDialog,onReading:mode=>{castleReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(castleGuide.sourceContent(source))});
 theatreGuide=createMonumentVisit({element:$('theatre-panel'),data:theatreData,monumentId:'theatre',monumentLabel:'TEATRO ROMANO DE SAGUNTO',onSelect:selectTheatreStop,onNear:()=>toggleNearView('theatre'),onMap:theatreMapDialog,onPresentation:changeTheatrePresentation,onEraFocus:focusEarlierTheatreView,onReading:mode=>{theatreReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSection:open=>{if(!ready||!regionsBuilt.has('sagunto'))return;if(theatreEra==='historical')releaseTheatreEarlierLayer();theatreSectionOpen=!!open;castlePanel();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(theatreGuide.sourceContent(source))});
 churchGuide=createMonumentVisit({element:$('santa-maria-panel'),data:churchData,monumentId:'santa-maria',monumentLabel:'IGLESIA DE SANTA MARÍA',onSelect:selectChurchStop,onNear:()=>toggleNearView('santa-maria'),onMap:()=>visitMapDialog('santa-maria'),onReading:mode=>{churchReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSection:open=>{if(!ready||!regionsBuilt.has('sagunto'))return;churchSectionOpen=!!open;castlePanel();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(churchGuide.sourceContent(source))});
 plazaGuide=createMonumentVisit({element:$('plaza-mayor-panel'),data:plazaData,monumentId:'plaza-mayor',monumentLabel:'PLAÇA MAJOR Y PUERTA DEL ALMUDÍN',onSelect:selectPlazaStop,onNear:()=>toggleNearView('plaza-mayor'),onMap:()=>visitMapDialog('plaza-mayor'),onReading:mode=>{plazaReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSection:plazaData.sectionInstructions?open=>{if(!ready||!regionsBuilt.has('sagunto'))return;plazaSectionOpen=!!open;castlePanel();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();}:undefined,onSource:source=>dialog(plazaGuide.sourceContent(source))});
 juderiaGuide=createMonumentVisit({element:$('juderia-panel'),data:juderiaData,monumentId:'juderia',monumentLabel:'JUDERÍA Y PORTALET DE LA SANG',onSelect:selectJuderiaStop,onNear:()=>toggleNearView('juderia'),onMap:()=>visitMapDialog('juderia'),onReading:mode=>{juderiaReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(juderiaGuide.sourceContent(source))});
 calvarioGuide=createMonumentVisit({element:$('calvario-panel'),data:calvarioData,monumentId:'calvario',monumentLabel:'CALVARIO Y ERMITA DE LA SOLEDAD',onSelect:selectCalvarioStop,onNear:()=>toggleNearView('calvario'),onMap:()=>visitMapDialog('calvario'),onReading:mode=>{calvarioReadingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(calvarioGuide.sourceContent(source))});
 Object.assign(byId.berenguer,{era:'PATIOS, AGUA Y MEMORIA',title:'Casa dels<br><em>Berenguer.</em>',description:berenguerData.subtitle||berenguerData.introduction,facts:[['Casa y muro','Un conjunto compartido'],[String(berenguerData.stops.length)+' paradas','Arquitectura y entorno']],features:['Portada y galerías','Patios a distinta cota','Aljibe y muro de Diana'],sources:berenguerData.sources.map(source=>source.url)});
 Object.assign(byId.necropolis,{era:'PIEDRA, PAISAJE Y MEMORIA SEFARDÍ',title:'Necrópolis<br>e <em>hipogeos.</em>',description:necropolisData.subtitle||necropolisData.introduction,facts:[['2 sectores','Cementerio y cavidades'],[String(necropolisData.stops.length)+' paradas','Visita documentada']],features:['Fosas y losas','Cámaras excavadas en roca','Ladera y accesos'],sources:necropolisData.sources.map(source=>source.url)});
 Object.assign(byId.circo,{era:'LA PUERTA, LA ARENA Y LA CIUDAD',title:'Puerta del<br><em>Circo Romano.</em>',description:circoData.subtitle||circoData.introduction,facts:[['1,20 m','Anchura del paso conservado'],[String(circoData.stops.length)+' paradas','Puerta, circo y entorno']],features:['Sillería y corredores de acceso','Tribuna y estructuras conservadas','Trazado histórico bajo la ciudad'],sources:circoData.sources.map(source=>source.url)});
 Object.assign(byId['forum-plaza'],{era:'ARQUEOLOGÍA Y PLAZA PÚBLICA',title:'Plaza<br>del <em>Fórum.</em>',description:forumPlazaData.subtitle||forumPlazaData.introduction,facts:[['1.608 m²','Parque arqueológico'],[String(forumPlazaData.stops.length)+' paradas','Restos, jardín y ciudad']],features:['Edificio romano porticado y cloaca','Medianeras y memoria de la Trinidad','Jardín vertical y recorridos accesibles'],sources:forumPlazaData.sources.map(source=>source.url)});
 Object.assign(byId.domus,{era:'LA CASA ROMANA Y LA CIUDAD ACTUAL',title:'Domus<br>dels <em>Peixos.</em>',description:domusData.subtitle||domusData.introduction,facts:[['7,31 × 3,50 m','Patio central documentado'],[String(domusData.stops.length)+' paradas','Casa, museo y entorno']],features:['Impluvium y pintura marina','Estancias y vida cotidiana','Musealización y barrio'],sources:domusData.sources.map(source=>source.url)});
 Object.assign(byId.portic,{era:'ARQUEOLOGÍA BAJO LA CIUDAD',title:'La Vía<br>del <em>Pòrtic.</em>',description:porticData.subtitle||porticData.introduction,facts:[['60 m','Calzada conservada'],[String(porticData.stops.length)+' paradas','Yacimiento, interior y entorno']],features:['Calzada y pórticos','Cloaca y estratigrafía','Musealización y barrio'],sources:porticData.sources.map(source=>source.url)});
 Object.assign(byId.museo,{era:'LA CASA, LA COLECCIÓN Y LA JUDERÍA',title:'Casa del<br><em>Mestre Penya.</em>',description:museoData.subtitle||museoData.introduction,facts:[['Museo Arqueológico','Casa, colección y entorno'],[String(museoData.stops.length)+' paradas','Dos plantas y una plaza']],features:['Arcos y salas','Rehabilitación y colección','Plaza y Judería'],sources:museoData.sources.map(source=>source.url)});
 Object.assign(byId.salvador,{era:'EL TEMPLO, LA PLAZA Y EL RAVAL',title:'Iglesia del<br><em>Salvador.</em>',description:salvadorData.subtitle||salvadorData.introduction,facts:[['Arquitectura medieval','Nave, capillas y cabecera'],[String(salvadorData.stops.length)+' paradas','Interior y entorno']],features:['Plaza y campanario','Techumbre y ábside','Historia y conservación'],sources:salvadorData.sources.map(source=>source.url)});
 Object.assign(byId.sangre,{era:'LA PLAZA, EL TEMPLO Y SU MEMORIA',title:'Ermita de<br><em>la Sangre.</em>',description:sangreData.subtitle||sangreData.introduction,facts:[['Arquitectura barroca','Nave, crucero y cúpula'],[String(sangreData.stops.length)+' paradas','Interior y entorno']],features:['Plaza y portada','Nave, capillas y cúpula','Conservación y memoria viva'],sources:sangreData.sources.map(source=>source.url)});
 Object.assign(byId.diana,{era:'LA PIEDRA Y SUS INTERPRETACIONES',title:'El muro<br>de <em>Diana.</em>',description:dianaData.subtitle,facts:[['Fábrica antigua','Función discutida'],[String(dianaData.stops.length)+' paradas','Muro y conservación']],sources:dianaData.sources.map(source=>source.url)});
 Object.assign(byId.horno,{era:'LA MÁQUINA Y LA MEMORIA OBRERA',title:'Alto Horno<br><em>n.º 2.</em>',description:hornoData.subtitle||hornoData.introduction,facts:[['64,20 m','Altura documentada'],[String(hornoData.stops.length)+' paradas','Interior, estructura y entorno']],sources:hornoData.sources.map(source=>source.url)});
 Object.assign(byId.talleres,{era:'ARQUITECTURA, LUZ Y MEMORIA DEL TRABAJO',title:'Talleres<br><em>Generales.</em>',description:talleresData.subtitle||talleresData.introduction,facts:[['Cuatro naves','Estructura industrial diáfana'],[String(talleresData.stops.length)+' paradas','Interior, cubiertas y entorno']],features:['Cerchas y pilares','Fachadas, vanos y lucernarios','Oficios y transformaciones'],sources:talleresData.sources.map(source=>source.url)});
 Object.assign(byId['museo-industrial'],{era:'EL ALMACÉN, LA CIUDAD Y LA MEMORIA OBRERA',title:'Museo Industrial<br>y de la<br><em>Memoria Obrera.</em>',description:museoIndustrialData.subtitle||museoIndustrialData.introduction,facts:[['1927 · 2026','De almacén a museo'],[String(museoIndustrialData.stops.length)+' paradas','Nave, plantas y entorno']],features:['Vía y andenes históricos','Galerías y estructura','Colección y memoria obrera'],sources:museoIndustrialData.sources.map(source=>source.url)});
 Object.assign(byId.gerencia,{era:'LA CIUDAD FACTORÍA · SIGLO XX',title:'Gerencia<br>y <em>ciudad jardín.</em>',description:gerenciaData.subtitle||gerenciaData.introduction,facts:[['1921 · 1952','Las oficinas y su ampliación'],[String(gerenciaData.stops.length)+' paradas','Edificios, interiores y jardines']],features:['Oficinas y salas históricas','Chalés y viviendas adosadas','Paseos y paisaje del recinto'],sources:gerenciaData.sources.map(source=>source.url)});
 Object.assign(byId.casino,{era:'DE CASA GERENCIA A CASINO · SIGLO XX',title:'Casino Recreativo<br>y <em>Cultural.</em>',description:casinoData.subtitle||casinoData.introduction,facts:[['1921 · 1968–1969','La casa y su terraza al jardín'],[String(casinoData.stops.length)+' paradas','Patio, interiores y vida social']],features:['Patio y galerías en dos plantas','Terraza y escalinata','Jardín, pista y escenario'],sources:casinoData.sources.map(source=>source.url)});
 Object.assign(byId.begona,{era:'ARQUITECTURA Y VIDA DE LA CIUDAD FACTORÍA',title:'Nuestra Señora<br>de <em>Begoña.</em>',description:begonaData.subtitle||begonaData.introduction,facts:[['1928–1929','Proyecto de Ricardo de Bastida'],[String(begonaData.stops.length)+' paradas','Iglesia, interiores y Alameda']],features:['Fachada y campanario central','Tres naves y cubierta diafragma','Casa Abadía y entorno de la Alameda'],sources:begonaData.sources.map(source=>source.url)});
 Object.assign(byId.economato,{era:'LA COOPERATIVA DE LA CIUDAD FACTORÍA',title:'Antiguo<br><em>Economato.</em>',description:economatoData.subtitle||economatoData.introduction,facts:[['1954','La configuración de tres naves'],[String(economatoData.stops.length)+' paradas','Pórticos, plantas y entorno']],features:['Tres cuerpos y dos pórticos adintelados','Plantas e interiores interpretados','Galería trasera, jardín y accesos'],sources:economatoData.sources.map(source=>source.url)});
 Object.assign(byId['barrio-obrero'],{era:'LAS CASAS DE LA COMPAÑÍA · 1917–1921',title:'Barrio<br><em>Obrero.</em>',description:barrioData.subtitle||barrioData.introduction,facts:[['Siete manzanas','La trama de las viviendas'],[String(barrioData.stops.length)+' paradas','Casas, interiores y entorno']],features:['Hileras, jardines y corrales','Dos tipologías de vivienda documentadas','Calles y transformaciones del barrio'],sources:barrioData.sources.map(source=>source.url)});
 Object.assign(byId.sanatorio,{era:'LA SALUD EN LA CIUDAD FACTORÍA · 1949',title:'La salud<br><em>entre jardines.</em>',description:sanatorioData.subtitle||sanatorioData.introduction,facts:[['1949','Entrada en servicio'],[String(sanatorioData.stops.length)+' paradas','Edificio, jardines y entorno']],features:['Fachada, pórtico y accesos del edificio en T','Planta baja histórica documentada','Pabellones, chalets y jardines'],sources:sanatorioData.sources.map(source=>source.url)});
 Object.assign(byId['grau-vell'],{era:'DEFENSA, COMERCIO Y VIDA JUNTO AL MAR',title:'Fortín del<br><em>Grau Vell.</em>',description:grauData.subtitle||grauData.introduction,facts:[[String(grauData.stops.length)+' paradas','Fortín, interiores y poblado'],['Sagunt i la Mar','Centro de interpretación']],features:['Torre, batería y foso','Almacenes, patio y cubiertas','Poblado y paisaje litoral'],sources:grauData.sources.map(source=>source.url)});
 for(const id of pantalanIds){const data=visitDataFor(id),sea=id==='pantalan-maritimo';Object.assign(byId[id],{era:sea?'ESTRUCTURA, MAR Y MEMORIA INDUSTRIAL':'EL PASEO, LA SOMBRA Y EL MIRADOR',title:sea?'Pantalán<br><em>marítimo.</em>':'Paseo del Pantalán<br>y <em>mirador.</em>',description:data.subtitle||data.introduction,facts:[[String(data.stops.length)+' paradas','Visita documentada'],[sea?'Actual · 1984–1987':'≈600 m · +8,80 m',sea?'Comparación de épocas':'Recorrido y cota del mirador']],sources:data.sources.map(source=>source.url)});}
 for(const id of Object.keys(visitStates)){const state=visitStates[id],data=visitDataFor(id);if(!data)continue;
  state.guide=createMonumentVisit({element:$(id+'-panel'),data,...(pantalanIds.has(id)?{onPresentation:changeCoastMode}:id==='circo'?{onPresentation:changeCircoPresentation}:{}),monumentId:id,monumentLabel:guidedVisit(id).label,onSelect:stop=>selectVisitStop(id,stop),onNear:()=>toggleNearView(id),onMap:()=>visitMapDialog(id),onReading:mode=>{state.readingMode=mode;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();},onSource:source=>dialog(state.guide.sourceContent(source)),...(data.sectionInstructions&&!archaeologicalVisitIds.has(id)&&id!=='pantalan-paseo'?{onSection:open=>{if(!ready||!regionsBuilt.has(regionOf(byId[id])))return;if(id==='grau-vell'){const part=guidedVisit(id)?.model?.focuses?.[state.stopId];if(open&&part?.interiorView){state.stopId=part.buildingId==='grau-almacen'?'grau-cerchas':'grau-torre';mapFocus=state.stopId;window.history.replaceState(null,'','#'+id+'/'+state.stopId);}if(!open&&guidedVisit(id)?.model?.focuses?.[state.stopId]?.requiresSection){selectVisitStop(id,null);return;}state.sectionOpen=!!open;closeView=false;$('close-view').textContent='Vista cercana';$('close-view').setAttribute('aria-pressed','false');castlePanel();resize();fly(id);refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;coastEnvironment?.invalidate();updateStatus();return;}if(pantalanIds.has(id)){state.sectionOpen=!!open;marineInspection=!!open;coastEnvironment?.setInspection(marineInspection);castlePanel();refreshMap();updateStatus();return;}if(id==='sanatorio'&&open&&(!state.stopId||state.stopId==='sanatorio-conjunto')){selectVisitStop(id,'sanatorio-seccion');return;}if(id==='barrio-obrero'&&open&&(!state.stopId||state.stopId==='barrio-conjunto')){selectVisitStop(id,'barrio-seccion');return;}if(!open&&guidedVisit(id)?.model?.focuses?.[state.stopId]?.requiresSection){selectVisitStop(id,null);return;}state.sectionOpen=!!open;castlePanel();refreshMap();if(renderer)renderer.shadowMap.needsUpdate=true;updateStatus();}}:{})});
 }
 for(const id of Object.keys(coastRecords))coastModes[id]='current';const pendingTour=window.history.state?.atlasTour;const request=selectionFromHash();activeRegion=request.region||(byId[request.name]?regionOf(byId[request.name]):'sagunto');buildPlaceUI();
 landmarks.glorieta=byId.glorieta;
 mapSites=catalog.map(c=>({...c,coordinate:c.coordinate||landscapeRecords[c.id]?.coordinate||coastRecords[c.id]?.coordinate||portRecords[c.id]?.coordinate||archaeologyRecords[c.id]?.coordinate||landmarks[c.id]?.coordinate||({theatre:(theatreData?.stops[0]?.coordinate||[-.277956714,39.676869865]),castle:(castleData?.stops.find(s=>s.id==='conjunto')?.coordinate||[-.279,39.6765])}[c.id])}));setRegion(activeRegion);refreshMap();

 // The map view also serves devices that have already lost their GPU context.
 if(!wantsPlan()){
  try{const result=openAtlasRenderer();renderer=result.renderer;graphicsDetails={backend:'webgl2',attempt:result.attempt,failures:result.failures};}
  catch(error){renderFailure=String(error.message||error);console.error('WebGL unavailable',error);recoverAtlas3D(renderFailure,{unavailable:true});return;}
 }
 if(!renderer){fallbackCanvas=document.createElement('canvas');fallbackCanvas.className='fallback-scene';enablePlanKeys(fallbackCanvas);fallbackCanvas.setAttribute('aria-label','Mapa de Sagunto, Puerto y paisajes del territorio');$('world').appendChild(fallbackCanvas);document.body.classList.add('map-mode');refreshMap();$('loading').classList.add('loaded');$('fallback').hidden=false;window.atlasStatus={ready:false,mode:'2d',reason:renderFailure||'Plano solicitado',places:catalog.length,regions:regionCounts,activeRegion};fallbackCanvas.onclick=e=>{const map=visitFallback(selected);if(!map)return;const r=fallbackCanvas.getBoundingClientRect(),id=map.hitTarget((e.clientX-r.left)*fallbackCanvas.width/r.width,(e.clientY-r.top)*fallbackCanvas.height/r.height);if(id)selectVisitStop(selected,id);};await focus(request.name,{castleFocus:request.stopId,theatreFocus:request.stopId,santaMariaFocus:request.stopId,plazaMayorFocus:request.stopId,juderiaFocus:request.stopId,calvarioFocus:request.stopId,visitFocus:request.stopId});await resumeTour(pendingTour);return;}
 // Reuse linked shaders across visits. Three releases buffers, textures and
 // vertex bindings normally. Only a bounded set of idle programs survives.
 renderer.streamPrograms={limit:renderer.atlasProfile.safe?4:stagedVisits?36:48,reused:0};
 resolution=atlasResolution(renderer);
 $('atlas-resolution').value=resolution.status().mode;
 $('atlas-resolution').onchange=e=>{resolution.setMode(e.target.value);if(e.target.value==='eco')preparation.cancel();else scheduleVisit();};
 $('atlas-resolution-field').hidden=false;
 renderer.shadowMap.enabled=renderer.atlasProfile.shadows;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;renderer.domElement.setAttribute('aria-label','Atlas tridimensional de Sagunto y Puerto de Sagunto');$('world').appendChild(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color('#7e9086');scene.fog=new THREE.FogExp2('#7e9086',regionalFog());horizon=atlasHorizon(scene);
 scene.addEventListener('blenderchange',e=>{
  if(e.place==='calvario')calvarioVisit()?.piso?.changed(e);
 });
 nocturne=nightLighting({scene,renderer,project,
   unavailable(){toast('No se pudo cargar el alumbrado. Vuelve a activar Noche para reintentar.');},
   changed(){
     portSea?.invalidate?.();coastEnvironment?.invalidate?.();
     for(const land of Object.values(landscapes))land.environment?.invalidate?.();
   }
 });
 nocturne.set(lightMode==='night'?1:0,regionInside(activeRegion));
 camera=new THREE.PerspectiveCamera(38,innerWidth/innerHeight,.12,25000);controls=new OrbitControls(camera,renderer.domElement);Object.assign(controls,{enableDamping:true,dampingFactor:.075,rotateSpeed:.55,zoomSpeed:.75,panSpeed:.6,minDistance:4,maxDistance:6500,minPolarAngle:.1,maxPolarAngle:Math.PI*.485,screenSpacePanning:false,autoRotateSpeed:.35});controls.listenToKeyEvents($('world'));const manualCamera=()=>{animation=null;controls.autoRotate=false;$('rotate-button').setAttribute('aria-pressed','false');};
 controls.addEventListener('start',manualCamera);controls.addEventListener('end',setShadowFraming);
 viewLook=atlasLook(camera,controls);
 const canSteer=()=>ready&&controls.enabled&&regionsBuilt.has(activeRegion)&&atlasPanelsClosed();
 const beginSteering=()=>{manualCamera();settleAtlasOrbit(camera,controls);};
 cancelMouseLook=bindAtlasMouseLook(renderer.domElement,{
  menu:$('look-pad').querySelector('.look-directions'),enabled:canSteer,start:beginSteering,end:setShadowFraming,
  rotate:(yaw,pitch)=>viewLook.rotate(yaw,pitch,activeTravelBounds()),
  onMode:mode=>{$('mouse-drag-hint').textContent=mode==='look'?'Arrastra para mirar desde aquí':'Arrastra para orbitar';}
 });
 resetAtlasKeys=atlasKeyboard({
  enabled:canSteer,start:beginSteering,end:setShadowFraming,
  look:(right,up,bank,dt)=>viewLook.turn(right,up,bank,dt,activeTravelBounds()),
  level:()=>viewLook.level(),pad:$('look-pad'),
  move:(x,z,y,dt)=>moveAtlasCamera(camera,controls,viewLook.bounds(activeTravelBounds()),(x,z)=>cameraFloor(x,z)+1.55,x,z,y,dt)
 });
 $('look-pad').hidden=false;
 enableCleanView();
 ambient=new THREE.HemisphereLight('#c5d2cc','#72654b',1.8);scene.add(ambient);sun=new THREE.DirectionalLight('#ffdfa4',3.8);sun.castShadow=renderer.atlasProfile.shadows;sun.shadow.mapSize.set(renderer.atlasProfile.shadowSize,renderer.atlasProfile.shadowSize);Object.assign(sun.shadow.camera,{left:-1200,right:1200,top:1100,bottom:-1100,near:20,far:4000});sun.shadow.normalBias=.22;sun.shadow.bias=-.00008;sun.shadow.radius=2;scene.add(sun,sun.target);
 const fill=rimLight=new THREE.DirectionalLight(atlasRim.color,atlasRim.intensity);fill.position.fromArray(atlasRim.direction);scene.add(fill);const floor=new THREE.Mesh(new THREE.PlaneGeometry(30000,30000),new THREE.MeshStandardMaterial({color:'#3c5754',roughness:1}));floor.rotation.x=-Math.PI/2;floor.position.y=-35;floor.receiveShadow=true;scene.add(floor);
 applyRegionVisibility();
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();recoverAtlas3D('Contexto WebGL perdido');});
 ready=true;resize();await focus(request.name,{instant:true,castleFocus:request.stopId,theatreFocus:request.stopId,santaMariaFocus:request.stopId,plazaMayorFocus:request.stopId,juderiaFocus:request.stopId,calvarioFocus:request.stopId,visitFocus:request.stopId});setLight(lightMode);updateStatus();
 if(!regionsBuilt.has(activeRegion))throw Error('No se pudo construir la escena inicial del Atlas');
 await resumeTour(pendingTour);
 let previous=performance.now(),first=true;
 function frame(now){if(document.hidden){resolution?.reset();requestAnimationFrame(frame);return;}
  if(rooms.draw(renderer,now)){previous=now;requestAnimationFrame(frame);return;}
  if(stagedVisits&&!first&&(compactScene||preparation.busy)){
   // During preparation a resting camera needs fewer identical GPU submissions.
   // Pointer, keyboard and camera activity restore the normal cadence immediately.
   const interval=preparation.busy&&cameraAtRest()?1000/15:1000/30-1;
   if(!regionsBuilt.has(activeRegion)||now-previous<interval){requestAnimationFrame(frame);return;}
  }
  try{const delta=Math.min(.05,(now-previous)/1000);previous=now;
  if(animation){const a=animation,t=Math.min(1,(now-a.start)/a.duration),e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;camera.position.lerpVectors(a.fromPos,a.toPos,e);controls.target.lerpVectors(a.fromTarget,a.toTarget,e);camera.fov=THREE.MathUtils.lerp(a.fromFov,a.toFov,e);camera.updateProjectionMatrix();if(t>=1){animation=null;viewLook.reset();setShadowFraming();}}
  if(activeRegion==='sagunto'&&glorietaSite?.group.visible)glorietaSite.animate(now/1000,glorietaWater,glorietaNight,camera);
  if(activeRegion==='sagunto'&&monuments?.group.visible)monuments.square?.animate(now/1000,glorietaWater,glorietaNight,camera);
  controls.update(delta);
  const floor=cameraFloor(camera.position.x,camera.position.z);
  camera.position.y=Math.max(camera.position.y,floor+1.55);
  const clearance=camera.position.y-floor;
  const district=regionalCity(activeRegion);
  if(activeAvenues!==district?.avenues){activeAvenues?.suspend();activeAvenues=district?.avenues;}
  if(activeAvenues?.update(camera.position.x,camera.position.z,clearance,lightMode==='night'?1:0)&&renderer.shadowMap.enabled)
    renderer.shadowMap.needsUpdate=true;
  const horizonRange=Math.min(camera.position.distanceTo(controls.target),Math.max(1,camera.position.y)*2.1);
  district?.backdrop?.update(horizonRange,lightMode);
  horizon(horizonRange,lightMode,regionalFog(),true);
  if(district?.updatePhotography)
    district.updatePhotography(now,controls.target,camera.position.distanceTo(controls.target),sun,district.buildings.visible);
  else idleRegionalGround?.();
  if(district?.updateCanopy?.(controls.target,camera.position.distanceTo(controls.target))&&renderer.shadowMap.enabled)
    renderer.shadowMap.needsUpdate=true;
  if(district?.updateFacades?.(camera.position,controls.target,clearance,resolution.status().settled)&&renderer.shadowMap.enabled)
    renderer.shadowMap.needsUpdate=true;
  const visit=guidedVisit(),part=visit?.model?.focuses?.[visit.stopId||visit.overviewId],nearPlane=cameraNearPlane({range:camera.position.distanceTo(controls.target),clearance,interior:!!part?.interiorView});
  if(Math.abs(camera.near-nearPlane)>1e-5){camera.near=nearPlane;camera.updateProjectionMatrix();}
  if(!animation){
   const [west,north,east,south]=viewLook.bounds(activeTravelBounds());
   controls.target.x=THREE.MathUtils.clamp(controls.target.x,west,east);
   controls.target.z=THREE.MathUtils.clamp(controls.target.z,north,south);
  }
  viewLook.applyBank();
  if(activeRegion==='puerto')portSea?.update(delta);if(activeRegion==='coast')coastEnvironment?.update(delta);if(isLandscape(activeRegion))landscapes[activeRegion]?.environment?.update(delta);updateMarkers();if(renderer.getContext().isContextLost()){recoverAtlas3D('Contexto WebGL perdido');return;}resolution.tick(now,camera);
  if(stagedVisits)approachExterior(district,now);
  if(isLandscape(activeRegion)){
   const {position:p}=camera;
   landscapes[activeRegion]?.density?.(Math.max(0,p.y),renderer.atlasProfile.mobile?1:2,p.x,p.z);
  }
  roomLights.get(activeRegion)?.update(camera);
  if(first)queueVisiblePrograms(renderer,scene,camera);
  renderer.render(scene,camera);if(!stagedVisits||hasVisit(activeRegion,selected))markRendered(renderer);if(window.atlasStatus)window.atlasStatus.graphics={...graphicsDetails,...resolution.status(),textures:renderer.info.memory.textures,geometries:renderer.info.memory.geometries,triangleCount:renderer.info.render.triangles,orthoWarning:regionTerrain(activeRegion)?.group.userData.textureWarning||null};
  if(first){
   first=false;renderer.shadowMap.autoUpdate=false;$('loading').classList.add('loaded');
   setupAtlasStorage();
   if(window.atlasLateInstall)window.atlasInstall.then(prepareNextStop);
  }
 requestAnimationFrame(frame);
 }catch(error){console.error('Atlas render failed',error);recoverAtlas3D(String(error.message||error));}
 }
 requestAnimationFrame(frame);
}
init().catch(error=>{console.error('Atlas initialization failed',error);if(!wantsPlan()){recoverAtlas3D(String(error.message||error));return;}$('loading').classList.add('loaded');$('fallback').hidden=false;$('fallback').querySelector('h2').textContent='No se pudo cargar la maqueta';$('fallback').querySelector('p').textContent='No se han cargado todos los datos del Atlas. Puedes reintentar el 3D o abrir la visita con el Atlas 3D compatible.';});
