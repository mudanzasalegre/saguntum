// Pale radial balustrades at the limits of the inserted lower and middle seating.
// Separate the main posts and existing rail from the thinner vertical infill.
// The pitch and section are visual estimates, not measured hardware.
export function appendCaveaRadialPickets(batch,key,angle,r0,y0,r1,y1){
  const divisions=Math.max(2,Math.ceil((r1-r0)/.155)),cx=Math.cos(angle),sz=Math.sin(angle);
  for(let i=1;i<divisions;i++){
    const t=i/divisions,r=r0+(r1-r0)*t;
    const bottom=(t<.5?y0:y1)-.012;
    const top=y0+(y1-y0)*t+.918;
    if(top<=bottom)continue;
    batch.box(key,cx*r,(bottom+top)/2,sz*r,.016,top-bottom,.016,0,.98);
  }
}
