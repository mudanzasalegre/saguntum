import {atlasProject} from './territory-heritage-catalog.js';
import {MAGAZINE_FRONT} from './castle-ciudadela-undercut.js';

const smooth=x=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};

// The coarse territorial triangles pull the crest down into the existing
// modelled vault cut. Refine only the surveyed strip behind that cut.
export function ciudadelaRefinement(castle,frame,rawAt,baseDelta){
 if(!castle?.west)return null;
 const [a,b]=MAGAZINE_FRONT.map(p=>atlasProject(...p));
 const len=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len;
 const wp=(u,v)=>frame.world(a.x+u*dx+v*dz,a.z+u*dz-v*dx);
 const corners=[wp(-3,-13),wp(len+3,-13),wp(-3,-5.75),wp(len+3,-5.75)];
 const l=Math.floor(Math.min(...corners.map(p=>p.x)))-1,t=Math.floor(Math.min(...corners.map(p=>p.z)))-1;
 const r=Math.ceil(Math.max(...corners.map(p=>p.x)))+1,bottom=Math.ceil(Math.max(...corners.map(p=>p.z)))+1;
 const width=4*(r-l)+1,height=4*(bottom-t)+1,delta=new Float32Array(width*height);
 const det=frame.a*frame.d-frame.b*frame.c;
 for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
  const x=l+i/4,z=t+j/4,lx=((x-frame.tx)*frame.d-(z-frame.tz)*frame.b)/det;
  const lz=((z-frame.tz)*frame.a-(x-frame.tx)*frame.c)/det;
  const ox=lx-a.x,oz=lz-a.z,u=ox*dx+oz*dz,v=ox*dz-oz*dx;
  const band=smooth((u+3)/2.75)*smooth((len+3-u)/2.75)*smooth((v+13)/2.5)*smooth((-v-5.75)/1.15);
  if(!band)continue;
  const raw=rawAt(x,z),target=castle.baseSurface(lx,lz,raw);
  const cut=Math.max(0,castle.west.surveyed(lx,lz)+castle.west.datum-target);
  // Never fill either covered store or alter its entrance measurements.
  const uncut=1-smooth((cut-.08)/.22);
  delta[j*width+i]=Math.max(0,target-(raw+baseDelta(x,z)))*band*uncut;
 }
 return {bounds:[l,t,r,bottom],width,height,delta};
}
