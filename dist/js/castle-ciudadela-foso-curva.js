// East-facing curved revetment visible opposite the bastion. The band between
// ICV 2015 high and low returns constrains the trace; the end profiles and
// narrow cap are interpretive. The path and inaccessible interior stay as-is.
const stations=[[-0.28225066236, 39.67645348111, 167.48], [-0.28225724469, 39.67646696772, 167.54], [-0.28225858228, 39.67648042158, 167.51], [-0.28225745632, 39.67649426817, 167.45], [-0.28225133621, 39.67650763747, 167.43], [-0.28224155254, 39.67651929945, 167.43], [-0.28222664412, 39.67653084141, 167.36], [-0.28221624988, 39.67653726421, 167.3]];
// Correction in millimetres, from the two rendered profiles and their
// existing gravel edge. Each row is a quarter of an original face span.
// A downhill envelope was enforced in both profiles before interpolation.
// The 2015 ground returns are a check on direction, not a depth to copy.
const TOE_OFFSETS=[0,.24,.50,.75,1,1.25,1.50,1.80,2.10,2.4];
const TOE_TRIM=
 [[0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,35,85,76,52,40,33,23,0,0],
  [0,114,224,178,143,110,78,40,0,0],
  [0,188,261,200,162,125,88,44,0,0],
  [0,236,292,223,186,148,112,69,27,0],
  [0,249,285,203,168,132,101,63,28,0],
  [0,250,309,218,179,140,102,59,28,0],
  [0,250,325,235,196,157,125,84,41,0],
  [0,250,330,243,204,163,136,92,45,0],
  [0,250,345,267,214,161,134,91,46,0],
  [0,250,381,297,235,173,135,90,45,0],
  [0,250,398,323,261,202,163,111,44,0],
  [0,250,405,336,273,232,193,131,58,0],
  [0,250,418,332,272,233,195,131,62,0],
  [0,250,429,336,288,242,195,132,61,0],
  [0,250,467,374,316,257,193,118,59,0],
  [0,250,553,470,386,296,231,138,59,0],
  [0,250,602,514,433,354,274,167,61,0],
  [0,250,612,526,429,352,278,171,62,0],
  [0,244,598,527,411,317,245,158,62,0],
  [0,209,511,514,420,328,235,147,58,0],
  [0,133,326,341,321,299,209,119,41,0],
  [0,45,112,117,117,114,92,51,13,0],
  [0,9,22,23,23,21,15,8,3,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0],
  [0,0,0,0,0,0,0,0,0,0]];
const TOE_ROAD=[
 [-.28233094,39.67645158],[-.28224928,39.67642327],[-.28222954,39.67640659],
 [-.28222220,39.67640280],[-.28222464,39.67641549],[-.28222646,39.67642859],
 [-.28222248,39.67646453],[-.28221573,39.67649410],[-.28219168,39.67651876],
 [-.28215449,39.67654555],[-.28211492,39.67656471],
];
export function createFosoCurveToe(project){
 const pts=stations.map(([e,n])=>project(e,n)),road=TOE_ROAD.map(p=>project(...p));
 const segments=pts.slice(1).map((b,i)=>{
  const a=pts[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);return {a,dx,dz,l,i};
 });
 const edges=road.slice(1).map((b,i)=>{
  const a=road[i],dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;
  return {a,dx,dz,l};
 }).filter(s=>s.l>=1e-6);
 function roadDistance(x,z){
  let d=Infinity;
  for(const {a,dx,dz,l} of edges){
   const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l));
   const rx=x-a.x-t*dx,rz=z-a.z-t*dz,r2=rx*rx+rz*rz;
   // The blend is identically 0 below 1.10 m and 1 above 1.42 m.
   if(r2<1.10**2-1e-10)return 0;
   if(r2<=Math.min(d*d,1.42**2)+1e-10)d=Math.min(d,Math.hypot(rx,rz));
  }
  return d;
 }
 const M=2.53,corners=pts.flatMap(p=>[{x:p.x-.15,z:p.z-M},{x:p.x+M,z:p.z+M}]);
 const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
  minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 const mix=(a,b,t)=>a+(b-a)*t;
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  let best=null,dd=Infinity;
  for(const s of segments){
   if(s.l<.10)continue;
   const t=Math.max(0,Math.min(1,((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/(s.l*s.l)));
   const a=x-s.a.x-t*s.dx,b=z-s.a.z-t*s.dz,d=a*a+b*b;
   if(d<dd){dd=d;best={u:(s.i+t)*4,n:(-s.dz*a+s.dx*b)/s.l};}
  }
  if(!best||best.n<=0||best.n>=2.4)return raw;
  const {u,n}=best,i=Math.min(Math.floor(u),TOE_TRIM.length-2),t=u-i;
  const j=TOE_OFFSETS.findIndex(x=>x>n)-1;
  const v=(n-TOE_OFFSETS[j])/(TOE_OFFSETS[j+1]-TOE_OFFSETS[j]);
  const m=mix(mix(TOE_TRIM[i][j],TOE_TRIM[i][j+1],v),mix(TOE_TRIM[i+1][j],TOE_TRIM[i+1][j+1],v),t)*.001;
  const d=Math.max(0,Math.min(1,(roadDistance(x,z)-1.10)/.32));
  return raw-Math.min(m,Math.max(0,raw-164.45))*d*d*(3-2*d);
 }
 return {bounds,detail:bounds,corners,grade};
}

const V=(a,x,y,z)=>[a.x+x,y,a.z+z];
export function buildCiudadelaFosoCurve({batch,keyFor,project,heightAt,qa}){
 const line=stations.map(([e,n,top])=>({...project(e,n),top}));
 if(!line.every(p=>Number.isFinite(p.x+p.z+p.top)))return;
 const segments=line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z,h=Math.hypot(dx,dz);
  return h>.1?{nx:Math.abs(dz)/h,nz:dx*Math.sign(-dz||1)/h}:null;
 });
 if(segments.some(p=>!p))return;
 const side=(i)=>{
  let a=segments[Math.max(0,i-1)],b=segments[Math.min(segments.length-1,i)];
  const len=Math.hypot(a.nx+b.nx,a.nz+b.nz);return [(a.nx+b.nx)/len,(a.nz+b.nz)/len];
 };
 const sections=line.map((a,i)=>{
  const [nx,nz]=side(i), high=heightAt(a.x-.50*nx,a.z-.50*nz), low=heightAt(a.x+.58*nx,a.z+.58*nz);
  if(!Number.isFinite(high+low))return null;
  const tuck=(i===0||i===line.length-1);
  // Tail positions are constrained by ground, never projected into an open
  // gap or continued to an inferred corner. The visible front sits low.
  const top=tuck?Math.min(a.top,high+.19):a.top;
  // Keep only the central facing embedded below the newly exposed toe.
  const base=Math.min(low-.14,top-.12,tuck?Infinity:164.68);
  return {toe:V(a,nx*.23,base,nz*.23),lip:V(a,0,top,0),
   back:V(a,-.42*nx,top-.09,-.42*nz),bed:V(a,-.47*nx,Math.min(high-.24,base),-.47*nz),nx,nz};
 });
 if(sections.some(p=>!p))return;
 const key=(kind)=>keyFor('ciudadela','ciudadela-foso-frente-curvo','unknown',kind);
 const masonry=key('east-masonry'),cap=key('worn-ashlar');
 const add=(k,a,b,c,d,normal,tint)=>{
  const u=b.map((e,i)=>e-a[i]),v=c.map((e,i)=>e-a[i]);
  const w=(u[1]*v[2]-u[2]*v[1])*normal[0]+(u[2]*v[0]-u[0]*v[2])*normal[1]+(u[0]*v[1]-u[1]*v[0])*normal[2];
  return batch.raw(k,(w>=0?[a,b,c,a,c,d]:[a,c,b,a,d,c]).flat(),tint);
 };
 for(let i=1;i<sections.length;i++){
  const a=sections[i-1],b=sections[i],n=[a.nx+b.nx,0,a.nz+b.nz],shade=.97+.025*Math.cos(i*.8);
  add(masonry,a.toe,b.toe,b.lip,a.lip,n,shade);
  add(cap,a.lip,b.lip,b.back,a.back,[0,1,0],.99);
  add(masonry,b.bed,a.bed,a.back,b.back,n.map(x=>-x),.91);
 }
 for(const i of [0,sections.length-1]){
  const a=sections[i],normal=i===0?[0,0,1]:[0,0,-1];
  add(masonry,a.toe,a.lip,a.back,a.bed,normal,.94);
 }
 qa.ciudadelaFosoCurve={trace:stations.map(p=>p.slice()),toe:sections.map(p=>p.toe),lip:sections.map(p=>p.lip),nonNavigable:true,interpretive:true};
}
