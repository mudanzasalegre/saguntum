import {legacyEastPortalGrade} from './theatre-pre-reform-east-foot.js';
import {createLegacyVialBlocks} from './theatre-pre-reform-vial-blocks.js';
import {createLegacyMuseumGrove} from './theatre-pre-reform-museum-grove.js';
import {theatreSectionDView} from './theatre-pre-reform-section-d.js';
import {theatreDrainagePlanView} from './theatre-pre-reform-drainage.js';
import * as T from '../assets/vendor/three.core.js';
import {registerPreReformTheatre,PRE_REFORM_CONTROL} from './theatre-pre-reform-registration.js';
import {createPreReformTheatreStage,createPreReformTheatreForecourt,LEGACY_ORCHESTRA_OUTLINE,LEGACY_ORCHESTRA_LEVEL} from './theatre-pre-reform.js';
import {createPreReformTheatrePortals,legacyWestPortalGrade} from './theatre-pre-reform-portals.js';
import {fitHistoricalEastAditus} from './theatre-pre-reform-east-view.js';
import {createPreReformTheatreCavea,preReformCaveaProfile} from './theatre-pre-reform-cavea.js';
import {caveaContactSurface} from './theatre-pre-reform-contact.js';
import {createPreReformTheatreCrown} from './theatre-pre-reform-crown.js';
import {createPreReformTheatreMuseum,PRE_REFORM_MUSEUM,PRE_REFORM_MUSEUM_FRONT,museumFrontFrame,legacyMuseumForecourt} from './theatre-pre-reform-museum.js';

const clamp=(x)=>Math.max(0,Math.min(1,x));
const blend=(u)=>clamp(u)**2*(3-2*clamp(u));
function edgeDistance(x,z,ring){
 let inside=false,b=Infinity;
 for(let i=0;i<ring.length;i++){
  const [a,p]=ring[i],[c,q]=ring[(i+1)%ring.length],dx=c-a,dz=q-p;
  const t=clamp(((x-a)*dx+(z-p)*dz)/(dx*dx+dz*dz));
  b=Math.min(b,Math.hypot(x-a-dx*t,z-p-dz*t));
  if((p>z)!==(q>z)&&x<(c-a)*(z-p)/(q-p)+a)inside=!inside;
 }
 return inside?-b:b;
}
function historicSurroundingGrade(x,z,raw){
 // Current relief is context outside the documented footprint. Limited
 // fill/cut reconciles the recorded old seating and orchestral plane with
 // the available modern grid. Neither earth texture nor joints are historic.
 const r=Math.hypot(x,z);
 if(z>0&&r<40.2){
  const w=blend((40.2-r)/3.2)*blend(z/3.2);
  return T.MathUtils.lerp(raw,preReformCaveaProfile(r)-.45,w);
 }
 if(z>=-9.60&&z<=3.3&&Math.abs(x)<20.0){
  const w=blend((20.-Math.abs(x))/3)*blend((3.3-z)/1.8);
  return T.MathUtils.lerp(raw,-.075,w);
 }
 const d=edgeDistance(x,z,PRE_REFORM_MUSEUM.roof);
 if(d<3.0){
  const w=blend((3.-d)/3);
  return legacyMuseumForecourt(x,z,T.MathUtils.lerp(raw,PRE_REFORM_MUSEUM.approximateBase-.08,w));
 }
 return legacyMuseumForecourt(x,z,raw);
}
export const LEGACY_ORCHESTRA_GROUND_JOIN=Object.freeze({margin:1.55,clearance:.13});
export function localPreReformTerrain(x,z,raw){
 const existing=legacyEastPortalGrade(x,z,legacyWestPortalGrade(x,z,historicSurroundingGrade(x,z,raw)));
 if(x< -16.3||x>16.3||z< -10.3||z>10.2)return existing;
 const {margin,clearance}=LEGACY_ORCHESTRA_GROUND_JOIN,d=edgeDistance(x,z,LEGACY_ORCHESTRA_OUTLINE);
 if(d>=margin)return existing;
 // A modern elevation ridge crosses the old open floor on the shared grid.
 // Suppress only the overlapping substrate, not the photographed floor or
 // the modern ground. The margin is for grid interpolation, not a cut line.
 return T.MathUtils.lerp(existing,Math.min(existing,LEGACY_ORCHESTRA_LEVEL-clearance),blend(1-d/margin));
}
export function createPreReformTheatre({project,baseY=PRE_REFORM_CONTROL.historicalOrchestraM,heightAt}={}){
 const sheet=new T.Group(),cavea=createPreReformTheatreCavea();
 const root=registerPreReformTheatre(sheet,project,baseY);root.updateMatrixWorld(true);
 const stage=createPreReformTheatreStage(heightAt?(x,z)=>{
  const p=sheet.localToWorld(new T.Vector3(x,0,z)),raw=heightAt(p.x,p.z);
  return Number.isFinite(raw)?localPreReformTerrain(x,z,raw-baseY):raw;
 }:null);
 sheet.add(stage,createPreReformTheatreForecourt(),createPreReformTheatrePortals(),cavea,createPreReformTheatreCrown({grade:preReformCaveaProfile}),createPreReformTheatreMuseum());
 root.updateMatrixWorld(true);
 const surfaceHeight=(x,z,raw=heightAt?.(x,z))=>{
  if(!Number.isFinite(raw))return raw;
  const p=sheet.worldToLocal(new T.Vector3(x,baseY,z));
  return baseY+localPreReformTerrain(p.x,p.z,raw-baseY);
 };
 sheet.add(createLegacyMuseumGrove(sheet,(x,z)=>surfaceHeight(x,z)));
 sheet.add(createLegacyVialBlocks(sheet,(x,z)=>surfaceHeight(x,z)));
 const contact=caveaContactSurface(cavea);
 // Capture architectural meshes before the independent cut/plan boards can
 // be instantiated. Returning from a didactic view must not block a sightline.
 const eastAditusFabric=[];sheet.traverse(o=>{if(o.isMesh)eastAditusFabric.push(o);});
 const eastAditusView=(viewport)=>fitHistoricalEastAditus({sheet,fabric:eastAditusFabric,surfaceHeight,viewport});
 // View across the documented western front. The eye is an exterior virtual
 // viewpoint, not a waypoint, doorway or certified position on the ground.
 const westAditusView=()=>({
  eye:sheet.localToWorld(new T.Vector3(36.8,11.4,-26.4)),
  target:sheet.localToWorld(new T.Vector3(30.35,7.36,-5.73)),
  fov:44,physicalAccess:false
 });
 // Both viewers use the same oblique exterior camera at the former museum.
 // This authored view is not a walkable position or surveyed ground level.
 const museumFacadeView=(viewport)=>{
  const pose={eye:sheet.localToWorld(new T.Vector3(11,-6.7,-38.5)),
   target:sheet.localToWorld(new T.Vector3(-8.5,-8,-36.5)),fov:48,physicalAccess:false};
  if(!viewport)return pose; // Simulador keeps its own full-viewport fit.
  const {width:w,height:h,frame}=viewport;
  if(!(w>0&&h>0&&frame?.width>0&&frame?.height>0))return pose;
  const near=PRE_REFORM_MUSEUM.approximateBase,top=PRE_REFORM_MUSEUM.approximateRoof;
  const {terraceDepth,retainingDrop,railHeight}=PRE_REFORM_MUSEUM_FRONT,face=museumFrontFrame();
  const corners=[0,face.width].flatMap(u=>[[u,near-retainingDrop,terraceDepth],
   [u,near+railHeight,terraceDepth],[u,top,0]].map(p=>sheet.localToWorld(new T.Vector3(...face.point(...p)))));
  const camera=new T.PerspectiveCamera(pose.fov,w/h,.12,25000);
  camera.setViewOffset(w,h,frame.offsetX,frame.offsetY,w,h);
  const xPad=Math.min(14,frame.width*.04),yPad=Math.min(12,frame.height*.06);
  const ray=pose.eye.clone().sub(pose.target),baseTan=Math.tan(T.MathUtils.degToRad(pose.fov)/2);
  // A narrow tablet panel can be only a fraction of the canvas. Prefer a
  // modest zoom out before widening the lens, rather than crossing the ladera.
  const dolly=k=>Math.min(k,1.8);
  const lens=k=>Math.min(82,T.MathUtils.radToDeg(2*Math.atan(baseTan*k/dolly(k))));
  const fits=k=>{
   camera.position.copy(pose.target).addScaledVector(ray,dolly(k));
   camera.fov=lens(k);camera.updateProjectionMatrix();camera.lookAt(pose.target);camera.updateMatrixWorld(true);
   return corners.every(p=>{
    const v=p.clone().project(camera),x=(v.x+1)*w/2,y=(1-v.y)*h/2;
    return v.z>=-1&&v.z<=1&&x>=frame.left+xPad&&x<=frame.right-xPad&&y>=frame.top+yPad&&y<=frame.bottom-yPad;
   });
  };
  if(fits(1))return pose;
  let lo=1,hi=2;
  while(hi<16&&!fits(hi))hi*=2;
  if(!fits(hi))return pose;
  for(let i=0;i<14;i++){const middle=(lo+hi)/2;if(fits(middle))hi=middle;else lo=middle;}
  pose.eye.copy(pose.target).addScaledVector(ray,dolly(hi));pose.fov=lens(hi);
  return pose;
 };
 // A virtual reading of the open patio from above, not a reconstruction
 // of the camera position in the 1988 film.
 const museumCourtyardView=(viewport={})=>{
  const roof=PRE_REFORM_MUSEUM.roof,y=PRE_REFORM_MUSEUM.approximateRoof;
  const resolve=(p)=>sheet.localToWorld(new T.Vector3(...p));
  const target=resolve([-22,y,-38.5]),eye0=resolve([-6,23,-59]);
  const ray=eye0.clone().sub(target),baseFov=42;
  const w=viewport.width||1024,h=viewport.height||720;
  const screen=viewport.frame??{left:0,top:0,right:w,bottom:h,width:w,height:h,offsetX:0,offsetY:0};
  const camera=new T.PerspectiveCamera(baseFov,w/h,.12,25000);
  camera.setViewOffset(w,h,screen.offsetX||0,screen.offsetY||0,w,h);
  const corners=roof.map(([x,z])=>resolve([x,y,z]));
  const xPad=Math.min(16,screen.width*.05),yPad=Math.min(13,screen.height*.05);
  const tan=Math.tan(T.MathUtils.degToRad(baseFov)/2);
  const fit=k=>{
   const d=Math.min(k,2.1),fov=Math.min(80,T.MathUtils.radToDeg(2*Math.atan(tan*k/d)));
   const eye=target.clone().addScaledVector(ray,d);
   camera.position.copy(eye);camera.fov=fov;camera.updateProjectionMatrix();camera.lookAt(target);camera.updateMatrixWorld(true);
   const wholeRoof=corners.every(p=>{
    const v=p.clone().project(camera),x=(v.x+1)*w/2,y=(1-v.y)*h/2;
    return v.z>=-1&&v.z<=1&&x>=screen.left+xPad&&x<=screen.right-xPad&&y>=screen.top+yPad&&y<=screen.bottom-yPad;
   });
   return {eye,target,fov,physicalAccess:false,fits:wholeRoof};
  };
  if(fit(1).fits)return fit(1);
  let min=1,max=8;
  if(!fit(max).fits)return fit(max);
  for(let i=0;i<14;i++){const k=(min+max)/2;if(fit(k).fits)max=k;else min=k;}
  return fit(max);
 };
 // The FISA/Iberia postcard documents a reading from the scene towards
 // the grade. These are authored virtual positions, not camera recovery.
 const caveaFromStageView=(viewport)=>{
  // The archival views suggest an elevated oblique study angle, not a
  // surveyed camera station. Keep the existing stage view unchanged.
  const oblique=viewport?.oblique===true;
  const fallback=oblique?{eye:[-47,28,-33],target:[0,7,10],fov:51}:
    {eye:[-8,5.6,-21],target:[0,7.8,13],fov:51};
  const resolve=(local)=>sheet.localToWorld(new T.Vector3(...local));
  if(!viewport?.width||!viewport?.height)return {eye:resolve(fallback.eye),target:resolve(fallback.target),fov:51,physicalAccess:false};
  const {width:w,height:h}=viewport;
  const reserve=oblique?Math.min(w*.48,Math.max(0,Number(viewport.reserveLeft)||0)):0;
  const frame=viewport.frame??{left:reserve,top:0,right:w,bottom:h,width:w-reserve,height:h,offsetX:0,offsetY:0};
  const target=resolve(fallback.target);
  // Portrait readers show the central cavea rather than retreating far
  // into the modern town to try to contain both lateral extremes.
  const span=Math.min(1,Math.max(.32,(frame.right-frame.left)/h/.72));
  const pts=[[0,.08,4],[-14,1.35,8],[14,1.35,8],[-29,11.8,9],[29,11.8,9],[0,17.4,39],[-17,15.2,32],[17,15.2,32]]
   .map(([x,y,z])=>resolve([x*span,y,z]));
  const camera=new T.PerspectiveCamera(51,w/h,.12,25000);
  camera.setViewOffset(w,h,frame.offsetX,frame.offsetY,w,h);
  const padX=Math.min(14,(frame.right-frame.left)*.04),padY=Math.min(12,(frame.bottom-frame.top)*.04);
  const fit=(dolly,fov)=>{
   const eye=oblique?resolve([-47-0.66*dolly,28+0.29*dolly,-33-0.70*dolly]):resolve([-8,5.6,-21-dolly]);
   const aim=target.clone();
   // The Simulador panel overlays a full-width canvas with no view offset.
   // Aim just left of the subject so it sits in the unoccluded rectangle.
   if(reserve){
    const towards=target.clone().sub(eye),right=towards.clone().cross(new T.Vector3(0,1,0)).normalize();
    aim.addScaledVector(right,-reserve/h*towards.length()*Math.tan(T.MathUtils.degToRad(fov)/2));
   }
   camera.position.copy(eye);camera.fov=fov;camera.updateProjectionMatrix();
   camera.lookAt(aim);camera.updateMatrixWorld(true);
   const fits=pts.every(p=>{
    const v=p.clone().project(camera),x=(v.x+1)*w/2,y=(1-v.y)*h/2;
    return v.z>=-1&&v.z<=1&&x>=frame.left+padX&&x<=frame.right-padX&&y>=frame.top+padY&&y<=frame.bottom-padY;
   });
   return {eye,target:aim,fov,physicalAccess:false,fits};
  };
  const options=[];
  for(let dolly=0;dolly<=36;dolly+=4)for(let fov=51;fov<=83;fov+=4)options.push([dolly,fov]);
  options.sort(([a,b],[c,d])=>.68*(a-c)+.9*(b-d));
  for(const [dolly,fov] of options){const p=fit(dolly,fov);if(p.fits)return p;}
  return fit(36,83);
 };
 // An elevated view of the broad tread below the middle seats. Keep the
 // camera above the historical bed and never use the modern stop's pose.
 const caveaPassageView=(viewport)=>{
  const frame=viewport?.frame,usable=frame?frame.right-frame.left:viewport?.width;
  const a=usable&&viewport?.height?usable/viewport.height:1.55;
  const zoom=T.MathUtils.clamp((1.0-a)*.30,0,.22);
  return {
   eye:sheet.localToWorld(new T.Vector3(-6.3,7.7+2.6*zoom,10.5-4.9*zoom)),
   target:sheet.localToWorld(new T.Vector3(-6.1,3.8,16.9)),
   fov:48+5*zoom,physicalAccess:false
  };
 };
 return {root,sheet,eastAditusView,westAditusView,museumFacadeView,museumCourtyardView,caveaFromStageView,caveaPassageView,drainPlan:theatreDrainagePlanView(sheet),sectionD:theatreSectionDView(sheet),surfaceHeight,fitCaveaTerrain:contact.fit,context:'relieve moderno fuera de la huella',historicallyOpen:null};
}
