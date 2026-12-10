// Historic cadastral/municipal evidence. Shares the same front across the
// three Simulator slices; no edits to walls, eaves, grade or walkability.
export const PALMERA4='cat-3459218YJ3935G_part2-0';
export const PALMERA2='cat-3459217YJ3935G_part2-0';
const face=(key,min,max,left=0,right=1)=>Object.freeze({key,min,max,left,right});
const four={atlas:{3:face('palmera4',5.04,5.17)},territory:{
 2:face('palmera4',2.08,2.17,.0075393638,.4236954106),
 3:face('palmera4',2.10,2.18,.4236954106,.8428986937),
 4:face('palmera4',.77,.85,.8428986937,1.0009990110)
}};
// The door is on the splayed face touching No. 4, not on the longer return
// nearer the ICV point for this address. Leave that return undetailed.
const two={atlas:{6:face('palmera2',3.39,3.51)},territory:{0:face('palmera2',3.38,3.48)}};
export function palmeraEvenFront(id,edge,viewer){
 return (id===PALMERA4?four:id===PALMERA2?two:null)?.[viewer]?.[edge]??null;
}
export function emitPalmeraEvenFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const {key,left,right}=front,is4=key==='palmera4';
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(is4?(nx<.975||nz<.107||nz>.222):(nx<.56||nx>.65||nz<.75||nz>.84))return 0;
 const [s,n]=a.z>b.z?[a,b]:[b,a],span=right-left;
 const xz=u=>{const t=(u-left)/span;return [s.x+(n.x-s.x)*t,s.z+(n.z-s.z)*t];};
 const g=u=>groundAt(...xz(u)),c=u=>roofAt(...xz(u))-g(u);
 const lo=Math.max(left+.00002,.002),hi=Math.min(right-.00002,.998);
 if(hi<=lo||![lo,(hi+lo)/2,hi].every(u=>Number.isFinite(c(u))&&c(u)>(is4?7.63:4.85)))return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,g(u)+h,z+nz*d];};
 let count=0;
 const p=(polygon,color)=>{emit(polygon,color);count++;};
 const q=(u,v,h,j,color,depth=.03)=>{
  const l=Math.max(u,lo),r=Math.min(v,hi);
  if(r<=l||j<=h)return;
  p([at(l,h,depth),at(r,h,depth),at(r,j,depth),at(l,j,depth)],color);
 };
 const fields=Math.max(2,Math.ceil(span*8));
 for(let k=0;k<fields;k++){
  const l=lo+(hi-lo)*k/fields,r=lo+(hi-lo)*(k+1)/fields;
  p([at(l,-.09,.025),at(r,-.09,.025),at(r,c(r)-.025,.025),at(l,c(l)-.025,.025)],is4?'#d1b894':'#b6ad9e');
 }
 q(0,1,-.09,is4?.65:.46,is4?'#a99d88':'#8c8478',.032);
 if(is4){
  for(let j=0;j<2;j++)for(let i=-1;i<13;i++){
   const k=i+.45*j;
   q(k/13+.0018,(k+1)/13-.0018,-.08+j*.36,.268+j*.36,
    ['#918675','#a09582','#9a8f7e','#a29686'][(i+j+1)%4],.036);
  }
  for(const [u,v] of [[.13,.285],[.395,.865]]){
   q(u-.011,v+.011,-.015,2.71,'#a08361',.044);
   q(u,v,-.018,2.65,'#614329',.056);
   q(u+.008,v-.008,2.31,2.605,'#42392e',.062);
   const fields=v-u>.3?4:1;
   for(let j=0;j<fields;j++){
    const l=u+(v-u)*j/fields,r=u+(v-u)*(j+1)/fields;
    for(let b=0;b<2;b++)q(l+.005,r-.005,.065+b*1.135,1.14+b*1.13,'#98663f',.067);
    for(let i=1;i<7;i++){
     const x=l+(r-l)*i/7,d=Math.min(.0027,(r-l)*.038);
     q(x,x+d,.075,2.256,'#754d32',.073);
     q(x,x+d,2.317,2.591,'#766149',.071);
    }
    q(l+.003,r-.003,1.105,1.169,'#aa7850',.075);
   }
   q(u,v,2.254,2.32,'#967153',.076);
  }
  for(const [l,r,y,h,rail] of [[.145,.309,3.65,5.26,'flush'],[.56,.81,3.62,5.48,'balcony'],[.16,.306,6.45,7.39,'flush'],[.60,.79,6.49,7.56,'flush']]){
   q(l-.008,r+.008,y-.012,h+.016,'#a28767',.046);
   q(l,r,y,h,'#7c6150',.058);
   for(let k=0;k<16;k++){
    const t=y+.05+(h-y-.10)*k/16;
    q(l+.005,r-.005,t,t+.016,'#9b795a',.064);
   }
   q(l-.015,r+.015,y-.031,y,'#b19b7c',.09);
   const balcony=rail==='balcony',u=balcony?l-.054:l,v=balcony?r+.034:r,D=balcony?.343:.085;
   if(balcony){
    const U=Math.max(u,lo),V=Math.min(v,hi);
    if(V>U){
     p([at(U,y,.04),at(V,y,.04),at(V,y,D),at(U,y,D)],'#ab825f');
     q(u,v,y-.085,y,'#796551',D);
     for(const A of [u,v])if(A>lo&&A<hi)p([at(A,y-.085,.043),at(A,y-.085,D),at(A,y,D),at(A,y,.043)],'#796551');
    }
   }
   const top=y+(balcony?.84:.485);
   for(const z of [y+.065,top])q(u,v,z,z+.034,'#4c4439',D+.011);
   const bars=balcony?12:6;
   for(let k=0;k<bars;k++){
    const x=u+(v-u)*(k+.5)/bars;
    q(x-.002,x+.002,y+.069,top+.018,'#463e35',D+.017);
   }
  }
  q(.177,.214,2.815,3.004,'#d7c8aa',.047);
  for(const [u,v,l,h] of [[.203,.208,2.856,2.958],[.184,.208,2.849,2.876],[.186,.191,2.869,2.915],[.188,.207,2.909,2.928]])
   q(u,v,l,h,'#665943',.054);
 }else{
  q(.355,.762,-.024,2.516,'#8f765d',.045);
  q(.370,.744,-.021,2.458,'#7d5534',.057);
  for(const [u,v] of [[.376,.535],[.542,.735]]){
   q(u,v,.025,2.426,'#996a44',.065);
   q(u+.018,v-.019,.292,2.207,'#604631',.073);
   for(let i=1;i<5;i++){
    const x=u+.017+(v-u-.035)*i/5;
    q(x,x+.004,.313,2.184,'#4a4035',.080);
   }
   for(const h of [.31,1.076,1.855,2.174])q(u+.024,v-.026,h,h+.035,'#413a31',.084);
  }
  q(.53,.545,.015,2.438,'#613f29',.075);
  q(.077,.419,3.34,4.76,'#b9afa0',.046);
  q(.096,.404,3.37,4.724,'#827365',.055);
  for(let i=0;i<16;i++){
   const h=3.41+i*.08;q(.103,.397,h,h+.026,'#918378',.063);
  }
  q(.071,.428,3.302,3.367,'#a79c8d',.077);
  q(.55,.604,2.705,2.916,'#363940',.047);
  for(const [u,v,l,h] of [[.563,.594,2.870,2.896],[.587,.595,2.814,2.877],[.561,.595,2.797,2.820],[.562,.570,2.747,2.812],[.561,.596,2.731,2.755]])
   q(u,v,l,h,'#e1d7bc',.056);
 }
 return count;
}
