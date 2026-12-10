// West-facing frontage of Palmera 1. Independent cadastral photograph, not
// a copied texture or an inference about rooftop or navigable doors.
export const PALMERA1='cat-3459222YJ3935G_part1-0';
const face=Object.freeze({key:'palmera1',min:7,max:7.3});
export function palmera1Front(id,edge,viewer){
 return id===PALMERA1&&edge===(viewer==='atlas'?1:viewer==='territory'?2:-1)?face:null;
}
export function emitPalmera1Front({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nx>-.95||nz<-.25||nz>-.17)return 0;
 const [n,s]=a.z<b.z?[a,b]:[b,a],xz=u=>[n.x+(s.x-n.x)*u,n.z+(s.z-n.z)*u];
 const g=u=>groundAt(...xz(u)),c=u=>roofAt(...xz(u))-g(u);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(c(u))&&c(u)>5.49))return 0;
 const at=([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,g(u)+h,z+nz*d];};
 let count=0;
 const p=(ps,col)=>{emit(ps.map(at),col);count++;};
 const q=(l,r,b,t,col,d=.03)=>p([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],col);
 for(let i=0;i<8;i++){
  const l=.002+i*.996/8,r=l+.996/8;
  p([[l,-.14,.026],[r,-.14,.026],[r,c(r)-.025,.026],[l,c(l)-.025,.026]],'#d2b380');
 }
 q(.002,.998,-.14,.68,'#afa89c',.032);
 q(.002,.998,.657,.720,'#c7c1b2',.040);
 // Door, central barred opening and wider garage, read north to south.
 q(.075,.258,-.022,2.50,'#96784f',.046);
 q(.084,.247,-.015,2.43,'#7c5235',.059);
 for(let j=0;j<7;j++)for(let i=0;i<2;i++){
  const u=.096+i*.076,h=.12+j*.316;
  q(u,u+.064,h,h+.208,'#5e3e28',.066);
  q(u+.008,u+.054,h+.027,h+.178,'#ac7850',.079);
 }
 q(.332,.485,.807,2.445,'#917658',.043);
 q(.345,.472,.862,2.39,'#5f5545',.052);
 for(let i=0;i<8;i++){
  const u=.346+i*.0172;q(u,u+.003,.86,2.392,'#4e4a3e',.071);
 }
 for(const h of [.90,1.52,2.342])q(.344,.473,h,h+.031,'#655949',.076);
 q(.581,.906,-.026,2.52,'#9b7952',.045);
 q(.598,.890,-.020,2.435,'#655039',.059);
 for(let i=0;i<18;i++){
  const u=.602+i*.0158;
  q(u,u+.012,.045,2.389,['#81634a','#775d42','#8a6c4e','#705842'][i%4],.068);
 }
 q(.742,.755,.028,2.405,'#4c402f',.078);
 for(const h of [.24,1.85,2.288])q(.606,.887,h,h+.052,'#9a7850',.075);
 q(.151,.178,2.571,2.766,'#393938',.041);
 q(.160,.167,2.593,2.735,'#e1d6b7',.048);
 q(.155,.171,2.595,2.616,'#e1d6b7',.048);
 const l=.248,r=.557,yb=3.23,h=3.34,d=.344;
 q(.324,.484,3.37,5.263,'#94794f',.045);
 q(.335,.473,3.41,5.184,'#685c45',.06);
 for(let i=0;i<14;i++){const t=3.47+i*.114;q(.336,.472,t,t+.018,'#8e7753',.068);}
 p([[l,h,.035],[r,h,.035],[r,h,d],[l,h,d]],'#b59d7b');
 q(l,r,yb,h,'#9e815c',d);
 for(const u of [l,r])p([[u,yb,.035],[u,yb,d],[u,h,d],[u,h,.035]],'#8f795c');
 for(const z of [3.39,4.077])q(l,r,z,z+.034,'#50463a',d+.011);
 for(let i=0;i<=12;i++){
  const u=l+.003+i*(r-l-.006)/12;q(u-.0018,u+.0018,3.40,4.112,'#443e34',d+.016);
 }
 q(.684,.795,4.18,5.19,'#9a8054',.045);
 q(.695,.784,4.24,5.13,'#6b6050',.056);
 q(.698,.782,4.61,5.117,'#b2a488',.069);
 q(.677,.802,4.15,4.211,'#b59d77',.074);
 return count;
}
