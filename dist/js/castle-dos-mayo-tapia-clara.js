// Keep the Dos de Mayo interior finish within the mapped run between the
// rocky turn and the Ciudadela crossing. Not the surveyed extent of the work.
const NORTH_PALE_RUN=Object.freeze([
 [-.2828545,39.6765865],[-.2827018,39.6765129],[-.2826439,39.6765044],
 [-.2825553,39.6764718],[-.2824521,39.6764655]
].map(Object.freeze));
export const PALER_DOS_MAYO_TAPIA='dos-mayo-tapia-clara';
const near=(a,b)=>a&&b&&Math.hypot((a[0]-b[0])*85650,(a[1]-b[1])*111050)<.32;
export function isDosMayoPaleFinish(a,b){
 return NORTH_PALE_RUN.slice(1).some((q,i)=>{
  const p=NORTH_PALE_RUN[i];
  return near(a,p)&&near(b,q)||near(a,q)&&near(b,p);
 });
}
const mix=(a,b)=>a.map((v,i)=>v+.53*(b[i]-v));
/** Split each existing triangle at the same relative height. Preserves its
 * plane, original corner positions, footprint, crown, and wall thickness. */
export function appendDosMayoPaleFace(batch,key,v,A,B,C,D,tint){
 const ac=mix(A,C),bc=mix(B,C),ad=mix(A,D);
 v.push(...A,...B,...bc,...A,...bc,...ac,...A,...ac,...ad);
 batch.raw(key,[...ac,...bc,...C,...ac,...C,...D,...ac,...D,...ad],tint);
}

// Upper blocks read in 2014/2026 ground views and in the broken shadow of
// the southern curtain in the ICV 2025 orthophoto. Only the early part of
// that crown is represented: no extrapolation onto the lower east return.
export const DOS_MAYO_MERLONS=Object.freeze([2.4,4.35,6.24,8.21,10.10,12.04,13.93,15.96,17.92,19.64,21.51,23.43,25.40,27.26]);
const CHAIN=Object.freeze([0,15.4447,20.5025,28.9240,37.8081]);
export function dosMayoCrownChain(a,b){
  const i=NORTH_PALE_RUN.findIndex((p,i)=>near(a,p)&&near(b,NORTH_PALE_RUN[i+1]));
  return i>=0&&i<3?[CHAIN[i],CHAIN[i+1]]:null;
}
export function appendDosMayoUpperBlocks(batch,key,chain,ta,tb,pa,pb,ha,hb,nx,nz,inward,thickness){
  const [offset,end]=chain,from=offset+(end-offset)*ta,to=offset+(end-offset)*tb;
  if(to-from<1e-8)return;
  const front=[-inward*nx,0,-inward*nz],forward=[nz,0,-nx],up=[0,1,0],neg=n=>n.map(x=>-x);
  const c=thickness/2-.37,half=.30,style=[.86,.89,.83,.88],buf=[];
  function pt(s,d,v){const t=(s-from)/(to-from),q=c+d;
    return [pa.x+(pb.x-pa.x)*t+front[0]*q,ha.top+(hb.top-ha.top)*t+v,pa.z+(pb.z-pa.z)*t+front[2]*q];}
  const quad=(p,a,b,c,d,n)=>{
    const u=b.map((e,i)=>e-a[i]),v=c.map((e,i)=>e-a[i]);
    if((u[1]*v[2]-u[2]*v[1])*n[0]+(u[2]*v[0]-u[0]*v[2])*n[1]+(u[0]*v[1]-u[1]*v[0])*n[2]>=0)p.push(...a,...b,...c,...a,...c,...d);
    else p.push(...d,...c,...b,...d,...b,...a);
  };
  DOS_MAYO_MERLONS.forEach((s,i)=>{
    const width=i%3===0?.97:.89,L=s-width/2,R=s+width/2,l=Math.max(L,from),r=Math.min(R,to);
    if(r-l<1e-7)return;
    const floor=-.058,top=style[i%style.length];
    const a=pt(l,half,floor),b=pt(r,half,floor),c=pt(r,half,top),d=pt(l,half,top);
    const e=pt(l,-half,floor),f=pt(r,-half,floor),g=pt(r,-half,top),h=pt(l,-half,top);
    quad(buf,a,b,c,d,front);quad(buf,f,e,h,g,neg(front));quad(buf,d,c,g,h,up);
    if(l===L)quad(buf,e,a,d,h,neg(forward));
    if(r===R)quad(buf,b,f,g,c,forward);
  });
  if(buf.length)batch.raw(key,buf,.98);
}
