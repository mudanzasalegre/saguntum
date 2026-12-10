// North-facing fronts backed by their respective 2014 cadastral photographs.
// Does not model, join or infer access to the open recess between the houses.
export const ABRIL15='cat-3459215YJ3935G_part3-0',ABRIL19='cat-3459213YJ3935G_part2-0';
const fronts={
 [ABRIL15]:{key:'abril15',atlas:3,territory:4,min:5.82,max:6.25},
 [ABRIL19]:{key:'abril19',atlas:2,territory:3,min:10.85,max:11.30}
};
export function abrilWestFront(id,edge,viewer){
 const f=fronts[id];return f?.[viewer]===edge?f:null;
}
export function emitAbrilWestFront({front,a,b,sign,roofAt,groundAt,emit}){
 const L=Math.hypot(b.x-a.x,b.z-a.z);
 if(!front||L<front.min||L>front.max)return 0;
 const nx=(b.z-a.z)*sign/L,nz=-(b.x-a.x)*sign/L;
 if(nz>-.95||nx<.16||nx>.28)return 0;
 const [e,w]=a.x>b.x?[a,b]:[b,a],xy=u=>[e.x+(w.x-e.x)*u,e.z+(w.z-e.z)*u];
 const ground=u=>groundAt(...xy(u)),cap=u=>roofAt(...xy(u))-ground(u);
 if(![0,.25,.5,.75,1].every(u=>Number.isFinite(cap(u))&&cap(u)>(front.key==='abril19'?7.9:6.4)))return 0;
 const at=([u,h,d])=>{const [x,z]=xy(u);return [x+nx*d,ground(u)+h,z+nz*d];};
 let count=0;
 const poly=(ps,c)=>{emit(ps.map(at),c);count++;};
 const rect=(l,r,b,t,c,d=.029)=>poly([[l,b,d],[r,b,d],[r,t,d],[l,t,d]],c);
 const wall=(color,baseColor)=>{
  for(let i=0;i<8;i++){
   const l=.001+i*.998/8,r=l+.998/8;
   poly([[l,-.18,.023],[r,-.18,.023],[r,cap(r)-.025,.023],[l,cap(l)-.025,.023]],color);
  }
  rect(.002,.998,-.16,.83,baseColor,.032);
 };
 const joinery=(l,r,b,t,main,f=15)=>{
  rect(l-.012,r+.012,b,t+.035,'#988776',.044);
  rect(l,r,b,t,main,.056);
  for(let i=1;i<f;i++)rect(l+(r-l)*i/f-.0015,l+(r-l)*i/f+.0015,b+.025,t-.025,'#513b2c',.060);
 };
 const bars=(l,r,b,t,n)=>{
  rect(l-.008,r+.008,b-.027,t+.029,'#a0917d',.045);
  rect(l,r,b,t,'#474038',.056);
  for(let i=0;i<n;i++){
   const x=l+(r-l)*(i+.45)/n;rect(x,x+.003,b,t,'#393739',.080);
  }
  rect(l,r,b+.19,b+.209,'#38363a',.087);
  rect(l,r,t-.16,t-.141,'#38363a',.087);
 };
 const rail='#403c37';
 const balcony=(l,r,y,d,stone)=>{
  poly([[l,y,.032],[r,y,.032],[r,y,d],[l,y,d]],stone);
  rect(l,r,y-.12,y,stone,d);
  for(const u of [l,r])poly([[u,y-.12,.032],[u,y-.12,d],[u,y,d],[u,y,.032]],stone);
  rect(l,r,y+.066,y+.093,rail,d+.008);
  rect(l,r,y+.805,y+.839,rail,d+.009);
  for(let i=0;i<13;i++){
   const u=l+.007+(r-l-.014)*i/12;
   rect(u-.0018,u+.0018,y+.090,y+.810,rail,d+.014);
  }
  for(const u of [l,r])poly([[u,y+.804,.034],[u,y+.804,d],[u,y+.830,d],[u,y+.830,.034]],rail);
 };
 if(front.key==='abril15'){
  wall('#cbbd9e','#a6a199');
  for(let n=1;n<11;n++)rect(n/11-.001,n/11+.001,-.15,.82,'#a19384',.035);
  joinery(.106,.262,.015,2.50,'#996841',10);
  joinery(.326,.769,-.035,2.43,'#79523a',23);
  rect(.325,.769,2.447,2.741,'#494039',.061);
  for(const u of [.330,.476,.620,.763])rect(u-.003,u+.003,2.448,2.739,'#716052',.075);
  bars(.843,.916,.878,1.96,4);
  rect(.036,.951,3.04,3.17,'#bdad93',.045);
  rect(.211,.773,3.212,5.29,'#776653',.050);
  rect(.227,.752,3.603,5.015,'#8e7962',.061);
  rect(.225,.749,4.958,5.245,'#655f55',.072);
  for(const u of [.242,.407,.559,.733])rect(u-.004,u+.004,3.611,4.962,'#4e473c',.072);
  balcony(.152,.827,3.195,.375,'#b7a792');
  rect(.144,.821,5.756,5.891,'#b8a78d',.142);
 }else{
  wall('#bea18e','#817c77');
  bars(.309,.399,.827,2.09,11);
  bars(.699,.803,.815,2.07,11);
  const c=.555,y=1.95,rx=.079,ry=.75,g=.055;
  const arch=(r,h,t)=>[c+r*Math.cos(t),y+h*Math.sin(t)];
  const color=['#897e6b','#98917e','#8d8272','#9c907b'];
  for(const [l,r] of [[c-rx-.012,c-rx+.009],[c+rx-.009,c+rx+.012]])rect(l,r,g,y+.035,'#92846e',.049);
  for(let i=0;i<9;i++){
   const l=Math.PI*i/9+.008,r=Math.PI*(i+1)/9-.008;
   poly([arch(rx,ry,l),arch(rx+.011,ry+.11,l),arch(rx+.011,ry+.11,r),arch(rx,ry,r)].map(([u,h])=>[u,h,.051]),color[i%4]);
  }
  // The documented metal opening is rectangular behind the older curved
  // masonry, not a grille cut to the arc. Leave filled stone above the lintel.
  poly([[c-rx,g,.060],[c+rx,g,.060],...Array.from({length:21},(_,i)=>[...arch(rx,ry,Math.PI*i/20),.060])],'#a59985');
  const half=.87*rx,lintel=2.255;
  rect(c-half,c+half,g,lintel,'#48453d',.062);
  rect(c-half-.004,c-half+.006,g,lintel,'#6d6659',.067);
  rect(c+half-.006,c+half+.004,g,lintel,'#6d6659',.067);
  rect(c-half-.005,c+half+.005,lintel-.030,lintel+.025,'#6e665b',.070);
  for(let i=1;i<20;i++){const u=c-half+2*half*i/20;rect(u-.0011,u+.0011,g+.036,lintel-.042,'#393937',.076);}
  for(const h of [.202,.956,1.66,2.10])rect(c-half+.004,c+half-.004,h,h+.025,'#4c4841',.080);
  rect(c-.002,c+.002,g,lintel-.039,'#383735',.084);
  // A small weathered relief above the arch, without invented heraldic details.
  const shape=(d,scale,shade)=>poly([[-.028,3.08],[-.027,3.27],[-.020,3.38],[-.010,3.39],[0,3.46],[.019,3.39],[.028,3.31],[.030,3.15],[.016,3.02],[0,2.98],[-.017,3.015]].map(([u,h])=>[c+scale*u,3.21+scale*(h-3.21),d]),shade);
  shape(.063,1,'#968570');
  shape(.072,.68,'#aa9b85');
  shape(.080,.47,'#9b8a73');
  rect(.002,.998,3.012,3.068,'#9b887b',.040);
  for(const [l,r] of [[.225,.323],[.591,.693]]){
   joinery(l,r,3.20,5.39,'#695548',12);
   balcony(l-.029,r+.029,3.169,.37,'#d0c3b0');
  }
  joinery(.236,.326,6.124,7.199,'#766253',9);
  rect(.620,.648,6.763,6.923,'#61544a',.053);
 }
 return count;
}
