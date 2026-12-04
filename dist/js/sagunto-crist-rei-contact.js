import {drapeTerrainTriangle} from './castle-east-paths.js';

// Contact adjustment only on mapped pavement where the two Atlas ground
// views show breaks at its join with the slope. Not a surveyed street grade.
export const CRIST_REI_CONTACTS=[
 {id:'163061717',anchor:[-.285812,39.679823],radius:19},
 {id:'163061717',anchor:[-.285622,39.679587],radius:29},
 {id:'163061726',anchor:[-.286055,39.679905],radius:20},
];
export function cristReiContactWeight(road,x,z,contacts){
 const id=String(road.osmId??road.id).replace(/^way\//,'').split(':')[0];
 let weight=0;
 for(const {id:way,x:ax,z:az,radius} of contacts){
  if(id!==way)continue;
  const t=Math.max(0,Math.min(1,(radius-Math.hypot(x-ax,z-az))/6));
  weight=Math.max(weight,t*t*(3-2*t));
 }
 return weight;
}
export function drapeCristReiContact(vertices,heightAt,weight,emit){
 drapeTerrainTriangle(vertices,heightAt,weight,emit,.07);
}
