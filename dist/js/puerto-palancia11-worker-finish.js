import {Color} from '../assets/vendor/three.core.js';
// Palància 11, exact P2/e5 only. DGC official address and dated May 2018/Aug 2022
// exterior observations support a dark brown stone-like lower field. Stock
// cutoff is conservative, not surveyed. No actual current condition, added
// doors/windows, texture reproduction, brand, roof, overhang or interior.
// Progressive Atlas/Simulator only: leave Classic regional constructors and
// packed asset entirely untouched. Preserve all original recesses and semantics.
const ID='cat-8539318YJ3983H_part2-0',CUT=7.1,TINT=new Color('#483b36');
const SHAPE={"id":"cat-8539318YJ3983H_part2-0","height":14,"heightSource":"lidar","usage":"residential","levels":5,"roofColor":"#b2a496","rings":[[[8453,1251.6],[8450,1249.7],[8448.8,1251.8],[8444.8,1249.2],[8438.4,1259.3],[8445,1263.7]]]},FAB=[ID,"s/s/s/s/fffc/f",[5,.562],null,1971,"56664f"];
const META={"id":"cat-8539318YJ3983H_part2-0","rings":SHAPE.rings,"usage":"residential","year":1971,"floor":4.968000000000001,"roof":18.968,"eaves":18.968,"style":1,"type":"portBlock","storey":2.8,"cover":"flat","domestic":true,"spacing":2.989,"seed":932,"outerEdges":[false,false,false,false,true,true],"edgeKinds":["s","s","ss","ssss","ffc","ffpff"],"outerHeights":[18.968,18.968,18.968,18.968,18.968,18.968],"outerGround":[4.968000000000001,5,4.964000000000005,5,4.846000000000015,4.377999999999981],"bounds":[8438.4,1249.2,8453,1263.7],"x":8445.7,"z":1256.45};
const eq=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>eq(a[k],b[k]));
const ATTR={position:3,color:3,uv:2,archMetric:4,archData:4,vertexNormals:3};
export function applyPalancia11Finish(batch,buildings,profiles,{fine=false,overview=false}={}){
 if(overview||!profiles||!(batch.vertexNormals instanceof Float32Array)||batch.vertexNormals.length!==batch.position.length)return batch;
 const ord=buildings.findIndex(b=>b.id===ID);if(ord<0||!eq(buildings[ord],SHAPE)||!eq(profiles[ord],FAB))return batch;
 const n=batch.rows.findIndex(r=>r.id===ID);if(n<0)return batch;
 const row=batch.rows[n],{start,end,sector,study,...meta}=row;if(sector!==undefined||study!==undefined||!eq(meta,META)||(end-start)!==3*(fine?620:42))return batch;
 const a=SHAPE.rings[0][5],c=SHAPE.rings[0][0],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
 const vertex=i=>Object.fromEntries(Object.entries(ATTR).map(([k,w])=>[k,Array.from(batch[k].subarray(w*i,w*(i+1)))]));
 const planar=v=>{const [x,,z]=v.position,px=x-a[0],pz=z-a[1],t=(px*dx+pz*dz)/(L*L);
  return t>=-.0002&&t<=1.0002&&Math.abs(px*nx+pz*nz)<.001&&v.archData[0]===0&&[1,19].includes(v.archData[1])&&v.archData[2]===15360&&v.archData[3]===140&&eq(v.color,[.7230551242828369,.5840784311294556,.423267662525177]);};
 const eligible=[];
 for(let i=start;i<end;i+=3){const v=[0,1,2].map(j=>vertex(batch.index[i+j]));if(v.every(planar)&&v.some(q=>q.position[1]<CUT))eligible.push([i,v]);}
 if(eligible.length!==(fine?32:6))return batch;
 const add=Object.fromEntries(Object.keys(ATTR).map(k=>[k,[]])),baseCount=batch.position.length/3,ix=batch.index;
 const resultIndex=[],targets=new Map(eligible),rgb=[TINT.r,TINT.g,TINT.b];
 const interpolate=(A,B,t)=>Object.fromEntries(Object.keys(ATTR).map(k=>[k,k==='archData'?A[k].slice():A[k].map((x,j)=>x+(B[k][j]-x)*t)]));
 function clip(v,upper){
  const keep=q=>upper?q.position[1]>=CUT:q.position[1]<=CUT;
  return v.flatMap((A,k)=>{const B=v[(k+1)%v.length],y=A.position[1],z=B.position[1],out=[];
   if(keep(A))out.push(A);
   if((y<CUT&&z>CUT)||(y>CUT&&z<CUT)){const q=interpolate(A,B,(CUT-y)/(z-y));q.position[1]=CUT;out.push(q);}
   return out;});
 }
 function append(P,paint){
  if(P.length<3)return;
  // Retessellate the clipped original triangle only. Maintain winding and
  // interpolated physical/semantic attributes, including the original worker\n  // normals. Do not recalculate a near-planar surface from Float32 slivers.
  const k=baseCount+add.position.length/3;
  for(const v of P)for(const attr of Object.keys(ATTR))add[attr].push(...(attr==='color'&&paint?rgb:v[attr]));
  for(let j=1;j+1<P.length;j++)resultIndex.push(k,k+j,k+j+1);
 }
 for(let i=start;i<end;i+=3){
  const v=targets.get(i);if(!v){resultIndex.push(ix[i],ix[i+1],ix[i+2]);continue;}
  append(clip(v,false),true);append(clip(v,true),false);
 }
 const newIx=new Uint32Array(ix.length-(end-start)+resultIndex.length);newIx.set(ix.subarray(0,start));newIx.set(resultIndex,start);newIx.set(ix.subarray(end),start+resultIndex.length);
 const diff=resultIndex.length-(end-start),newRows=batch.rows.map((r,j)=>j<n?r:j===n?{...r,end:r.end+diff}:{...r,start:r.start+diff,end:r.end+diff});
 const result={...batch,rows:newRows,index:newIx};
 for(const attr of Object.keys(ATTR)){const orig=batch[attr],arr=new orig.constructor(orig.length+add[attr].length);arr.set(orig);arr.set(add[attr],orig.length);result[attr]=arr;}
 return result;
}
