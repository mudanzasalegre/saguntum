import {drapeTerrainTriangle} from './castle-east-paths.js';

// Contact correction at the mapped eastern end of Gilet (20/21).
// Use the original road envelope and fade out on the same road only.
export const GILET_CONTACT_ANCHOR=[-.2831348,39.6796509];
export const GILET_CONTACT_RADIUS=16;
export function giletContactWeight(road,x,z,anchor){
 const id=String(road.osmId??road.id).replace(/^way\//,'').split(':')[0];
 if(id!=='22922669')return 0;
 const t=Math.max(0,Math.min(1,(GILET_CONTACT_RADIUS-Math.hypot(x-anchor.x,z-anchor.z))/5));
 return t*t*(3-2*t);
}
export function drapeGiletContact(vertices,heightAt,weight,emit){
 // Match the visible terrain instead of relying on the analytic road grade.
 // Retain the original grade outside the contact window.
 drapeTerrainTriangle(vertices,heightAt,weight,emit,.07);
}

// José Lerma and the mouth of Plaça del Pi meet Gilet at the anchor above.
// Only lift already mapped triangles swallowed by the terrain near the node;
// do not extend any street across the lower pedestrian-area perimeter.
export const GILET_JUNCTION_RADIUS=8;
const GILET_JUNCTION_WAYS=new Set(['162957593','163061732']);
export function giletJunctionWeight(road,x,z,anchor){
 const id=String(road.osmId??road.id).replace(/^way\//,'').split(':')[0];
 if(!GILET_JUNCTION_WAYS.has(id))return 0;
 const t=Math.max(0,Math.min(1,(GILET_JUNCTION_RADIUS-Math.hypot(x-anchor.x,z-anchor.z))/3));
 return t*t*(3-2*t);
}
export function drapeGiletJunction(vertices,heightAt,weight,emit){
 drapeTerrainTriangle(vertices,heightAt,weight,emit,.07,{raiseOnly:true});
}
