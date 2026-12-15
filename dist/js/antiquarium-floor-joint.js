// One transverse joint is visible near the low display blocks in the 2021
// photograph. This is a material mark, not a raised threshold, and the
// unphotographed continuation beyond the aisle is deliberately omitted.
export function appendAntiquariumFloorJoint(batch,key,point,length,depth){
 const u=length*.74,w=.016;
 const at=(along,f)=>point([along,.0025,depth(along)*f]);
 for(const [a,b,tint] of [[.265,.315,1.00],[.315,.706,1.46],[.706,.750,1.08]]){
  const A=at(u-w/2,a), B=at(u-w/2,b),C=at(u+w/2,b),D=at(u+w/2,a);
  batch.raw(key,[...A,...B,...C,...A,...C,...D],tint);
 }
}
