// A single Cadastral roof beside the Asucach de la Palmera. The profile is
// estimated from 2015 ICV returns, traced in the 2024 and 2025 orthophotos.
// Orthometric ridge elevation is a historical reference, not a current survey.
export const PALMERA_PART='cat-3459227YJ3935G_part2-0';
const center=[3327.78,-745.63], angle=Math.PI/18;
const normal=[Math.cos(angle),Math.sin(angle)], offset=.92;
const ridgePoint=center.map((v,i)=>v+normal[i]*offset);
const ridgeEnd=[ridgePoint[0]-normal[1]*8,ridgePoint[1]+normal[0]*8];
const identity=(x,z)=>({x,z});
export function palmeraRoof(id,x,z,groundHigh,projectUtm=identity){
 if(id!==PALMERA_PART||!Number.isFinite(groundHigh)||groundHigh>65)return null;
 const c=projectUtm(...center);
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x-c.x,z-c.z)>.85)return null;
 const a=projectUtm(...ridgePoint), b=projectUtm(...ridgeEnd);
 const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 if(!Number.isFinite(length)||length<7||length>9)return null;
 const nx=dz/length,nz=-dx/length;
 return {peak:68.4,profile:[nx,nz,(a.x-x)*nx+(a.z-z)*nz,.327]};
}

export const PALMERA_TERRACE='cat-3459227YJ3935G_part1-0';
// Current orthophotos delimit a raised line between the dominant west terrace
// and the east-facing single slope; heights below are fits to the 2015 cloud.
// Calibrate the local (u,v) coordinates on each of the renderers, not by using
// a hard-coded offset in pixels or extending a generic house-height rule.
export function palmeraTerrace(id,x,z,groundHigh,projectUtm=identity){
 if(id!==PALMERA_TERRACE||!Number.isFinite(groundHigh)||groundHigh>60)return null;
 const c=projectUtm(3334.88,-746.41);
 if(!Number.isFinite(x)||!Number.isFinite(z)||Math.hypot(x-c.x,z-c.z)>.85)return null;
 const origin=projectUtm(...center),xRef=projectUtm(center[0]+8,center[1]),zRef=projectUtm(center[0],center[1]+8);
 const a=(xRef.x-origin.x)/8,b=(zRef.x-origin.x)/8,cx=(xRef.z-origin.z)/8,d=(zRef.z-origin.z)/8,det=a*d-b*cx;
 if(!Number.isFinite(det)||Math.abs(det)<.9||Math.abs(det)>1.1)return null;
 const coords=([px,pz])=>{
  const dx=px-origin.x,dz=pz-origin.z,ex=(dx*d-dz*b)/det,sz=(dz*a-dx*cx)/det;
  return [normal[0]*ex+normal[1]*sz,normal[1]*ex-normal[0]*sz];
 };
 return {peak:65.20,west:()=>63.8,east:p=>{
  const [u,v]=coords(p);return 64.605-.374*(u-12)+.077*(v-2);
 },crest:p=>{const [u,v]=coords(p);return u-10-.21*v;}};
}

// A discontinuous section needs two vertices at each cut with identical plan
// coordinates but distinct heights. Split existing roof triangles, including
// their holes, and insert a vertical face along each traversed segment.
export function emitPalmeraTerrace(triangles,section,face){
 const epsilon=1e-8;
 const interp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const same=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<epsilon;
 for(const tri of triangles){
  const levels=tri.map(section.crest),hasEast=levels.some(d=>d>epsilon),hasWest=levels.some(d=>d<-epsilon);
  if(!hasWest||!hasEast){const side=hasEast?'east':'west';face(tri,tri.map(section[side]),side);continue;}
  const east=[],west=[],cut=[];
  for(let i=0;i<tri.length;i++){
   const j=(i+1)%tri.length,a=tri[i],b=tri[j],ua=levels[i],ub=levels[j];
   if(ua>=-epsilon)east.push(a);
   if(ua<=epsilon)west.push(a);
   if(Math.abs(ua)<=epsilon)cut.push(a);
   if(ua>epsilon&&ub<-epsilon||ua<-epsilon&&ub>epsilon){
    const p=interp(a,b,ua/(ua-ub));east.push(p);west.push(p);cut.push(p);
   }
  }
  if(west.length>=3)face(west,west.map(section.west),'west');
  if(east.length>=3)face(east,east.map(section.east),'east');
  if(cut.length===2&&!same(...cut)){
   // The visible face is towards the lower terrace. Preserve triangle winding
   // on both roof faces separately; the vertical face uses the west normal.
   let [a,b]=cut;
   const w=west.find(p=>section.crest(p)<-epsilon);
   const cross=(b[0]-a[0])*(w[1]-a[1])-(b[1]-a[1])*(w[0]-a[0]);
   if(cross>0)[a,b]=[b,a];
   face([a,b,b,a],[section.west(a),section.west(b),section.east(b),section.east(a)],'step');
  }
 }
}
