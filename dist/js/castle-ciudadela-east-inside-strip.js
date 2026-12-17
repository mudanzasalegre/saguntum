// Different and lower inside strip east of the earlier step in the wall.
// This models terrain only. PNOA 2015/2021/2024 shows a break from the
// path and the perpendicular masonry at its end; it is not an extra wall.
const anchors=[[-0.2818514676668382, 39.676579077624766], [-0.2818398205114077, 39.67657880481595], [-0.28185111462357454, 39.676588077770106]];
const knots=[[0,.05,164.86],[2.5,-.17,164.88],[5.3,-.56,165.09],[7.2,-.92,165.26],[9.40,-1.16,165.38]];
const clamp=u=>Math.max(0,Math.min(1,u));
const smooth=u=>{const t=clamp(u);return t*t*(3-2*t);};
function section(u){
 const j=Math.max(1,knots.findIndex(q=>q[0]>=u)),[a,n,y]=knots[j-1],[b,w,z]=knots[j],t=clamp((u-a)/(b-a));
 return [n+t*(w-n),y+t*(z-y)];
}
export function createCiudadelaEastInsideStrip(project){
 const [o,e,n]=anchors.map(a=>project(...a));
 const a=e.x-o.x,b=n.x-o.x,c=e.z-o.z,d=n.z-o.z,det=a*d-b*c;
 const corners=[0,9.40].flatMap(u=>[-1.32,2.20].map(v=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v})));
 const detail={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const dx=x-o.x,dz=z-o.z,u=(d*dx-b*dz)/det,v=(a*dz-c*dx)/det;
  if(u<=0||u>=9.40)return y;
  const [line,target]=section(u),q=v-line;
  // Leave the road-facing edge and upper return untouched. The north
  // fade ends before the lowest visible portion of the wall face.
  const w=smooth(u/1.76)*smooth((9.40-u)/1.62)*smooth((q-.58)/1.04)*smooth((1.98-q)/.53);
  return y+w*Math.min(.67,Math.max(0,target-y));
 }
 return {detail,grade};
}
