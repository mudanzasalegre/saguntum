import {createFosoCurveToe} from './castle-ciudadela-foso-curva.js';
/** Bare-earth apron below the documented north wall-walk stair at Dos de Mayo.
 * Ref: CNIG 2023 MDT50cm, sheet 0668-6-8, CC BY 4.0. This is foundation terrain,
 * not a restitution of the upper landing, individual treads or a public route.
 */
const points=[[-.2825359,39.6767403],[-.282427259,39.676707743],[-.28256118,39.67668993]];
const offsets=[2.35,3.15,4.15,5.25,6.4];
const rows=[
 [-25,-6,-16,33,71,87,95,108],
 [44,80,77,93,103,108,110,116],
 [75,93,95,92,97,103,113,120],
 [69,78,82,84,89,102,110,120],
 [54,61,67,72,80,92,101,108]
];
const clamp=(a,b,x)=>Math.max(a,Math.min(b,x));
const smooth=x=>{const t=clamp(0,1,x);return t*t*(3-2*t);};
const mix=(a,b,t)=>a+(b-a)*t;
// Six independent 2015 ground returns on the exposed eastern side of the
// short cross wall: 163.99–164.51 m. The 2024/25 orthos still show open
// ground here. Keep this partial correction away from the crown and path.
export function createDitchFlank(project){
 const [p,f,g]=[[-.282340870539,39.676629456099],[-.282319796436,39.676671429153],[-.282286552866,39.676613171447]].map(c=>project(...c));
 const ax=(f.x-p.x)/5,az=(f.z-p.z)/5,nx=(g.x-p.x)/5,nz=(g.z-p.z)/5,d=ax*nz-az*nx;
 const corners=[[1.35,.90],[3.85,.90],[1.35,3.55],[3.85,3.55]]
  .map(([u,n])=>({x:p.x+ax*u+nx*n,z:p.z+az*u+nz*n}));
 function grade(x,z,raw){
  const dx=x-p.x,dz=z-p.z,u=(dx*nz-dz*nx)/d,n=(ax*dz-az*dx)/d;
  if(u<=1.35||u>=3.85||n<=.90||n>=3.55)return raw;
  const w=smooth((u-1.35)/.97)*smooth((3.85-u)/.86)*smooth((n-.90)/.68)*smooth((3.55-n)/.94);
  const target=164.10-.09*Math.max(0,n-1.8);
  return raw+w*Math.min(.58,Math.max(0,(target-raw)*.86));
 }
 const detail={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 return {corners,grade,detail};
}

export function createDosMayoApron(project,{includeFlank=true,includeFosoToe=true}={}){
 const [p,e,q]=points.map(c=>project(...c));
 const ax=(e.x-p.x)/10,az=(e.z-p.z)/10,nx=(q.x-p.x)/6,nz=(q.z-p.z)/6,d=ax*nz-az*nx;
 const world=(t,o)=>({x:p.x+t*ax+o*nx,z:p.z+t*az+o*nz});
 const flank=createDitchFlank(project),curve=createFosoCurveToe(project);
 const corners=[...(includeFlank?flank.corners:[]),...(includeFosoToe?curve.corners:[]),world(1.0,2.1),world(11.5,2.1),world(1.0,6.6),world(11.5,6.6)];
 const bounds={minX:Math.min(...corners.map(r=>r.x)),maxX:Math.max(...corners.map(r=>r.x)),
  minZ:Math.min(...corners.map(r=>r.z)),maxZ:Math.max(...corners.map(r=>r.z))};
 const detail={minX:bounds.minX-.8,maxX:bounds.maxX+.8,minZ:bounds.minZ-.8,maxZ:bounds.maxZ+.8,step:.36};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const dx=x-p.x,dz=z-p.z,t=(dx*nz-dz*nx)/d,o=(ax*dz-az*dx)/d;
  if(t<=1||t>=11.5||o<=2.1||o>=6.6)return includeFosoToe?curve.grade(x,z,includeFlank?flank.grade(x,z,raw):raw):(includeFlank?flank.grade(x,z,raw):raw);
  // Leave the masonry foot and the path at o≈8.45 m alone. The ends blend
  // with the existing plaza surface before reaching the transverse curtain.
  const blend=smooth((t-1)/2.0)*smooth((11.5-t)/2.5)*smooth((o-2.1)/.9)*smooth((6.6-o)/1.9);
  const u=clamp(0,7,(t-1)/1.5),i=Math.min(6,Math.floor(u));
  const k=offsets.findIndex(v=>v>=o),j=k<0?3:Math.max(0,k-1);
  const v=clamp(0,1,(o-offsets[j])/(offsets[j+1]-offsets[j]));
  const sample=r=>mix(r[i],r[i+1],u-i);
  const ref=162+.01*mix(sample(rows[j]),sample(rows[j+1]),v);
  return raw+Math.min(2.45,Math.max(0,ref-raw))*blend;
 }
 return {bounds,detail,grade};
}
