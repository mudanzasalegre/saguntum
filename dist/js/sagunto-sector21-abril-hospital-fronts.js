// North-facing walls by the Hospital junction. Based on independent cadastral
// photos. Treat the car-obscured western openings of No. 23 as unknown.
export const ABRIL21='cat-3459212YJ3936A_part3-0';
export const ABRIL23='cat-3459211YJ3936A_part1-0';
const a21=Object.freeze({key:'abril21',min:7.94,max:8.36});
const a23=Object.freeze({key:'abril23',min:11.80,max:12.18});
export function abrilHospitalFront(id,edge,viewer){
 if(viewer!=='atlas'&&viewer!=='territory')return null;
 if(id===ABRIL21&&edge===(viewer==='atlas'?3:6))return a21;
 if(id===ABRIL23&&edge===(viewer==='atlas'?3:12))return a23;
 return null;
}
export function emitAbrilHospitalFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nz>-.966||nx<.105||nx>.225)return 0;
 const [e,w]=a.x>b.x?[a,b]:[b,a],xz=u=>[e.x+(w.x-e.x)*u,e.z+(w.z-e.z)*u];
 const g=u=>groundAt(...xz(u)),c=u=>roofAt(...xz(u))-g(u);
 const no21=front.key==='abril21';
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(c(u))&&c(u)>(no21?8.43:7.20)))return 0;
 const at=([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,g(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,color)=>{emit(ps.map(at),color);count++;};
 const q=(l,r,b,t,color,d=.035)=>poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],color);
 if(no21){
  // The distinctive vertical portal bay; neighbour windows are not assigned.
  const l=.324,r=.674;
  for(let i=0;i<6;i++){
   const a=l+(r-l)*i/6,b=l+(r-l)*(i+1)/6;
   poly([[a,-.10,.026],[b,-.10,.026],[b,c(b)-.033,.026],[a,c(a)-.033,.026]],'#d2b88e');
  }
  for(const z of [.77,1.35,1.93,2.51,3.55,4.14,4.72,5.30,5.89,6.47,7.05,7.63,8.19])q(l,r,z,z+.016,'#b59a74',.028);
  q(.385,.607,-.025,3.02,'#8b5844',.041);
  q(.393,.599,2.860,3.08,'#9b6148',.092);
  q(.401,.591,-.01,2.846,'#4c4439',.053);
  q(.402,.420,.015,2.830,'#cab994',.077);
  q(.573,.591,.015,2.830,'#cab994',.077);
  for(let i=1;i<=5;i++){
   const u=.407+i*.0297;q(u,u+.009,.016,2.820,'#d7c6a7',.078);
  }
  for(const z of [.083,1.293,2.733])q(.405,.587,z,z+.051,'#c7b794',.079);
  for(const [x,y,t] of [[.080,4.53,6.13],[.065,7.12,8.37]]){
   q(.497-x,.497+x,y,t,'#865c49',.048);
   q(.509-x,.486+x,y+.063,t-.066,'#584838',.054);
   const inner=x-.013;
   for(let i=-1;i<=1;i++){const u=.496+i*inner*.61;q(u-.0024,u+.0024,y+.072,t-.078,'#c1aa82',.063);}
   for(let j=1;j<=7;j++){const h=y+(t-y)*j/8;q(.5-inner,.494+inner,h,h+.025,'#bfa67d',.066);}
  }
 }else{
  // Limewashed masonry and low loft windows are clearly visible in 2014.
  // The eastern base is visible; leave the car-obscured joinery alone.
  for(let i=0;i<12;i++){
   const l=.002+i*.996/12,r=l+.996/12;
   poly([[l,3.10,.023],[r,3.10,.023],[r,c(r)-.025,.023],[l,c(l)-.025,.023]],'#d1c7b3');
  }
  for(let j=0;j<8;j++){
   for(let i=0;i<25;i++){
    if((i*37+j*17+i*j*21)%17>(i<11?6:3))continue;
    const u=(i+.5*(j%2))*.039+.007,r=u+.027+((i*7+j)%5)*.002;
    const h=3.18+j*.27+((i+j*3)%4)*.053;
    poly([[u,h,.028],[r,h+.04,.028],[r-.003,h+.121,.028],[u+.004,h+.098,.028]],
      ['#b2a28f','#b7aa95','#bdad95','#a89a87','#c1b19b'][(i+j*3)%5]);
   }
  }
  // The cadastral image shows masonry at the east corner but not the
  // openings behind parked vehicles. The edge of the plaster is schematic.
  const westAt=h=>.487-.035*h+.013*Math.sin(3.1*h);
  for(let i=0;i<10;i++){
   const h=-.13+i*.326,t=h+.326;
   poly([[.004,h,.022],[westAt(h),h,.022],[westAt(t),t,.022],[.004,t,.022]],'#a89883');
  }
  for(let j=0;j<10;j++){
   const h=-.108+j*.316, w=westAt(h+.26);
   let u=.004;
   for(let i=0;i<16&&u<w-.013;i++){
    const r=Math.min(w-.005,u+.032+((i*71+j*23+i*j*11)%29)*.00134);
    const color=['#b5a48c','#bcad98','#a69783','#a99c8b','#b2a08a','#c0b09a'][(i*3+j*5+i*j)%6];
    const v=h+((i*31+j*19)%12)*.0042;
    poly([[u,v,.031],[r,v+.018,.031],[r-.006,v+.239,.031],[u+.003,v+.211,.031]],color);
    u=r+.006;
   }
  }
  // Loft openings follow the retained facade height, not a new eave line.
  for(const [u,v] of [[.419,.533],[.735,.816]]){
   const h=Math.min(c(u),c(v))-.87;
   q(u,v,h-.518,h,'#917559',.044);
   q(u+.008,v-.008,h-.459,h-.06,'#59493b',.052);
   q(u+.006,v-.006,h-.451,h-.409,'#a17f59',.060);
  }
  q(.359,.476,4.29,6.30,'#a0876c',.042);
  q(.368,.467,4.36,6.23,'#7c715d',.055);
  q(.418,.424,4.37,6.22,'#bbad95',.064);
  q(.368,.467,5.23,5.27,'#b5a48c',.064);
  q(.687,.81,3.66,6.14,'#916c52',.043);
  q(.696,.802,3.72,6.08,'#755742',.059);
  for(let j=0;j<14;j++){
   const u=.698+j*.0074;q(u,u+.00155,3.76,6.04,['#87644d','#7a5a44','#95735a'][j%3],.063);
  }
  const l=.653,r=.847,bottom=3.58,h=3.72;
  poly([[l,h,.032],[r,h,.032],[r,h,.36],[l,h,.36]],'#a88b6d');
  q(l,r,bottom,h,'#926f56',.36);
  for(const z of [3.77,4.56])q(l,r,z,z+.037,'#5e5446',.370);
  for(let j=0;j<=13;j++){const u=l+.003+j*.0144;q(u,u+.0026,3.747,4.592,'#665b48',.372);}
 }
 return count;
}
