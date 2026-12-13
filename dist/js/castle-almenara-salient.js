// Ricsol, view 21 of the Almenara bastion; the 2025 ICV orthophoto
// identifies this northeastern salient. Only the two photographed faces.
const corner=[-.2748569,39.6767839],east=[-.2748601,39.6767044],north=[-.2750262,39.6768046];
const same=(a,b)=>a&&b&&Math.hypot(a[0]-b[0],a[1]-b[1])<1e-8;
export function almenaraSalientFace(a,b){
 return same(a,corner)&&same(b,north)?1:same(a,east)&&same(b,corner)?-1:0;
}
export function appendAlmenaraSalientCourses(batch,key,start,end,side,nx,nz,first,last){
 const width=[1.70,2.38,1.88,2.43,1.72,2.17,1.48];
 const lows=[.44,.95,1.49,2.03,2.60,3.21,3.81];
 const highs=[.91,1.44,1.98,2.55,3.16,3.76,4.27];
 const L=Math.abs(last-first),q=(x,a,b)=>a+(b-a)*x;
 if(!side||L<.01)return;
 // Match the two face ends with a shallow rounded surface under the
 // existing cornice. It stays within the wall thickness plus 21 mm.
 if(side===1&&Math.abs(first)<1e-8){
  const declat=corner[1]*Math.PI/180;
  const dx=(corner[0]-east[0])*Math.cos(declat),dz=east[1]-corner[1],l=Math.hypot(dx,dz);
  const oldAngle=Math.atan2(dx,-dz),newAngle=Math.atan2(nz,nx);
  const turn=Math.atan2(Math.sin(newAngle-oldAngle),Math.cos(newAngle-oldAngle));
  const top=start[1][1],lo=start[0][1],cx=start[1][0]-.675*nx,cz=start[1][2]-.675*nz;
  function sweep(t,h){
   const y=Math.max(lo+.019,top-h),frac=(y-lo)/(top-lo),r=.7425-.0675*frac+.021;
   const a=oldAngle+t*turn;return [cx+Math.cos(a)*r,y,cz+Math.sin(a)*r];
  }
  if(l>0&&Math.abs(turn)<Math.PI*.78)for(let i=0;i<width.length;i++)for(let j=0;j<4;j++){
   const A=sweep(j/4,highs[i]),B=sweep((j+1)/4,highs[i]),C=sweep((j+1)/4,lows[i]),D=sweep(j/4,lows[i]);
   if(D[1]-A[1]<.04)continue;
   batch.raw(key,turn>0?[...A,...D,...C,...A,...C,...B]:[...A,...B,...C,...A,...C,...D],i===1||i===4?1.06:.98);
  }
 }
 const at=(d,h)=>{
  const t=(d-first)/(last-first),lo=q(t,start[0][1],end[0][1]),top=q(t,start[1][1],end[1][1]);
  const v=(Math.max(lo+.019,top-h)-lo)/(top-lo);
  return [q(t,q(v,start[0][0],start[1][0]),q(v,end[0][0],end[1][0]))+nx*.021,
   q(v,lo,top),q(t,q(v,start[0][2],start[1][2]),q(v,end[0][2],end[1][2]))+nz*.021];
 };
 for(let i=0;i<width.length;i++){
  const w=width[i]*(side===1?1.00:.83),joint=w*.61,lo=Math.min(first,last),hi=Math.max(first,last);
  const x0=Math.max(.012,lo),x1=Math.min(w,hi);
  if(x1-x0<.006)continue;
  const cuts=[[x0,Math.min(x1,joint-.027)],[Math.max(x0,joint+.027),x1]];
  for(let j=0;j<2;j++){
   const [u,v]=cuts[j];if(v-u<.025)continue;
   const a=side===1?u:v,b=side===1?v:u;
   const pts=[at(a,highs[i]),at(b,highs[i]),at(b,lows[i]),at(a,lows[i])];
   if(pts[3][1]-pts[0][1]<.04||pts[2][1]-pts[1][1]<.04)continue;
   const p=[...pts[0],...pts[1],...pts[2],...pts[0],...pts[2],...pts[3]];
   // Same exterior winding as the original wall section.
   batch.raw(key,p,(i===1||i===4?1.07:.95)+.025*Math.sin(i*12+j)*1.1-.026*j);
  }
 }
}
