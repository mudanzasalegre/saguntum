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

// Lower only the exaggerated terrain toe on the south side of the upper
// landing. The surveyed strip stops before the curtain and leaves the
// existing pedestrian axis and the architectural height sampler alone.
// CNIG 2023 MDT50cm and MDS50cm, sheet 0668-6-8, CC BY 4.0 scne.es.
// Source stations in EPSG:25830; values in centimetres above 164 m.
const TOE_CORNERS=[[-0.282016321, 39.6765669038], [-0.2818899493, 39.676563944], [-0.2820149618, 39.6766015544], [-0.2818885901, 39.6765985945]];
const TOE_GRID=[
 [240,222,202,200,191,167,144,120,97,89,82,79,77,76,75,75,81,77,71,70,70,70,69,67,66,65,65,66,67,67,68,68],
 [195,163,128,114,102,92,89,87,87,86,83,81,81,79,79,79,74,72,69,68,68,67,67,67,66,66,66,66,66,66,66,66],
 [171,151,136,124,113,104,98,95,93,90,86,83,82,82,82,82,74,72,69,68,67,66,66,66,66,65,65,65,65,66,66,67],
 [163,151,144,135,125,115,106,101,98,95,91,87,85,84,82,80,73,71,68,67,66,66,66,66,66,65,65,65,66,66,67,67],
 [167,156,150,144,136,123,114,107,103,100,95,91,87,84,79,75,73,70,68,66,65,65,66,66,66,65,65,66,66,67,67,68],
 [170,159,149,141,132,122,116,110,107,103,98,92,86,79,74,72,70,69,68,67,66,66,66,64,63,63,64,65,66,71,75,76],
 [169,158,148,139,129,120,113,107,102,97,92,85,79,75,73,71,70,69,69,68,67,67,66,65,64,64,65,67,77,79,81,84],
 [167,156,147,138,128,118,109,102,96,91,85,80,76,74,72,70,71,70,70,69,68,68,67,66,66,66,67,76,79,82,86,89],
 [166,157,148,138,128,119,110,101,91,82,77,75,74,74,73,72,71,70,70,69,68,68,68,68,68,69,75,80,82,83,82,85],
 [163,153,145,138,130,122,114,104,94,83,78,75,74,74,73,73,72,71,70,69,70,70,70,71,72,80,82,84,88,83,86,90],
 [156,148,142,137,131,124,116,107,97,86,80,76,75,75,74,74,73,72,72,72,72,73,73,74,75,84,86,87,84,85,89,93],
 [146,142,141,138,135,128,120,110,101,97,85,78,77,77,76,76,76,76,76,75,76,77,77,77,78,79,82,83,84,87,91,93],
];

// The narrow bowl north of the walking strip is the lower side of the
// ditch, not a dip in the path. Tie its open centre to ICV 2015 last
// returns; the ground is uncertain at the masonry faces and along the lip.
const DITCH_BOWL=[
 [-0.28210723904416,39.67661182320011],
 [-0.28205832095893,39.67661067750218],
 [-0.28210801566666,39.67659202287621]
];
function createDitchBowl(project){
 const [p,e,s]=DITCH_BOWL.map(q=>project(...q));
 const a=(e.x-p.x)/4.2,b=(s.x-p.x)/2.2,c=(e.z-p.z)/4.2,d=(s.z-p.z)/2.2,det=a*d-b*c;
 return (x,z,raw)=>{
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  if(u<=0||u>=4.2||v<=0||v>=2.2)return raw;
  const w=smooth(u/.86)*smooth((4.2-u)/1.10)*smooth(v/.66)*smooth((2.2-v)/.84);
  const target=159.81-.14*(u-2)+.44*(v-1.10);
  return raw-w*Math.min(.82,Math.max(0,(raw-target-.14)*.65));
 };
}

export function createCiudadelaNeck(project){
 const ditchBowl=createDitchBowl(project);
 const points=STATIONS.map(([lon,lat,y,w])=>({...project(lon,lat),y,w}));
 let length=0;
 const edges=points.slice(1).map((b,i)=>{
  const a=points[i],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),from=length;
  length+=l;return {a,b,dx,dz,l,from};
 });
 const neckBounds={minX:Math.min(...points.map(p=>p.x))-1.4,maxX:Math.max(...points.map(p=>p.x))+1.4,
   minZ:Math.min(...points.map(p=>p.z))-1.4,maxZ:Math.max(...points.map(p=>p.z))+1.4};
 function throatGrade(x,z,raw){
  if(x<=neckBounds.minX||x>=neckBounds.maxX||z<=neckBounds.minZ||z>=neckBounds.maxZ)return raw;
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
 const [sw,se,nw,ne]=TOE_CORNERS.map(p=>project(...p));
 const dx=se.x-sw.x,dz=se.z-sw.z,nx=nw.x-sw.x,nz=nw.z-sw.z,det=dx*nz-dz*nx;
 const bounds={minX:Math.min(neckBounds.minX,sw.x,se.x,nw.x,ne.x),maxX:Math.max(neckBounds.maxX,sw.x,se.x,nw.x,ne.x),
  minZ:Math.min(neckBounds.minZ,sw.z,se.z,nw.z,ne.z),maxZ:Math.max(neckBounds.maxZ,sw.z,se.z,nw.z,ne.z)};
 function grade(x,z,raw){
  const h=ditchBowl(x,z,throatGrade(x,z,raw));
  const a=x-sw.x,b=z-sw.z,u=(a*nz-b*nx)/det,v=(b*dx-a*dz)/det;
  if(u<=0||u>=1||v<=0||v>=1||!Number.isFinite(u+v))return h;
  const e=10.85*u,n=3.85*v;
  // At the west end the wall and the older grade are closer to the axis.
  // Stop short of the pavement along the whole collar.
  const west=smooth((e-.35)/1.8),east=smooth((10.85-e)/1.9);
  const south=smooth((n-.30)/.96);
  const inside=smooth((mix(2.40,2.85,smooth(e/3.5))-n)/.75);
  const i=Math.min(30,Math.floor(u*31)), j=Math.min(10,Math.floor(v*11));
  const du=u*31-i,dv=v*11-j;
  const ref=164+.01*mix(mix(TOE_GRID[j][i],TOE_GRID[j][i+1],du),mix(TOE_GRID[j+1][i],TOE_GRID[j+1][i+1],du),dv);
  return h-Math.min(1.40,Math.max(0,h-ref))*west*east*south*inside;
 }
 return {bounds,grade};
}

export function ciudadelaNeckDetail(project){
 const {bounds:b}=createCiudadelaNeck(project);
 return {minX:b.minX-5,maxX:b.maxX+5,minZ:b.minZ-5,maxZ:b.maxZ+5,step:.36};
}
