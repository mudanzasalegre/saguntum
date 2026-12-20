import {footways} from './quarter-footways.js';
import {createPavingTessellator} from './conforming-paving.js';

function decode(pairs){
 const ring=[];
 for(let i=0;i<pairs.length;i+=2)ring.push({x:pairs[i]*.001,z:pairs[i+1]*.001});
 return ring;
}

// Keep context data immutable across camera changes, rebinding and workers.
// Clip the new edges against the same terrain triangles as the existing street.
export function addFootways(data,ground,emit){
 const id=String(data.id||'').replace(/-context$/,'');
 const layers=footways[id],source=data.pavementMesh;
 if(!layers||!source&&id!=='santa-maria')return;
 const step=id==='santa-maria'?.5:source.terrainGrid?.spacingM||5,offset=source?.surfaceLiftM??.105;
 const surface=createPavingTessellator(ground,{step,offset});
 for(const [key,polygons]of Object.entries(layers)){
  for(const [outline,...holes]of polygons)
   surface.triangulate(decode(outline),holes.map(decode),(a,b,c)=>emit(key,a,b,c));
 }
}
// OSM 22922650 from the junction with 1365045257 as far as the
// eastern end of the parking bays beyond Plaça dels Tarongers.
export function withCavallersReturn(context){
 if(context.id!=='santa-maria-context')return context;
 const approach={id:'22922650-fragment-0',sourceId:'22922650',name:'Carrer dels Cavallers',
  coordinates:[[-.2793646,39.6792976],[-.2793932,39.6793016],[-.2795279,39.6793204],
   [-.2795525,39.6793269],[-.279603724,39.67932892]]};
 return {...context,roads:[...context.roads||[],approach]};
}
export function portFootways(data,ground,add){
 const buffer=[];
 addFootways(data,ground,(_,a,b,c)=>buffer.push(...a,...b,...c));
 if(buffer.length)add(buffer);
}
