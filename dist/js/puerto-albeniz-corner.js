// Maestro Albéniz / Concepción Arenal corner — RC8241401 P2 e9 only.
// Dated 2017 and 2022 public views: one pale garage, broad brown ceramic
// horizontal bands, one shutter, one recessed upper field. No exact
// dimensions or access behind closures; no photo texture or personal data.
// Preserve roof, adjacent e8 and all neighbors.
const ID='cat-8241401YJ3984A_part2-0',ring=[[[8109.9,1012.3],[8107.9,1011],[8110.1,1007.4],[8112.1,1008.6],[8113.9,1005.5],[8112.8,1004.8],[8111.8,1004.2],[8110.7,1005.8],[8107.8,1004],[8101.8,1013.7],[8107.1,1017]]],
 fabric=[ID,'s/s/s/s/s/s/s/s/f/ccff/s',[8,.583],null,1975,'d364mmdk555'];
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
export function useAlbenizCorner({b,rings,f,floor,roof,storeys,style,cover,gradeA,gradeB}){
 return b.id===ID&&b.height===10.4&&b.levels===3&&b.usage==='residential'&&b.heightSource==='lidar'&&b.roofColor==='#ae8b80'&&same(rings,ring)&&same(f,fabric)&&
 Math.abs(floor-8)<.00001&&Math.abs(roof-18.4)<.00001&&storeys===3&&style===1&&cover.rim&&!cover.cuts&&cover.crest===null&&Math.abs(gradeA-8)<.00001&&Math.abs(gradeB-8)<.00001;
}
export function emitAlbenizCorner({a,c,nx,nz,gradeA,gradeB,floor,roof,fine,emit}){
 const dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),tx=dx/L,tz=dz/L;
 const grade=t=>gradeA+(gradeB-gradeA)*t,split=floor+3.26;
 const lowerSet=-.18,doorDepth=fine?.105:.025,shDepth=fine?.11:.025,upperDepth=fine?.29:.16;
 const F=[nx,0,nz],B=[-nx,0,-nz],U=[0,1,0],D=[0,-1,0],W=[-tx,0,-tz],E=[tx,0,tz];
 const P=([t,y,d=0])=>[a[0]+dx*t+nx*d,y,a[1]+dz*t+nz*d];
 const colors={ochre:'#c8c0b3',ceramic:'#955d4b',brick:'#d3ba89',lining:'#b7ad98',frame:'#e3dfd1',door:'#d9d7ca',seam:'#797b73',shutter:'#e4e0d5',dark:'#88674f',iron:'#67635d'};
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
 

// Note: the stock cadastral perimeter is treated as the visible upper face.
// The ground plane alone is set back slightly inside it. The two short
// returns close the joint to unchanged side walls without protruding.
 function lower(l,r,b,t){rect(l,r,b,t,lowerSet,colors.ochre,0);}
 const l=.31,r=.82,b=8.03,h=10.76;
 lower(0,l,6.8,split);lower(l,r,6.8,b);lower(l,r,h,split);lower(r,1,6.8,split);
 const inward=lowerSet-doorDepth;
 panel([[l,b,lowerSet],[l,b,inward],[l,h,inward],[l,h,lowerSet]],colors.lining,0,E);
 panel([[r,b,lowerSet],[r,b,inward],[r,h,inward],[r,h,lowerSet]],colors.lining,0,W);
 panel([[l,h,lowerSet],[r,h,lowerSet],[r,h,inward],[l,h,inward]],colors.lining,0,D);
 panel([[l,b,lowerSet],[r,b,lowerSet],[r,b,inward],[l,b,inward]],colors.lining,0,U);
 rect(l,r,b,h,inward,colors.door,8);
 for(let i=1,n=fine?20:10;i<n;i++){let u=l+(r-l)*i/n,w=.009/L;rect(u-w,u+w,b+.025,h-.025,inward+.003,colors.seam,8);}
 rect(l,r,b+(h-b)*.69,b+(h-b)*.69+.026,inward+.004,colors.seam,8);
 rect((l+r)/2-.005,(l+r)/2+.005,b+.02,h-.02,inward+.006,colors.seam,8);
 panel([[0,6.8,0],[0,6.8,lowerSet],[0,split,lowerSet],[0,split,0]],colors.ochre,0,W);
 panel([[1,6.8,0],[1,6.8,lowerSet],[1,split,lowerSet],[1,split,0]],colors.ochre,0,E);
 panel([[0,split,0],[1,split,0],[1,split,lowerSet],[0,split,lowerSet]],colors.lining,0,D);
 // Interpreted neutral glaze colour band, not the original photographed
 // hexagonal pattern; brick uses the existing legal masonry atlas.
 const band=(l,r,b,t)=>rect(l,r,b,t,0,colors.ceramic,8);
 const brick=(l,r,b,t)=>rect(l,r,b,t,0,colors.brick,1);
 band(0,1,split,12.38);
 const lo=.31,hi=.58,y0=12.38,y1=14.02;
 brick(0,lo,y0,y1);brick(hi,1,y0,y1);
 panel([[lo,y0],[lo,y0,-shDepth],[lo,y1,-shDepth],[lo,y1]],colors.frame,0,E);
 panel([[hi,y0],[hi,y0,-shDepth],[hi,y1,-shDepth],[hi,y1]],colors.frame,0,W);
 panel([[lo,y1],[hi,y1],[hi,y1,-shDepth],[lo,y1,-shDepth]],colors.frame,0,D);
 panel([[lo,y0],[hi,y0],[hi,y0,-shDepth],[lo,y0,-shDepth]],colors.frame,0,U);
 rect(lo,hi,y0,y1,-shDepth,colors.shutter,8);
 if(fine)for(let y=y0+.08;y<y1-.05;y+=.095)rect(lo+.004,hi-.004,y,y+.009,-shDepth+.005,colors.seam,8);
 band(0,1,y1,15.46);
 // Upper public recess observed from both dates. A shallow opaque warmed
 // backing and cream soffit express it, without a navigable interior.
 const u=.045,v=.615,yy0=15.46,yy1=17.12;
 brick(0,u,yy0,yy1);brick(v,1,yy0,yy1);
 panel([[u,yy0],[u,yy0,-upperDepth],[u,yy1,-upperDepth],[u,yy1]],colors.dark,0,E);
 panel([[v,yy0],[v,yy0,-upperDepth],[v,yy1,-upperDepth],[v,yy1]],colors.brick,1,W);
 panel([[u,yy1],[v,yy1],[v,yy1,-upperDepth],[u,yy1,-upperDepth]],colors.lining,0,D);
 panel([[u,yy0],[v,yy0],[v,yy0,-upperDepth],[u,yy0,-upperDepth]],colors.ceramic,8,U);
 rect(u,v,yy0,yy1,-upperDepth,colors.dark,8);
 band(0,1,yy1,roof-.14);brick(0,1,roof-.14,roof);
 return 3;
}
