// The exposed low ground west of the transverse Dos de Mayo curtain.
// Orthophotos identify open ground. The two ICV class-2 campaigns constrain
// the sloping surface, not a retaining wall, tread, or additional footpath.
const anchors=[[-.282576055491,39.676562895004],[-.282564408331,39.676562622268],[-.282575702542,39.676571895155]];
const smooth=u=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t);};
export function createDosMayoInnerHollow(project){
 const [o,e,n]=anchors.map(a=>project(...a));
 const a=e.x-o.x,b=n.x-o.x,c=e.z-o.z,d=n.z-o.z,det=a*d-b*c;
 const box=[-9.35,5.1].flatMap(u=>[-5.15,5.20].map(v=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v})));
 const detail={minX:Math.min(...box.map(q=>q.x)),maxX:Math.max(...box.map(q=>q.x)),minZ:Math.min(...box.map(q=>q.z)),maxZ:Math.max(...box.map(q=>q.z))};
 function grade(x,z,y){
  if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ)return y;
  const dx=x-o.x,dz=z-o.z,u=(d*dx-b*dz)/det,v=(a*dz-c*dx)/det;
  const w=smooth((u+9.15)/3.45)*smooth((4.90-u)/2.10)*smooth((v+4.95)/2.60)*smooth((5-v)/2.60);
  const floor=160.44+.094*Math.max(-2.60,u)+.0165*v+.0475*Math.max(0,u+.90)**2;
  return y-w*Math.min(.86,Math.max(0,y-floor)*.86);
 }
 return {detail,grade,meshStep:.75,reuseGridVertices:false};
}
