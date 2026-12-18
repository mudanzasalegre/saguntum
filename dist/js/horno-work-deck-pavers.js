// A small finish study in the exposed pavilion-facing sector of the work deck.
// Direct views show the rectangular pavers and metal threshold, not the extent
// of the installation around the rest of the vessel. This layer changes no
// masonry, drain, door, elevation of the work deck or route.
export const HORNO_WORK_DECK_PAVERS=Object.freeze({
 riseM:.0035, material:'deckPaver', color:'#aa9075',
 dMin:4.08, dMax:6.25, uMaxNear:1.55, uMaxFar:1.34,
 courseDepth:.158, paverLength:.273, mortarGap:.013
});
const variate=i=>{const f=Math.sin(i*17.331+.5)*43758.5453;return f-Math.floor(f);};

// Coordinates follow the ordinary registered direction of the pavilion-facing
// door. Do not copy this finish into the opposite approaches or a roof/bridge.
export function emitHornoWorkDeckPavers(angle, deckY, emit){
 const q=HORNO_WORK_DECK_PAVERS, sin=Math.sin(angle), cos=Math.cos(angle);
 const at=(d,u)=>[d*sin+u*cos,deckY+q.riseM,d*cos-u*sin];
 const halfAt=(d)=>q.uMaxNear+(q.uMaxFar-q.uMaxNear)*(d-q.dMin)/(q.dMax-q.dMin);
 const trim=q.mortarGap*.5;
 let count=0;
 for(let row=0;row*q.courseDepth<q.dMax-q.dMin;row++){
  const d0=q.dMin+row*q.courseDepth+trim,d1=Math.min(q.dMax-trim,d0+q.courseDepth-2*trim);
  if(d1-d0<.04)continue;
  const half=Math.min(halfAt(d0),halfAt(d1));
  for(let col=-8;col<=8;col++){
   const start=(col+(row%2)*.49)*q.paverLength;
   const u0=Math.max(start+trim,-half),u1=Math.min(start+q.paverLength-trim,half);
   if(u1-u0<.052)continue;
   const A=at(d0,u0),B=at(d1,u0),C=at(d1,u1),D=at(d0,u1);
   const tint=.79+.35*variate(row*71+col+31);
   emit([...A,...B,...C,...A,...C,...D],tint);++count;
  }
 }
 return count;
}
