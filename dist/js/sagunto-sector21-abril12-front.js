// Historic cadastral frontage: dimensions of trim are interpreted, not surveyed.
// One elevation parameter joins the Atlas edge and the four local Simulator edges.
export const ABRIL12='cat-3460818YJ3936A_part4-0';
const face=(min,max,left,right)=>Object.freeze({key:'abril12',min,max,left,right});
const atlas={0:face(18.5,19,0,1)};
const territory={
 1:face(2.69,2.77,.0006046252,.1461653919),
 0:face(2,2.08,.1461653919,.2550650403),
 8:face(.79,.86,.2550650403,.2990402592),
 7:face(13.10,13.21,.2990402592,1.0016506712)
};
export function abril12Front(id,edge,viewer){
 return id===ABRIL12?(viewer==='atlas'?atlas:viewer==='territory'?territory:null)?.[edge]??null:null;
}
export function emitAbril12Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nz<.957||nx<-.275||nx>-.117)return 0;
 const {left,right}=front,[e,w]=a.x>b.x?[a,b]:[b,a],span=right-left;
 const xz=u=>{const t=(u-left)/span;return [e.x+(w.x-e.x)*t,e.z+(w.z-e.z)*t];};
 const g=u=>groundAt(...xz(u)),c=u=>roofAt(...xz(u))-g(u);
 const lo=Math.max(left+.00002,.002),hi=Math.min(right-.00002,.998);
 if(hi<=lo||![lo,(lo+hi)/2,hi].every(u=>Number.isFinite(c(u))&&c(u)>8.3))return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,g(u)+h,z+nz*d];};
 let count=0;
 const quad=(u,v,h,j,color,depth=.03)=>{
  const l=Math.max(u,lo),r=Math.min(v,hi);
  if(r<=l||j<=h)return;
  emit([at(l,h,depth),at(r,h,depth),at(r,j,depth),at(l,j,depth)],color);count++;
 };
 for(let i=0;i<Math.max(3,Math.ceil(24*span));i++){
  const n=Math.max(3,Math.ceil(24*span)),l=lo+(hi-lo)*i/n,r=lo+(hi-lo)*(i+1)/n;
  emit([at(l,-.12,.025),at(r,-.12,.025),at(r,c(r)-.025,.025),at(l,c(l)-.025,.025)],'#d6bf98');count++;
 }
 quad(0,1,-.12,.73,'#9b8e79',.031);
 for(let j=0;j<2;j++)for(let i=-1;i<30;i++){
  const off=.5*j;
  quad((i+off)/30+.00035,(i+off+1)/30-.00035,-.11+j*.418,.292+j*.418,
    ['#a99a84','#ab9e8a','#9f927e','#a59781'][(i+j+1)%4],.037);
 }
 quad(0,1,.71,.765,'#e1cba5',.045);
 quad(0,1,3.55,3.66,'#e2cbab',.043);
 // Strong south-facing timber joinery; the distant cropped ground opening is not inferred.
 for(const [u,v] of [[.704,.927],[.408,.567]]){
  quad(u-.008,v+.008,-.025,3.18,'#99724d',.047);
  quad(u,v,-.015,3.09,'#64492f',.053);
  for(let i=0;i<4;i++){
   const k=u+(v-u)*i/4,q=u+(v-u)*(i+1)/4;
   quad(k+.0014,q-.0014,.013,3.05,'#98734e',.058);
   quad(k+.006,q-.006,2.59,2.981,'#544533',.063);
   for(let j=0;j<3;j++){
    const p=k+.007+(q-k-.014)*(j+.5)/3;
    quad(p-.00053,p+.00053,2.608,2.968,'#806347',.067);
   }
   for(let j=0;j<5;j++){
    const p=k+.003+(q-k-.006)*(j+.5)/5;
    quad(p-.00067,p+.00067,.094,2.54,['#87613e','#aa8054','#775439','#a6794e','#8d6843'][j],.064);
   }
   quad(k+.003,q-.003,1.18,1.24,'#ad8457',.067);
  }
  quad(u,v,2.535,2.60,'#a78056',.069);
 }
 quad(.600,.672,.88,2.96,'#746552',.045);
 quad(.605,.667,.92,2.918,'#4b4337',.052);
 for(let i=0;i<10;i++){
  const u=.604+i*.0069;
  quad(u,u+.00142,.91,2.934,'#665c4d',.074);
 }
 for(const y of [.96,1.62,2.39,2.88])quad(.599,.673,y,y+.036,'#776b57',.078);
 // Three legible balcony bays. The farther cropped bay remains undetailed.
 for(const [u,v] of [[.715,.924],[.533,.676],[.361,.488]]){
  const inset=(v-u)*.13,b=u+inset,t=v-inset;
  quad(b,t,4.35,6.53,'#79705e',.043);
  quad(b+.006,t-.006,4.40,6.47,'#5f574a',.051);
  quad((b+t)/2-.0015,(b+t)/2+.0015,4.42,6.45,'#ad9270',.056);
  const a1=Math.max(u,lo),b1=Math.min(v,hi);
  if(b1>a1+.00001){
   emit([at(a1,4.42,.037),at(b1,4.42,.037),at(b1,4.42,.39),at(a1,4.42,.39)],'#b19273');count++;
  }
  quad(u,v,4.34,4.42,'#4e4b43',.395);
  quad(u,v,5.23,5.277,'#4e4b43',.395);
  for(let i=0;i<=Math.ceil((v-u)*92);i++){
   const p=u+(v-u)*i/Math.ceil((v-u)*92);
   quad(p-.0007,p+.0007,4.39,5.25,'#4b473d',.401);
  }
  const m=(u+v)/2;
  quad(m-.037,m+.037,7.36,8.30,'#85765f',.045);
  quad(m-.033,m+.033,7.39,8.26,'#615644',.054);
  quad(m-.038,m+.038,7.72,7.751,'#5a5141',.064);
  for(let j=-4;j<=4;j++)quad(m+j*.008,m+j*.008+.0009,7.41,7.74,'#534938',.072);
 }
 return count;
}
