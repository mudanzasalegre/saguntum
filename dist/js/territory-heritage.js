import * as THREE from 'three';
import {shareDrawMaterials,originalOrder} from './heritage-draw.js';
import {documentData,loadHeritageCatalog} from './territory-heritage-catalog.js';
import {buildHeritageModel,inRing,maskRing,modelId,normalizeBuildingId,overlapsRegisteredFootprint,releaseModel,warmHeritageModel} from './territory-heritage-models.js';
import {overviewModels} from './territory-heritage-overview.js';
import {townExteriors} from './territory-town-overviews.js';
import {heritageWorker} from './territory-heritage-loader.js';
import {prepareCastleFinishes} from './atlas-castle-finishes.js';
import {dressHeritageSurfaces} from './territory-heritage-surface.js';
import {heightOnPavement} from './territory-heritage-paving.js';
import {escucharGradasCalvari} from './entorno-calvari-pisadas.js';
import {atlasRoadMasks,maxLocalHeritage} from './territory-heritage-roadmask.js';
import {bindHeritageVisit} from './territory-heritage-visit.js';
import {sectionWindow} from './territory-heritage-section.js';
import {ESTANY_WOOD_BATCH,visibleEstanyBoardwalk} from './territory-marjal-estany-boardwalk.js';
import {ceacvVisualClaims} from './territory-marjal-ceacv-claim.js';
import {eraVisualClaim,senillarVisualClaim,fotgesVisualClaim} from './territory-marjal-era-claim.js';
import {updateSantaMariaSectionPresentation} from './santa-maria-section-control.js';
import {heritageWindow} from './territory-stream-policy.js';
import {sampleHeritageBarriers} from './territory-collision-heritage.js';
import {reliefDelta} from './territory-heritage-relief.js';
import {heritageLights} from './territory-heritage-lights.js';
import {blenderKey,blenderVisit} from './blender-visit.js';

// Glorieta includes the same Consistorial exterior in its context. Choose
// exactly one resident exterior without widening the mobile model window.
export function syncTownHallRepresentations(silhouette,context,native){
 if(context)context.visible=!native;
 if(silhouette)silhouette.visible=!native&&!context;
}
export async function createHeritage({scene,renderer,heightAt,project,grids,mobile=false,lightSlots=2,onChange=()=>{},onError=console.warn}){
 const inventory=await loadHeritageCatalog(project);
 const {places}=inventory,byId=new Map(places.map(p=>[p.id,p]));
 const root=new THREE.Group();root.name='Patrimonio del atlas';
 const atlasLighting={value:1};
 const options={...inventory,heightAt,project};
 const low=overviewModels(options),loaded=new Map(),failedUntil=new Map();
 const extents=new Map();
 for(const place of places){
  const record=inventory.records[place.id],id=modelId(place.id);
  const footprints=Array.isArray(record.footprints)?record.footprints:[record.footprint].filter(Boolean);
  const rings=footprints.map(p=>maskRing((p.coordinates||p).map(ll=>project(...ll)))).filter(Boolean);
  if(!extents.has(id))extents.set(id,[...low.get(id)?.userData.claims||[]]);
  extents.get(id).push(...rings);
 }
 function distanceToSite(id,x,z,anchorDistance,nearestPoint){
  let best=anchorDistance;
  for(const ring of extents.get(id)){
   if(x<ring.left-best||x>ring.right+best||z<ring.top-best||z>ring.bottom+best)continue;
   if(inRing(x,z,ring)){
    if(nearestPoint){nearestPoint.x=x;nearestPoint.z=z;}
    return 0;
   }
   for(let i=0,j=ring.points.length-1;i<ring.points.length;j=i++){
    const a=ring.points[j],b=ring.points[i],dx=b.x-a.x,dz=b.z-a.z;
    const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1)));
    const px=a.x+t*dx,pz=a.z+t*dz,d=Math.hypot(x-px,z-pz);
    if(d<best){best=d;if(nearestPoint){nearestPoint.x=px;nearestPoint.z=pz;}}
   }
  }
  return best;
 }
 let background=null,workerRequest=null,castleFinishes;
 function releaseFinishes(){
  castleFinishes?.();castleFinishes=null;
 }
 function takeFinishes(){
  const task=castleFinishes??=prepareCastleFinishes();
  return task.wait();
 }
 for(const [id,group] of low){group.name='Silueta territorial · '+id;root.add(group);}
 const exteriors=townExteriors({places,project,root,low,mobile});
 scene.add(root);
 let desired=[],pending=false,disposed=false,historical=null,lastKey='',lastCheck=-Infinity;
 let requestedStop=null,nearNative=new Set(),lastApproach=null;
 let theatreEarlier=null,theatreEarlierToken=0;
 const theatreEarlierMode=()=>root.visible&&!!theatreEarlier;
 const prefetched=new Map(),warmed=new Map();let warming=0;
 let lastAltitude=0,lastQuality=0,focusX=0,focusZ=0;
 let status={requested:[],loaded:[],loading:false,failures:{},lastPreparation:null,theatreEra:'current',theatreTerrain:null};
 Object.defineProperty(status,'exteriors',{enumerable:true,get:()=>[...exteriors.ready].filter(id=>root.visible&&low.get(id).visible)});
 Object.defineProperty(status,'silhouettes',{enumerable:true,get:()=>[...low].filter(([,mesh])=>root.visible&&mesh.visible&&mesh.userData.visualClaimIds).map(([id])=>id)});
 function warm(id,now){
  prefetched.set(id,now+45000);warming++;
  void warmHeritageModel(id,inventory.records).then(ready=>{if(ready)warmed.set(id,performance.now()+45000);})
   .catch(()=>prefetched.delete(id)).finally(()=>warming--);
 }
 const claimIds=new Set(),visualClaimIds=new Set(),claimGrid=new Map(),registeredGrid=new Map(),propGrid=new Map(),greenGrid=new Map(),cell=64;
 const roadMasks=atlasRoadMasks();
 const excavation=sectionWindow();
 function historicalDeckAt(x,z){
  if(!root.visible||status.visit?.place!=='circo'||status.visit.mode!=='historical')return null;
  return heightOnPavement(loaded.get(requestedStop?.model)?.historicalPublicDeck,x,z);
 }
 let activeBarriers=null;
 const emptyBarriers=[];
 function walkingBarriers(){
  if(!root.visible)return emptyBarriers;
  if(activeBarriers)return activeBarriers;
  activeBarriers=[];
  for(const [id,item] of loaded){
   if(theatreEarlierMode()&&id==='theatre')continue;
   const phase=historical===id?'historic':requestedStop?.model===id&&item.setVisitStop?requestedStop.stop:item.gradas?.corrected?'calvari-actual':null;
   const hiddenTownHall=item.townHallContext?.visible===false;
   if(!phase&&!hiddenTownHall){if(item.walkBarriers?.length)activeBarriers.push(excavation.clipBarriers(item.walkBarriers));continue;}
   const circus=id==='circo'&&status.visit?.mode==='historical';
   const barrierPhase=hiddenTownHall?(phase||'actual')+'-sin-ayuntamiento':circus?'circo-historical':phase;
   // Only a walker entering this presentation incurs the extra section pass.
   if(item.barrierPhase!==barrierPhase){
    const deck=id===historical?null:item.publicDeck;
    const floor=(x,z)=>historicalDeckAt(x,z)??heightOnPavement(deck,x,z)??heightOnPavement(item.pavement,x,z)??(heightAt(x,z)+reliefDelta(item.relief,x,z));
    const context=new Set();if(circus)item.contextGroup?.traverse(o=>context.add(o));
    item.otherBarriers=sampleHeritageBarriers(item.group,floor,circus?mesh=>!context.has(mesh):undefined,item.westStepsAt);
    if(circus&&item.contextGroup)item.contextBarriers=sampleHeritageBarriers(item.contextGroup,floor);
    item.barrierPhase=barrierPhase;
   }
   if(item.otherBarriers.length)activeBarriers.push(item.otherBarriers);
   if(circus&&item.contextBarriers?.length)activeBarriers.push(excavation.clipBarriers(item.contextBarriers));
  }
  return activeBarriers;
 }
 function index(grid,value,left,top,right,bottom){
  for(let z=Math.floor(top/cell);z<=Math.floor(bottom/cell);z++)for(let x=Math.floor(left/cell);x<=Math.floor(right/cell);x++){
   const key=x+','+z;
   if(!grid.has(key))grid.set(key,[]);
   grid.get(key).push(value);
  }
 }
 function nearby(grid,x,z){return grid.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[];}
 // Local exhibit lamps have finite authored ranges. Bound their simultaneous
 // GPU cost while retaining the original lights at the occupied building.
 const lamps=heritageLights(scene,lightSlots);
 let lastLampNight;
 function chooseLights(){
  const near=[];
  for(const item of loaded.values())for(const light of item.lamps){
   light.layers.disable(0);
   if(lastAltitude>440)continue;
   const e=light.matrixWorld.elements;
   const distance=Math.hypot(e[12]-focusX,e[14]-focusZ);
   if(distance>light.distance+Math.min(90,20+lastAltitude*.6))continue;
   let parent=light;while(parent?.visible)parent=parent.parent;
   if(!parent)near.push({light,distance});
  }
  near.sort((a,b)=>a.distance-b.distance);
  const enabled=near.slice(0,lastQuality>=2?8:lastQuality===1?4:2);
  // Authored point lights stay with their models. Their positions and
  // photometry feed permanent scene lights across model loads and evictions.
  lamps.select(enabled);
  status.lights=enabled.length;
  status.lightCapacity=lamps.capacity;
 }
 function indexClaims(){
  claimGrid.clear();registeredGrid.clear();claimIds.clear();visualClaimIds.clear();propGrid.clear();greenGrid.clear();
  const claims=[...loaded.values()].flatMap(m=>m.claims);
  // This generic OSM cap hides the open interior of the optical telegraph.
  // Replace only its drawing when the roofless visit model has been installed.
  // Keep the mapped footprint for walking, as well as the distant OSM mass.
  const castle=loaded.get('castle')?.group.getObjectByName('castillo-sagunto');
  const telegraph=castle?.userData.visit?.qa?.features?.find(f=>f.id==='telegrafo');
  if(telegraph?.roof===false)visualClaimIds.add('733224013');
  const marjal=loaded.get('marjal-moros')?.group;
  const era=eraVisualClaim(marjal),senillar=senillarVisualClaim(marjal);
  for(const id of ceacvVisualClaims(marjal))visualClaimIds.add(normalizeBuildingId(id));
  if(era)visualClaimIds.add(normalizeBuildingId(era));
  if(senillar)visualClaimIds.add(normalizeBuildingId(senillar));
  const fotges=fotgesVisualClaim(marjal);
  if(fotges)visualClaimIds.add(normalizeBuildingId(fotges));
  for(const [id,mesh] of low)if(!loaded.has(id)){
   const visual=mesh.userData.visualClaimIds;
   if(visual)for(const source of visual)visualClaimIds.add(normalizeBuildingId(source));
   else {
    claims.push({ids:[],rings:mesh.userData.claims});
    for(const source of mesh.userData.legacyVisualClaimIds||[])visualClaimIds.add(normalizeBuildingId(source));
   }
  }
  for(const claim of claims){
   for(const id of claim.ids)claimIds.add(id);
   for(const ring of claim.rings||[]){
    index(claimGrid,ring,ring.left,ring.top,ring.right,ring.bottom);
    if(ring.registered)index(registeredGrid,ring,ring.left,ring.top,ring.right,ring.bottom);
   }
   for(const ring of claim.green||[])index(greenGrid,ring,ring.left,ring.top,ring.right,ring.bottom);
   for(const pt of claim.props||[])index(propGrid,pt,pt[0]-pt[2],pt[1]-pt[2],pt[0]+pt[2],pt[1]+pt[2]);
  }
  roadMasks.update(root.visible?[...loaded.values()]:[]);
 }
 indexClaims();
 function syncTheatreVisibility(){
  const item=loaded.get('theatre'),silhouette=low.get('theatre'),shown=!theatreEarlier;
  if(item)item.group.visible=shown;
  if(silhouette)silhouette.visible=shown&&!item;
 }
 function syncDianaSilhouette(){
  const bank=low.get('berenguer');
  if(!bank||bank.userData.currentDianaFrom===undefined)return;
  // While the authored historic version is still loading, keep the house
  // but do not display the present-day wall under a historic caption.
  bank.geometry.setDrawRange(0,historical==='berenguer'
   ?bank.userData.currentDianaFrom
   :bank.geometry.attributes.position.count);
 }
 function notify(){
  activeBarriers=null;
  syncTheatreVisibility();
  syncDianaSilhouette();
  const townHallContext=loaded.get('glorieta')?.townHallContext;
  syncTownHallRepresentations(low.get('ayuntamiento'),townHallContext,loaded.has('ayuntamiento'));
  excavation.set(theatreEarlierMode()?theatreEarlier.ground.contextCut:status.visit?.contextCut);
  status.blender={};
  for(const [id,item] of loaded){
   item.sectionOccluder.value=requestedStop?.model===id?0:1;
   if(item.setVisitStop&&blenderKey(id)){
    if(item.blender===undefined&&(nearNative.has(id)||requestedStop?.model===id)){
     if(id==='calvario')item.gradas=escucharGradasCalvari(item,()=>{activeBarriers=null;});
     item.blender=blenderVisit(item.group,id,()=>{
      if(renderer?.shadowMap)renderer.shadowMap.needsUpdate=true;
      onChange();
     });
    }
    if(item.blender){
     item.blender.show(historical===id?{mode:'historical'}:requestedStop?.model===id?status.visit:null);
     status.blender[id]=item.blender.state;
    }
   }
  }
  indexClaims();
  status.loaded=[...loaded.keys()];status.requested=desired.slice();status.loading=pending;
  status.levels=Object.fromEntries([...loaded].map(([id,item])=>[id,item.setVisitStop?'patrimonial':'urbano']));
  status.contexts=[...loaded.values()].map(m=>m.contextStats).filter(Boolean);
  status.landscapes=Object.fromEntries([...loaded].filter(([,m])=>m.density.total).map(([id,m])=>[id,m.density]));
  chooseLights();
  onChange();
 }
 // Use the same terrace and foundation profile at every local level of Castle detail.
 function needsNative(id){return id==='castle'||requestedStop?.model===id||nearNative.has(id)||!!inventory.records[id]?.scene;}
 function missing(id){return !loaded.has(id)||(needsNative(id)&&!loaded.get(id).setVisitStop);}
 function showStop(id,item){
  if(requestedStop?.model===id){
   const {place,stop,presentation}=requestedStop;
   if(item.setVisitStop)status.visit=item.setVisitStop(place,stop,presentation);
   else item.setHistorical(historical===id);
  }else item.setHistorical(historical===id);
 }
 async function schedule(){
  if(pending||disposed)return;
  pending=true;status.loading=true;status.requested=desired.slice();
  try{
   let id;
   while(!disposed&&(id=desired.find(k=>missing(k)&&!(failedUntil.get(k)>performance.now())))){
    // Permit the terrain/camera frame to paint before constructing the next
    // detailed site. No region-wide Three scene is ever constructed here.
    await new Promise(resolve=>setTimeout(resolve,16));
    const needed=()=>!disposed&&desired.includes(id);
    if(!needed())continue;
    let item;
    const started=performance.now();
    try{
     if(background?.closed)background=null;
     if(id!=='glorieta'&&!needsNative(id)&&!background&&grids)background=heritageWorker(grids);
     if(id!=='glorieta'&&!needsNative(id)&&background&&!background.closed){
      const worker=background;workerRequest=id;
      try{item=await worker.load(id);}
      catch(error){
       if(!needed()||worker!==background&&!needsNative(id))continue;
       if(worker===background)onError(new Error('Patrimonio en primer plano · '+id+' · '+error.message));
      }finally{workerRequest=null;}
     }
     // A completed worker model is a useful bridge while the source
     // constructor prepares the interactive version. Swap atomically below;
     // missing(id) will request the native model on the next pass.
     if(!item&&needed())item=await buildHeritageModel(id,{...options,needed,renderer,bindVisit:bindHeritageVisit,takeFinishes});
     if(!item)continue;
     if(!needed()){item.disposeVisit?.();releaseModel(item.group);continue;}
     dressHeritageSurfaces(item.group,atlasLighting);
     if(id==='marjal-moros'){
      item.estanyWood=item.group.getObjectByName(ESTANY_WOOD_BATCH);
      // Marjal only. Retain the editorial water data, independent of the
      // heritage constructor chosen by the streamer or the common sea mask.
      try{
       const [{createMarjalInlandPreview,attachMarjalInlandPreview},data,style]=await Promise.all([
        import('./territory-marjal-water.js'),documentData('marjal-water'),documentData('marjal-water-pilot-style'),
       ]);
       if(!needed()){item.disposeVisit?.();releaseModel(item.group);continue;}
       attachMarjalInlandPreview(item.group,createMarjalInlandPreview({data,style,project,heightAt}));
      }catch(error){onError(new Error('Marjal · lámina de paisaje no disponible',{cause:error}));}
     }
     item.sectionOccluder=excavation.model(item);
     if(renderer?.isWebGLRenderer&&!item.animate)item.drawMaterials=shareDrawMaterials(item.group);
     item.group.updateWorldMatrix(true,true);item.lamps=[];
     if(id==='glorieta')item.townHallContext=item.group.getObjectByProperty('name','Ayuntamiento · fachada de contexto');
     item.group.traverse(o=>{if(o.isPointLight)item.lamps.push(o);});
     item.density=item.setDensity(lastAltitude,lastQuality,focusX,focusZ);
     showStop(id,item);
     const visit=status.visit;
     // Keep the current representation and its parcel masks until the new
     // model and materials are ready, then swap them in the same frame.
     remove(id);
     root.add(item.group);loaded.set(id,item);
     const place=places.find(p=>modelId(p.id)===id);
     status.lastPreparation={id,ms:Math.round(performance.now()-started),level:item.setVisitStop?'patrimonial':'urbano',
      distanceM:Math.round(distanceToSite(id,focusX,focusZ,Math.hypot(focusX-place.x,focusZ-place.z))),
      rangeM:Math.round(lastAltitude),context:!!item.contextStats};
     if(low.has(id))low.get(id).visible=false;
     status.visit=visit;
     delete status.failures[id];notify();
    }catch(error){
     if(item&&loaded.get(id)!==item){item.disposeVisit?.();releaseModel(item.group);}
     failedUntil.set(id,performance.now()+30000);
     status.failures[id]=String(error.message||error);
      onError(new Error('Patrimonio · '+id+' · '+status.failures[id],{cause:error}));
    }finally{if(id==='castle')releaseFinishes();}
   }
  }finally{pending=false;if(!disposed)notify();}
 }
 function remove(id){
  const item=loaded.get(id);
  if(!item)return;
  if(requestedStop?.model===id)status.visit=null;
  loaded.delete(id);item.blender?.dispose();item.gradas?.dispose();item.disposeVisit?.();releaseModel(item.group);
  if(low.has(id))low.get(id).visible=true;
 }
 function clearTheatreEarlier(signal=true){
  ++theatreEarlierToken;
  const old=theatreEarlier;theatreEarlier=null;status.theatreSectionD=false;status.theatreDrainagePlan=false;status.theatreEra='current';status.theatreTerrain=null;
  if(!old)return;
  old.ground.dispose();releaseModel(old.scene.root);
  syncTheatreVisibility();
  if(signal)notify();
 }
 async function setTheatreEarlier(enabled){
  if(!enabled){clearTheatreEarlier();return null;}
  if(disposed||!root.visible||!byId.has('theatre'))return null;
  if(theatreEarlier)return theatreEarlier.pose;
  const epoch=++theatreEarlierToken;
  const [{createPreReformTheatre},{preReformTerritoryGround,loadPreReformTerrainTexture}]=await Promise.all([
   import('./theatre-pre-reform-assembly.js'),import('./theatre-pre-reform-sim-ground.js')
  ]);
  if(disposed||!root.visible||epoch!==theatreEarlierToken)return null;
  let map=null;
  try{map=await loadPreReformTerrainTexture();}catch{ /* The schematic ground is still available. */ }
  if(disposed||!root.visible||epoch!==theatreEarlierToken){map?.dispose();return null;}
  let old,ground;
  try{
   old=createPreReformTheatre({project,heightAt});
   ground=preReformTerritoryGround(old,heightAt,{map});
   const target=old.sheet.localToWorld(new THREE.Vector3(0,5,-3));
   const direction=old.sheet.localToWorld(new THREE.Vector3(-65,48,-60)).sub(target).normalize();
   const pose={target,direction};
   theatreEarlier={scene:old,ground,pose};
   root.add(old.root,ground.mesh);
   status.theatreEra='historical';status.theatreTerrain=map?'icv1977':'neutral';notify();return pose;
  }catch(error){
   if(epoch===theatreEarlierToken&&theatreEarlier)clearTheatreEarlier(false);
   else{if(ground)ground.dispose();else map?.dispose();if(old)releaseModel(old.root);}
   throw error;
  }
 }
 function setTheatreSectionD(on){
  if(!theatreEarlierMode())return null;
  if(on){theatreEarlier.scene.drainPlan.set(false);status.theatreDrainagePlan=false;}
  const pose=theatreEarlier.scene.sectionD.set(on);
  status.theatreSectionD=theatreEarlier.scene.sectionD.active;
  return pose;
 }
 function clear(){
  releaseFinishes();
  exteriors.pause();
  clearTheatreEarlier(false);
  desired=[];nearNative.clear();historical=null;requestedStop=null;status.visit=null;lastApproach=status.approach=null;lastKey='';
  for(const id of [...loaded.keys()])remove(id);
  notify();
 }
 return {places,group:root,get stats(){return status;},setTheatreEarlier,setTheatreSectionD,
  room(place){return place?loaded.get(modelId(place))?.blender?.room(place):null;},
  draw(run){
   if(!root.visible)return run();
   try{
    renderer.setOpaqueSort(originalOrder);
    for(const item of loaded.values())item.drawMaterials?.begin();
    return run();
   }finally{
    for(const item of loaded.values())item.drawMaterials?.end();
    renderer.setOpaqueSort(null);
   }
  },
  theatreEastAditusView(viewport){return theatreEarlierMode()?theatreEarlier.scene.eastAditusView(viewport):null;},
  theatreWestAditusView(){return theatreEarlierMode()?theatreEarlier.scene.westAditusView():null;},
  theatreMuseumFacadeView(){return theatreEarlierMode()?theatreEarlier.scene.museumFacadeView():null;},
  theatreMuseumCourtyardView(viewport){return theatreEarlierMode()?theatreEarlier.scene.museumCourtyardView(viewport):null;},
  theatreCaveaFromStageView(viewport){return theatreEarlierMode()?theatreEarlier.scene.caveaFromStageView(viewport):null;},
  theatreCaveaPassageView(viewport){return theatreEarlierMode()?theatreEarlier.scene.caveaPassageView(viewport):null;},
  setTheatreDrainagePlan(on){
   if(!theatreEarlierMode())return null;
   const old=theatreEarlier.scene;
   if(on)old.sectionD.set(false);
   status.theatreSectionD=old.sectionD.active;
   const pose=old.drainPlan.set(on);status.theatreDrainagePlan=old.drainPlan.active;
   return pose;
  },get theatreEarlier(){return theatreEarlierMode();},
  theatreGroundContains(x,z){return theatreEarlierMode()&&theatreEarlier.ground.contains(x,z);},
  get relief(){
   if(!root.visible)return [];
   if(!theatreEarlier)return [...loaded.values()].flatMap(({relief})=>[relief,...(relief.supplemental||[])]);
   return [...loaded].filter(([id])=>id!=='theatre').flatMap(([,item])=>[item.relief,...(item.relief.supplemental||[])]).concat(theatreEarlier.ground.relief);
  },
  get walkBarriers(){return walkingBarriers();},
  hasVisibleEstanyBoardwalk(){return visibleEstanyBoardwalk(root,loaded.get('marjal-moros')?.estanyWood);},
  prepareDestination(place){
   const id=modelId(place),now=performance.now();
   if(!disposed&&byId.has(place)&&!loaded.has(id)&&warming<(mobile?1:2)&&!(prefetched.get(id)>now))warm(id,now);
  },
  animateGlorieta(time,water,night){
   const plaza=loaded.get('glorieta');
   if(!plaza){lastLampNight=undefined;return;}
   plaza.animate?.(time,water,night);
   if(lastLampNight!==night){lastLampNight=night;chooseLights();}
  },
  maskRoadMaterial(material,ground=false){roadMasks.apply(material,ground);if(!ground)excavation.material(material);},
  setAtlasLighting(enabled){atlasLighting.value=enabled?1:0;},
  setVisitStop(place,stop,anchor,presentation={}){
   if(place!=='theatre'||stop)clearTheatreEarlier();
   const record=byId.get(place);
   if(requestedStop?.place===place&&requestedStop.stop===stop)return;
   const previous=requestedStop?.model;
   requestedStop=record&&stop?{place,stop,model:modelId(place),anchor:anchor||record,presentation,
    prepareUntil:performance.now()+2500}:null;
   lastApproach=status.approach=null;
   status.visit=null;lastKey='';
   if(previous)loaded.get(previous)?.setVisitStop?.(null,null);
   if(historical)loaded.get(historical)?.setHistorical(false);
   historical=null;
   const id=requestedStop?.model;
   if(id){
    // Clicking a stop is a strong signal even before its camera arrives.
    // Warm its authored module and data immediately, within the same limit.
    const now=performance.now();
    if(!loaded.get(id)?.setVisitStop&&warming<(mobile?1:2)&&!(prefetched.get(id)>now)){
     warm(id,now);
    }
    if(workerRequest&&!loaded.get(id)?.setVisitStop){
     background?.dispose();background=null;
    }
    const item=loaded.get(id);
    if(item?.setVisitStop)showStop(id,item);
    else failedUntil.delete(id);
   }
   notify();
   if(id&&desired.includes(id)&&missing(id))void schedule();
  },
  setSantaMariaSection(on){
   const item=requestedStop&&loaded.get(requestedStop.model);
   if(!root.visible||!item?.setVisitStop)return false;
   const presentation=updateSantaMariaSectionPresentation(requestedStop,status.visit,on);
   if(!presentation)return false;
   requestedStop.presentation=presentation;
   showStop(requestedStop.model,item);notify();
   return status.visit?.section===(on===true);
  },
  historicalDeckAt,contextHiddenAt:(x,z)=>root.visible&&excavation.contains(x,z),
  publicDeckAt(x,z){
   if(status.visit?.place==='circo'&&status.visit.mode==='historical'&&excavation.contains(x,z))return historicalDeckAt(x,z);
   let height=null;
   if(root.visible)for(const [id,item] of loaded)if(id!==historical&&(!theatreEarlierMode()||id!=='theatre')){
    const h=item.gradas?.at(x,z)??heightOnPavement(item.publicDeck,x,z);if(h!==null&&(height===null||h>height))height=h;
   }
   return height;
  },
  walkSurface(x,z){
   if(status.visit?.place==='circo'&&status.visit.mode==='historical'&&excavation.contains(x,z))return historicalDeckAt(x,z);
   let height=this.publicDeckAt(x,z);
   if(root.visible)for(const [id,{pavement,westStepsAt}] of loaded){
    if(theatreEarlierMode()&&id==='theatre')continue;
    const h=westStepsAt?.(x,z)??heightOnPavement(pavement,x,z);if(h!==null&&(height===null||h>height))height=h;
   }
   return height;
  },
  ownsVegetation(x,z){return root.visible&&(nearby(greenGrid,x,z).some(r=>inRing(x,z,r))||
   nearby(propGrid,x,z).some(([px,pz,r])=>r>2&&Math.hypot(px-x,pz-z)<r));},
  ownsFurniture(x,z){return root.visible&&(this.walkSurface(x,z)!==null||
   nearby(propGrid,x,z).some(([px,pz,r])=>r<=2&&Math.hypot(px-x,pz-z)<r));},
  update(x,z,altitude,selectedId=null,quality=2,hint=null,visitCamera=false){
   if(disposed)return;
   lastAltitude=altitude;lastQuality=quality;focusX=x;focusZ=z;
   const key=[Math.round(x/6),Math.round(z/6),Math.round(altitude/12),selectedId,visitCamera,quality,hint?Math.round(hint.x/20):'',
    hint?Math.round(hint.z/20):'',hint?Math.round(hint.range/15):''].join('/');
   const now=performance.now();
   if(key===lastKey&&now-lastCheck<1500)return status.approach;
   lastKey=key;lastCheck=now;
   for(const item of loaded.values())item.setDensity(altitude,quality,x,z);
   chooseLights();
   const nearest=new Map(),native=new Set(),warmQueue=new Map();
   let approach=null;
   for(const place of places){
    const id=modelId(place.id),distance=distanceToSite(id,x,z,Math.hypot(x-place.x,z-place.z));
    // Longer structures need a window along their full extent.
    const reach=place.scene?.preloadDistance??(id==='castle'?700:id==='pantalan'?950:place.region==='marjal'||place.region==='palancia'||place.region==='almarda'?430:260);
    const selected=place.id===selectedId;
    const anchor=requestedStop?.anchor;
    const stopDistance=requestedStop?.model===id&&anchor?Math.hypot(x-anchor.x,z-anchor.z):Infinity;
    const picked=requestedStop?.model===id&&selected&&(visitCamera||now<requestedStop.prepareUntil);
    const stopInView=picked||stopDistance<Math.max(350,reach*1.65,altitude*.9)&&altitude<Math.max(4200,reach*7);
    const ahead=hint?distanceToSite(id,hint.x,hint.z,Math.hypot(hint.x-place.x,hint.z-place.z)):Infinity;
    const policy=heritageWindow({distance,ahead,range:altitude,predictedRange:hint?.range??altitude,reach,close:place.scene?.nativeDistance??100,loaded:loaded.has(id),native:nearNative.has(id),selected,stop:stopInView,quality,mobile});
    if(policy.warm&&!loaded.has(id)&&!(prefetched.get(id)>now))warmQueue.set(id,Math.min(warmQueue.get(id)??Infinity,policy.score));
    // Only one speculative constructor competes for the ordinary resident
    // slots. A chosen stop also starts preparing during its camera transition.
    const advance=policy.prepareFull||policy.prepareUrban&&!place.scene;
    if(picked||advance&&(!approach||ahead<approach.ahead)){
     const site={x:place.x,z:place.z};
     if(picked){site.x=anchor.x;site.z=anchor.z;}
     else distanceToSite(id,hint.x,hint.z,Math.hypot(hint.x-place.x,hint.z-place.z),site);
     approach={id,site,ahead:picked?-Infinity:ahead,full:picked||policy.prepareFull,score:policy.score,
      distanceM:Math.round(distance),projectedM:Number.isFinite(ahead)?Math.round(ahead):null,
      rangeM:Math.round(altitude),projectedRangeM:Math.round(hint?.range??altitude),expires:now+900};
    }
    if(!policy.visible)continue;
    if(policy.full)native.add(id);
    if(place.scene&&!policy.full&&!loaded.has(id))continue;
    nearest.set(id,Math.min(nearest.get(id)??Infinity,policy.score));
   }
   // Brief stalls at a tile boundary should not cancel a constructor already
   // preparing the same approach. A turn or teleport invalidates the forecast.
   if(!approach&&!hint&&lastApproach?.expires>now&&Math.hypot(x-lastApproach.x,z-lastApproach.z)<35)approach=lastApproach;
   if(approach){
    nearest.set(approach.id,Math.min(nearest.get(approach.id)??Infinity,approach.score));
    if(approach.full)native.add(approach.id);
    approach.x=x;approach.z=z;
   }
   lastApproach=approach;
   // Bound speculative I/O independently from live mesh slots. The actual
   // requested visit remains first in the construction queue.
   for(const [id] of [...warmQueue].sort((a,b)=>a[1]-b[1])){
    if(warming>=(mobile?1:2))break;
    warm(id,now);
   }
   status.warming=warming;status.worker=background?.closed?'cerrado':workerRequest?'preparando '+workerRequest:background?'disponible':'sin iniciar';
   status.warmed=[...warmed].filter(([,expiry])=>expiry>now).map(([id])=>id);
   nearNative=native;
   const limit=mobile?1:quality===2?maxLocalHeritage:2;
   desired=[...nearest].sort((a,b)=>a[1]-b[1]).slice(0,limit).map(([id])=>id);
   if(desired.includes('castle')&&!(failedUntil.get('castle')>now)){
    if(!loaded.has('castle')&&!castleFinishes)castleFinishes=prepareCastleFinishes();
   }else if(castleFinishes)releaseFinishes();
   status.approach=approach&&desired.includes(approach.id)?{id:approach.id,site:approach.site,
    distanceM:approach.distanceM,projectedM:approach.projectedM,rangeM:approach.rangeM,
    projectedRangeM:approach.projectedRangeM,level:approach.full?'patrimonial':'urbano'}:null;
   const expired=[...loaded.keys()].filter(id=>!desired.includes(id));
   for(const id of expired)remove(id);
   if(expired.length)notify();
   if(desired.some(missing))void schedule();
   exteriors.update(x,z,altitude);
   return status.approach;
  },
  isReplaced(sourceId,x,z,rings,{visual=true}={}){
   if(!root.visible)return false;
   if(visual&&visualClaimIds.has(normalizeBuildingId(sourceId)))return true;
   if(excavation.contains(x,z))return true;
   if(excavation.ring&&rings?.length&&overlapsRegisteredFootprint(rings,excavation.ring))return true;
   if(claimIds.has(normalizeBuildingId(sourceId)))return true;
   if(nearby(claimGrid,x,z).some(ring=>(!ring.registered||!rings?.length)&&inRing(x,z,ring)))return true;
   if(!registeredGrid.size||!rings?.[0]?.length)return false;
   const xs=rings[0].map(p=>p[0]),zs=rings[0].map(p=>p[1]),candidates=new Set();
   for(let iz=Math.floor(Math.min(...zs)/cell);iz<=Math.floor(Math.max(...zs)/cell);iz++){
    for(let ix=Math.floor(Math.min(...xs)/cell);ix<=Math.floor(Math.max(...xs)/cell);ix++)
     for(const ring of registeredGrid.get(ix+','+iz)||[])candidates.add(ring);
   }
   return [...candidates].some(claim=>overlapsRegisteredFootprint(rings,claim));
  },
  setHistorical(id,enabled=true){
   const place=byId.get(id);
   if(enabled&&!place?.historical?.inWorld)return false;
   if(historical)loaded.get(historical)?.setHistorical(false);
   historical=enabled?modelId(id):null;
   if(historical)loaded.get(historical)?.setHistorical(true);
   notify();
   return true;
  },
  clear,dispose(){if(disposed)return;disposed=true;exteriors.dispose();background?.dispose();clear();lamps.dispose();roadMasks.dispose();for(const group of low.values())releaseModel(group);root.removeFromParent();}
 };
}
