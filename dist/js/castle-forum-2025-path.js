import {appendForumFragments} from './castle-forum-fragments.js';
import {appendForumFurniture} from './castle-forum-furniture.js';
// Plaza de Armas – distinguish the recent path from the surviving foundations.
// Centre of the visible ribbon traced on ICV Valencia 2025 RGB (native 0.15 m).
// SEGIPSA photo 6 confirms gravel and a narrow, raised edge, but not dimensions.
// Coordinates and heights are a model interpretation, not a survey of the works.
const roadId='82897967', component='foro-recorrido-2025';
const bbox=[-.27760,39.67542,-.27570,39.67657],imageSize=[1350,1060];
const marks=[
 [621,924,2.05],[634,899,2.43],[650,867,2.55],[683,742,2.75],
 [708,670,2.82],[853,636,2.98],[840,533,2.60],[827,429,2.54],
 [868,415,2.74],[909,388,3.10],[923,345,3.38],[940,329,2.40]
];
const start=[-.2767255,39.6755683],end=[-.2762767,39.6762128];
const span=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t});
const lonlat=(x,y)=>[bbox[0]+x/imageSize[0]*(bbox[2]-bbox[0]),bbox[3]-y/imageSize[1]*(bbox[3]-bbox[1])];
const normal=(a,b)=>{const m=span(a,b);return {x:(a.z-b.z)/m,z:(b.x-a.x)/m};};
const face=(out,a,b,c,d)=>out.push(...a,...b,...c,...a,...c,...d);

export function installForum2025Path({road,project,heightAt,conformingPolygon,batch,keyFor,qa,stats}){
 if(road.id!==roadId)return Infinity;
 const trace=road.coordinates.map(p=>project(...p));
 const startPoint=project(...start),endPoint=project(...end);
 const first=trace.findIndex(p=>span(p,startPoint)<1);
 if(first<0||first===trace.length-1||span(trace.at(-1),endPoint)>1)return Infinity;
 const pts=marks.map(([x,y,widthM])=>({...project(...lonlat(x,y)),widthM}));
 Object.assign(pts[0],trace[first]);Object.assign(pts[pts.length-1],trace.at(-1));
 const theNormals=pts.slice(1).map((b,i)=>normal(pts[i],b));
 function edge(sign,margin=0){
  return pts.map((p,i)=>{
   const a=theNormals[Math.max(0,i-1)],b=theNormals[Math.min(i,theNormals.length-1)];
   const length=Math.hypot(a.x+b.x,a.z+b.z),nx=(a.x+b.x)/length,nz=(a.z+b.z)/length;
   const d=sign*(p.widthM/2+margin)/Math.max(.66,nx*b.x+nz*b.z);
   return {x:p.x+d*nx,z:p.z+d*nz};
  });
 }
 // At joins the absent virtual rail does not create an invented closure.
 const west=edge(1),east=edge(-1),borderRaise=.042,top=.191,borderWidth=.065;
 // Keep each draped strip short. Subdividing a single winding polygon forces
 // dense, skinny triangles at distant corners and is slower on mobile GPUs.
 const floor={regionId:'armas',component,period:'modern',kind:'forum-gravel',offset:top,cell:.82};
 // A narrow artificial spike in the model's Armas/Almenara terrain blend
 // splits one cell of the digital walking surface. Patch the near-gate strip,
 // not the archaeology or the source DEM, and do not lower it into the base.
 const join=project(...lonlat(887.04,402.46)),radius=2.65,samples=[];
 for(let dx=-2.24;dx<=2.25;dx+=.16)for(let dz=-2.24;dz<=2.25;dz+=.16){
  const q={x:join.x+dx,z:join.z+dz};
  if(span(q,join)>2.25)continue;
  const a=pts[8],b=pts[9],vx=b.x-a.x,vz=b.z-a.z;
  const t=Math.max(0,Math.min(1,((q.x-a.x)*vx+(q.z-a.z)*vz)/(vx*vx+vz*vz)));
  if(span(q,mix(a,b,t))>1.36)continue;
  samples.push({...q,y:heightAt(q.x,q.z)});
 }
 function baseAt(q){
  const y=heightAt(q.x,q.z),dist=span(q,join);
  if(dist>=radius)return y;
  const t=Math.max(0,Math.min(1,(radius-dist)/(radius-1.10)));
  const feather=t*t*(3-2*t);
  let y1=y;
  for(const sample of samples)y1=Math.max(y1,sample.y-.37*span(q,sample));
  return y+Math.min(.46,y1-y)*feather;
 }
 let gradedFaces=0,maxLocalFillM=0;
 const filled=[];
 function localStrip(quad,paving){
  const [a,b,c,d]=quad,n=Math.max(2,Math.ceil(Math.max(span(a,b),span(d,c))/.19)),m=16;
  const grid=Array.from({length:n+1},(_,i)=>{
   const west=mix(a,b,i/n),east=mix(d,c,i/n);
   return Array.from({length:m+1},(_,j)=>{
    const q=mix(west,east,j/m),ground=heightAt(q.x,q.z),base=baseAt(q);
    maxLocalFillM=Math.max(maxLocalFillM,base-ground);
    return [q.x,base+top,q.z];
   });
  });
  const out=[];
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=grid[i][j],b=grid[i+1][j],c=grid[i+1][j+1],d=grid[i][j+1];
   const sign=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
   if(sign>0)face(out,a,d,c,b);else face(out,a,b,c,d);
   gradedFaces+=2;
  }
  batch.raw(keyFor('armas',paving.component,'modern',paving.kind),out,.97);
 }

 for(let i=1;i<pts.length;i++){
  const n=Math.max(1,Math.ceil(span(pts[i-1],pts[i])/1.33));
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n;
   const q=[mix(west[i-1],west[i],a),mix(west[i-1],west[i],b),mix(east[i-1],east[i],b),mix(east[i-1],east[i],a)];
   const mid=mix(mix(q[0],q[1],.5),mix(q[2],q[3],.5),.5);
   // The final approach has a directly observed pale landing. Preserve the
   // same walkable mesh and local grade across the seam with the gravel.
   const paving=i>=10?{...floor,component:'almenara-antepuerta-clara',kind:'worn-ashlar'}:floor;
   if(span(mid,join)<radius+2.2)localStrip(q,paving);else conformingPolygon(q,paving);
  }
 }
 const rails=[];
 for(const sign of[-1,1]){
  const outer=edge(sign,borderWidth),inner=sign===1?west:east;
  for(let i=0;i<inner.length-1;i++){
   const L=span(inner[i],inner[i+1]),n=Math.max(1,Math.ceil(L/.62));
   for(let j=0;j<n;j++){
    // The visually identified strip begins inside the crossing and stops
    // short of the gate threshold; do not extend the metal into the vault.
    if(i===0&&j<n*.6||i>=9)continue;
    const a=mix(inner[i],inner[i+1],j/n),b=mix(inner[i],inner[i+1],(j+1)/n),c=mix(outer[i],outer[i+1],(j+1)/n),d=mix(outer[i],outer[i+1],j/n);
    const pt=(q,h)=>[q.x,baseAt(q)+h,q.z],h=top+borderRaise,l=.098;
    const support=q=>[q.x,heightAt(q.x,q.z)+l,q.z];
    if(Math.max(baseAt(c)-heightAt(c.x,c.z),baseAt(d)-heightAt(d.x,d.z))>.004){
     const toes=[support(d),pt(d,l),pt(c,l),support(c)];
     face(filled,...(sign===1?toes:toes.reverse()));
    }
    const A=pt(a,h),B=pt(b,h),C=pt(c,h),D=pt(d,h);
    const cap=[A,B,C,D],winding=(B[0]-A[0])*(C[2]-A[2])-(B[2]-A[2])*(C[0]-A[0]);
    face(rails,...(winding>0?cap.reverse():cap));
    const inward=[pt(a,l),pt(b,l),B,A],outward=[pt(d,l),D,C,pt(c,l)];
    face(rails,...(sign===1?inward:inward.reverse()));
    face(rails,...(sign===1?outward:outward.reverse()));
   }
  }
 }
 batch.raw(keyFor('armas','foro-recorrido-bordes','modern','shelter-grey'),rails,.95);
 if(filled.length)batch.raw(keyFor('armas','foro-recorrido-junta','modern','forum-gravel'),filled,.90);
 let length=0;
 for(let i=1;i<pts.length;i++){
  const a=pts[i-1],b=pts[i],L=span(a,b),n=Math.max(1,Math.ceil(L/1.1));length+=L;
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,p=mix(a,b,t),width=a.widthM+(b.widthM-a.widthM)*t;
   qa.routes.push({roadId,x:p.x,z:p.z,height:baseAt(p)+top,width,registration:'ICV-2025-traced'});
   stats.routeSegments++;
  }
 }
 stats.routeLengthM+=length;
 appendForumFurniture({point:(x,y)=>project(...lonlat(x,y)),batch,keyFor,heightAt,qa,forumGrade:baseAt});
 appendForumFragments({point:(x,y)=>project(...lonlat(x,y)),batch,keyFor,heightAt,qa,conformingPolygon});
 qa.features.push({id:component,length,controlPoints:pts.length,cutFromSegment:first,localJoin:{gradedFaces,maxLocalFillM,interpolatedInModel:true},publicRouteCertified:false,asBuiltSources:['icv-valencia-rgb-2025','segipsa-sagunt-2025','sagunt-plenary-2025-11-06']});
 return first;
}
