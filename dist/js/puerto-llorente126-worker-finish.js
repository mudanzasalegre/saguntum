import {Color} from '../assets/vendor/three.core.js';
// Llorente 126, exact contiguous public P5/e5, P1/e2 and P2/e7 only (14m).
// Dated May 2018 and Aug 2022 exteriors and official DGC address corroborate
// a dark stone-like ground field. Stock cutoff is conservative, not surveyed.
// No new shopfront/brand, aperture, balcony, awning, recess, sprite, roof or access.
// Only Progressive Atlas/Simulator worker; Classic geometry/source/pack untouched.
const CUT=7.7,TINT=new Color('#413a36');
const TARGETS=[{"b":{"id":"cat-8539319YJ3983H_part5-0","height":11,"heightSource":"lidar","usage":"residential","levels":3,"roofColor":"#afa094","rings":[[[8434.5,1247.8],[8436.5,1249.1],[8438.5,1246.4],[8432.5,1242.7],[8431.1,1244.8],[8426.5,1251.6],[8430.5,1254.2]]]},"f":["cat-8539319YJ3983H_part5-0","s/s/s/c/s/f/s",null,null,1974,"6e43b4e"],"meta":{"id":"cat-8539319YJ3983H_part5-0","rings":[[[8434.5,1247.8],[8436.5,1249.1],[8438.5,1246.4],[8432.5,1242.7],[8431.1,1244.8],[8426.5,1251.6],[8430.5,1254.2]]],"usage":"residential","year":1974,"floor":5,"roof":16,"eaves":16,"style":1,"type":"portBlock","storey":3.6666666666666665,"cover":"flat","domestic":true,"spacing":2.8669999999999995,"seed":507,"outerEdges":[false,false,false,false,false,true,false],"edgeKinds":["s","s","ss","c","sss","ff","sss"],"outerHeights":[16,16,16,16,16,16,16],"outerGround":[5,5,5,5,5,5,5],"bounds":[8426.5,1242.7,8438.5,1254.2],"x":8432.5,"z":1248.45},"tri":[27,129],"eligible":[2,12],"classes":[[[0,19,4668,110],[0.7605245113372803,0.6583748459815979,0.520995557308197]]],"edge":5},{"b":{"id":"cat-8539319YJ3983H_part1-0","height":10.8,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#897a6e","rings":[[[8436.5,1249.1],[8434.5,1247.8],[8430.5,1254.2],[8432.6,1255.5]]]},"f":["cat-8539319YJ3983H_part1-0","s/s/f/s",null,null,1974,"e446"],"meta":{"id":"cat-8539319YJ3983H_part1-0","rings":[[[8436.5,1249.1],[8434.5,1247.8],[8430.5,1254.2],[8432.6,1255.5]]],"usage":"residential","year":1974,"floor":5,"roof":15.8,"eaves":15.8,"style":1,"type":"portBlock","storey":2.7,"cover":"flat","domestic":true,"spacing":2.8669999999999995,"seed":507,"outerEdges":[false,false,true,false],"edgeKinds":["s","sss","f","sss"],"outerHeights":[15.8,15.8,15.8,15.8],"outerGround":[5,5,5,4.937999999999988],"bounds":[8430.5,1247.8,8436.5,1255.5],"x":8433.5,"z":1251.65},"tri":[14,78],"eligible":[2,8],"classes":[[[0,19,4629,108],[0.7605245113372803,0.6583748459815979,0.520995557308197]]],"edge":2},{"b":{"id":"cat-8539319YJ3983H_part2-0","height":10,"heightSource":"lidar","usage":"residential","levels":1,"roofColor":"#b3a293","rings":[[[8444.8,1249.2],[8446.1,1247.2],[8445,1246.5],[8442.9,1245.2],[8440.3,1243.6],[8438.5,1246.4],[8436.5,1249.1],[8432.6,1255.5],[8438.4,1259.3]],[[8441.2,1247.2],[8442.7,1248.2],[8441.4,1250.6],[8439.6,1249.4]]]},"f":["cat-8539319YJ3983H_part2-0","s/s/s/s/s/s/s/f/s",[7,0.625],null,1974,"e555eee4n"],"meta":{"id":"cat-8539319YJ3983H_part2-0","rings":[[[8444.8,1249.2],[8446.1,1247.2],[8445,1246.5],[8442.9,1245.2],[8440.3,1243.6],[8438.5,1246.4],[8436.5,1249.1],[8432.6,1255.5],[8438.4,1259.3]],[[8441.2,1247.2],[8442.7,1248.2],[8441.4,1250.6],[8439.6,1249.4]]],"usage":"residential","year":1974,"floor":5,"roof":15,"eaves":15,"style":1,"type":"portBlock","storey":3.3333333333333335,"cover":"flat","domestic":true,"spacing":2.8669999999999995,"seed":507,"outerEdges":[false,false,false,false,false,false,false,true,false],"edgeKinds":["s","s","s","s","s","s","sss","fp","ssss"],"outerHeights":[15,15,15,15,15,15,15,15,15],"outerGround":[5,5,5,5,5,5,5,4.937999999999988,4.846000000000015],"bounds":[8432.6,1243.6,8446.1,1259.3],"x":8439.35,"z":1251.4499999999998},"tri":[61,157],"eligible":[4,16],"classes":[[[0,19,4694,100],[0.7605245113372803,0.6583748459815979,0.520995557308197]],[[0,1,4694,100],[0.7605245113372803,0.6583748459815979,0.520995557308197]]],"edge":7}];
const eq=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Object.keys(a).length===Object.keys(b).length&&Object.keys(b).every(k=>eq(a[k],b[k]));
const ATTR={position:3,color:3,uv:2,archMetric:4,archData:4,vertexNormals:3};
export function applyLlorente126Finish(batch,buildings,profiles,{fine=false,overview=false}={}){
 if(overview||!profiles||!(batch.vertexNormals instanceof Float32Array)||batch.vertexNormals.length!==batch.position.length)return batch;
 const edits=[];
 const vertex=i=>Object.fromEntries(Object.entries(ATTR).map(([k,w])=>[k,Array.from(batch[k].subarray(w*i,w*(i+1)))]));
 for(const d of TARGETS){
  const found=buildings.flatMap((b,i)=>b.id===d.b.id?[i]:[]);
  if(!found.length)continue;
  if(found.length!==1||!eq(buildings[found[0]],d.b)||!eq(profiles[found[0]],d.f))return batch;
  const n=batch.rows.findIndex(r=>r.id===d.b.id);if(n<0)return batch;
  const row=batch.rows[n],{start,end,sector,study,...meta}=row;
  const slot=fine?1:0;
  if(sector!==undefined||study!==undefined||!eq(meta,d.meta)||(end-start)!==3*d.tri[slot])return batch;
  const loop=d.b.rings[0],a=loop[d.edge],c=loop[(d.edge+1)%loop.length],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
  const planar=v=>{const [x,,z]=v.position,px=x-a[0],pz=z-a[1],t=(px*dx+pz*dz)/(L*L);
   return t>=-.0002&&t<=1.0002&&Math.abs(px*nx+pz*nz)<.001&&d.classes.some(([role,hue])=>eq(v.archData,role)&&eq(v.color,hue));};
  const targets=new Map();
  for(let i=start;i<end;i+=3){const v=[0,1,2].map(j=>vertex(batch.index[i+j]));
   if(v.every(planar)&&v.some(q=>q.position[1]<CUT))targets.set(i,v);
  }
  if(targets.size!==d.eligible[slot])return batch;
  edits.push({n,start,end,targets});
 }
 if(!edits.length)return batch;
 // Either the entire present set passes exact source/emission guards or no
 // part is changed. Fine requests can contain just one or two of the bodies.
 edits.sort((a,b)=>a.start-b.start);
 const add=Object.fromEntries(Object.keys(ATTR).map(k=>[k,[]])),baseCount=batch.position.length/3,ix=batch.index,rgb=[TINT.r,TINT.g,TINT.b];
 const interpolate=(A,B,t)=>Object.fromEntries(Object.keys(ATTR).map(k=>[k,k==='archData'?A[k].slice():A[k].map((x,j)=>x+(B[k][j]-x)*t)]));
 function clip(v,upper){
  const keep=q=>upper?q.position[1]>=CUT:q.position[1]<=CUT;
  return v.flatMap((A,k)=>{const B=v[(k+1)%v.length],y=A.position[1],z=B.position[1],out=[];
   if(keep(A))out.push(A);
   if((y<CUT&&z>CUT)||(y>CUT&&z<CUT)){const q=interpolate(A,B,(CUT-y)/(z-y));q.position[1]=CUT;out.push(q);}
   return out;});
 }
 function append(P,paint,indices){
  if(P.length<3)return;
  // Retessellate the clipped original triangle only; preserve winding and
  // original worker-interpolated normals/texture metric/semantic attributes.
  const k=baseCount+add.position.length/3;
  for(const v of P)for(const attr of Object.keys(ATTR))add[attr].push(...(attr==='color'&&paint?rgb:v[attr]));
  for(let j=1;j+1<P.length;j++)indices.push(k,k+j,k+j+1);
 }
 for(const change of edits){
  const {start,end,targets}=change,resultIndex=[];
  for(let i=start;i<end;i+=3){
   const v=targets.get(i);if(!v){resultIndex.push(ix[i],ix[i+1],ix[i+2]);continue;}
   append(clip(v,false),true,resultIndex);append(clip(v,true),false,resultIndex);
  }
  change.indices=resultIndex;change.diff=resultIndex.length-(end-start);
 }
 const newIx=new Uint32Array(ix.length+edits.reduce((s,v)=>s+v.diff,0));let at=0,offset=0;
 for(const {start,end,indices} of edits){
  newIx.set(ix.subarray(at,start),offset);offset+=start-at;
  newIx.set(indices,offset);offset+=indices.length;at=end;
 }
 newIx.set(ix.subarray(at),offset);
 const byRow=new Map(edits.map(v=>[v.n,v.diff]));let shift=0;
 const newRows=batch.rows.map((r,j)=>{const diff=byRow.get(j)||0,updated=shift||diff?{...r,start:r.start+shift,end:r.end+shift+diff}:r;shift+=diff;return updated;});
 const result={...batch,rows:newRows,index:newIx};
 for(const attr of Object.keys(ATTR)){const orig=batch[attr],arr=new orig.constructor(orig.length+add[attr].length);arr.set(orig);arr.set(add[attr],orig.length);result[attr]=arr;}
 return result;
}
