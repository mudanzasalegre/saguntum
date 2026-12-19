// Only the documented shelter roofs may hide their own generic proxies.
// The worker transfers each exact name and geometry, without new metadata.
export const MARJAL_ERA_ROOF='Carpintería y detalles del humedal · l’Era · woodRoof';
export const MARJAL_SENILLAR_ROOF='Carpintería y detalles del humedal · Senillar · woodRoof';
export const MARJAL_FOTGES_ROOF='Carpintería y detalles del humedal · les Fotges · woodRoof';

function namedRoofClaim(group,name,source){
 const roof=group?.getObjectByName(name);
 if(!roof?.isMesh||!(roof.geometry?.attributes.position?.count>=3))return null;
 for(let node=roof;node;node=node.parent){
  if(!node.visible)return null;
  if(node===group)return source;
 }
 return null;
}

export const eraVisualClaim=group=>namedRoofClaim(group,MARJAL_ERA_ROOF,'osm-1134646161');
export const senillarVisualClaim=group=>namedRoofClaim(group,MARJAL_SENILLAR_ROOF,'osm-1134646146');
export const fotgesVisualClaim=group=>namedRoofClaim(group,MARJAL_FOTGES_ROOF,'osm-1134646154');
