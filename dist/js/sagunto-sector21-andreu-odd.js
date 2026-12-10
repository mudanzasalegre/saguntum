// The 2014 cadastral elevation and municipal catalogue distinguish the
// two balcony bays, the taller middle return, and the red No. 7.
// These are surface details on the existing shells, not surveyed profiles.
const main='cat-3459601YJ3935G_part1-0';
const joint='cat-3459601YJ3935G_part4-0';
const corner='cat-3459602YJ3935G_part1-0';
const turn='cat-3459603YJ3935G_part1-0';
const face=(kind,min,max,lowZ,highZ)=>Object.freeze({key:'andreuOdd',kind,min,max,lowZ,highZ});
const south=face('south',7.51,7.665,-.28,-.19);
const north=face('north',6.85,7.01,-.29,-.19);
const core=face('core',2.50,2.656,-.255,-.15);
const bend=face('bend',4.10,4.255,-.497,-.396);
const red=face('red',6.035,6.16,-.29,-.20);
const redReturn=face('redReturn',3.56,3.755,.91,.975);
const faces={
 atlas:{[main]:{1:south,5:north},[joint]:{1:core},[corner]:{0:redReturn,1:red},[turn]:{1:bend}},
 territory:{[main]:{19:south,15:north},[joint]:{1:core},[corner]:{6:red,7:redReturn},[turn]:{3:bend}},
};
export function andreuOddFront(id,edge,viewer){
 return Object.hasOwn(faces,viewer)&&Object.hasOwn(faces[viewer],id)?faces[viewer][id][edge]??null:null;
}
export function emitAndreuOddFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(![south,north,core,red,bend,redReturn].includes(front)||!(L>front.min&&L<front.max))return 0;
 const nx=(b.z-a.z)*sign/L,nz=(a.x-b.x)*sign/L;
 const southReturn=front===redReturn;
 if(!(nz>front.lowZ&&nz<front.highZ))return 0;
 if(southReturn?!(nx>-.37&&nx<-.26):nx>=(front===bend?-.862:-.948))return 0;
 // West-facing: north appears to the left when approaching from the street.
 const start=southReturn?a.x<b.x:a.z<b.z;
 const [s,t]=start?[a,b]:[b,a],xz=u=>[s.x+(t.x-s.x)*u,s.z+(t.z-s.z)*u];
 const gy=u=>groundAt(...xz(u)),top=u=>roofAt(...xz(u));
 const countStrips=16,units=Array.from({length:countStrips+1},(_,i)=>.002+.996*i/countStrips);
 const grounds=units.map(gy),tops=units.map(top),base=gy(.50),upper=Math.min(...tops)-base;
 const isRed=front===red||southReturn,isCore=front===core,isBend=front===bend;
 if(!grounds.concat(tops,base).every(Number.isFinite)||upper<(isRed?6.79:8.75)||Math.max(...grounds)-Math.min(...grounds)>1.65)return 0;
 const at=(u,h,d)=>{const [x,z]=xz(u);return [x+nx*d,Math.min(base+h,top(u)-.022),z+nz*d];};
 let count=0;
 const poly=(ps,col)=>{emit(ps.map(p=>at(...p)),col);count++;};
 const box=(u,v,b,t,col,d=.038)=>{
  if(t>b&&v>u&&u>.001&&v<.999)poly([[u,b,d],[v,b,d],[v,t,d],[u,t,d]],col);
 };
 const strip=(u,v,b,t,col,d)=>poly([[u,gy(u)-base+b,d],[v,gy(v)-base+b,d],[v,gy(v)-base+t,d],[u,gy(u)-base+t,d]],col);
 const plaster=isBend?['#c9b396','#cbb699','#cbb599','#cdb799']:isRed?['#a65036','#a74f36','#aa5139','#a95039']:['#c2a887','#c3aa89','#c5ab8a','#c4aa8b'];
 for(let i=0;i<countStrips;i++){
  const u=units[i],v=units[i+1];
  strip(u,v,-.13,upper+3,plaster[(i*3+(i>>2))%4],.021);
  strip(u,v,-.132,isRed?.40:.70,i%4?'#a29c91':'#a8a095',.032);
 }
 const recess=(l,r,b,t,c,lintel=.085)=>{
  box(l-.016,r+.016,b-.028,t+lintel,isRed?'#8f422f':'#a89073',.046);
  box(l,r,b,t,'#513f32',.058);
  box(l+.016,r-.016,b+.035,t-.045,c,.065);
 };
 const grille=(l,r,b,t)=>{
  recess(l,r,b,t,'#705a43');
  for(let i=1;i<17;i++){const y=b+(t-b)*i/17;box(l+.014,r-.014,y,y+.013,'#846b52',.070);}
  for(let i=0;i<=7;i++){const u=l+.015+(r-l-.030)*i/7;box(u-.0024,u+.0024,b+.015,t-.018,'#443a32',.093);}
  for(const y of [b+.20,(b+t)*.5,t-.17])box(l-.004,r+.004,y,y+.043,'#4a4036',.099);
 };
 const door=(l,r,nt,transom,glazed=false)=>{
  const b=gy((l+r)*.5)-base+.035;
  recess(l,r,b,nt,'#966845',0.10);
  const mid=(l+r)*.5,topDoor=nt-(transom?.30:.062);
  box(l+.017,r-.017,b+.072,topDoor,'#a6734c',.084);
  for(const [a0,b0] of glazed?[[l+.025,mid-.005],[mid+.005,r-.025]]:[[l+.021,r-.021]]){
   box(a0,b0,b+.24,b+.79,'#826046',.091);
   box(a0+.007,b0-.007,b+.283,b+.743,'#a8754d',.097);
   if(glazed)grille(a0+.018,b0-.018,b+.88,topDoor-.19);
   else{
    box(a0,b0,b+.89,topDoor-.23,'#886145',.093);
    box(a0+.009,b0-.009,b+.94,topDoor-.29,'#a97851',.098);
   }
  }
  if(glazed)box(mid-.003,mid+.003,b+.07,topDoor,'#735133',.104);
  if(transom){
   box(l+.015,r-.015,nt-.26,nt-.061,'#4b4033',.081);
   for(let i=1;i<=5;i++){const u=l+(r-l)*i/6;box(u-.002,u+.002,nt-.253,nt-.067,'#755c47',.092);}
  }
  box(l-.013,r+.013,b-.042,b+.006,'#a69b8a',.111);
 };
 const balcony=(l,r,y,d,stone)=>{
  const metal=isRed?'#554034':'#4d4438';
  poly([[l,y,.04],[r,y,.04],[r,y,d],[l,y,d]],stone?'#c5b6a0':'#896853');
  box(l,r,y-(stone?.17:.09),y,stone?'#cbbba3':'#785a48',d+.004);
  for(const h of [y+.12,y+.91]){
   box(l,r,h,h+.032,metal,d+.012);
   for(const u of [l,r])poly([[u,h,.042],[u,h,d],[u,h+.033,d],[u,h+.033,.042]],metal);
  }
  const n=stone?25:10;
  for(let i=0;i<=n;i++){const u=l+.005+(r-l-.010)*i/n;box(u-.0021,u+.0021,y+.07,y+.95,metal,d+.016);}
 };
 const shutter=(l,r,y,height)=>{
  recess(l,r,y,y+height,'#8e775e');
  for(let i=1;i<16;i++){
   const h=y+height*i/16;
   box(l+.019,r-.019,h,h+.014,i%3?'#a38b70':'#7f6a56',.078);
  }
 };
 if(isBend){
  // PEPCHAS no. 5 and cadastral photo. Keep the adjacent lamp,
  // visible in the photo on the party join, out of this elevation.
  const l=.232,r=.729,b=gy(.49)-base+.035,top=2.61;
  recess(l,r,b,top,'#756a58');
  for(let i=1;i<=21;i++){
   const h=b+(top-b)*i/22;
   box(l+.015,r-.015,h,h+.026,i%3?'#8f806b':'#6d6353',.079);
  }
  box(l-.019,r+.019,b-.030,b+.006,'#a69880',.097);
  const y=3.12;
  shutter(.353,.694,y+.02,1.94);
  balcony(.277,.792,y,.36,true);
  recess(.368,.639,upper-1.81,upper-1.08,'#847362');
  box(.342,.667,upper-1.82,upper-1.775,'#ae9983',.104);
  // Narrow associated side bay is visible only in part; retain a
  // neutral entrance recess, not a second garage or a navigable door.
  recess(.810,.930,gy(.870)-base+.047,2.38,'#a78d72');
  box(.843,.914,1.36,1.59,'#5d5244',.081);
  return count;
 }
 if(southReturn){
  // The municipal photograph shows this perpendicular short end
  // separately from the door and balcony on the longer west face.
  // Three recessed apertures, no overhanging balcony on this return.
  const l=.315,r=.712,b=gy(.514)-base+.033;
  const h=2.27;
  recess(l,r,b,h,'#594239',.069);
  box(l+.193,l+.205,b+.05,h-.035,'#76584a',.074);
  for(const band of [b+.27,b+.91,b+1.41])box(l+.016,r-.016,band,band+.022,'#695249',.076);
  for(let i=0;i<8;i++){
   const u=l+.020+(r-l-.040)*i/7;
   box(u-.003,u+.003,b+.06,h-.066,'#41352f',.095);
  }
  for(const y of [b+.28,b+.90,h-.22])box(l-.004,r+.004,y,y+.028,'#4c3a34',.099);
  box(l-.016,r+.016,b-.033,b+.013,'#a09889',.098);
  box(.008,.992,2.77,2.87,'#a74f39',.080);
  for(const [a0,b0,y,dy] of [[.352,.673,3.09,1.05],[.347,.665,5.57,1.09]]){
   recess(a0,b0,y,y+dy,'#6f5548',.060);
   box(a0-.009,b0+.009,y-.066,y-.012,'#8e5747',.127);
   for(let i=1;i<7;i++){
    const u=a0+(b0-a0)*i/7;box(u-.0024,u+.0024,y+.010,y+.277,'#4e3b32',.155);
   }
   box(a0-.01,b0+.01,y+.256,y+.285,'#4b3830',.156);
  }
  return count;
 }
 if(isRed){
  box(.008,.992,2.72,2.82,'#a04c37',.088);
  door(.617,.884,2.52,false,true);
  recess(.684,.824,3.01,4.52,'#7c6250');
  balcony(.621,.883,3.03,.31,false);
  recess(.098,.224,4.00,4.89,'#6d5645');
  for(const [l,r] of [[.125,.186],[.711,.759]])recess(l,r,upper-.89,upper-.49,'#6a5241',.025);
  return count;
 }
 const bricks=(l,r,start,end)=>{
  box(l,r,start,end,'#b18d70',.040);
  for(let i=1;i<=44;i++){
   const y=start+(end-start)*i/45;
   box(l,r,y,y+.015,'#c7ab8f',.045);
   const u=l+(r-l)*(i%2?.34:.67);box(u,u+.0018,y+.016,y+(end-start)/45,'#c0a184',.047);
  }
 };
 if(isCore){
  bricks(.074,.924,.72,upper-.25);
  door(.278,.733,2.58,true);
  for(const y of [3.69,6.40,9.20]){
   if(y+1.12>upper-.33)continue;
   recess(.365,.645,y,y+1.12,'#8e7c63',.074);
   box(.495,.511,y+.06,y+1.04,'#b9a68b',.085);
  }
  return count;
 }
 const lower=front===south?2.91:2.99;
 const next=lower+2.84;
 const trim=front===south?[.905,.985]:[.020,.105];
 bricks(...trim,lower-.23,upper-.39);
 door(front===south?.430:.414,front===south?.560:.557,2.41,true,front===north);
 grille(.149,.334,.68,2.34);
 grille(.682,.840,.74,2.35);
 for(const y of [lower,next]){
  balcony(.130,.862,y,.53,true);
  for(const [l,r] of [[.189,.331],[.427,.565],[.666,.806]])shutter(l,r,y+.04,1.89);
 }
 box(.007,.993,upper-.26,upper-.172,'#b5a28b',.077);
 return count;
}
