// Duccio Malagamba's inside view: thin steel lattice following the long
// timber lines. This is the visual rhythm only, not a counted structural
// schedule, cross-section, load-bearing model or as-built survey.
export const THEATRE_CANOPY_LATTICE=Object.freeze({
 width:50.8, nominalDepthSpacing:.98, panels:20,
 lowerFromSlope:.54, upperFromSlope:.255, chord:.046, diagonal:.031,
 startInset:.395, endInset:.34,
 alignment:'longitudinal, parallel to the stage frontage',asBuilt:false
});
export function appendTheatreCanopyLattice(beam,roofBack,roofFront,roofTop) {
 const s=THEATRE_CANOPY_LATTICE,min=-s.width/2,max=s.width/2;
 let rows=0,members=0;
 for(let z=roofBack+s.startInset;z<=roofFront-s.endInset;z+=s.nominalDepthSpacing){
  const upper=roofTop(z)-s.upperFromSlope,lower=roofTop(z)-s.lowerFromSlope;
  const emit=(a,y,b,h,w)=>{beam([a,y,z],[b,h,z],w);members++;};
  emit(min,upper,max,upper,s.chord);
  emit(min,lower,max,lower,s.chord);
  for(let i=0;i<s.panels;i++){
   const a=min+(max-min)*i/s.panels,b=min+(max-min)*(i+1)/s.panels;
   emit(a,i%2?upper:lower,b,i%2?lower:upper,s.diagonal);
  }
  rows++;
 }
 return {rows,members};
}
