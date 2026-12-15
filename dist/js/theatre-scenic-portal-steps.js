// The three short flights across the scenic shell read as solid blocks with
// raised side margins in the published photographs. The former step heights,
// footprint and positions are retained; they are not new measured dimensions.
export function appendScenicPortalSteps(batch,keyFor,cx,z,w){
 const base=1.2,n=4,rise=.23,run=.32,z0=z+1.47,zEnd=z+.17;
 const side=Math.min(.21,w*.079),a=cx-w*.5,b=cx+w*.5,l=a+side,r=b-side;
 const q=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);
 const risers=[],walk=[],cheeks=[];
 const push=(kind,p,t)=>batch.raw(keyFor('frons-scaenae','contemporary',kind),p,t);
 const sideY=(p)=>base+rise+(n-1)*rise*(z0-p)/(z0-zEnd);
 for(let i=0;i<n;i++){
  const front=z0-i*run,back=i===n-1?zEnd:front-run,h=base+(i+1)*rise;
  const previous=base+i*rise;
  q(risers,[l,previous,front],[r,previous,front],[r,h,front],[l,h,front]);
  q(walk,[l,h,front],[r,h,front],[r,h,back],[l,h,back]);
  const yf=sideY(front),yb=sideY(back);
  // A solid vertical edge, not four disconnected stone slabs.
  for(const [x0,x1] of [[a,l],[r,b]]){
   q(cheeks,[x0,yf,front],[x1,yf,front],[x1,yb,back],[x0,yb,back]);
   q(cheeks,[x0,base,back],[x0,base,front],[x0,yf,front],[x0,yb,back]);
   q(cheeks,[x1,base,front],[x1,base,back],[x1,yb,back],[x1,yf,front]);
   if(i===0)q(cheeks,[x0,base,front],[x1,base,front],[x1,yf,front],[x0,yf,front]);
   if(i===n-1)q(cheeks,[x1,base,back],[x0,base,back],[x0,yb,back],[x1,yb,back]);
  }
 }
 q(risers,[r,base,zEnd],[l,base,zEnd],[l,base+n*rise,zEnd],[r,base+n*rise,zEnd]);
 push('scenicPortalRiser',risers,1);push('scenicPortalTread',walk,.96);push('scenicPortalCheek',cheeks,1);
 return {x:cx,depth:z0-zEnd,width:w,stepsRetained:n,maxY:base+n*rise,landingUnchanged:true,sideMargins:'visual interpretation'};
}
