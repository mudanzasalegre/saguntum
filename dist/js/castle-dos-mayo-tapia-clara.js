// Keep the Dos de Mayo interior finish within the mapped run between the
// rocky turn and the Ciudadela crossing. Not the surveyed extent of the work.
const NORTH_PALE_RUN=Object.freeze([
 [-.2828545,39.6765865],[-.2827018,39.6765129],[-.2826439,39.6765044],
 [-.2825553,39.6764718],[-.2824521,39.6764655]
].map(Object.freeze));
export const PALER_DOS_MAYO_TAPIA='dos-mayo-tapia-clara';
const near=(a,b)=>a&&b&&Math.hypot((a[0]-b[0])*85650,(a[1]-b[1])*111050)<.32;
export function isDosMayoPaleFinish(a,b){
 return NORTH_PALE_RUN.slice(1).some((q,i)=>{
  const p=NORTH_PALE_RUN[i];
  return near(a,p)&&near(b,q)||near(a,q)&&near(b,p);
 });
}
const mix=(a,b)=>a.map((v,i)=>v+.53*(b[i]-v));
/** Split each existing triangle at the same relative height. Preserves its
 * plane, original corner positions, footprint, crown, and wall thickness. */
export function appendDosMayoPaleFace(batch,key,v,A,B,C,D,tint){
 const ac=mix(A,C),bc=mix(B,C),ad=mix(A,D);
 v.push(...A,...B,...bc,...A,...bc,...ac,...A,...ac,...ad);
 batch.raw(key,[...ac,...bc,...C,...ac,...C,...D,...ac,...D,...ad],tint);
}
