// Exposed part of the north shoulder, outside the gravel approach.
// EPSG:25830 class 2 controls; leave the gravel, lower bank and masonry intact.
const anchors=[[-0.28228593585039846,39.67645475638858],[-0.28227428871165383,39.676454483624035],[-0.28228558286507915,39.67646375653736]];
function smooth(value){
 const t=Math.max(0,Math.min(1,value));
 return t*t*(3-2*t);
}
export function createFosoNorthShoulder(project){
 const [p,e,n]=anchors.map(a=>project(...a));
 const a=e.x-p.x,b=n.x-p.x,c=e.z-p.z,d=n.z-p.z,det=a*d-b*c;
 const loc=(u,v)=>({x:p.x+a*u+b*v,z:p.z+c*u+d*v});
 const box=[loc(-3.4,-1.7),loc(-3.4,2.1),loc(1.75,-1.7),loc(1.75,2.1)];
 const detail={minX:Math.min(...box.map(q=>q.x)),maxX:Math.max(...box.map(q=>q.x)),minZ:Math.min(...box.map(q=>q.z)),maxZ:Math.max(...box.map(q=>q.z))};
 function delta(x,z){
  const u=(d*(x-p.x)-b*(z-p.z))/det,v=(a*(z-p.z)-c*(x-p.x))/det;
  // v + .413 u runs parallel to the adjacent straight leg of the gravel.
  // Widen the blend into the exposed crest, never into the path.
  const shoulder=v+.413*u;
  const edge=smooth((shoulder+.30)/.39)*smooth((1.45-shoulder)/.84);
  const span=smooth((u+2.85)/2.12)*smooth((1.45-u)/1.32);
  return .34*edge*span;
 }
 return {detail,meshStep:.26,delta,grade:(x,z,y)=>y+delta(x,z)};
}
