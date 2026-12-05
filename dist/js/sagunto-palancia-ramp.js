import {drapeTerrainTriangle} from './castle-east-paths.js';

// Existing east approach: no change to the OSM/ICV route or to the bridge deck.
// Apply contact only at the buried section near the toe of the ramp.
export const PALANCIA_RAMP_CONTACT=Object.freeze({x:2888.5,z:-1050.1,radius:12,fade:4});
const way=road=>String(road?.osmId??road?.osm??road?.id??'').replace(/^way\//,'').split(':')[0];
export function palanciaRampWeight(road,x,z,anchor){
 if(way(road)!=='1504176715')return 0;
 const {radius,fade}=PALANCIA_RAMP_CONTACT;
 const t=Math.max(0,Math.min(1,(radius-Math.hypot(x-anchor.x,z-anchor.z))/fade));
 return t*t*(3-2*t);
}
export function drapePalanciaRamp(points,terrain,weight,emit){
 drapeTerrainTriangle(points,terrain,weight,emit,.07,{raiseOnly:true});
}

// Retain the compacted-path texture; its generic deep brown colour does not
// match the pale mineral finish in the dated 2025 orthophoto. Not a claim
// about exact aggregates or concrete construction. No section beyond the
// existing ramp-to-path connection, nor any offset sidewalk, uses this tint.
export function palePalanciaRamp(road){
 return road?.id==='1504176715:0'&&road.kind==='track'&&road.surface==='compacted'&&!road.offset&&!road.deck&&!road.bridge;
}
