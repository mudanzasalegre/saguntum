// Only the documented l’Era shelter may hide its overlapping generic roof.
// The worker transfers the authored name and geometry without new metadata.
export const MARJAL_ERA_ROOF='Carpintería y detalles del humedal · l’Era · woodRoof';

export function eraVisualClaim(group){
 const roof=group?.getObjectByName(MARJAL_ERA_ROOF);
 if(!roof?.isMesh||!(roof.geometry?.attributes.position?.count>=3))return null;
 for(let node=roof;node;node=node.parent){
  if(!node.visible)return null;
  if(node===group)return 'osm-1134646161';
 }
 return null;
}
