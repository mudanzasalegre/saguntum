// Llorente 226/228 shared public front, RC8241214 P1 e11 only.
// Aug2022 and May2017 dated views show two repeated upper triplets,
// two central iron balconies and lower three+four opaque openings.
// Relative dimensions are architectural interpretation, not survey.
// Preserve stock roof/rim, source ring, side walls, and physical claims.
const ID='cat-8241214YJ3984A_part1-0',ring=[[[8115,1047.4],[8110.5,1044.8],[8111.8,1043],[8112.6,1043.5],[8113.4,1042.2],[8111,1040.6],[8108.8,1039.3],[8107.8,1041],[8108.5,1041.5],[8107.5,1043],[8103.3,1040.2],[8098.5,1048],[8110.1,1055.3]]],
 fabric=[ID,'c/c/c/c/s/s/c/c/c/c/s/f/s',[11,.5],null,1930,'54546655566de'];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function useLlorente226({b,rings,f,floor,roof,storeys,style,cover,gradeA,gradeB}){
 return b.id===ID&&b.height===8&&b.levels===2&&b.usage==='residential'&&b.heightSource==='lidar'&&b.roofColor==='#a99c8a'&&same(rings,ring)&&same(f,fabric)&&
 Math.abs(floor-8.01)<.00001&&Math.abs(roof-16.01)<.00001&&storeys===2&&style===0&&cover.rim&&!cover.cuts&&cover.crest===null&&Math.abs(gradeA-8)<.00001&&Math.abs(gradeB-8)<.00001;
}
export function emitLlorente226({a,c,nx,nz,gradeA,gradeB,floor,roof,fine,emit}){
 const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;
 const grade=t=>gradeA+(gradeB-gradeA)*t,split=floor+4;
 const depth=fine?.105:.025;
 const F=[nx,0,nz],B=[-nx,0,-nz],U=[0,1,0],D=[0,-1,0],W=[-tx,0,-tz],E=[tx,0,tz];
 const P=([t,y,d=0])=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d];
 const colors={l0:'#e4e0d5',r0:'#d8ba9e',l1:'#d1ba98',r1:'#dcd0bb',lbase:'#b49a89',rbase:'#a59d90',stone:'#b7ab96',iron:'#363635',door:'#e0d9ca',wood:'#83644e',shutter:'#656969',light:'#b2aca1',dark:'#333938',tile:'#a55c44'};
 function panel(q,tone,surf=0,N=F){
  const pts=q.map(P),A=pts[0],B=pts[1],C=pts[2],u=B.map((v,i)=>v-A[i]),v=C.map((v,i)=>v-A[i]),n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],dot=n.reduce((s,v,i)=>s+v*N[i],0);
  if(Math.abs(dot)>1e-8)emit(dot>0?pts:pts.reverse(),tone,surf);
 }
 const flat=(l,r,b0,b1,t0,t1,d=0)=>[[l,b0,d],[r,b1,d],[r,t1,d],[l,t0,d]];
 const rect=(l,r,b,t,d,color,surf=0)=>{if(r-l>1e-6&&t-b>1e-6)panel(flat(l,r,b,b,t,t,d),color,surf);};
 const box=(l,r,b,t,d0,d1,color)=>{
  if(t-b<1e-6||r-l<1e-6||d1-d0<1e-6)return;
  panel(flat(l,r,b,b,t,t,d1),color,8,F);panel(flat(l,r,b,b,t,t,d0),color,8,B);
  panel([[l,b,d0],[l,b,d1],[l,t,d1],[l,t,d0]],color,8,W);
  panel([[r,b,d0],[r,b,d1],[r,t,d1],[r,t,d0]],color,8,E);
  panel([[l,t,d0],[r,t,d0],[r,t,d1],[l,t,d1]],color,8,U);panel([[l,b,d0],[r,b,d0],[r,b,d1],[l,b,d1]],color,8,D);
 };
 const bars=(l,r,b,h,count,d)=>{
  let w=.014/L;
  for(let i=0;i<count;i++){const T=l+(r-l)*(i+.5)/count;rect(T-w,T+w,b,h,d,colors.iron,8);}
  rect(l,r,b,b+.035,d+.006,colors.iron,8);rect(l,r,h-.035,h,d+.006,colors.iron,8);
 };
 const lower=[{l:.095,r:.188,type:'grille'},{l:.255,r:.355,type:'leaf'},{l:.408,r:.470,type:'grille'},
 {l:.516,r:.596,type:'leaf'},{l:.642,r:.711,type:'grille'},{l:.772,r:.865,type:'gatedoor'},{l:.901,r:.955,type:'grille'}].map(o=>({...o,b:o.type==='grille'?8.55:8.03,h:o.type==='grille'?10.83:11.0}));
 const upper=[{l:.125,r:.196,type:'guard'},{l:.245,r:.353,type:'balcony'},{l:.411,r:.478,type:'guard'},
 {l:.606,r:.674,type:'guard'},{l:.724,r:.83,type:'balcony'},{l:.882,r:.95,type:'guard'}].map(o=>({...o,b:o.type==='balcony'?split+.04:split+.63,h:roof-.9}));
 const paint=(l,r,b,t,level)=>{
  if(r-l<1e-7||t-b<1e-7)return;
  for(const [a,c,k]of [[0,.5,'l'],[.5,1,'r']]){
   const L=Math.max(a,l),R=Math.min(c,r);if(R-L<1e-7)continue;
   if(level===0){rect(L,R,b,Math.min(t,8.82),0,colors[k+'base'],3);rect(L,R,Math.max(b,8.82),t,0,colors[k+'0']);}
   else rect(L,R,b,t,0,colors[k+'1']);
  }
 };
 function opening(o,level){
  const {l,r,b,h,type}=o;
  panel([[l,b,0],[l,b,-depth],[l,h,-depth],[l,h,0]],colors.stone,0,E);panel([[r,b,0],[r,b,-depth],[r,h,-depth],[r,h,0]],colors.stone,0,W);
  panel([[l,h,0],[r,h,0],[r,h,-depth],[l,h,-depth]],colors.stone,0,D);panel([[l,b,0],[r,b,0],[r,b,-depth],[l,b,-depth]],colors.stone,0,U);
  if(level===0){
   rect(l,r,b,h,-depth,type==='leaf'?colors.door:type==='gatedoor'?colors.wood:colors.dark,8);
   if(type==='grille'||type==='gatedoor')bars(l+.007,r-.007,b+.04,h-.04,5,.008);
   if(type==='leaf'){for(let i=1;i<=2;i++){let T=l+(r-l)*i/3;rect(T-.005,T+.005,b+.18,h-.12,-depth+.006,colors.light,8)}}
  }else{
   rect(l,r,b,h,-depth,colors.shutter,8);
   if(fine)for(let y=b+.10;y<h-.07;y+=.18)rect(l+.004,r-.004,y,y+.012,-depth+.006,colors.dark,8);
   if(type==='guard')bars(l-.003,r+.003,b,b+.68,5,.035);
  }
 }
 function band(os,b,h,level){let t=0;for(const o of os){paint(t,o.l,b,h,level);paint(o.l,o.r,b,o.b,level);paint(o.l,o.r,o.h,h,level);opening(o,level);t=o.r;}paint(t,1,b,h,level);}
 band(lower,6.8,split,0);band(upper,split,roof,1);
 // Two central open projecting balconies, never solid parapet panels.
 for(const o of upper.filter(o=>o.type==='balcony')){
  const l=o.l-.021,r=o.r+.021,b=split+.035,t=b+.91;
  box(l,r,b-.14,b,-.005,.38,colors.stone);bars(l+.005,r-.005,b,t,10,.39);
  for(const T of [l,r]){box(T-.002,T+.002,b,t,.17,.19,colors.iron);box(T-.002,T+.002,t-.036,t,.01,.40,colors.iron);}
 }
 // Shallow tiled-looking rain canopy at the narrow right-side door, modest
 // schematic open projecting cover, not an actual measured tiled assembly.
 const L0=.505,R0=.607;panel([[L0,11.44,0],[R0,11.44,0],[R0,11.23,.42],[L0,11.23,.42]],colors.tile,5,U);
 panel([[L0,11.40,0],[R0,11.40,0],[R0,11.19,.42],[L0,11.19,.42]],colors.tile,5,D);
 panel([[L0,11.19,.42],[R0,11.19,.42],[R0,11.23,.42],[L0,11.23,.42]],colors.tile,0,F);
 return 13;
}
