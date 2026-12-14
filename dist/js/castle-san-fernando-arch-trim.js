// The Armas face shows finer brick joints than the original ornamental mesh.
// Subdivide the existing stepped chord; the masonry structure, opposite
// elevation, local depth and measured model opening are not replaced.
export function appendSanFernandoArmasArchTrim(prism,shape,front,shade){
 const blend=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 const [a,b,c,d]=shape;
 for(let i=0;i<3;i++){
  const lo=i/3+(i===0?0:.019),hi=(i+1)/3-(i===2?0:.019);
  prism([blend(a,b,lo),blend(a,b,hi),blend(d,c,hi),blend(d,c,lo)],
   front+.012,front+.06,'gate-brick',shade*(i===0?.97:i===1?1.014:1));
 }
}
export function appendSanFernandoArmasJambTrim(pier,left,right,front,lo,hi,shade){
 const mid=(lo+hi)*.5,gap=.0045;
 pier(left,right,front,front+.07,lo,mid-gap,'gate-brick',shade*.983);
 pier(left,right,front,front+.07,mid+gap,hi,'gate-brick',shade);
}
