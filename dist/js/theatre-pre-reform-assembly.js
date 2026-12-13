import {legacyEastPortalGrade} from './theatre-pre-reform-east-foot.js';
import {createLegacyMuseumGrove} from './theatre-pre-reform-museum-grove.js';
import {theatreSectionDView} from './theatre-pre-reform-section-d.js';
import {theatreDrainagePlanView} from './theatre-pre-reform-drainage.js';
import * as T from '../assets/vendor/three.core.js';
import {registerPreReformTheatre,PRE_REFORM_CONTROL} from './theatre-pre-reform-registration.js';
import {createPreReformTheatreStage,createPreReformTheatreForecourt,LEGACY_ORCHESTRA_OUTLINE,LEGACY_ORCHESTRA_LEVEL} from './theatre-pre-reform.js';
import {createPreReformTheatrePortals,legacyWestPortalGrade} from './theatre-pre-reform-portals.js';
import {createPreReformTheatreCavea,preReformCaveaProfile} from './theatre-pre-reform-cavea.js';
import {caveaContactSurface} from './theatre-pre-reform-contact.js';
import {createPreReformTheatreCrown} from './theatre-pre-reform-crown.js';
import {createPreReformTheatreMuseum,PRE_REFORM_MUSEUM,legacyMuseumForecourt} from './theatre-pre-reform-museum.js';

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
 sheet.add(createPreReformTheatreStage(),createPreReformTheatreForecourt(),createPreReformTheatrePortals(),cavea,createPreReformTheatreCrown({grade:preReformCaveaProfile}),createPreReformTheatreMuseum());
 const root=registerPreReformTheatre(sheet,project,baseY);root.updateMatrixWorld(true);
 const surfaceHeight=(x,z,raw=heightAt?.(x,z))=>{
  if(!Number.isFinite(raw))return raw;
  const p=sheet.worldToLocal(new T.Vector3(x,baseY,z));
  return baseY+localPreReformTerrain(p.x,p.z,raw-baseY);
 };
 sheet.add(createLegacyMuseumGrove(sheet,(x,z)=>surfaceHeight(x,z)));
 const contact=caveaContactSurface(cavea);
 const eastAditusView=()=>({
  eye:sheet.localToWorld(new T.Vector3(-34,11,-19)),
  target:sheet.localToWorld(new T.Vector3(-33.15,5.75,-4.8)),
  fov:59,physicalAccess:false
 });
 // View across the documented western front. The eye is an exterior virtual
 // viewpoint, not a waypoint, doorway or certified position on the ground.
 const westAditusView=()=>({
  eye:sheet.localToWorld(new T.Vector3(36.8,11.4,-26.4)),
  target:sheet.localToWorld(new T.Vector3(30.35,7.36,-5.73)),
  fov:44,physicalAccess:false
 });
 // Both viewers use the same oblique exterior camera at the former museum.
 // This authored view is not a walkable position or surveyed ground level.
 const museumFacadeView=()=>({
  eye:sheet.localToWorld(new T.Vector3(11,-6.7,-38.5)),
  target:sheet.localToWorld(new T.Vector3(-8.5,-8,-36.5)),
  fov:48,physicalAccess:false
 });
 return {root,sheet,eastAditusView,westAditusView,museumFacadeView,drainPlan:theatreDrainagePlanView(sheet),sectionD:theatreSectionDView(sheet),surfaceHeight,fitCaveaTerrain:contact.fit,context:'relieve moderno fuera de la huella',historicallyOpen:null};
}
