// Modern grates visible in Van Everdingen (2020) and photos 535 and 543
// (Recorriendo Europa, published 2026). Local positions are photo estimates.
// These are surface details, not the Roman drain or a buried network plan.
export const THEATRE_ORCHESTRA_GRATES=Object.freeze({
 parallel:Object.freeze({left:-10.04,right:10.04,z:-1.04,width:.29}),
 radial:Object.freeze({x:-4.24,near:-.895,far:6.67,width:.31}),
 floorY:.08,estimated:true
});
export function appendTheatreOrchestraGrates(b,K){
 const {parallel:p,radial:r,floorY:y}=THEATRE_ORCHESTRA_GRATES;
 const frame=K('orchestra','contemporary','metal'), dark=[],bright=[];
 const quad=(out,x0,z0,x1,z1,y)=>out.push(x0,y,z0,x0,y,z1,x1,y,z1,x0,y,z0,x1,y,z1,x1,y,z0);
 const edge=.016,pitch=.073,strip=.019,top=y+.0075;
 function panel(a,b,c,d,fromX){
  quad(dark,a,b,c,d,y+.0035);
  const out=(u,v,U,V)=>fromX?quad(bright,u,v,U,V,top):quad(bright,v,u,V,U,top);
  const [u,v,U,V]=fromX?[a,b,c,d]:[b,a,d,c];
  out(u,v,U,v+edge);out(u,V-edge,U,V);
  const mid=(v+V)/2;
  out(u,mid-edge*.4,U,mid+edge*.4);
  for(let n=u+.025;n<U-.012;n+=pitch)out(n,v+edge,Math.min(U,n+strip),V-edge);
 }
 panel(p.left,p.z-p.width/2,p.right,p.z+p.width/2,true);
 panel(r.x-r.width/2,r.near,r.x+r.width/2,r.far,false);
 b.raw(frame,dark,.54);b.raw(frame,bright,1.58);
 return THEATRE_ORCHESTRA_GRATES;
}
