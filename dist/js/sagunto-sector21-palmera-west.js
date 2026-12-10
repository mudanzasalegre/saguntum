// Exposed west-bank wall of the Palmera cul-de-sac (looking SSW).
// Source: Catastro 3459219, 2014-06-30; Joanbanjo, 2018-04-09.
// The references establish the order of openings, not surveyed dimensions.
export const PALMERA_WEST_PART='cat-3459219YJ3935G_part2-0';
const face=Object.freeze({key:'palmeraWest',min:7.00,max:7.34});
export function palmeraWestFront(id,edge,viewer){
 return id===PALMERA_WEST_PART&&edge===3&&(viewer==='atlas'||viewer==='territory')?face:null;
}

export function emitPalmeraWestFront({front,a,b,sign,roofAt,groundAt,emit}){
 const length=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||length<front.min||length>front.max)return 0;
 const nx=(b.z-a.z)*sign/length,nz=-(b.x-a.x)*sign/length;
 if(nx<.96||nz<.09||nz>.21)return 0;
 // u increases from the end of the lane to the mouth: gate, then iron grille.
 const [s,n]=a.z>b.z?[a,b]:[b,a];
 const xy=u=>[s.x+(n.x-s.x)*u,s.z+(n.z-s.z)*u];
 const g0=groundAt(...xy(0)),g1=groundAt(...xy(1));
 const ground=u=>g0+(g1-g0)*u;
 const cap=u=>roofAt(...xy(u))-ground(u);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(cap(u))&&cap(u)>5.5))return 0;
 const at=(u,h,d)=>{
  const [x,z]=xy(u);return [x+nx*d,ground(u)+h,z+nz*d];
 };
 let count=0;
 const poly=(ps,color,d)=>{emit(ps.map(([u,h])=>at(u,h,d)),color);count++;};
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b],[r,b],[r,t],[l,t]],c,d);
 // Paint meets the existing eaves even if their edge is not level.
 for(let i=0;i<8;i++){
  const l=.001+i*.998/8,r=l+.998/8;
  poly([[l,-.22],[r,-.22],[r,cap(r)-.025],[l,cap(l)-.025]],'#c5bdac',.024);
 }
 // Larger regions of weathered lime plaster. Original geometry, not sampled photo pixels.
 poly([[.012,-.16],[.142,-.16],[.139,1.05],[.095,1.36],[.043,.96]],'#a59d89',.030);
 poly([[.457,-.19],[.595,-.19],[.626,.49],[.564,1.22],[.487,.98]],'#a09a89',.031);
 poly([[.699,-.19],[.978,-.19],[.984,1.24],[.899,1.51],[.775,.92]],'#a39886',.032);
 poly([[.815,.26],[.957,.39],[.953,1.42],[.890,1.81],[.844,1.24]],'#b1a48e',.034);
 poly([[.475,.24],[.552,.32],[.592,1.01],[.553,1.54],[.495,1.27]],'#b1a793',.034);
 poly([[.762,1.21],[.815,1.26],[.831,1.75],[.800,1.91],[.769,1.68]],'#b1a894',.034);
 const paint=['#c0b8a4','#bfb49e','#cfc5b2','#b9ac96','#d0c6b3','#c1b29d','#aaa08e'];
 for(let i=0;i<62;i++){
  const u=.016+((i*97+21)%457)/480,h=.02+((i*131+18)%263)/150;
  const w=.009+((i*13)%14)/580,t=.035+((i*11)%23)/100;
  if(u+w>.984||u<.467&&u+w>.155&&h<2.66||u<.757&&u+w>.584&&h+t>.52&&h<2.28)continue;
  poly([[u,h+t*.36],[u+w*.30,h],[u+w*.79,h+t*.13],[u+w,h+t*.55],[u+w*.63,h+t],[u+w*.21,h+t*.81]],paint[i%paint.length],.036+i*.00006);
 }

 // Solid two-leaf timber gate. Recess suggested by shading, not a portal.
 rect(.145,.466,-.06,2.77,'#aaa496',.046);
 rect(.163,.447,-.04,2.66,'#514e45',.053);
 rect(.170,.442,-.036,2.60,'#767569',.060);
 for(let i=0;i<12;i++){
  const l=.173+i*.0222;
  rect(l,l+.0185,.035,2.565,['#77766a','#807d6d','#746f63','#837e6e'][i%4],.064);
  rect(l+.001,l+.003,.038,2.562,'#615f55',.069);
 }
 for(const h of [.20,.78,1.53,2.05,2.53]){
  rect(.173,.304,h,h+.044,'#69665b',.072);
  rect(.315,.439,h,h+.044,'#706c61',.072);
 }
 rect(.304,.315,-.015,2.60,'#46443f',.075);
 rect(.287,.301,1.09,1.14,'#413e34',.086);
 rect(.149,.461,2.665,2.756,'#a49d8c',.060);

 // Dark recess and slim vertical ironwork visible just north of the gate.
 rect(.586,.760,.528,2.245,'#969080',.049);
 rect(.596,.748,.581,2.205,'#46433a',.057);
 for(let i=0;i<11;i++){
  const u=.602+i*.014;
  rect(u,u+.0031,.59,2.198,'#6d6c61',.079);
  rect(u+.0031,u+.0042,.59,2.198,'#9b9789',.081);
 }
 for(const h of [.62,1.13,1.67,2.15])rect(.598,.746,h,h+.023,'#626056',.084);
 rect(.581,.763,.516,.580,'#8f8777',.098);

 // Only the two upper recesses legible in the cadastral image. No new balconies
 // or extrapolation of the cropped opening above the grille.
 rect(.249,.337,4.27,5.17,'#918b7d',.045);
 rect(.257,.327,4.31,5.11,'#746f63',.052);
 rect(.584,.730,4.10,4.82,'#a69b88',.046);
 rect(.595,.717,4.156,4.764,'#71685a',.053);
 for(let i=0;i<7;i++){
  const u=.601+i*.0163;rect(u,u+.0033,4.16,4.76,'#9a8f7a',.066);
 }
 // Service line between gate and grille, and the cable sag on the wall.
 rect(.488,.497,.13,3.54,'#777367',.071);
 const cable=[[.005,3.56],[.19,3.53],[.37,3.59],[.491,3.62],[.493,3.14],[.59,3.24],[.75,3.38],[.987,3.62]];
 for(let i=1;i<cable.length;i++){
  const [u,h]=cable[i-1],[v,k]=cable[i];
  poly([[u,h],[v,k],[v+.0017,k+.027],[u+.0017,h+.027]],'#514e45',.090);
 }
 return count;
}
