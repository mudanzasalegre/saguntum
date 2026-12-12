// Modern curved guardrails of the cavea. Add the closely spaced pickets
// visible in photographs, between structural posts already modelled.
// Spacing and section are visual estimates, not dimensions for fabrication.
export function appendTheatreRailPickets(batch,key,r,y,a0,a1,spans){
 const divisions=6; // a picket roughly every 14 cm at the existing bay scale
 for(let bay=0;bay<spans;bay++){
  for(let i=1;i<divisions;i++){
   const a=a0+(a1-a0)*(bay+i/divisions)/spans;
   // At the existing guardrail radius; end just inside the handrail.
   batch.box(key,Math.cos(a)*r,y+.508,Math.sin(a)*r,.019,.862,.019,-a,.98);
  }
 }
}
