// Arenal 126, exact RC8241414 P1 e5 only; two dated views and cadastral photo.
// Two upper shutters / two barred lower windows / closed right entry. 
// Interpreted relative dimensions; no surveyed levels or current/roof claim.
// Keep roof/rim and all other faces, no accessible interior.
const ID='cat-8241414YJ3984A_part1-0',ring=[[[8136.4,1029.7],[8136.5,1029.6],[8134.3,1028.3],[8133.6,1029.6],[8129,1026.8],[8127.4,1029.4],[8134.3,1033.5]]],
 fabric=[ID,'s/s/s/s/s/f/s',[5,.5],null,2006,'6eee636'];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function useArenal126({b,rings,f,floor,roof,storeys,style,cover,gradeA,gradeB}){
 return b.id===ID&&b.height===9&&b.levels===2&&b.usage==='residential'&&b.heightSource==='lidar'&&b.roofColor==='#b0a496'&&same(rings,ring)&&same(f,fabric)&&
 Math.abs(floor-8)<.00001&&Math.abs(roof-17)<.00001&&storeys===3&&style===1&&cover.rim&&!cover.cuts&&cover.crest===null&&Math.abs(gradeA-8)<.00001&&Math.abs(gradeB-8)<.00001;
}
export function emitArenal126({a,c,nx,nz,gradeA,gradeB,floor,roof,fine,emit}){
 const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;
 const grade=t=>gradeA+(gradeB-gradeA)*t,split=floor+3.25;
 const depth=fine?.105:.025;
 const F=[nx,0,nz],B=[-nx,0,-nz],U=[0,1,0],D=[0,-1,0],W=[-tx,0,-tz],E=[tx,0,tz];
 const P=([t,y,d=0])=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d];
 const colors={brick:'#ba947d',belt:'#b58b73',trim:'#ded7c9',base:'#c8c0af',stone:'#bdb5a8',iron:'#ecebe5',door:'#a69a88',shutter:'#e5e3dd',dark:'#88877e'};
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
 
 const low=[{l:.095,r:.28,b:8.78,h:10.35,type:'grille'},{l:.36,r:.55,b:8.78,h:10.35,type:'grille'},{l:.67,r:.90,b:8.02,h:10.94,type:'gate'}];
 const high=[{l:.115,r:.32,b:12.06,h:13.65,type:'shutter'},{l:.52,r:.77,b:12.06,h:13.65,type:'shutter'}];
 function paint(l,r,b,t){
  rect(l,r,b,Math.min(t,8.73),0,colors.base,3);
  rect(l,r,Math.max(b,8.73),Math.min(t,10.99),0,colors.brick,1);
  rect(l,r,Math.max(b,10.99),Math.min(t,11.20),0,colors.belt,1);
  rect(l,r,Math.max(b,11.20),Math.min(t,11.25),0,colors.trim,8);
  rect(l,r,Math.max(b,11.25),t,0,colors.brick,1);
 }
 function opening(o){
  const {l,r,b,h,type}=o;
  panel([[l,b,0],[l,b,-depth],[l,h,-depth],[l,h,0]],colors.stone,1,E);
  panel([[r,b,0],[r,b,-depth],[r,h,-depth],[r,h,0]],colors.stone,1,W);
  panel([[l,h,0],[r,h,0],[r,h,-depth],[l,h,-depth]],colors.stone,1,D);
  panel([[l,b,0],[r,b,0],[r,b,-depth],[l,b,-depth]],colors.stone,1,U);
  rect(l,r,b,h,-depth,type==='gate'?colors.door:colors.shutter,8);
  if(type==='gate'){
   bars(l+.008,r-.008,b+.05,h-.1,fine?9:6,.008);
   rect(l+.005,r-.005,b+.45,b+.49,.014,colors.iron,8);
   rect(l+.005,r-.005,h-.4,h-.36,.014,colors.iron,8);
  }else if(type==='grille'){
   bars(l+.007,r-.007,b+.035,h-.035,fine?9:6,.008);
   rect(l+.006,r-.006,b+(h-b)*.42,b+(h-b)*.42+.028,.014,colors.iron,8);
  }else{
   if(fine)for(let y=b+.07;y<h-.06;y+=.095)rect(l+.004,r-.004,y,y+.009,-depth+.006,colors.dark,8);
   rect(l-.005,r+.005,b-.025,b+.02,.011,colors.trim,8);
  }
 }
 function band(os,b,h){let t=0;for(const o of os){paint(t,o.l,b,h);paint(o.l,o.r,b,o.b);paint(o.l,o.r,o.h,h);opening(o);t=o.r;}paint(t,1,b,h);}
 band(low,6.8,split);band(high,split,roof);
 // A shallow pale cornice is visible both dates; retain the stock upper rim
 // and do not invent the roof terrace rail, exact parapet height, or rear form.
 box(.05,.95,14.45,14.55,.006,.14,colors.trim);
 return 5;
}
