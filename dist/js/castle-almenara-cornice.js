// Architectural trim on the surviving Almenara bastion, read from the
// Ricsol exterior photograph. It follows the existing mapped rim without
// moving the silhouette, masonry body, parapet, or circulation. Sections
// and projection are illustrative, not measured construction details.
export const ALMENARA_CORNICE=Object.freeze({
 profile:Object.freeze([[.643,-.267],[.761,-.267],[.798,-.218],[.798,-.065],[.767,-.024],[.644,-.024]].map(Object.freeze)),
 maxMitre:1.42, measured:false
});
export function appendAlmenaraCornice(runs,outline,raw){
 if(!runs.length||outline.length<3)return {segments:0,triangles:0,lengthM:0};
 const [lon,lat]=outline[0];
 const oro=outline.reduce((u,[x,y],i)=>{
  const [a,b]=outline[(i+1)%outline.length];return u+(x-lon)*(b-lat)-(a-lon)*(y-lat);
 },0);
 // Geographic north becomes negative local Z. The exterior perpendicular
 // therefore uses the unreflected sign of the geographic ring.
 const sign=Math.sign(oro);if(!sign)return {segments:0,triangles:0,lengthM:0};
 const seg=runs.map(({a,b,top})=>{
  const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  return {a,b,top,l,n:l>.02?[-dz*sign/l,dx*sign/l]:null};
 }).filter(x=>x.n);
 const same=(a,b)=>a&&b&&Math.hypot(a.x-b.x,a.z-b.z)<.015;
 const join=(a,b)=>{
  const x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z);
  if(l<1e-6)return a;
  const u=[x/l,z/l],scale=Math.min(ALMENARA_CORNICE.maxMitre,1/Math.max(.4,u[0]*a[0]+u[1]*a[1]));
  return u.map(v=>v*scale);
 };
 const P=ALMENARA_CORNICE.profile;
 const quad=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
 let triangles=0,lengthM=0;
 for(let i=0;i<seg.length;i++){
  const t=seg[i],p=seg[i-1],q=seg[i+1];
  const joinL=same(t.a,p?.b)&&Math.abs(t.top-p.top)<.021,joinR=same(t.b,q?.a)&&Math.abs(t.top-q.top)<.021;
  const n0=joinL?join(t.n,p.n):t.n,n1=joinR?join(t.n,q.n):t.n;
  const A=P.map(([r,y])=>[t.a.x+n0[0]*r,t.top+y,t.a.z+n0[1]*r]);
  const B=P.map(([r,y])=>[t.b.x+n1[0]*r,t.top+y,t.b.z+n1[1]*r]);
  const v=[],side=(a,b,c,d)=>sign>0?quad(v,a,b,c,d):quad(v,a,d,c,b);
  for(let k=0;k<P.length;k++){const next=(k+1)%P.length;side(A[k],B[k],B[next],A[next]);}
  for(let k=1;k<P.length-1;k++){
   if(!joinL){if(sign<0)v.push(...A[0],...A[k+1],...A[k]);else v.push(...A[0],...A[k],...A[k+1]);}
   if(!joinR){if(sign<0)v.push(...B[0],...B[k],...B[k+1]);else v.push(...B[0],...B[k+1],...B[k]);}
  }
  raw(v,.98);triangles+=v.length/9;lengthM+=t.l;
 }
 return {segments:seg.length,triangles,lengthM,measured:false};
}
