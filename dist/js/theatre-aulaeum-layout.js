// Indicative registration to the excavation plan (Hernández et al., 1993,
// plate 2) about the crossing of the central drain. East is positive X.
// These positions read the non-symmetric rhythm, not individual surveyed stones.
export const AULAEUM_DIVIDER_X=Object.freeze([
  -7.60,-6.05,-5.00,-3.35,-2.30,-1.25,.50,2.25,3.30,
  4.60,5.65,6.85,7.95,9.55,10.60,12.25,13.30
]);

export function appendAulaeumDividers(batch,key){
  for(const x of AULAEUM_DIVIDER_X){
    const bottom=Math.abs(x)<1.45?-3.575:-5.275,top=-1.725;
    batch.box(key,x,(bottom+top)/2,-4.275,.65,top-bottom,1.42);
  }
}
