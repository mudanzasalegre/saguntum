// The two returns in the same ICV 2015 ground pulse put the lower
// and upper faces on opposite sides of this break. Represent only
// part of their separation; the airborne returns are not wall sections.
const anchors=[
 [-0.28231152451158953,39.676322482733276],
 [-0.282299877394806,39.676322209972064],
 [-0.2823111715312468,39.67633148288245],
];
const edge=[[-2.74,4.365],[-.285,1.16],[.345,.25],[.945,-.51],[3.38,-3.515]];
const smooth=n=>{const t=Math.max(0,Math.min(1,n));return t*t*(3-2*t);};
function center(u){
 if(u<=edge[0][0])return edge[0][1]-(u-edge[0][0])*1.3055;
 for(let i=1;i<edge.length;i++)if(u<=edge[i][0]){
  const [a,y]=edge[i-1],[b,z]=edge[i];return y+(z-y)*(u-a)/(b-a);
 }
 return edge[edge.length-1][1];
}
export function createCiudadelaOuterScarp(project){
 const [p,e,n]=anchors.map(a=>project(...a));
 const a=e.x-p.x,b=n.x-p.x,c=e.z-p.z,d=n.z-p.z,det=a*d-b*c;
 const border=[-3.85,3.05].flatMap(u=>[-2.60,2.60].map(f=>{
  const v=center(u)+f;return {x:p.x+a*u+b*v,z:p.z+c*u+d*v};
 }));
 const detail={minX:Math.min(...border.map(p=>p.x)),maxX:Math.max(...border.map(p=>p.x)),
  minZ:Math.min(...border.map(p=>p.z)),maxZ:Math.max(...border.map(p=>p.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const dx=x-p.x,dz=z-p.z,u=(d*dx-b*dz)/det,v=(a*dz-c*dx)/det-center(u);
  const take=smooth((u+3.8)/2.75)*smooth((3-u)/1.4);
  return y+take*(.76*smooth(v/.27)*smooth((2.55-v)/2.14)-.94*smooth(-v/.27)*smooth((2.55+v)/2.14));
 }
 return {detail,grade};
}
