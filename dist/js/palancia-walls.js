import {axisFrame,crossings} from './palancia-grades.js';
import {project} from './territory-coordinates.js';

const frames=crossings.filter(d=>d.kind!=='canet'&&d.kind!=='cycle')
 .map(spec=>({spec,frame:axisFrame(spec,project)}));
// Keep the pavement up to the abutments on the interpolated grade. The
// bare earth is several metres lower at the first road sample in the bed.
// Only neighbouring street meshes are adjusted. The trail below stays put.
function joinBanks(x0,z0,grid,steps,step,base){
 for(const {spec,frame} of frames)for(const end of [0,frame.length]){
  const {x,z}=end?frame.b:frame.a;
  const u=(x-x0)/step,v=(z-z0)/step,m=Math.ceil(21/step);
  if(u < -m||u>steps+m||v < -m||v>steps+m)continue;
  const walk=spec.kind==='torres'||spec.kind==='wood',trim=spec.trim||0;
  for(let i=Math.max(0,Math.ceil(u-m));i<=Math.min(steps,u+m);i++)
   for(let j=Math.max(0,Math.ceil(v-m));j<=Math.min(steps,v+m);j++){
    const px=x0+i*step,pz=z0+j*step,along=frame.station(px,pz),side=frame.side(px,pz);
    const s=end?end-along:along;
    const edge=Math.max(spec.low-side,side-spec.high);
    if(edge>6||s>trim+8||s<-13)continue;
    const blend=smooth(clamp(Math.min((s+13)/9,(trim+8-s)/4,(6-edge)/4)));
    const grade=frame.floor(along)-base-(walk?.103:.021);
    const k=j*(steps+1)+i,delta=grade-grid[k];
    if(Math.abs(delta)<10)grid[k]+=Math.max(-.31,delta)*blend;
   }
 }
}

// The promenades follow the top of a retaining wall. A DEM interpolated
// straight across it pulls the cycleway towards the river bed. Replace that
// blended edge only in the street surface, never in the lower path or DTM.
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>t*t*(3-2*t);
export function fitBanks(lines,origin,grid,steps,step,base){
 if(!lines?.length)return;
 const [x0,z0]=origin,w=steps+1;
 for(const line of lines){
  const first=line[0][0],last=line.at(-1)[0];
  if(x0+step*steps<first-6||x0>last+6)continue;
  for(let i=0;i<w;i++){
   const x=x0+i*step;
   if(x<first-6||x>last+6)continue;
   let k=1;
   while(k<line.length-1&&line[k][0]<x)k++;
   const [a,b,h]=line[k-1],[u,v,y]=line[k],t=clamp((x-a)/(u-a));
   const z=b+(v-b)*t,top=h+(y-h)*t;
   const end=smooth(clamp(Math.min(x-first+6,last+6-x)/4));
   const width=x<3861?13.5:7.7,dir=line[0][3]??1;
   for(let j=0;j<w;j++){
    const d=(z0+j*step-z)*dir,index=j*w+i;
    if(d<-6||d>width+7)continue;
    const a=grid[index],delta=top-a;
    if(Math.abs(delta)>10)continue; // a different grid, e.g. a synthetic datum
    const weight=end*smooth(clamp(Math.min((d+6)/3,(width+7-d)/7)));
    grid[index]+=Math.max(-.16,delta)*weight;
   }
  }
 }
 joinBanks(x0,z0,grid,steps,step,base);
}

export function drawBanks(buffers,lines,frame,origin,grid,steps,step,base){
 if(!lines?.length)return;
 const [x0,z0,xx,xz,zx,zz]=frame,[X,Z]=origin,w=steps+1,size=step*steps;
 const height=(x,z)=>{
  const u=(x-X)/step,v=(z-Z)/step;
  const i=Math.max(0,Math.min(steps-1,Math.floor(u))),j=Math.max(0,Math.min(steps-1,Math.floor(v)));
  const p=j*w+i,h=grid[p],k=grid[p+w+1],s=u-i,t=v-j;
  return base+.096+(t>=s?h+(k-grid[p+w])*s+(grid[p+w]-h)*t:h+(grid[p+1]-h)*s+(k-grid[p+1])*t);
 };
 const emit=([x,z,y],d,amount)=>{
  const q=buffers.sett??={positions:[],rgb:[],uv:[]};
  const u=x-X,v=z-Z;
  q.positions.push(x0+u*xx+v*zx,y+d,z0+u*xz+v*zz);
  q.rgb.push(Math.round(147*amount),Math.round(135*amount),Math.round(110*amount));
  q.uv.push((x-3400)/3.76,(y+d)/3.26);
 };
 const side=(a,b,h,k,c,f)=>{
  emit(a,h,c);emit(b,h,c);emit(b,k,f);
  emit(a,h,c);emit(b,k,f);emit(a,k,f);
 };
 for(const line of lines)for(let k=1;k<line.length;k++){
  const [x,z]=line[k-1],[u,v]=line[k],dx=u-x,dz=v-z;
  if(u<X||x>X+size||Math.min(z,v)>Z+size||Math.max(z,v)<Z)continue;
  // Clip exactly at the tile boundaries so a late neighbour can never
  // produce a second coincident face or a discontinuity in a long panel.
  const a=Math.max(0,(X-x)/dx,dz>0?(Z-z)/dz:dz<0?(Z+size-z)/dz:0);
  const b=Math.min(1,(X+size-x)/dx,dz>0?(Z+size-z)/dz:dz<0?(Z-z)/dz:1);
  if(b-a<1e-5)continue;
  const steps=Math.ceil(Math.hypot(dx,dz)*(b-a)/1.08);
  const point=t=>[x+t*dx,z+t*dz,height(x+t*dx,z+t*dz)];
  let p=point(a);
  for(let j=1;j<=steps;j++){
   const q=point(a+(b-a)*j/steps);
   const variation=.95+.043*Math.sin(p[0]*2.1)+.052*Math.cos(p[0]*.37);
   const [start,end]=line[0][3]===-1?[q,p]:[p,q];
   side(start,end,.022,-.174,1.05,.84);
   side(start,end,-.174,-.237,.49,.5);
   side(start,end,-.237,-2.36,.74*variation,.925*variation);
   side(start,end,-2.36,-8.6,.925*variation,.46*variation);
   p=q;
  }
 }
}
