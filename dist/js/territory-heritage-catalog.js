import {orderAtlasPlaces} from './atlas-order.js';

// One entry per original Atlas destination. Keep anchors, evidence and visit links
// in their source records; the simulator only adds the common projected position.
const cache=new Map(),warm=new Map(),pending=new Map();
function requestDocument(name){
 if(pending.has(name))return pending.get(name);
 const result=fetch(new URL('../assets/data/'+name+'.json',import.meta.url)).then(response=>{
  if(!response.ok)throw Error('No se pudo abrir '+name+' ('+response.status+')');
  return response.json();
 }).catch(error=>{if(cache.get(name)===result)cache.delete(name);if(warm.get(name)===result)warm.delete(name);throw error;})
 .finally(()=>pending.delete(name));
 pending.set(name,result);
 return result;
}
// Simulator-only speculative data. The Atlas' persistent editorial cache is
// unchanged. Bound the warm cache and consume it on the actual constructor.
export function prewarmDocument(name){
 if(cache.has(name))return cache.get(name);
 if(warm.has(name))return warm.get(name);
 const result=requestDocument(name);warm.set(name,result);
 while(warm.size>20)warm.delete(warm.keys().next().value);
 return result;
}
export function documentData(name,retain=true){
 if(cache.has(name))return cache.get(name);
 const result=warm.get(name)||requestDocument(name);warm.delete(name);
 if(retain)cache.set(name,result);
 return result;
}

// A revision of just the four plan rows in the already-open visit-stops.json.
const TERRITORIAL_PLAN_GUIDES_V1=[["ayuntamiento","ayuntamiento-visit"],["trinquet-municipal","trinquet-municipal-visit"],["ermita-sant-cristofol","ermita-sant-cristofol-visit"],["alqueria-aigua-fresca","alqueria-aigua-fresca-visit"]];
const TERRITORIAL_PLAN_REVISION='v1:aae65e970cda0f8c2c87a0ba4498c03f219e910ab1a4f35e12b2ff54292f0eb1';
async function verifiedPlanGuides(request){
 const subtle=globalThis.crypto?.subtle;
 if(!subtle)return null;
 try{
  const compact=await request;
  const rows=TERRITORIAL_PLAN_GUIDES_V1.map(([id,name])=>[id,name,compact?.[id]]);
  if(rows.some(([, ,guide])=>!Array.isArray(guide?.regions)||!Array.isArray(guide?.stops)))return null;
  const payload=JSON.stringify(rows);
  if(payload.length>32768)return null;
  const digest=await subtle.digest('SHA-256',new TextEncoder().encode('v1:'+payload));
  const hex=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
  if('v1:'+hex!==TERRITORIAL_PLAN_REVISION)return null;
  // Do not share mutable stop objects with the fallback territorial registry.
  return new Map(JSON.parse(payload).map(([id,name,guide])=>[id,{name,guide}]));
 }catch{return null;}
}

// The same static manifest is read by both entry points. Each new document
// contains the editorial record, visit stops and a reference to its scene.
export async function loadAtlasVisitRegistry({planStopsRequest}={}){
 const plan=planStopsRequest?verifiedPlanGuides(planStopsRequest):null;
 const {version,inventories,visits}=await documentData('atlas-visits');
 if(version!==1)throw Error('Versión del registro de visitas desconocida');
 const results=await Promise.allSettled(visits.map(async name=>{
  const record=await documentData(name);
  if(!/^[a-z0-9][a-z0-9-]*$/.test(record.id)||!record.name||record.coordinate?.length!==2||
     !record.coordinate.every(Number.isFinite)||!record.scene?.module)throw Error('Ficha de visita incompleta · '+name);
  const compact=plan?(await plan)?.get(record.id):null;
  const guide=compact&&compact.name===record.guide?compact.guide:
   typeof record.guide==='string'?await documentData(record.guide):record.guide;
  if(record.scene.backends&&(!Array.isArray(record.scene.backends)||!record.scene.backends.length||
    record.scene.backends.some(id=>!['webgpu','webgl2'].includes(id))))throw Error('Motores incompatibles · '+name);
  for(const stop of guide?.stops||[])if(stop.coordinate?.length!==2||!stop.coordinate.every(Number.isFinite))
   throw Error('Parada sin coordenadas · '+record.id+'/'+stop.id);
  return {...record,guide};
 }));
 const entries=[],issues=[];
 for(const result of results){
  if(result.status==='fulfilled')entries.push(result.value);
  else issues.push(result.reason.message);
 }
 for(const issue of issues)console.warn(issue);
 return {inventories,entries,issues};
}

const historicStops={
 portic:'portic-historica',domus:'domus-historica',circo:'circo-historica',necropolis:'necro-historica',
 'pantalan-paseo':'pantalan-paseo-cinta','pantalan-maritimo':'pantalan-maritimo-cargador',
 'puerto-antiguo':null,diana:'diana-conjunto'
};
function metadata(record,project){
 const [lon,lat]=record.coordinate;
 const sources=(record.sources||[]).map(source=>typeof source==='string'?{url:source}:source).filter(source=>source.url);
 const href='#'+record.id;
 const info={
  id:record.id,name:record.name,lon,lat,...project(lon,lat),href,region:record.region||'sagunto',
  period:record.stateAsOf||'Estado conservado descrito en el atlas',sources,
  precision:'Anclaje cartográfico del atlas. Alzados, materiales y detalles interpretativos.',
  category:record.category,guide:record.guide,scene:record.scene,historical:record.historical||null
 };
 if(Object.hasOwn(historicStops,record.id)){
  const stop=historicStops[record.id];
  info.historical={period:record.historicalDate||record.period||record.historicalLabel,
   confidence:'Restitución interpretativa. La ficha original distingue las evidencias de cada elemento.',
   sources,href:href+(stop?'/'+stop:''),inWorld:record.id.startsWith('pantalan-')||record.id==='puerto-antiguo'||record.id==='diana'};
 }
 return info;
}
let openingRequest;
async function loadOpeningAnchors(){
 if(openingRequest)return openingRequest;
 openingRequest=(async()=>{
  const keys=['castle','theatre'];
  try{
   const response=await fetch(new URL('../assets/territory/visit-opening-v1.json',import.meta.url));
   if(!response.ok)throw Error('No se pudo abrir el índice de inicio');
   const index=await response.json();
   if(index.version!==1||!keys.every(id=>{
    const row=index.anchors?.[id];
    return row?.id===id&&typeof row.name==='string'&&row.coordinate?.length===2&&row.coordinate.every(Number.isFinite)&&Array.isArray(index.stops?.[id]);
   }))throw Error('Índice de inicio incompatible');
   return index.anchors;
  }catch{
   // Compatibility if a cache/CDN serves the previous set during deployment.
   const [castle,plan]=await Promise.all([documentData('castle-visit'),documentData('theatre-plan')]);
   return {
    castle:{id:'castle',name:'Castillo de Sagunto',coordinate:castle.stops.find(s=>s.id==='conjunto').coordinate},
    theatre:{id:'theatre',name:'Teatro Romano',coordinate:plan.center},
   };
  }
 })().catch(error=>{openingRequest=null;throw error;});
 return openingRequest;
}
export async function loadHeritageCatalog(project,options){
 // Both readers share the same cached manifest. Inventory rows must not wait
 // for the editorial guides to finish downloading before they can start.
 const registryRequest=loadAtlasVisitRegistry(options);
 const listsRequest=documentData('atlas-visits').then(({inventories})=>
  Promise.all(Object.values(inventories).flat().map(name=>documentData(name))));
 const [registry,anchors,lists,area]=await Promise.all([
  registryRequest,loadOpeningAnchors(),listsRequest,documentData('historic-context')
 ]);
 const {entries,issues}=registry;
 const records=Object.fromEntries(lists.flatMap(list=>list.sites).map(record=>[record.id,record]));
 records.castle=anchors.castle;
 records.theatre=anchors.theatre;
 for(const entry of entries){
  if(records[entry.id]){issues.push('Identificador de visita duplicado · '+entry.id);continue;}
  records[entry.id]=entry;
 }
 return {places:orderAtlasPlaces(Object.values(records).map(record=>metadata(record,project))),records,area,issues};
}

// The v32 constructors contain both geographic coordinates and architectural
// drawings in a shared equirectangular metre grid. Register each drawing by its
// local Jacobian instead of feeding UTM numbers into hard-coded drawing frames.
const lonScale=111320*Math.cos(39.679*Math.PI/180);
export const atlasProject=(lon,lat)=>({x:(lon+.278)*lonScale,z:(39.679-lat)*111320});
export function registerFrame(place,project){
 const p=atlasProject(place.lon,place.lat);
 const e=project(place.lon+1/lonScale,place.lat),s=project(place.lon,place.lat-1/111320);
 const a=e.x-place.x,b=s.x-place.x,c=e.z-place.z,d=s.z-place.z;
 const tx=place.x-a*p.x-b*p.z,tz=place.z-c*p.x-d*p.z;
 return {a,b,c,d,tx,tz,world:(x,z)=>({x:a*x+b*z+tx,z:c*x+d*z+tz})};
}

// Optional camera of the existing Mirador stop, not a way to enter or walk.
// Keep the pivot on the gravel side: Simulator walk mode can land at it.
// Atlas metre coordinates from the surveyed table/fence direction (R1265).
export const isMarjalTableStop=(place,stop)=>place==='marjal-moros'&&stop==='panoramica';
export const marjalTableLabel=near=>near?'Volver a la vista aérea':'Desde la mesa';
export function marjalTablePose(heightAt,world=(x,z)=>({x,z}),portraitPanel){
 const eye=world(1432.79146,5520.73057);
 const pivot=world(1434.79622,5523.04109);
 const y=heightAt(eye.x,eye.z),fov=58;
 if(![eye.x,eye.z,pivot.x,pivot.z,y].every(Number.isFinite))return null;
 let targetY=y+1.405;
 const top=portraitPanel?.top,h=portraitPanel?.height;
 if(Number.isFinite(top)&&Number.isFinite(h)&&top>0&&top<h){
  // The table's lowest projected ray is about -16.3 degrees. Allow loose
  // tolerance for terrain and keep its bottom above the visible visit card.
  // Limit pitch, and leave the eye and the walk landing XZ unchanged.
  const limit=Math.max(h*.35,Math.min(h*.78,top-22)),rad=Math.PI/180;
  const clearance=Math.atan((1-2*limit/h)*Math.tan(fov*.5*rad));
  const span=Math.hypot(pivot.x-eye.x,pivot.z-eye.z);
  const pitch=Math.max(-22*rad,Math.min(Math.atan2(-.245,span),-17.5*rad-clearance));
  targetY=y+1.65+span*Math.tan(pitch);
 }
 return {eye:[eye.x,y+1.65,eye.z],target:[pivot.x,targetY,pivot.z],fov};
}
