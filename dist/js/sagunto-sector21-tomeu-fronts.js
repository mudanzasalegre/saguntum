/*
 * Plaça de Sant Tomeu 2–4 (C4). Opening sequence from the two
 * cadastral photographs (2014) and PEPCHAS III, folios 763–765.
 * The surfaces below do not change the cadastral solids or represent
 * a survey. The Gothic tracery is infilled as in the dated street image.
 */
const p2='cat-3458209YJ3935G_part', p3='cat-3458208YJ3935G_part3-0', p4='cat-3458207YJ3935G_part2-0';
const fronts=[
 {id:p2+'1-0',kind:'roller',atlas:0,territory:6,min:2.79,max:3.03,axis:'z',n:[-1,0]},
 {id:p2+'2-0',kind:'entry',atlas:0,territory:7,min:1.98,max:2.22,axis:'z',n:[-1,0]},
 {id:p3,kind:'angle',atlas:2,territory:5,min:1.18,max:1.45,axis:'z',n:[-1,0]},
 {id:p3,kind:'timber',atlas:1,territory:null,min:1.83,max:2.05,axis:'x',n:[-.43,-.90]},
 {id:p3,kind:'timber',atlas:null,territory:7,min:1.01,max:1.20,axis:'x',n:[-.43,-.90],band:[0,.56]},
 {id:p3,kind:'timber',atlas:null,territory:6,min:.79,max:.98,axis:'x',n:[-.43,-.90],band:[.56,1]},
 {id:p4,kind:'geminate',atlas:2,territory:1,min:2.69,max:2.97,axis:'x',n:[0,-1]}
].map(x=>Object.freeze({...x,n:Object.freeze(x.n),band:Object.freeze(x.band??[0,1]),key:'santTomeu'}));
export function santTomeuFront(id,edge,viewer){
 if(!Number.isInteger(edge)||!(viewer==='atlas'||viewer==='territory'))return null;
 return fronts.find(x=>x.id===id&&x[viewer]===edge)??null;
}
export function emitSantTomeuFront({front,a,b,sign,roofAt,groundAt,emit}){
 if(!fronts.includes(front)||![-1,1].includes(sign))return 0;
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(L>front.min&&L<front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(nx*front.n[0]+nz*front.n[1]<.97)return 0;
 const [lo,hi]=front.band;
 const [s,t]=a[front.axis]<=b[front.axis]?[a,b]:[b,a];
 const xz=u=>{const f=(u-lo)/(hi-lo);return [s.x+(t.x-s.x)*f,s.z+(t.z-s.z)*f];};
 const g=u=>groundAt(...xz(u)),r=u=>roofAt(...xz(u));
 // The two territory edges have the same midpoint vertex in the street
 // mesh. Anchor the band and balcony to its grade, not two local medians.
 const base=g(lo>0||hi<1?.56:(lo+hi)/2),gs=[g(lo),base,g(hi)],rs=[r(lo),r((lo+hi)/2),r(hi)];
 if(![...gs,...rs].every(Number.isFinite)||Math.max(...gs)-Math.min(...gs)>.95)return 0;
 const cap=Math.min(...rs)-base;
 if(cap<(front.kind==='roller'||front.kind==='entry'?6.1:5.25))return 0;
 const grade=u=>g(u)-base;
 let count=0;
 const put=(poly,color)=>{
  const points=poly.map(([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,Math.max(g(u)-.095,Math.min(base+h,r(u)-.022)),z+nz*d];});
  // u is canonical street order. Restore the emitter's winding for both ring orders.
  if((a!==s)!==(sign<0))points.reverse();
  emit(points,color);count++;
 };
 const bottom=lo===0?lo+.0012:lo,end=hi===1?hi-.0012:hi;
 const rect=(l,t,b,h,c,d=.043)=>{
  const x=Math.max(l,bottom),y=Math.min(t,end);
  if(y>x&&h>b)put([[x,b,d],[y,b,d],[y,h,d],[x,h,d]],c);
 };
 const plaster=front.kind==='geminate'?'#c2af9a':
  front.kind==='entry'||front.kind==='roller'?'#cfaf8e':'#d6b485';
 put([[bottom,grade(bottom)-.09,.022],[end,grade(end)-.09,.022],
      [end,r(end)-base,.022],[bottom,r(bottom)-base,.022]],plaster);
 const band=(l,t,h1,h2,c,d)=>put([[l,grade(l)+h1,d],[t,grade(t)+h1,d],
       [t,grade(t)+h2,d],[l,grade(l)+h2,d]],c);
 if(front.kind==='roller'||front.kind==='entry'){
  band(bottom,end,-.06,.94,'#938571',.030);
  // Individual masonry blocks in the dado, then make the openings on top.
  for(let row=0;row<5;row++)for(let i=0;i<8;i++){
   const l=(i+(row%2)*.35)/8+.004, t=Math.min(l+.111,.997);
   if(t>l)band(l,t,row*.174-.02,(row+1)*.174-.029,['#776e62','#827464','#918373','#675f54'][(i*3+row)%4],.035);
  }
  rect(.002,.998,2.44,2.52,'#b3967a',.038);
  if(front.kind==='roller'){
   const f=grade(.54)+.045;
   rect(.065,.956,f-.02,f+2.42,'#a28c78',.053);
   rect(.105,.898,f,f+2.18,'#8e7968',.062);
   for(let j=0;j<28;j++)rect(.107,.896,f+.035+j*.074,f+.051+j*.074,'#a78d72',.068);
   rect(.105,.898,f+2.14,f+2.24,'#53483c',.077);
  }else{
   const f=grade(.32)+.10, h=f+2.28;
   rect(.079,.538,f-.05,h+.085,'#98836c',.049);
   rect(.112,.516,f,h,'#815b40',.059);
   rect(.133,.499,f+.04,h-.44,'#9b704d',.066);
   rect(.134,.494,h-.34,h-.048,'#59493b',.067);
   rect(.604,.937,grade(.77)+.89,grade(.77)+2.19,'#594c40',.063);
   for(let j=0;j<6;j++){const v=.626+j*.055;rect(v,v+.009,grade(.77)+.94,grade(.77)+2.13,'#433c35',.083);}
  }
  const spans=front.kind==='roller'?[[.15,.85]]:[[.18,.34],[.51,.91]];
  for(const [l,t] of spans){
   for(const H of [3.18,Math.min(cap-1.11,5.63)]){
    if(H<4.64&&H!==3.18)continue;
    const h=H+(t-l<.2?.75:.98);
    rect(l-.015,t+.015,H-.04,h+.045,'#b59d85',.046);
    rect(l,t,H,h,'#69554a',.054);
    if(t-l>.2){
     rect(l+.015,t-.018,H+.35,h-.052,'#e1d8c8',.062);
     for(let q=0;q<7;q++){const v=l+.02+q*(t-l-.052)/6;rect(v,v+.008,H+.043,H+.34,'#4e473d',.102);}
     rect(l+.009,t-.009,H+.32,H+.351,'#51483b',.108);
    }
    rect(l-.016,t+.016,H-.07,H-.027,'#bbaa93',.111);
   }
  }
  return count;
 }
 if(front.kind==='angle'||front.kind==='timber'){
  band(bottom,end,-.05,.82,'#a59d90',.030);
  const wood=front.kind==='timber',f=(wood?(lo===0&&hi===1?grade(.53):0):grade(.51))+.045;
  const [l,h]=wood?[.048,.933]:[.126,.872];
  rect(l-.030,h+.031,f-.045,f+2.36,'#aa8d6a',.048);
  rect(l,h,f,f+2.19,'#886247',.065);
  rect(l+.022,h-.02,f+.04,f+1.98,'#aa7347',.071);
  const cuts=wood?15:7;
  for(let i=1;i<cuts;i++){const u=l+i*(h-l)/cuts;rect(u-.002,u+.002,f+.075,f+1.99,'#825934',.079);}
  rect(l+.018,h-.016,f+1.99,f+2.175,'#5d5244',.077);
  if(wood)rect(.487,.501,f+.06,f+2.00,'#694631',.085);
  // The documented balcony turns at the common corner. No copy to a rear edge.
  const floor=Math.min(3.21,cap-1.72),bl=wood?.16:.085,br=wood?.986:.994;
  rect(bl+.04,br-.057,floor-.01,floor+1.40,'#675746',.060);
  rect(bl+.07,br-.078,floor+.050,floor+1.30,'#8f7660',.068);
  const sb=Math.max(bottom,bl),se=Math.min(end,br);
  if(se>sb){
   rect(bl,br,floor-.19,floor-.04,'#b8aa94',.221);
   put([[sb,floor-.04,.041],[se,floor-.04,.041],[se,floor-.04,.221],[sb,floor-.04,.221]],'#c5b6a0');
  }
  for(let i=0;i<9;i++){const u=bl+.02+(br-bl-.041)*i/8;rect(u-.004,u+.004,floor-.045,floor+.70,'#3f3b35',.212);}
  rect(bl,br,floor+.65,floor+.685,'#403c36',.219);
  return count;
 }
 // Sparse exposed rubble, not a resampled photographic texture. Keep the
 // darker staining as uneven pigment on the stone under the sill.
 for(let j=0;j<19;j++)for(let i=0;i<5;i++){
  const l=.008+i*.198+(j%2? .036:0),t=Math.min(.992,l+.187),h=.14+j*.318;
  rect(l,t,h,h+.303,['#c9b8a4','#bcaa95','#b3a08d','#ccbdab','#b9a694'][(j*7+i*13)%5],.030+(i%2)*.001);
 }
 const f=grade(.50)+.04;
 rect(.082,.917,f-.04,f+2.28,'#a0917b',.048);
 rect(.115,.891,f,f+2.12,'#8c8b7b',.058);
 for(let i=1;i<30;i++){const u=.124+i*.025;rect(u,u+.004,f+.05,f+1.66,'#77796c',.064);}
 rect(.176,.834,f+1.65,f+2.01,'#504c43',.069);
 for(let i=0;i<18;i++){const u=.185+i*.037;rect(u,u+.004,f+1.66,f+2.0,'#a09c8b',.075);}
 const w=Math.min(cap-1.79,4.14);
 rect(.205,.718,w-.16,w+1.39,'#b4a48f',.046);
 for(let i=0;i<5;i++){
  const H=w-.21-i*.22;
  rect(.29+(i%2)*.026,.653-i*.023,H-.26,H,'#a89986',.044);
 }
 const arch=(u)=>{
  // Solid insert below a shallow three-lobed stone outline. The two
  // openings are not rendered as holes or a pair of black windows.
  put([[u-.09,w+.04,.069],[u+.09,w+.04,.069],[u+.09,w+.72,.069],
       [u+.111,w+.85,.069],[u+.071,w+.87,.069],[u+.066,w+1.02,.069],
       [u+.025,w+1.005,.069],[u,w+1.10,.069],[u-.039,w+1.005,.069],
       [u-.075,w+1.015,.069],[u-.084,w+.876,.069],[u-.11,w+.86,.069],
       [u-.09,w+.72,.069]],'#a89782');
  rect(u-.067,u+.067,w+.05,w+.65,'#ad9b88',.075);
  rect(u-.105,u-.083,w+.03,w+.74,'#c7b9a5',.080);
  rect(u+.083,u+.105,w+.03,w+.74,'#c7b9a5',.080);
 };
 arch(.339);arch(.576);
 rect(.447,.467,w+.034,w+.867,'#cdbfaa',.089);
 rect(.425,.487,w+.858,w+.953,'#d0c3b0',.097);
 rect(.537,.622,w+.088,w+.308,'#55534a',.081);
 rect(.242,.698,w-.073,w+.036,'#c5b8a6',.109);
 return count;
}
