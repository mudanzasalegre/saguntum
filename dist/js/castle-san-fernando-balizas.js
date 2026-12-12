// The dark stand and pale rings are visible from the west in two photographs.
// Preserve the eight-sided envelope of the existing bollard, so that only
// its finish and cut lines change. The pale bands are not a light source.
const bands=[
 [0,.638,'iron',.67],
 [.638,.650,'iron',.83],
 [.650,.674,'sign-cream',.75],
 [.674,.680,'iron',.96],
 [.680,.704,'sign-cream',.75],
 [.704,.710,'iron',.96],
 [.710,.734,'sign-cream',.75],
 [.734,.740,'iron',.96],
 [.740,.764,'sign-cream',.75],
 [.764,.830,'iron',.65]
];
export function appendSanFernandoBollard(batch,key,x,y,z){
  const legacyBottom=y-.025;
  const radius=h=>.089+(.075-.089)*(h/.83);
  for(const [lo,hi,kind,tint] of bands)
    batch.cylinder(key(kind),x,legacyBottom+(lo+hi)*.5,z,radius(hi),radius(lo),hi-lo,tint,8);
}
