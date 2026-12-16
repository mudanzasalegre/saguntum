// CNIG terrain-only grid, third coverage, tile 0668-6-8. Metres at
// longitudinal stations along the old cartographic axis; positive offset
// is towards the ruin. The exterior surface is distinct from the MDS.
const ends=[[-.2768012,39.6763042],[-.2769882,39.6762863]];
const v=[-9,-7,-5,-3,-1,0,1,2,3];
const z=[
 [0,117.81,116.51,115.90,115.86,115.79,115.85,115.99,116.61,117.30],
 [2,118.02,114.01,114.10,114.60,115.21,115.39,115.63,116.44,117.65],
 [4,114.54,113.33,113.68,114.34,115.02,115.25,115.49,116.43,117.59],
 [6,115.55,113.12,113.42,113.96,115.00,114.87,115.09,116.14,117.62],
 [8,113.74,113.41,113.03,113.50,113.81,113.92,114.05,115.60,117.22],
 [10,111.94,112.34,112.91,113.47,113.79,113.46,113.26,114.94,116.56],
 [12,111.66,112.21,112.80,112.63,113.05,112.81,112.82,114.27,115.89],
 [14,111.53,112.06,112.45,111.99,111.85,111.95,112.00,113.57,114.70],
 [16.17,111.39,111.84,111.93,111.58,111.54,111.50,111.54,111.83,112.24]
];
const clamp=t=>Math.max(0,Math.min(1,t));
const smooth=t=>(t=clamp(t),t*t*(3-2*t));
const lerp=(a,b,t)=>a+(b-a)*t;
export function createConejeraOuterSlope(project){
 const [a,b]=ends.map(p=>project(...p));
 const dx=b.x-a.x,dz=b.z-a.z,n=Math.hypot(dx,dz),ux=dx/n,uz=dz/n;
 const corners=[a,b].flatMap(p=>[-9,3.8].map(y=>({x:p.x+uz*y,z:p.z-ux*y})));
 const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 const detail={minX:bounds.minX-3,maxX:bounds.maxX+3,minZ:bounds.minZ-3,maxZ:bounds.maxZ+3,step:.63};
 const grade=(x,zz,raw)=>{
  if(x<=bounds.minX||x>=bounds.maxX||zz<=bounds.minZ||zz>=bounds.maxZ)return raw;
  const ex=x-a.x,ez=zz-a.z,s=(ex*ux+ez*uz)*16.17/n,q=ex*uz-ez*ux;
  if(s<=0||s>=16.17||q<=-9||q>=3.8)return raw;
  const i=Math.min(z.length-2,Math.floor(s/2));
  let j=0;while(j<v.length-2&&q>v[j+1])j++;
  const u=clamp((s-z[i][0])/(z[i+1][0]-z[i][0])),w=clamp((q-v[j])/(v[j+1]-v[j]));
  const target=lerp(lerp(z[i][j+1],z[i][j+2],w),lerp(z[i+1][j+1],z[i+1][j+2],w),u);
  // Cap only false excess. Fade out at the corners, lower hillside and
  // inside the thickness of the old wall, without opening the ruins.
  const blend=smooth(Math.min(s,16.17-s)/3.45)*smooth((q+9)/5)*smooth((3.8-q)/2.55);
  return Math.min(raw,target+.20+32*(1-blend));
 };
 return {bounds,detail,grade};
}