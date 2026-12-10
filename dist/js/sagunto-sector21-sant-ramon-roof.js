// B4: detached rear roof near Travessa de Sant Ramon. The four ICV 2015
// single returns at least 0.50 m inside the cadastral ring support one plane.
// Recent aerial imagery verifies the body, not the current surveyed elevation.
export const SANT_RAMON_REAR_PART='cat-3258719YJ3935G_part2-0';
const footprint=[[3189.67836,-619.44988],[3186.88253,-620.19843],
 [3187.57121,-623.25260],[3190.28714,-622.59052]];
const identity=(x,z)=>({x,z});
const plane=(x,z)=>70.48335-.07377*(x-3188.6)+.27353*(z+621.37);

export function santRamonRearRoof(id,rings,groundHigh,toUtm=identity){
 if(id!==SANT_RAMON_REAR_PART||!Number.isFinite(groundHigh)||rings.length!==1||rings[0].length!==4)return null;
 const points=rings[0].map(([x,z])=>toUtm(x,z));
 if(!points.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)))return null;
 const start=points.findIndex(p=>Math.hypot(p.x-footprint[0][0],p.z-footprint[0][1])<.13);
 if(start<0||![1,-1].some(direction=>footprint.every(([x,z],i)=>{
  const p=points[(start+direction*i+4)%4];
  return Math.hypot(p.x-x,p.z-z)<.13;
 })))return null;
 const heights=points.map(({x,z})=>plane(x,z));
 if(Math.min(...heights)-groundHigh<.5||Math.max(...heights)-groundHigh>17)return null;
 return {peak:Math.max(...heights),at:([x,z])=>{const p=toUtm(x,z);return plane(p.x,p.z);}};
}
