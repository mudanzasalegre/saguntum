// Only this anchored generic ribbon can yield its draw to the existing planks.
// Preserve roads, height and physical indexes irrespective of the visual owner.
export const ESTANY_TILE='5_5';
export const ESTANY_WAY='1134646169';
export const ESTANY_WOOD_BATCH='Carpintería y detalles del humedal · wood';
export const ESTANY_BOARDWALK_MARK='saguntum:author:marjal:estany:1134646169:0';
export const ESTANY_RESERVE='Marjal · pasarela de reserva de l’Estany';

function endpoints(pts,x0,z0,x1,z1){
 return pts?.length===2&&pts[0][0]===x0&&pts[0][1]===z0&&pts[1][0]===x1&&pts[1][1]===z1;
}
export function isEstanyAuthoredBoardwalk(walk){
 return walk.id===ESTANY_WAY&&walk.width===1.8&&!walk.edgeProfile&&
   endpoints(walk.coordinates,-.2566925,39.6190635,-.2568809,39.6189387);
}
export function isEstanyReserveRoad(road){
 return road.id===ESTANY_WAY+':0'&&road.osm===1134646169&&road.kind==='path'&&
   road.foot===true&&road.bridge===true&&road.surface==='wood'&&road.width===1.35&&
   // Refuse to claim a rebuilt/reassigned physical deck even if its way id
   // and plan stay the same. The untouched street drawing then stays visible.
   road.a==='10577688160'&&road.b==='10577688161'&&
   road.deck?.length===2&&road.deck[0]===1.52&&road.deck[1]===1.25&&!road.offset&&!road.tunnel&&
   endpoints(road.points,5480.9,5925.2,5465.2,5939.6);
}
export function visibleEstanyBoardwalk(root,mesh){
 const geo=mesh?.geometry,count=geo?.attributes.position?.count;
 if(!root?.parent||!mesh?.isMesh||mesh.name!==ESTANY_WOOD_BATCH||
   mesh.material?.name!==ESTANY_BOARDWALK_MARK||
   mesh.material.visible===false||mesh.material.colorWrite===false||!(count>=3)||
   geo.drawRange.start!==0||geo.drawRange.count<(geo.index?.count??count))return false;
 let inside=false;
 for(let node=mesh;node;node=node.parent){
  if(!node.visible)return false;
  if(node===root)inside=true;
 }
 return inside;
}
