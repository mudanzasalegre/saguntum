import * as T from '../assets/vendor/three.core.js';
import {PRE_REFORM_PORTAL_FRONTS,LEGACY_EAST_OUTER_CROWN,LEGACY_EAST_INNER_CROWN} from './theatre-pre-reform-portals.js';

// Existing historical fronts, derived from Almagro AA-013_09.
// Controls are model witnesses, not surveyed points or camera stations.
const WITNESSES=Object.freeze(PRE_REFORM_PORTAL_FRONTS.slice(0,2).flatMap((p,i)=>{
 const f=p.z-p.depth/2,[l,r]=p.extent,crown=i?LEGACY_EAST_INNER_CROWN:LEGACY_EAST_OUTER_CROWN;
 return [[p.x,p.sill+1.15,f],[p.x,p.head+.44,f],[p.x-p.clearWidth/2-.23,p.spring-.35,f],
  [p.x+p.clearWidth/2+.23,p.spring-.35,f],[l+.08,crown[0][1]-.12,f],[r-.08,crown.at(-1)[1]-.12,f]];
}));
const EYES=[
 [-34,16,-23.45,0],[-32.6,14.68,-27.45,4],[-34,15.19,-30.45,7],[-35.4,17.7,-33.45,10],
 [-32.6,18.72,-39.45,15],[-34,25.72,-39.45,18],[-34,21.23,-42.45,19],[-34,23.74,-45.45,21],
 [-32.6,21.74,-45.45,22],[-34,24.42,-49.45,25],[-32.6,30.34,-25.45,24],[-34,30.68,-27.45,25],
 [-34,38,-60,42],[-32.6,45,-74,53],[-31,58,-91,69]
];
const FOVS=[49,52,55,58,61,64,67,70,73,76,79,82];
export function fitHistoricalEastAditus({sheet,fabric,surfaceHeight,viewport}){
 const resolve=q=>sheet.localToWorld(new T.Vector3(...q));
 const fallback={eye:resolve([-34,11,-19]),target:resolve([-33.15,5.75,-4.8]),fov:59,physicalAccess:false,fits:false};
 const {width:w,height:h,frames,shiftAim}=viewport??{};
 if(!(w>0&&h>0&&frames?.length))return fallback;
 const pivot=resolve([-32.7,6.55,-5.45]),pts=WITNESSES.map(resolve),up=new T.Vector3(0,1,0);
 const camera=new T.PerspectiveCamera(55,w/h,.12,25000),candidates=[];
 for(const [x,y,z,cost] of EYES){
  const eye=resolve([x,y,z]);
  const toward=pivot.clone().sub(eye),right=toward.clone().cross(up).normalize(),screenUp=right.clone().cross(toward).normalize();
  for(const [priority,frame] of frames.entries()){
   const {left,right:maxX,top,bottom,offsetX=0,offsetY=0}=frame;
   const pad=Math.min(9,(maxX-left)*.035,(bottom-top)*.035);
   camera.setViewOffset(w,h,offsetX,offsetY,w,h);
   for(const fov of FOVS){
    const target=pivot.clone();
    if(shiftAim){
     const s=2*toward.length()*Math.tan(T.MathUtils.degToRad(fov)/2)/h;
     target.addScaledVector(right,(w-left-maxX)*s/2).addScaledVector(screenUp,(top+bottom-h)*s/2);
    }
    camera.fov=fov;camera.updateProjectionMatrix();camera.position.copy(eye);camera.lookAt(target);camera.updateMatrixWorld(true);
    const fits=pts.every(p=>{
     const v=p.clone().project(camera),a=(v.x+1)*w/2,b=(1-v.y)*h/2;
     return Math.abs(v.z)<=1&&a>=left+pad&&a<=maxX-pad&&b>=top+pad&&b<=bottom-pad;
    });
    if(fits)candidates.push({eye,target,fov,physicalAccess:false,fits,cost:cost+Math.abs(fov-55)*1.1+priority*2});
   }
  }
 }
 if(!candidates.length)return fallback;
 // A 2D fit is not a sightline: low exterior views can put a modeled
 // museum grove or terrain between the two arches and the viewer.
 const blocked=new Map(),dir=new T.Vector3(),probe=new T.Vector3(),ray=new T.Raycaster();
 for(const candidate of candidates.sort((a,b)=>a.cost-b.cost)){
  const {eye,...pose}=candidate;
  if(!blocked.has(eye))blocked.set(eye,pts.some(p=>{
   dir.subVectors(p,eye);const d=dir.length();
   ray.set(eye,dir.normalize());ray.far=d-.13;
   if(ray.intersectObjects(fabric,false).length)return true;
   for(let i=0;i<32;i++){
    probe.copy(eye).lerp(p,i/32);const y=surfaceHeight(probe.x,probe.z);
    if(Number.isFinite(y)&&probe.y<y+.025)return true;
   }
   return false;
  }));
  if(!blocked.get(eye))return {eye,target:pose.target,fov:pose.fov,physicalAccess:false,fits:true};
 }
 return fallback;
}
