// Post-reform wings, constrained by ICV true ortho 2025, the two ungridded
// 2009/2015 echo bands, and the five project plans. X/Z in registered
// local coordinates; y is the model's project datum, not a resurvey.
export const STAGE_WINGS=Object.freeze({
 east:Object.freeze({
  sign:1,outer:27.55,inner:22.45,back:-22.78,front:-4.73,
  slotBack:-14.46,slotFront:-9.89,slotDepth:2.08,
  screen:[27.38,36.03,-4.16,-2.20],join:[26.87,27.61,-4.94,-4.07],
  frontFloor:16.55,rearFloor:16.55,innerOpeningsAxis:-15.15,
  base:[29.1,-15.15,13.3,15.8],frontDoorX:26.10,
 }),
 west:Object.freeze({
  sign:-1,outer:-27.22,inner:-22.35,back:-22.86,front:-4.63,
  slotBack:-18.40,slotFront:-9.92,slotDepth:1.75,
  screen:[-35.64,-27.07,-4.09,-2.24],join:[-27.31,-26.57,-4.88,-4.02],
  frontFloor:16.55,rearFloor:19.41,innerOpeningsAxis:-15.65,
  base:[-29.2,-15.65,13.7,17.2],frontDoorX:-26.20,
 }),
});
// Trim only the narrow top terraces visible from above. They are floors
// in the model, not accessible or reconstructions of the stair interiors.
export function appendScenicWingTop(batch,key,wing){
 const lo=Math.min(wing.inner,wing.outer)+.845,hi=Math.max(wing.inner,wing.outer)-.845;
 for(const [a,b,y] of [
  [wing.back+.43,wing.slotBack-.24,wing.rearFloor],
  [wing.slotFront+.24,wing.front-.43,wing.frontFloor]
 ]){
  if(hi>lo&&b>a)batch.box(key,(lo+hi)/2,y-.15,(a+b)/2,hi-lo,.30,b-a);
 }
}
export function scenicWingOutline(wing){
 const {inner,outer,back,front,slotBack,slotFront,slotDepth,sign}=wing;
 const b=outer-sign*slotDepth;
 return [[inner,back],[outer,back],[outer,slotBack],[b,slotBack],[b,slotFront],[outer,slotFront],[outer,front],[inner,front]];
}


// Retire the obsolete rectangular excavation only just around the two
// forward screens. Both flights record ground near 87 m here, radically
// above the old stage-wide −7.4 m cut. Keep it separate from stage floors,
// old-state ground, the podiums and the roads outside this local correction.
export const THEATRE_SCREEN_GRADE_PATCH=Object.freeze({
 minX:25.30,fullX:26.20,outerFullX:37.50,outerX:38.2,
 back:-8.10,fullBack:-5.90,eastBack:-11.60,eastFullBack:-9.55,fullFront:-1.10,front:.20,
 observedFloor:[86.75,87.20]
});
const ease=t=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
export function theatreScreenGround(x,z,raw,existing){
 const p=THEATRE_SCREEN_GRADE_PATCH,X=Math.abs(x);
 const a=ease((X-p.minX)/(p.fullX-p.minX))*ease((p.outerX-X)/(p.outerX-p.outerFullX));
 // Along the east landing the two flights stay near 87 m well behind the
 // screen; the west landing really descends. Do not copy the wider eastern
 // soil band onto that slope. Blend the far margin beneath the low podium.
 const back=x>0?p.eastBack:p.back,fullBack=x>0?p.eastFullBack:p.fullBack;
 const d=ease((z-back)/(fullBack-back))*ease((p.front-z)/(p.front-p.fullFront));
 if(!(a>0&&d>0))return existing;
 const [lo,hi]=p.observedFloor;
 // Blend the near contact to the measured ground band without treating
 // that band as a cadastral measurement of the wall's foundation.
 const registered=Math.max(lo,Math.min(raw,hi));
 return existing+(registered-existing)*a*d;
}
