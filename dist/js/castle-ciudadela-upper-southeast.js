// Supported ground above the south-eastern slope of Ciudadela.
// This is the exposed upper strip: not the recess, a wall or an access.
const anchors=[[-0.2813066139032984, 39.67618895191355], [-0.2812949668186635, 39.67618867905231], [-0.2813062607942044, 39.67619795205541]];
const smooth=u=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t);};
export function createCiudadelaUpperSoutheast(project){
 const [o,e,n]=anchors.map(a=>project(...a));
 const a=e.x-o.x,b=n.x-o.x,c=e.z-o.z,d=n.z-o.z,det=a*d-b*c;
 const corners=[-.95,1.35].flatMap(u=>[.35,4.69].map(v=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v})));
 const detail={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const dx=x-o.x,dz=z-o.z,u=(d*dx-b*dz)/det,v=(a*dz-c*dx)/det;
  if(u<=-.95||u>=1.35||v<=.35||v>=4.69)return y;
  const w=smooth((v-.35)/1.05)*smooth((4.69-v)/1.07)*smooth((u+.95)/.76)*smooth((1.35-u)/1.0);
  return y+w*Math.min(.43,Math.max(0,164.80-y));
 }
 return {detail,grade};
}
