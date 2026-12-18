// The section is a reversible visual reading of the standing church, not a
// historical era, terrain cut, a new stop, or a walking mode.
export function santaMariaSectionControls({place,stop,cameraMode,graphics,heritageVisible,visit}={}){
 const available=place==='santa-maria'&&!!stop&&cameraMode==='orbit'&&
  (graphics==='webgl2'||graphics==='webgpu')&&heritageVisible===true&&
  visit?.place===place&&visit.stop===stop&&visit.mode==='current';
 return {available,open:available&&visit.section===true};
}
export function updateSantaMariaSectionPresentation(requested,nativeVisit,on){
 if(requested?.place!=='santa-maria'||!requested.stop||nativeVisit?.place!==requested.place||
   nativeVisit.stop!==requested.stop||nativeVisit.mode!=='current')return null;
 const next=on===true;
 if((nativeVisit.section===true)===next)return null;
 return {...requested.presentation,requiresSection:next};
}
