// The part follows the same Alqueria, not its neighbours. Only the already
// mounted authored frontage may replace its procedural visual duplicate.
const ALQUERIA_SE='cat-002000100YJ39A_part1-0';
const SW_TESTERO='Alqueria dels Frares · testero suroeste';

export function ceacvVisualClaim(group) {
 const wall=group?.getObjectByName(SW_TESTERO);
 if(!wall?.isMesh||!(wall.geometry.attributes.position?.count>=3))return null;
 // Worker carries this same mesh name, even after flattening the assembly.
 for(let node=wall;node;node=node.parent){
  if(!node.visible)return null;
  if(node===group)return ALQUERIA_SE;
 }
 return null;
}

/** The exact 9_8 part2 is wholly inside the documented NE wing. The worker
 * transfers this name unchanged; no NE mesh means the cadastral proxy stays. */
const ALQUERIA_NE='cat-002000100YJ39A_part2-0';
const NE_WING='Alqueria dels Frares · ne';

export function ceacvNortheastVisualClaim(group) {
 const wing=group?.getObjectByName(NE_WING);
 if(!wing?.isMesh||!(wing.geometry?.attributes.position?.count>=3))return null;
 for(let node=wing;node;node=node.parent){
  if(!node.visible)return null;
  if(node===group)return ALQUERIA_NE;
 }
 return null;
}
