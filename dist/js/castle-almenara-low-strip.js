// Local relief of the roofless NW strip in Almenara. The green
// floor and the outer crenellated parapet sit on different levels.
const footprint=[[-.2760475,39.6766196],[-.27585375,39.67676918],[-.27589125,39.6767962],[-.27607875,39.67663697]];
const unit=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=unit(x),x*x*(3-2*x));
export function createAlmenaraLowStrip(project){
 const poly=footprint.map(p=>project(...p));
 const orientation=Math.sign(poly.reduce((v,p,i)=>{
  const q=poly[(i+1)%poly.length];return v+p.x*q.z-q.x*p.z;
 },0));
 const halfPlanes=poly.map((p,i)=>{
  const q=poly[(i+1)%poly.length],dx=q.x-p.x,dz=q.z-p.z,L=Math.hypot(dx,dz);
  return [p.x,p.z,-orientation*dz/L,orientation*dx/L];
 });
 const pad=.58;
 const bounds={minX:Math.min(...poly.map(p=>p.x))-pad,maxX:Math.max(...poly.map(p=>p.x))+pad,minZ:Math.min(...poly.map(p=>p.z))-pad,maxZ:Math.max(...poly.map(p=>p.z))+pad};
 const detail={minX:bounds.minX-.8,maxX:bounds.maxX+.8,minZ:bounds.minZ-.8,maxZ:bounds.maxZ+.8,step:.35};
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const inset=Math.min(...halfPlanes.map(([a,b,nx,nz])=>(x-a)*nx+(z-b)*nz));
  if(inset<=-.48)return raw;
  // Feather under the masonry along all four edges. Nothing changes in
  // the neighbouring courtyard, paths or the upper westward projection.
  const blend=smooth((inset+.48)/.54);
  return raw+Math.min(0,131.79-raw)*blend;
 }
 return {bounds,detail,grade};
}
