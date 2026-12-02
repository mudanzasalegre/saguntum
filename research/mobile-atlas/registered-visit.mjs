// Bake presentation and camera data for registered Atlas scenes. Camera targets
// stay in the author's metre grid, with an explicit reference height for the
// territorial renderer. Interior map sheets use their own floor as the datum.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {registerFrame} from '../../dist/js/territory-heritage-catalog.js';
import {editorialSceneFrame} from '../../dist/js/editorial-visibility.js';

const round = value=>Math.round(value*1e5)/1e5;
const packedVector = v=>v.toArray().map(round);

function replaceEntry(name,id,value){
 const path='dist/assets/territory/'+name+'.json';
 const original=fs.readFileSync(path,'utf8'),table=JSON.parse(original);
 const serialized=JSON.stringify(value);
 if(JSON.stringify(table[id])===serialized)return;
 const key=JSON.stringify(id),end=original.lastIndexOf('}');
 let next;
 if(!Object.hasOwn(table,id)){
  next=original.slice(0,end)+(Object.keys(table).length?',':'')+key+':'+serialized+original.slice(end);
 }else{
  // Exported datasets are compact JSON; find the matching end of this value
  // while preserving numeric spellings and every byte of adjacent monuments.
  const colon=original.indexOf(key+':');
  assert(colon>=0,'Entrada no encontrada: '+id);
  const from=colon+key.length+1;
  let to=from,depth=0,quoted=false,escaped=false;
  for(;to<original.length;to++){
   const c=original[to];
   if(quoted){
    if(escaped)escaped=false;
    else if(c==='\\')escaped=true;
    else if(c==='"')quoted=false;
   }else if(c==='"')quoted=true;
   else if(c==='{')depth++;
   else if(c==='}'&&--depth===0){to++;break;}
  }
  assert.deepEqual(JSON.parse(original.slice(from,to)),table[id]);
  next=original.slice(0,from)+serialized+original.slice(to);
 }
 if(next!==original)fs.writeFileSync(path,next);
}

function coordinates(place,point,frame){
 const dx=point.x-place.x,dz=point.z-place.z,det=frame.a*frame.d-frame.b*frame.c;
 const sx=111320*Math.cos(39.679*Math.PI/180);
 return [place.lon+(frame.d*dx-frame.b*dz)/det/sx,place.lat-(-frame.c*dx+frame.a*dz)/det/111320];
}

function visibleBounds(group){
 const bounds=new T.Box3();
 group.traverseVisible(object=>{
  if(!object.isMesh)return;
  if(object.isInstancedMesh){object.computeBoundingBox();bounds.union(object.boundingBox.clone().applyMatrix4(object.matrixWorld));return;}
  if(!object.geometry.boundingBox)object.geometry.computeBoundingBox();
  bounds.union(object.geometry.boundingBox.clone().applyMatrix4(object.matrixWorld));
 });
 return bounds;
}

export async function exportRegisteredVisit({place,entry,built,guide,project,heightAt,bake}){
 const frame=registerFrame(place,project),site=built.site,stops=guide.stops;
 const visit=site.visit||site;
 const cameras={};
 for(const stop of stops){
  const focus=visit.focuses[stop.id];
  assert(focus?.target?.isVector3&&focus.offset?.length===3,'Falta encuadre para '+place.id+'/'+stop.id);
  const target=focus.target,eye=target.clone().add(new T.Vector3(...focus.offset));
  const xy=frame.world(target.x,target.z);
  const fov=focus.fov||38,interiorView=!!focus.interiorView;
  assert(eye.distanceTo(target)>.2&&[...eye.toArray(),...target.toArray(),fov].every(Number.isFinite));
  // Match the Atlas camera with the guide open. On a phone the eye stays
  // inside the room; only the aperture grows around the same point.
  const sample=(width,height)=>{
   const panel=editorialSceneFrame(width,height,{place:place.id});
   const ratio=Math.min(1,Math.min(panel.width,panel.height)/height);
   const aperture=Math.min(92,2*T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(fov/2))/ratio)));
   return {eye:packedVector(eye),fov:round(aperture)};
  };
  const wide=sample(1440,900),portrait=sample(390,844);
  cameras[stop.id]={target:packedVector(target),ground:round(heightAt(xy.x,xy.z)),wide,portrait,
   presentation:{mode:stop.mode||'current',requiresSection:!!(focus.requiresSection||stop.requiresSection),interiorView}};
  assert.equal(!!stop.interiorView,interiorView,'La guía y la escena deben identificar el mismo interior: '+stop.id);
 }
 const overview=cameras[stops[0].id];
 const atlasFrame=(c,size)=>({eye:c[size].eye,target:c.target,fov:c[size].fov,ground:c.ground});
 replaceEntry('atlas-frames',place.id,{wide:atlasFrame(overview,'wide'),portrait:atlasFrame(overview,'portrait')});
 replaceEntry('visit-cameras',place.id,cameras);
 replaceEntry('visit-stops',place.id,{regions:(guide.regions||[]).map(r=>({id:r.id,name:r.name||r.title})),
  stops:stops.map(s=>({id:s.id,title:s.title,coordinate:s.coordinate,regionId:s.regionId,intro:s.intro,period:s.period,
   ...(s.interiorView?{interiorView:true,requiresSection:!!s.requiresSection}:{})}))});

 const sheets={},sheetByStop={},sheetViews={};
 for(const stop of stops.filter(s=>s.interiorView)){
  const key=stop.mobileInterior;
  assert(key&&/^[a-z0-9-]+$/.test(key),'Falta la identificación de sala en '+stop.id);
  sheetByStop[stop.id]=key;
  const target=visit.focuses[stop.id].target;
  const anchor=frame.world(target.x,target.z);
  sheetViews[stop.id]={coordinate:coordinates(place,anchor,frame).map(v=>Math.round(v*1e8)/1e8),detail:!!sheets[key]};
  if(sheets[key])continue;
  site.selectFocus?.(stop.id);site.setSection?.(!!stop.requiresSection);
  const room=site.rooms?.[key]||(key==='salon'?site.interior:site[key]);
  assert(room?.isObject3D&&room.userData.publicInterior,'Falta una sala pública en '+key);
  const hidden=[];
  room.traverse(o=>{if(o.userData.mobileCutawayHide&&o.visible){hidden.push(o);o.visible=false;}});
  try{
   built.group.updateMatrixWorld(true);
   const bounds=visibleBounds(room);
   assert(!bounds.isEmpty(),'La sala carece de geometría visible: '+key);
   const center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3());
   const coordinate=coordinates(place,center,frame).map(v=>Math.round(v*1e8)/1e8),centerXY=project(...coordinate);
   const radius=Math.ceil(Math.max(size.x,size.z)*.58);
   const direction=room.localToWorld(new T.Vector3(.58,0,.82)).sub(room.localToWorld(new T.Vector3()));
   sheets[key]={coordinate,radius,interior:true,label:room.userData.label||stop.title,yaw:round(Math.atan2(direction.x,direction.z))};
   bake(room,place.id+'-'+key,centerXY,radius,()=>bounds.min.y,true);
  }finally{for(const o of hidden)o.visible=true;}
 }
 if(Object.keys(sheets).length)Object.assign(entry,{sheets,sheetByStop,sheetViews});
 site.selectFocus?.(null);site.setSection?.(false);
}
