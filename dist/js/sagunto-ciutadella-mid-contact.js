import {Float32BufferAttribute} from 'three';

// Carrer Ciutadella, S21-A: the existing 4 m road follows the stock
// terrain sampler more closely than the mid-LOD 10 m terrain lattice.
// Refine only its documented contact, without changing the height sampler,
// road, walking surface, collision geometry or any other terrain level.
const L=3080,T=-650,R=3100,B=-580,STEP=2.5,DIV=60,ORIGIN_X=2900,ORIGIN_Z=-700,SIZE=600,COLS=61;
const WORLD=[-5500,-14500,14000,7500];
// Fail closed if the source relief changes. These are Float32 witnesses of
// the existing terrainSampler at the refined lattice, not replacement heights.
const expected=new Float32Array([
 66.0999985,66.0749969,65.9499969,65.9000015,65.9000015,66,66.0500031,66.1750031,66.1999969,
 66.4749985,66.4749985,66.4000015,66.1999969,66.25,66.3000031,66.4749985,66.5500031,66.6999969,
 66.8499985,66.7750015,66.6500015,66.5749969,66.5500031,66.625,66.8000031,67,67.1999969,
 67.1500015,67.0999985,67.0250015,66.9499969,66.9250031,66.9749985,67.125,67.375,67.625,
 67.5999985,67.4749985,67.4000015,67.4000015,67.4000015,67.4000015,67.4499969,67.6500015,67.9000015,
 68.125,67.9749985,67.9000015,67.9749985,67.9000015,67.8249969,67.8249969,67.9250031,68.1750031,
 68.75,68.5250015,68.4000015,68.4499969,68.3000031,68.1500015,68.0999985,68.25,68.5,
 69.375,69.0500031,68.875,68.8249969,68.625,68.4250031,68.3499985,68.5,68.8249969,
 69.9000015,69.625,69.3499985,69.2249985,69,68.6750031,68.5999985,68.6750031,69,
 70.4250031,70.1500015,69.9000015,69.6500015,69.4000015,69.125,68.9250031,68.9749985,69.1500015,
 71.0500031,70.75,70.5,70.2750015,69.9499969,69.5500031,69.4000015,69.3499985,69.4000015,
 71.8249969,71.5749969,71.3000031,70.9250031,70.5,70.125,69.9250031,69.875,69.875,
 72.8000031,72.5500031,72.1999969,71.625,71.0999985,70.75,70.5500031,70.5,70.5,
 73.9250031,73.625,73.0500031,72.3249969,71.6999969,71.3000031,71.1500015,71.125,71.2249985,
 75,74.6750031,73.9000015,72.9499969,72.1500015,71.8000031,71.6999969,71.8249969,71.9000015,
 76,75.4749985,74.4499969,73.3499985,72.4499969,72.125,72.125,72.3499985,72.5749969,
 76.6999969,76,74.9000015,73.7249985,72.8000031,72.4749985,72.5,72.8249969,73.0999985,
 77.0250015,76.2750015,75.125,73.9749985,73.1999969,72.875,72.9749985,73.4499969,73.75,
 77.0500031,76.3000031,75.25,74.3249969,73.6999969,73.4499969,73.75,74.125,74.5,
 77.0749969,76.375,75.5,74.6750031,74.1999969,74.1999969,74.4499969,74.9250031,75.3249969,
 77.3000031,76.5500031,75.8000031,75.125,74.6999969,74.75,75.1500015,75.8499985,76.0999985,
 77.8249969,77.0999985,76.3499985,75.75,75.3000031,75.4250031,75.9749985,76.75,76.9749985,
 78.5,77.9000015,77.1500015,76.4499969,75.9000015,76.1999969,76.8499985,77.5749969,77.75,
 79.4000015,78.8499985,78.0250015,77.2249985,76.7249985,76.9499969,77.5500031,78.3249969,78.4499969,
 80.3000031,79.75,78.9499969,78.0749969,77.4000015,77.6750031,78.1999969,78.9499969,79.0999985,
 81.0500031,80.5999985,79.6999969,78.8000031,78.0999985,78.1750031,78.6999969,79.3499985,79.5500031,
 81.5999985,81.0500031,80.1500015,79.1999969,78.5,78.5749969,79.0500031,79.5500031,79.75,
 81.7750015,81.1999969,80.3000031,79.4000015,78.75,78.8249969,79.1750031,79.7249985,80.0250015,
 81.8000031,81.2249985,80.4000015,79.6500015,79.0999985,79.1500015,79.4499969,79.9749985,80.3000031
]);
const I0=18,I1=20,J0=5,J1=12,GRID_VERTICES=3721,TOTAL_VERTICES=4201,TOP_INDICES=21600,TOTAL_INDICES=23040;
const coarse=(i,j)=>j*COLS+i;
const lerp=(a,b,t)=>a+(b-a)*t;

export function refineCiutadellaMidContact(g,x,z,w,h,div,heightAt,bounds,lower){
 if(x!==ORIGIN_X||z!==ORIGIN_Z||w!==SIZE||h!==SIZE||div!==DIV||
    !bounds||bounds.length!==4||!bounds.every((v,i)=>v===WORLD[i])||
    !lower||![lower.minX,lower.minZ,lower.maxX,lower.maxZ].every(Number.isFinite)||
    (lower.minX<=R+1&&lower.maxX>=L-1&&lower.minZ<=B+1&&lower.maxZ>=T-1))return false;
 const a=g?.attributes,idx=g?.index?.array;
 if(!a||Object.keys(a).length!==3||!a.position||!a.uv||!a.normal||!idx||
    a.position.count!==TOTAL_VERTICES||a.uv.count!==TOTAL_VERTICES||a.normal.count!==TOTAL_VERTICES||
    a.position.itemSize!==3||a.uv.itemSize!==2||a.normal.itemSize!==3||
    idx.length!==TOTAL_INDICES||g.groups.length||Object.keys(g.morphAttributes).length)return false;
 const P=a.position.array,U=a.uv.array,N=a.normal.array;
 // The actual ordinary terrain patch uses this exact diagonal and index
 // ordering. Never operate on a heritage cut or an already refined mesh.
 for(let j=0;j<DIV;j++)for(let i=0;i<DIV;i++){
  const k=coarse(i,j),c=k+COLS,o=(j*DIV+i)*6;
  if(idx[o]!==k||idx[o+1]!==c||idx[o+2]!==k+1||
     idx[o+3]!==k+1||idx[o+4]!==c||idx[o+5]!==c+1)return false;
 }
 const actual=[];
 for(let j=0;j<=28;j++)for(let i=0;i<=8;i++){
  const X=L+i*STEP,Z=T+j*STEP,y=heightAt(X,Z);
  if(!Number.isFinite(y)||Math.fround(y)!==expected[j*9+i])return false;
  actual.push(y);
  if(i%4===0&&j%4===0){
   const k=coarse(I0+i/4,J0+j/4);
   if(P[k*3]!==X||P[k*3+2]!==Z||P[k*3+1]!==Math.fround(y))return false;
  }
 }
 // Reuse every original grid vertex. Interior additions sample heightAt;
 // outer edges stay on the original straight triangle edge in Float32.
 const pos=Array.from(P),uv=Array.from(U),oldNorm=N.slice(),fine=[],edgeNormals=[];
 for(let j=0;j<=28;j++)for(let i=0;i<=8;i++){
  const X=L+i*STEP,Z=T+j*STEP;
  if(i%4===0&&j%4===0){fine.push(coarse(I0+i/4,J0+j/4));continue;}
  let y=actual[j*9+i],u=(X-WORLD[0])/(WORLD[2]-WORLD[0]),v=1-(Z-WORLD[1])/(WORLD[3]-WORLD[1]),edge=null;
  if(i===0||i===8){
   const j0=Math.floor(j/4),k0=coarse(I0+i/4,J0+j0),k1=k0+COLS,f=(j%4)/4;
   if(j===28)return false;
   edge=[k0,k1,f];
  }else if(j===0||j===28){
   const i0=Math.floor(i/4),k0=coarse(I0+i0,J0+j/4),k1=k0+1,f=(i%4)/4;
   edge=[k0,k1,f];
  }
  const k=pos.length/3;
  if(edge){
   const [q,r,f]=edge;
   y=lerp(P[q*3+1],P[r*3+1],f);
   u=lerp(U[q*2],U[r*2],f);v=lerp(U[q*2+1],U[r*2+1],f);
   edgeNormals.push([k,...[0,1,2].map(n=>lerp(N[q*3+n],N[r*3+n],f))]);
  }
  fine.push(k);pos.push(X,y,Z);uv.push(u,v);
 }
 const indices=[];
 for(let j=0;j<DIV;j++)for(let i=0;i<DIV;i++){
  const o=(j*DIV+i)*6;
  if(i<I0||i>=I1||j<J0||j>=J1){indices.push(...idx.subarray(o,o+6));continue;}
  const u=(i-I0)*4,v=(j-J0)*4;
  for(let dv=0;dv<4;dv++)for(let du=0;du<4;du++){
   const k=(v+dv)*9+u+du,a0=fine[k],b0=fine[k+1],c0=fine[k+9],d0=fine[k+10];
   indices.push(a0,c0,b0,b0,c0,d0);
  }
 }
 indices.push(...idx.subarray(TOP_INDICES)); // original outer skirts
 if(pos.length/3!==TOTAL_VERTICES+237||indices.length!==TOTAL_INDICES+1260)return false;
 g.setAttribute('position',new Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(indices);
 g.deleteAttribute('normal');g.computeVertexNormals();
 const next=g.attributes.normal.array;
 // Interior normals may follow the finer facets. Keep the original normals
 // on every old vertex incident to an unchanged face (including boundary).
 for(let k=0;k<TOTAL_VERTICES;k++){
  const px=P[k*3],pz=P[k*3+2];
  if(k<GRID_VERTICES&&px>L&&px<R&&pz>T&&pz<B)continue;
  next.set(oldNorm.subarray(k*3,k*3+3),k*3);
 }
 // Linear edge normals exactly follow the old interpolation, just as y/uv.
 for(const [k,nx,ny,nz] of edgeNormals)next.set([nx,ny,nz],k*3);
 g.attributes.normal.needsUpdate=true;g.computeBoundingSphere();
 return true;
}
