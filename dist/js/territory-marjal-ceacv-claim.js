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
