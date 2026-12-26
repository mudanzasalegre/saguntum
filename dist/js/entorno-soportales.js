import {createPavingTessellator} from './conforming-paving.js';

// At the junction of 15 and 16 the two independently registered street
// fronts stop about 24 mm apart. Use the end of 15 for both sides of the
// shared cut. Clipping against the other registered owners still follows.
export function unirAlmudin(gallery,west){
 if(gallery?.length!==6||west?.length!==6)return;
 const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 if(distance(gallery[2],west[2])>.07||distance(gallery[3],west[3])>.12)return;
 gallery[2]=west[2];gallery[3]=west[3];
}

function platform(row){
 const mesh=row.group.children.find(o=>o.userData.component==='soportal-'+row.number&&
  o.userData.materialKind==='paving');
 const g=mesh?.geometry,p=g?.attributes.position;
 if(!p||g.index||p.count!==36)return;
 const {mx,mz,nx,nz}=row.front,corners=new Map();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),a=x-mx,b=z-mz;
  const u=a*nz-b*nx,v=a*nx+b*nz;
  const key=(u>0?1:0)+(v < -row.depth/2?2:0);
  if(!corners.has(key))corners.set(key,{x,z,indices:[]});
  const q=corners.get(key);
  if(q.x!==x||q.z!==z)return;
  q.indices.push(i);
 }
 if(corners.size!==4)return;
 return {mesh,g,p,row,corners:[0,1,2,3].map(k=>corners.get(k))};
}
function join(a,b){
 if(!a||!b)return;
 const dist=(i,j)=>Math.hypot(a.corners[i].x-b.corners[j].x,a.corners[i].z-b.corners[j].z);
 for(const i of [0,1])for(const j of [0,1]){
  if(dist(i,j)>.05||dist(i+2,j+2)>.06)continue;
  // Close the side of the lower platform up to the higher one, retaining
  // both top elevations, the street-facing columns and all door clearances.
  const [from,to,k,l]=a.row.base>=b.row.base?[a,b,i,j]:[b,a,j,i];
  for(const back of [0,2]){
   const src=from.corners[k+back],dst=to.corners[l+back];
   dst.x=src.x;dst.z=src.z;
   for(const n of dst.indices){to.p.setX(n,dst.x);to.p.setZ(n,dst.z);}
  }
  to.p.needsUpdate=true;
  to.g.computeVertexNormals();
  return;
 }
}

export function asentarPorticos(bindings,initial){
 const platforms=new Map();
 for(const entry of bindings){
  const slab=platform(entry);
  if(slab)platforms.set(entry.number,slab);
 }
 for(const [a,b] of [[11,12],[3,4],[15,16]])join(platforms.get(a),platforms.get(b));
 function adjust(ground){
  const surface=createPavingTessellator(ground);
  for(const {row,corners,g,p} of platforms.values()){
   let bottom=-.30;
   // Seat the skirt through the 105 mm wearing course and at least 40 mm
   // into the substrate. Keep the same depth on all four sides.
   for(const [a,b] of [[0,1],[1,3],[3,2],[2,0]]){
    surface.edge(corners[a],corners[b],(a,b)=>{
     bottom=Math.min(bottom,Math.min(a[1],b[1])-row.base-.145);
    });
   }
   for(let i=0;i<p.count;i++)if(p.getY(i)<0)p.setY(i,bottom);
   p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere();
  }
 }
 adjust(initial);
 return adjust;
}
