import {Color} from '../assets/vendor/three.core.js';
// Luis Cendoya 49 exact stair-tower P1/e3. The independent historic
// views (Jun 2008, Aug 2022 and dated-unknown DGC exterior) show the narrow
// pink tower field, distinct from the main block's mixed pale/rose strips.
// Schematic wall tone only; preserve all glazing, recess, roofs, silhouette,
// roles and adjacent buildings. The measured tower height remains unresolved.
const ID="cat-8538405YJ3983H_part1-0",TINT=new Color('#c29494');
const SHAPE={"id":"cat-8538405YJ3983H_part1-0","height":8.8,"heightSource":"lidar","usage":"residential","levels":5,"roofColor":"#baa698","rings":[[[8444.4,1334.3],[8444.8,1333.7],[8444.5,1332.7],[8446.5,1329.6],[8444.6,1328.3],[8440.2,1334.9],[8442.7,1336.5],[8442.8,1336.6]]]},FAB=["cat-8538405YJ3983H_part1-0","s/s/s/f/s/s/s/s",null,null,1920,"ldmcemev"];
const META={"id":"cat-8538405YJ3983H_part1-0","rings":[[[8444.4,1334.3],[8444.8,1333.7],[8444.5,1332.7],[8446.5,1329.6],[8444.6,1328.3],[8440.2,1334.9],[8442.7,1336.5],[8442.8,1336.6]]],"usage":"residential","year":1920,"floor":4,"roof":12.8,"eaves":12.8,"style":0,"type":"portHouse","storey":2.9333333333333336,"cover":"flat","domestic":false,"spacing":2.6112,"seed":146,"outerEdges":[false,false,false,true,false,false,false,false],"edgeKinds":["s","s","s","f","sss","s","s","s"],"outerHeights":[12.8,12.8,12.8,12.8,12.8,12.8,12.8,12.8],"outerGround":[4,4,4,4,4,4,4,4],"bounds":[8440.2,1328.3,8446.5,1336.6],"x":8443.35,"z":1332.4499999999998};
const eq=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>eq(a[k],b[k]));
const ATTR={position:3,color:3,uv:2,archMetric:4,archData:4,vertexNormals:3};
export function applyCendoya49TowerFinish(batch,buildings,profiles,{fine=false,overview=false}={}){
 if(overview||!Array.isArray(buildings)||!Array.isArray(profiles)||buildings.length!==profiles.length||!Array.isArray(batch.rows)||!(batch.index instanceof Uint32Array)||!(batch.position instanceof Float32Array))return batch;
 const sources=buildings.flatMap((b,i)=>b?.id===ID?[i]:[]);if(sources.length!==1)return batch;
 const ord=sources[0];if(!eq(buildings[ord],SHAPE)||!eq(profiles[ord],FAB))return batch;
 const targets=batch.rows.flatMap((r,i)=>r?.id===ID?[i]:[]);if(targets.length!==1)return batch;
 const n=targets[0],row=batch.rows[n],{start,end,sector,study,...m}=row;
 if(sector!==undefined||study!==undefined||!eq(m,META)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>batch.index.length||start%3||end%3||(end-start)!==3*(fine?74:26))return batch;
 const nverts=batch.position.length/3;if(!Number.isInteger(nverts)||Object.entries(ATTR).some(([k,w])=>!(batch[k] instanceof (k==='archData'?Int16Array:Float32Array))||batch[k].length!==nverts*w))return batch;
 for(let i=start;i<end;i++)if(batch.index[i]>=nverts)return batch;
 const a=SHAPE.rings[0][3],c=SHAPE.rings[0][4],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
 const planar=i=>{const x=batch.position[3*i],z=batch.position[3*i+2],px=x-a[0],pz=z-a[1],t=(px*dx+pz*dz)/(L*L),r=batch.archData.subarray(4*i,4*i+4);
  return t>=-.0002&&t<=1.0002&&Math.abs(px*nx+pz*nz)<.001&&r[0]===0&&r[1]===6&&r[2]===12473&&r[3]===88&&batch.color[3*i]===.6514056324958801&&batch.color[3*i+1]===.4125426113605499&&batch.color[3*i+2]===.2462013214826584;};
 const selected=new Set(),triangles=new Set();
 for(let i=start;i<end;i+=3){const v=batch.index.subarray(i,i+3);if(v.every(planar)){triangles.add(i);for(const j of v)selected.add(j);}}
 if(triangles.size!==(fine?20:2)||selected.size!==(fine?40:4))return batch;
 // Guard exclusive skin-vertex ownership in the whole actual indexed batch.
 // No vertex may also belong to a reveal, roof, wall, accessory or other row.
 for(let i=0;i<batch.index.length;i+=3){if(triangles.has(i))continue;for(let j=0;j<3;j++)if(selected.has(batch.index[i+j]))return batch;}
 const color=batch.color.slice(),rgb=[TINT.r,TINT.g,TINT.b];for(const j of selected)color.set(rgb,3*j);
 return {...batch,color};
}
