// Observed strip between the two walls on the ICV orthophoto and
// 2023 CNIG MDS50cm. Levels are robust local readings from the visible
// strip, not a retaining-wall survey or the altitude of individual steps.
const STATIONS=[
 [-0.28211492,39.67656471,164.77,0.68],
 [-0.28208578,39.67657033,165.40,0.48],
 [-0.28205732,39.67657985,166.11,0.41],
 [-0.28204811,39.67658269,166.27,0.45],
 [-0.28203902,39.67658554,166.21,0.55],
 [-0.28202982,39.67658839,166.00,0.63],
 [-0.28202062,39.67659115,165.75,0.71],
 [-0.28201153,39.67659400,165.55,0.84],
 [-0.28200232,39.67659684,165.34,0.84],
 [-0.28198087,39.67659679,164.96,0.79]
];
const smooth=u=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;

export function createCiudadelaNeck(project){
 const points=STATIONS.map(([lon,lat,y,w])=>({...project(lon,lat),y,w}));
 let length=0;
 const edges=points.slice(1).map((b,i)=>{
  const a=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),from=length;
  length+=l;return {a,b,dx,dz,l,from};
 });
 const bounds={minX:Math.min(...points.map(p=>p.x))-1.4,maxX:Math.max(...points.map(p=>p.x))+1.4,
   minZ:Math.min(...points.map(p=>p.z))-1.4,maxZ:Math.max(...points.map(p=>p.z))+1.4};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  let best=null,dd=Infinity;
  for(const s of edges){
   if(s.l<.0001)continue;
   const t=Math.max(0,Math.min(1,((x-s.a.x)*s.dx+(z-s.a.z)*s.dz)/(s.l*s.l)));
   const j=(x-mix(s.a.x,s.b.x,t))**2+(z-mix(s.a.z,s.b.z,t))**2;
   if(j<dd){best={s,t};dd=j;}
  }
  if(!best)return raw;
  const {s,t}=best,station=s.from+t*s.l,w=mix(s.a.w,s.b.w,t),distance=Math.sqrt(dd);
  const end=smooth(station/2.5)*smooth((length-station)/1.8);
  const weight=end*(1-smooth((distance-w*.83)/.52));
  if(!weight)return raw;
  return mix(raw,mix(s.a.y,s.b.y,t)-.10,weight);
 }
 return {bounds,grade};
}

export function ciudadelaNeckDetail(project){
 const {bounds:b}=createCiudadelaNeck(project);
 return {minX:b.minX-5,maxX:b.maxX+5,minZ:b.minZ-5,maxZ:b.maxZ+5,step:.36};
}
