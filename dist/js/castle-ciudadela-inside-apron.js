// Support the continuous inside apron, not the outer slope or the crest.
// Orthophotos ICV 2025 and PNOA 2024 show the break at the end of the run.
// Ground returns ICV 2015: 165.41, 165.13 and 165.03 m medians in three bands.
// The thresholds are local model controls, not measured construction heights.
const anchors=[[-0.2820169556237748, 39.676639886868585], [-0.2820053084565302, 39.676639614076024], [-0.2820166026012281, 39.676648887015084]];
const knots=[[0,.18,165.40],[3.8,-.17,165.23],[7.2,-.69,165.12],[11.85,-1.36,165.00]];
const clamp=u=>Math.max(0,Math.min(1,u));
const smooth=u=>{const t=clamp(u);return t*t*(3-2*t);};
function section(u){
 const j=Math.max(1,knots.findIndex(q=>q[0]>=u)),[a,n,y]=knots[j-1],[b,w,z]=knots[j],t=clamp((u-a)/(b-a));
 return [n+t*(w-n),y+t*(z-y)];
}
export function createCiudadelaInsideApron(project){
 const [o,e,n]=anchors.map(a=>project(...a));
 const a=e.x-o.x,b=n.x-o.x,c=e.z-o.z,d=n.z-o.z,det=a*d-b*c;
 const corners=[0,11.85].flatMap(u=>[-3.40,.26].map(v=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v})));
 const detail={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const dx=x-o.x,dz=z-o.z,u=(d*dx-b*dz)/det,v=(a*dz-c*dx)/det;
  if(u<=0||u>=11.85)return y;
  const [edge,target]=section(u),q=edge-v;
  // Fade under the wall, never on its exterior side. Approach the existing
  // exposed floor across the inside strip, rather than forming an island.
  const w=smooth(u/1.82)*smooth((11.85-u)/1.62)*smooth((q+.01)/.36)*smooth((1.94-q)/1.14);
  return y+w*Math.min(.80,Math.max(0,target-y));
 }
 return {detail,grade};
}
