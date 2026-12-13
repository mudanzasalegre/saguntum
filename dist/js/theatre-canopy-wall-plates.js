// Dark mounting plates visible against the brick between the two upper
// window rows: Joanbanjo (2011) and P. van Everdingen (2020). This is a
// visual detail; it does not place or size the hidden anchorage or change
// the measured-looking rhythm of the current metal roof members.
export const CANOPY_WALL_PLATES=Object.freeze({
 faceZ:-17.99,y:16.69,width:.37,height:.184,thickness:.039,
 centers:Object.freeze([-21.25,-17,-12.75,-8.5,-4.25,0,4.25,8.5,12.75,17,21.25]),
 headWidth:.041,headOffset:.110,measured:false
});
export function appendCanopyWallPlates(batch,metal,fastener){
 const {faceZ,y,width,height,thickness,centers,headWidth,headOffset}=CANOPY_WALL_PLATES;
 for(const x of centers){
  batch.box(metal,x,y,faceZ+.013,width,height,thickness,0,.49);
  for(const sign of [-1,1]){
   batch.box(fastener,x+sign*headOffset,y+.006,faceZ+.041,headWidth,.046,.026,0,.67);
  }
 }
 return {centers:[...centers],y,wallFaceZ:faceZ,plates:centers.length,visibleHeads:2*centers.length,
  bracketEnvelopeMeasured:false,structuralAnchorageModeled:false,openingsChanged:false};
}
