import {Color} from '../assets/vendor/three.core.js';
// Arenal 47 exact P1/e3. May 2017/August 2022 and DGC: pale porous plaster
// and broad dark closed warehouse door. Only its original coplanar wall skin
// receives existing plaster material slot 0 (was metallic2) and schematic tint.
// Preserve all portal/trim/recess/roles and geometry; no invented door or roof.
const ID="cat-8539313YJ3983H_part1-0",TINT=new Color('#d9d3c7');
const SHAPE={"id":"cat-8539313YJ3983H_part1-0","height":4,"heightSource":"lidar","usage":"industrial","levels":1,"roofColor":"#a69e92","rings":[[[8427.5,1235.6],[8431,1237.8],[8435,1231.2],[8438.6,1225.2],[8432.8,1221.6],[8427.7,1229.3],[8424.7,1233.8],[8425.4,1234.2]]]},FAB=["cat-8539313YJ3983H_part1-0","c/s/s/f/s/c/c/s",[3,0.625],null,1950,"sjjjlmjj"];
const META={"id":"cat-8539313YJ3983H_part1-0","rings":[[[8427.5,1235.6],[8431,1237.8],[8435,1231.2],[8438.6,1225.2],[8432.8,1221.6],[8427.7,1229.3],[8424.7,1233.8],[8425.4,1234.2]]],"usage":"industrial","year":1950,"floor":5.027999999999992,"roof":9.027999999999992,"eaves":9.027999999999992,"style":3,"type":"shed","storey":4,"cover":"flat","domestic":false,"spacing":7.644,"seed":773,"outerEdges":[true,false,false,true,false,true,false,false],"edgeKinds":["c","s","s","p","s","c","s","s"],"outerHeights":[9.027999999999992,9.027999999999992,9.027999999999992,9.027999999999992,9.027999999999992,9.027999999999992,9.027999999999992,9.027999999999992],"outerGround":[5,5,5.075999999999993,5.027999999999992,5.10800000000001,5.168000000000018,5.024000000000007,5.02399999999999],"bounds":[8424.7,1221.6,8438.6,1237.8],"x":8431.650000000001,"z":1229.6999999999998};
const eq=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>eq(a[k],b[k]));
const ATTR={position:3,color:3,uv:2,archMetric:4,archData:4,vertexNormals:3};
export function applyArenal47Plaster(batch,buildings,profiles,{fine=false,overview=false}={}){
 if(overview||!Array.isArray(buildings)||!Array.isArray(profiles)||buildings.length!==profiles.length||!Array.isArray(batch.rows)||!(batch.index instanceof Uint32Array)||!(batch.position instanceof Float32Array))return batch;
 const sources=buildings.flatMap((b,i)=>b?.id===ID?[i]:[]);if(sources.length!==1)return batch;
 const ord=sources[0];if(!eq(buildings[ord],SHAPE)||!eq(profiles[ord],FAB))return batch;
 const targets=batch.rows.flatMap((r,i)=>r?.id===ID?[i]:[]);if(targets.length!==1)return batch;
 const n=targets[0],row=batch.rows[n],{start,end,sector,study,...m}=row;
 if(sector!==undefined||study!==undefined||!eq(m,META)||!Number.isInteger(start)||!Number.isInteger(end)||start<0||end>batch.index.length||start%3||end%3||(end-start)!==3*(fine?38:22))return batch;
 const nverts=batch.position.length/3;if(!Number.isInteger(nverts)||Object.entries(ATTR).some(([k,w])=>!(batch[k] instanceof (k==='archData'?Int16Array:Float32Array))||batch[k].length!==nverts*w))return batch;
 for(let i=start;i<end;i++)if(batch.index[i]>=nverts)return batch;
 const a=SHAPE.rings[0][3],c=SHAPE.rings[0][4],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
 const planar=i=>{const x=batch.position[3*i],z=batch.position[3*i+2],px=x-a[0],pz=z-a[1],t=(px*dx+pz*dz)/(L*L),r=batch.archData.subarray(4*i,4*i+4);
  return t>=-.0002&&t<=1.0002&&Math.abs(px*nx+pz*nz)<.001&&r[0]===2&&r[1]===3&&r[2]===20268&&r[3]===40&&batch.color[3*i]===.41788506507873535&&batch.color[3*i+1]===.48514994978904724&&batch.color[3*i+2]===.48514994978904724;};
 const selected=new Set(),triangles=new Set();
 for(let i=start;i<end;i+=3){const v=batch.index.subarray(i,i+3);if(v.every(planar)){triangles.add(i);for(const j of v)selected.add(j);}}
 if(triangles.size!==(fine?8:2)||selected.size!==(fine?16:4))return batch;
 // Guard exclusive skin-vertex ownership in the whole actual indexed batch.
 // No vertex may also belong to a reveal, roof, wall, accessory or other row.
 for(let i=0;i<batch.index.length;i+=3){if(triangles.has(i))continue;for(let j=0;j<3;j++)if(selected.has(batch.index[i+j]))return batch;}
 const color=batch.color.slice(),archData=batch.archData.slice(),rgb=[TINT.r,TINT.g,TINT.b];for(const j of selected){color.set(rgb,3*j);archData[4*j]=0;}
 return {...batch,color,archData};
}
