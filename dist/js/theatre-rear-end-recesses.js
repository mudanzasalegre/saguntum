// Six clearly visible small openings at the ends of the north stage wall.
// 19Tarrestnom65, 2019, and Grassi / Portaceli north elevation. The model
// registers visually to the central large window row, not to measured sill
// levels. Do not copy the sequence to the occluded rows or through the wall.
const width=.38,height=.64;
export const rearEndRecesses=Object.freeze([
 [25.35,15.10],[25.35,12.32],[25.35,9.54],
 [-25.35,15.10],[-22.80,15.10],[-22.80,12.32]
].map(([x,y])=>Object.freeze({x,width,bottom:y-height/2,height})));
export function appendRearEndRecessBacks(batch,key){
 for(const o of rearEndRecesses)
  // Limit the visible depth behind the brick face. The back is an
  // illustrative occluder, not a reconstruction of a room or passage.
  batch.box(key,o.x,o.bottom+o.height/2,-22.68,o.width+.02,o.height+.02,.14,0,.46);
}
