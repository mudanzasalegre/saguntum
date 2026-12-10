/*
 * Public elevation to Av. Doctor Palos 24. This is a reconstruction of
 * the stone skin and relief, not a survey of the building or its interior.
 * The return to Roma, cadastral solid, roof and urban network are unchanged.
 */
const front=Object.freeze({
 key:'palos24',id:'cat-3162604YJ3936A_part2-0',atlas:1,territory:13
});
export function palos24Front(id,edge,viewer){
 return id===front.id&&(viewer==='atlas'||viewer==='territory')&&front[viewer]===edge?front:null;
}
export function emitPalos24Front({front:row,a,b,sign,roofAt,groundAt,emit}){
 if(row!==front||![-1,1].includes(sign))return 0;
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(L>30.1&&L<30.76))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(nx<.01&&nx>-.13&&nz>.99))return 0;
 const [s,t]=a.x<=b.x?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const shape=Array.from({length:17},(_,j)=>j/16),gs=shape.map(ground),ys=shape.map(top),base=gs[8];
 if(![...gs,...ys].every(Number.isFinite)||Math.max(...gs)-Math.min(...gs)>1.70)return 0;
 const cap=Math.min(...ys)-base;
 if(cap<13.2||cap>18.6)return 0;
 const H=q=>q*cap,grade=u=>ground(u)-base;
 let count=0;
 const put=(vertices,color)=>{
   const poly=vertices.map(([u,h,d])=>{const [x,z]=xz(u);return [x+nx*d,Math.max(ground(u)-.095,Math.min(base+h,top(u)-.027)),z+nz*d];});
   if((a!==s)!==(sign<0))poly.reverse();
   emit(poly,color);count++;
 };
 const rect=(l,r,b,t,c,d)=>{if(r>l&&t>b)put([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);};
 const sloped=(l,r,b,h,c,d)=>put([[l,grade(l)+b,d],[r,grade(r)+b,d],[r,grade(r)+h,d],[l,grade(l)+h,d]],c);
 const masonry=['#ded9ce','#e2ddd3','#e5e0d7','#e0dbd1','#e6e1d8'];
 const limestone='#e3ded2',jamb='#a79e8c',rear='#ded9ce';
 // A thin dark backing also gives a solid, opaque depth behind the glazing.
 rect(.001,.999,-1.7,cap,'#675f54',.021);
 const piers=[.017,.163,.301,.402,.578,.674,.813,.982],pw=.025,portalLeft=piers[3]+pw/2,portalRight=piers[4]-pw/2;
 // Keep the plinth outside the central entrance, including its joints.
 for(const [x,y] of [[.001,portalLeft],[portalRight,.999]]){
   sloped(x,y,-.08,.96,'#9b968b',.163);
   const blocks=Math.round((y-x)*57);
   for(let j=0;j<blocks;j++){
     const l=x+(j+.04)*(y-x)/blocks,r=x+(j+.97)*(y-x)/blocks;
     sloped(l,r,-.08,.96,['#a09a8e','#979187','#a49e91'][j%3],.170);
   }
 }
 function stone(l,r,b,t,seed=0){
   if(r-l<.001||t-b<.012)return;
   // Stagger the width slightly per band; no photographs are baked into the surface.
   rect(l,r,b,t,'#c7c1b6',.147);
   const shift=seed%2*.020,n=Math.max(1,Math.ceil((r-l)/.064));
   for(let j=0;j<n;j++){
     const x=l+j*(r-l)/n,y=l+(j+1)*(r-l)/n;
     rect(x+.00024+(j===0?0:shift*.001),y-.00025,b+.011,t-.010,masonry[(j*3+seed*7)%masonry.length],.1515);
   }
 }
 function strip(l,r,b,t,seed){
   const n=Math.max(1,Math.round((t-b)/.49));
   for(let j=0;j<n;j++)stone(l,r,b+j*(t-b)/n,b+(j+1)*(t-b)/n,seed+j);
 }
 // 3 repeated ranks around the two curved central balconies. The small
 // high lights and half-round reveal in the western wing are different.
 const deck=[[.327,.445],[.533,.662],[.742,.849]];
 const frontGlass=(l,r,b,t,bar=false)=>{
   const gap=.0016;
   rect(l,r,b,t,'#4d4941',.030);
   rect(l+gap,r-gap,b+.043,t-.045,bar?'#4b4842':'#706c61',.040);
   if(!bar){
     rect(l+gap*1.38,r-gap*1.38,b+.06,t-.067,'#667474',.049);
     rect(l+gap*1.42,r-gap*1.42,b+.06,b+(t-b)*.42,'#535d5f',.053);
     rect(l+gap,r-gap,b+(t-b)*.62,b+(t-b)*.62+.043,'#bab5a5',.057);
   }else{
     for(let j=0;j<6;j++){const u=l+(j+.65)*(r-l)/6;rect(u-.00068,u+.00068,b+.025,t-.02,'#635b4e',.093);}
   }
   put([[l,b,.154],[l,b,.032],[l,t,.032],[l,t,.154]],jamb);
   put([[r,b,.032],[r,b,.154],[r,t,.154],[r,t,.032]],rear);
   put([[l,b,.032],[r,b,.032],[r,b,.186],[l,b,.186]],'#a59d90');
   put([[r,t,.032],[l,t,.032],[l,t,.154],[r,t,.154]],'#8f8a80');
 };
 function apertures(l,r,b,h,cuts,seed,bar=false){
   let last=l;
   for(const [x,y] of cuts){
     strip(last,x,b,h,seed);
     frontGlass(x,y,b,h,bar);
     last=y;
   }
   strip(last,r,b,h,seed+3);
 }
 const divide=(l,r,n,width)=>{
   const span=(r-l)/n;
   return Array.from({length:n},(_,i)=>{const u=l+(i+.5)*span;return [u-span*width*.5,u+span*width*.5];});
 };
 for(let i=0;i<piers.length-1;i++){
   const l=piers[i]+pw/2,r=piers[i+1]-pw/2;
   if(i===3)continue;
   const lower=H(.088)+grade((l+r)*.5),over=H(.209),winS=i<=1?[]:i===2?[[r-.027,r-.010]]:divide(l,r,i===6?4:3,.60);
   if(i<=1){
     strip(l,r,.94,over-.057,i);
     rect(l,r,over-.055,over+.040,'#585449',.107);
   }else{
     strip(l,r,.94,lower,i);
     apertures(l,r,lower,over,winS,i,true);
   }
   let start=over+.041;
   for(const [j,[lo,hi]] of deck.entries()){
     let low=H(lo),high=H(hi);
     strip(l,r,start,low,5+i+j);
     if(i===0&&j===1){
       // A broad recessed arch in the western bay, not a third central balcony.
       const x=l+(r-l)*.12,y=r-(r-l)*.10;
       strip(l,x,low,high,13);strip(y,r,low,high,14);
       frontGlass(x,y,low,high);
       const center=(x+y)/2,w=(y-x)*.37;
       for(let k=0;k<12;k++){
         const A=-Math.PI/2+k*Math.PI/12,B=A+Math.PI/12;
         const U=z=>center+w*Math.sin(z),D=z=>.055+.285*Math.cos(z);
         put([[U(A),low,D(A)],[U(B),low,D(B)],[U(B),high,D(B)],[U(A),high,D(A)]],masonry[(k+1)%5]);
       }
     }else{
       if(i===0&&j===2){strip(l,r,low,H(.816),10);low=H(.816);}
       apertures(l,r,low,high,divide(l,r,i===6?4:i===2?2:3,.57),i+j*3);
     }
     start=high;
   }
   strip(l,r,start,H(.923),i);
   rect(l,r,H(.922),H(.956),'#555751',.081);
   for(const [x,y] of divide(l,r,4,.09))rect(x,y,H(.922),H(.956),'#938f82',.085);
 }
 // Front portal and two solid curved balconies. The shallow arch is drawn
 // from opaque surfaces, without interiors or fictional access paths.
 const l=portalLeft,r=portalRight,m=(l+r)/2;
 const sill=H(.316),rise=H(.142),knee=H(.221);
 rect(l,r,-.038,knee,'#5d5145',.055);
 rect(l+.012,r-.012,.079,H(.158),'#35383a',.092);
 rect(m-.0017,m+.0017,.08,H(.157),'#aa9b85',.108);
 rect(l+.007,r-.007,H(.163),H(.169),'#9d876f',.114);
 for(let i=0;i<20;i++){const u=l+.005+i*(r-l-.010)/19;rect(u-.001,u+.001,H(.165),knee,'#635c50',.118);}
 for(let j=0;j<24;j++){
   const U=u=>m+(r-l)*.499*u;
   const taper=u=>sill+rise*Math.sqrt(Math.max(0,1-u*u));
   const u=-1+2*j/24,v=u+2/24;
   put([[U(u),knee,.154],[U(v),knee,.154],[U(v),sill,.154],[U(u),sill,.154]],masonry[j%5]);
   put([[U(u),sill,.061],[U(v),sill,.061],[U(v),taper(v),.061],[U(u),taper(u),.061]],j%3?'#5e6057':'#6c6860');
   put([[U(u),taper(u),.151],[U(v),taper(v),.151],[U(v),H(.50),.151],[U(u),H(.50),.151]],limestone);
   put([[U(u),taper(u),.154],[U(v),taper(v),.154],[U(v),taper(v)+.15,.190],[U(u),taper(u)+.15,.190]],jamb);
 }
 rect(m-.013,m+.013,sill,sill+rise,limestone,.173);
 for(const u of [l+.018,r-.018]){
   const n=14,rad=.164/L,d0=.377;
   for(let i=0;i<n;i++){
     const A=i*2*Math.PI/n,B=(i+1)*2*Math.PI/n;
     const f=(t,h)=>[u+rad*Math.cos(t),h,d0+.164*Math.sin(t)];
     put([f(A,grade(u)+.025),f(B,grade(u)+.025),f(B,H(.412)),f(A,H(.412))],
         ['#956e56','#a77c60','#ad8267','#926b56'][i%4]);
   }
 }
 frontGlass(l+.005,r-.005,H(.501),H(.919));
 rect(m-.046,m+.046,H(.50),H(.92),limestone,.138);
 for(const h of [.449,.678]){
   const bot=H(h),up=H(h+.099),w=(r-l)*.499,dep=H(.078);
   const U=t=>m+w*Math.sin(t),D=t=>.164+dep*Math.cos(t);
   for(let i=0;i<24;i++){
     const A=-Math.PI/2+i*Math.PI/24,B=A+Math.PI/24,x=U(A),y=U(B),da=D(A),db=D(B);
     for(let j=0;j<4;j++){
       const lo=bot+(up-bot)*j/4,hi=bot+(up-bot)*(j+1)/4,tint=masonry[(Math.floor(i/3)+j)%5];
       put([[x,lo,da],[y,lo,db],[y,hi,db],[x,hi,da]],tint);
     }
     put([[x,bot,.152],[y,bot,.152],[y,bot,db],[x,bot,da]],'#bcb3a3');
     put([[x,up,da],[y,up,db],[y,up,.155],[x,up,.155]],'#c9c0b1');
   }
 }
 for(const u of piers){
   const l=u-pw/2,r=u+pw/2;
   rect(l,r,grade(u)-.058,H(.960),'#aaa69e',.186);
   for(let i=0;i<7;i++){
     const a0=l+i*(r-l)/7,b0=l+(i+.94)*(r-l)/7;
     rect(a0,b0,grade(u)-.055,H(.959),['#bcb8b1','#b4b1aa','#a9a69e'][(i*2)%3],.231+(i%2)*.012);
   }
   put([[l,grade(l)-.06,.144],[l,grade(l)-.06,.236],[l,H(.960),.236],[l,H(.960),.144]],'#9c978e');
   put([[r,grade(r)-.06,.236],[r,grade(r)-.06,.144],[r,H(.960),.144],[r,H(.960),.236]],'#a9a39a');
 }
 // The wide, layered cornice is visible in both independent façade photos.
 const profile=[[.941,.16],[.944,.55],[.955,.57],[.967,.52],[.976,.77],[.987,.78],[.998,.84]];
 for(let j=1;j<profile.length;j++){
   const [q,d]=profile[j-1],[r,f]=profile[j];
   put([[.001,H(q),d],[.999,H(q),d],[.999,H(r),f],[.001,H(r),f]],
       ['#b2a898','#d3c8b7','#c5bbaa','#dbd0c0'][j%4]);
 }
 return count;
}
