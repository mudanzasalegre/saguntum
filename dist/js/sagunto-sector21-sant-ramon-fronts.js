// Two southeast-facing elevations on Travessa de Sant Ramon. Cadastral
// photos identify the openings; use the existing grade and eaves, not a
// new survey or roof solution. These volumes are owned by Calvario in Atlas.
const SIX='cat-3258723YJ3935G_part3-0';
const TEN='cat-3258725YJ3935G_part3-0';
const six=Object.freeze({key:'santRamon6',lo:5.34,hi:5.61,nx:.858,nz:.514});
const ten=Object.freeze({key:'santRamon10',lo:4.80,hi:5.05,nx:.952,nz:.304});
export function santRamonFront(id,edge,viewer){
 if(edge!==3||!(viewer==='calvario'||viewer==='territory'))return null;
 return id===SIX?six:id===TEN?ten:null;
}
export function emitSantRamonFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!(front===six||front===ten)||!(L>front.lo&&L<front.hi))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 if(!(Math.abs(nx-front.nx)<.033&&Math.abs(nz-front.nz)<.048))return 0;
 // South-west to north-east, from left to right looking at the front.
 const [s,t]=a.z>b.z?[a,b]:[b,a],xz=u=>[s.x+u*(t.x-s.x),s.z+u*(t.z-s.z)];
 const ground=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u)),base=ground(.49);
 const u=Array.from({length:13},(_,i)=>.002+.996*i/12);
 const g=u.map(ground),e=u.map(top),cap=Math.min(...e)-base;
 if(![base,...g,...e].every(Number.isFinite)||cap<4.10||Math.max(...g)-Math.min(...g)>1.95)return 0;
 const low=u=>ground(u)-base;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.018),z+nz*d];};
 let count=0;
 const p=(points,color)=>{emit(points.map(v=>at(...v)),color);count++;};
 const box=(l,r,b,t,c,d=.043)=>{
  if(t>b&&r>l&&l>.001&&r<.999)p([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 };
 const strip=(u,v,b,t,col,d)=>{
  p([[u,low(u)+b,d],[v,low(v)+b,d],[v,low(v)+t,d],[u,low(u)+t,d]],col);
 };
 const isSix=front===six;
 const plaster=isSix?['#d7c292','#d9c496','#d7c394']:['#e3e1d8','#e0ded6','#e4e0d9'];
 const foot=isSix?['#a89378','#b49d82','#ad977a']:['#7c7c75','#818179','#85847c'];
 const skirting=isSix?.56:.69;
 for(let i=1;i<u.length;i++){
  const l=u[i-1],r=u[i];
  strip(l,r,-.09,cap+1.5,plaster[(i+(i>>2))%3],.019);
  strip(l,r,-.10,skirting,foot[i%3],.027);
  if(isSix)for(let k=0;k<4;k++){
   const j=(i+k)%3, z=.065+k*.121;
   strip(l+.006*j,r-.006*(j+1),z,z+.026,foot[(j+1)%3],.033);
  }
  strip(l,r,skirting,skirting+.032,isSix?'#a49379':'#85847c',.034);
 }
 const recess=(l,r,b,t,fill,frame)=>{
  box(l-.009,r+.009,b-.035,t+.040,frame,.044);
  box(l,r,b,t,'#494741',.050);
  box(l+.009,r-.009,b+.038,t-.040,fill,.057);
 };
 const grille=(l,r,b,t)=>{
  recess(l,r,b,t,'#575751',isSix?'#d1bf9c':'#b3b0a7');
  for(let i=1;i<=7;i++){const x=l+i*(r-l)/8;box(x-.0016,x+.0016,b+.020,t-.014,'#51534f',.085);}
  for(const z of [b+.077,(b+t)*.5,t-.070])box(l-.002,r+.004,z,z+.024,'#51534f',.092);
  box(l-.009,r+.010,b-.048,b-.012,isSix?'#c3b296':'#aaa99e',.120);
 };
 const doorY=low(isSix?.377:.333);
 const dL=isSix?.246:.239,dR=isSix?.515:.432,dH=doorY+2.10;
 recess(dL,dR,doorY+.025,dH,isSix?'#a08a6b':'#7d7666',isSix?'#8f795c':'#858071');
 if(isSix){
  box(dL+.012,dL+.069,doorY+.085,dH-.043,'#4e4c40',.072);
  for(let k=0;k<4;k++){
   const h=doorY+.28+k*.40;
   p([[dL+.016,h,.081],[dL+.041,h+.155,.081],[dL+.064,h,.081],[dL+.041,h-.145,.081]],'#8b8671');
  }
  for(let k=0;k<18;k++){
   const v=dL+.078+k*(dR-dL-.091)/18;
   box(v-.0011,v+.0011,doorY+.059,dH-.057,k%3?'#8c775d':'#aa9274',.071);
  }
 }else{
  for(let k=0;k<5;k++){
   const v=dL+.023+k*(dR-dL-.047)/5;
   box(v-.002,v+.002,doorY+.067,dH-.073,'#9b9280',.072);
  }
 }
 box(dL-.016,dR+.018,doorY-.008,doorY+.037,isSix?'#cdbb9e':'#a19f96',.110);
 const upper=Math.max(2.42,Math.min(isSix?3.16:2.99,cap-(isSix?1.52:1.75)));
 if(isSix){
  const z=low(.663);
  grille(.585,.756,z+.75,z+1.92);
  recess(.224,.527,upper,upper+1.27,'#b19b7d','#9c8868');
  for(let k=0;k<10;k++){const h=upper+.041+k*.113;box(.234,.518,h,h+.012,'#988467',.066);}
  for(let i=0;i<13;i++){const v=.216+i*.324/12; box(v-.0015,v+.0015,upper-.10,upper+.26,'#474640',.153);}
  for(const h of [upper-.078,upper+.14])box(.214,.543,h,h+.027,'#474640',.157);
  // A pair of horizontal mouldings, not a guessed roof extension.
  box(.008,.992,cap-.28,cap-.214,'#e0d1b3',.076);
  box(.008,.992,cap-.361,cap-.333,'#c7b89d',.062);
 }else{
  const wl=low(.154),wr=low(.71);
  grille(.090,.216,wl+.76,wl+1.83);
  grille(.644,.778,wr+.74,wr+1.82);
  recess(.268,.453,upper,upper+1.55,'#625f55','#9a998c');
  for(let i=0;i<6;i++){const x=.282+i*.145/5;box(x-.00155,x+.00155,upper+.04,upper+1.51,'#767263',.074);}
  recess(.587,.683,upper+.24,upper+1.47,'#77766d','#a7a59a');
  box(.219,.529,upper-.150,upper-.028,'#689c9c',.337);
  p([[.219,upper-.027,.034],[.529,upper-.027,.034],[.529,upper-.027,.337],[.219,upper-.027,.337]],'#a1a7a0');
  for(let i=0;i<13;i++){const v=.221+i*.304/12; box(v-.0014,v+.0014,upper-.021,upper+.656,'#454a47',.345);}
  for(const h of [upper+.108,upper+.272,upper+.65])box(.218,.529,h,h+.022,'#454a47',.349);
  for(const l of [.220,.526])p([[l,upper+.059,.055],[l,upper+.059,.347],[l,upper+.653,.347],[l,upper+.653,.062]],'#4d514e');
  box(.025,.974,cap-.315,cap-.270,'#a5aeaa',.073);
  for(let i=0;i<22;i++){
   const v=.033+.0418*i;
   box(v,v+.030,cap-.272,cap-.242,'#9aa7a1',.087);
  }
 }
 return count;
}
