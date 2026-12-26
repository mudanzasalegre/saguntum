import {Box3,Vector3} from 'three';

// Sample the actual top faces of the locally drawn Atlas paving. The same cells
// both hide underlying road fragments and support the visitor on stairs/paths.
export const noSurface=-32768;
function pavement(mesh,context){
 if(!mesh.isMesh||mesh.isInstancedMesh)return false;
 if(context.surfaces?.getObjectById(mesh.id))return true;
 const group=mesh.parent?.name||'';
 const kind=mesh.userData.materialKind||'';
 // The Salvador precinct models its mapped steps as separate treads.
 // Reuse those top faces for support and masking; do not broaden the rule
 // to sculptural steps or stairs from other heritage scenes.
 if(kind==='stairs'&&mesh.userData.salvadorContext===true)return true;
 if(/^(Pavimento|Plaça de Cervantes|Escalinata norte)/i.test(group))
  return !['wood','metal','glass','foliage','wall','joints'].includes(kind);
 return ['asphalt','paving','gravel','garden','earth','grass','road-paint','planting','paving-inset'].includes(kind)||
        kind==='concrete'&&/aceras y suelo exterior|rotonda, plaza|pavimentos/i.test(group);
}
export function sampleAtlasPavement(context,arcade,select=pavement,maxDimension=896,originSelector){
 // A detached Salvador stair can extend the mask; preserve the grid of the
 // pre-existing plaza and streets so all their centres continue to sample
 // the same part of the terrain.
 if(!originSelector&&select===pavement&&context.group.userData.id==='salvador-context'){
  originSelector=m=>!(m.userData.materialKind==='stairs'&&m.userData.salvadorContext===true);
 }
 const bounds=new Box3(),originBounds=originSelector?new Box3():null,surfaces=[];
 function add(mesh){
  mesh.geometry.computeBoundingBox();const world=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld);
  bounds.union(world);if(originBounds&&originSelector(mesh))originBounds.union(world);surfaces.push(mesh);
 }
 context.group.traverseVisible(mesh=>{if(select(mesh,context))add(mesh);});
 arcade?.traverseVisible(mesh=>{if(mesh.isMesh&&mesh.userData.materialKind==='paving')add(mesh);});
 if(!surfaces.length||bounds.isEmpty())return null;
 let left=Math.floor(bounds.min.x)-1,top=Math.floor(bounds.min.z)-1;
 const right=Math.ceil(bounds.max.x)+1,bottom=Math.ceil(bounds.max.z)+1;
 const metres=Math.max(.32,Math.max(right-left,bottom-top)/maxDimension);
 if(originBounds&&!originBounds.isEmpty()){
  // New detached surfaces must not shift raster samples at an established step.
  const x=Math.floor(originBounds.min.x)-1,z=Math.floor(originBounds.min.z)-1;
  left=x+Math.floor((left-x)/metres)*metres;top=z+Math.floor((top-z)/metres)*metres;
 }
 const width=Math.ceil((right-left)/metres),height=Math.ceil((bottom-top)/metres);
 const heights=new Int16Array(width*height);heights.fill(noSurface);
 const a=new Vector3(),b=new Vector3(),c=new Vector3();
 let coverage=0,triangles=0;
 for(const mesh of surfaces){
  const pos=mesh.geometry.entornoRasante??mesh.geometry.attributes.position,index=mesh.geometry.index,step=index?.count??pos.count;
  for(let i=0;i<step;i+=3){
   a.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
   b.fromBufferAttribute(pos,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrixWorld);
   c.fromBufferAttribute(pos,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrixWorld);
   const ux=b.x-a.x,uz=b.z-a.z,uy=b.y-a.y,vx=c.x-a.x,vz=c.z-a.z,vy=c.y-a.y;
   const det=ux*vz-uz*vx;
   if(Math.abs(det)<1e-8)continue;
   const gx=(uy*vz-vy*uz)/det,gz=(ux*vy-vx*uy)/det;
   if(gx*gx+gz*gz>1.5)continue;
   triangles++;
   const x0=Math.max(0,Math.ceil((Math.min(a.x,b.x,c.x)-left)/metres-.5));
   const x1=Math.min(width-1,Math.floor((Math.max(a.x,b.x,c.x)-left)/metres-.5));
   const z0=Math.max(0,Math.ceil((Math.min(a.z,b.z,c.z)-top)/metres-.5));
   const z1=Math.min(height-1,Math.floor((Math.max(a.z,b.z,c.z)-top)/metres-.5));
   for(let iz=z0;iz<=z1;iz++){
    const dz=top+(iz+.5)*metres-a.z;
    for(let ix=x0;ix<=x1;ix++){
     const dx=left+(ix+.5)*metres-a.x;
     const s=(dx*vz-dz*vx)/det,t=(ux*dz-uz*dx)/det;
     if(s<0||t<0||s+t>1)continue;
     const cell=iz*width+ix,elevation=Math.round((a.y+gx*dx+gz*dz)*100);
     if(heights[cell]===noSurface)coverage++;
     if(elevation>heights[cell])heights[cell]=elevation;
    }
   }
  }
 }
 return coverage?{left,top,width,height,metres,heights,coverage,triangles}:null;
}
// Explicitly tagged public decks stand above the DEM, including over water.
// Keep this sampler independent of the masks which suppress duplicate roads.
export function samplePublicDeck(group){
 return sampleAtlasPavement({group},null,m=>m.isMesh&&m.userData.publicWalkingSurface===true,2048,m=>m.userData.publicDeckGridOrigin===true);
}
// Read the tops of the authored Tarongers stair only. A coarse raster would
// shift the narrow tread edges and would also reclassify neighbouring walls.
export function sampleSantaMariaWestSteps(context){
 const triangles=[],bounds=new Box3(),a=new Vector3(),b=new Vector3(),c=new Vector3();
 context?.traverseVisible(mesh=>{
  if(mesh.userData.santaMariaWestApproach!==true)return;
  const pos=mesh.geometry.attributes.position,index=mesh.geometry.index;
  for(let i=0;i<(index?.count??pos.count);i+=3){
   a.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
   b.fromBufferAttribute(pos,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrixWorld);
   c.fromBufferAttribute(pos,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrixWorld);
   if(Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)>.001)continue;
   const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,det=ux*vz-uz*vx;
   if(det>=-1e-8)continue; // upward faces only; ignore the underside
   triangles.push([a.x,a.y,a.z,ux,uz,vx,vz,1/det]);bounds.expandByPoint(a).expandByPoint(b).expandByPoint(c);
  }
 });
 if(!triangles.length)return null;
 const eps=1e-5;
 return (x,z)=>{
  if(x<bounds.min.x-eps||x>bounds.max.x+eps||z<bounds.min.z-eps||z>bounds.max.z+eps)return null;
  let height=null;
  for(const [ax,y,az,ux,uz,vx,vz,inverse] of triangles){
   const dx=x-ax,dz=z-az,s=(dx*vz-dz*vx)*inverse,t=(ux*dz-uz*dx)*inverse;
   if(s>=-eps&&t>=-eps&&s+t<=1+eps&&(height===null||y>height))height=y;
  }
  return height;
 };
}
export function heightOnPavement(grid,x,z){
 if(!grid)return null;
 const col=Math.floor((x-grid.left)/grid.metres),row=Math.floor((z-grid.top)/grid.metres);
 if(col<0||row<0||col>=grid.width||row>=grid.height)return null;
 const cm=grid.heights[row*grid.width+col];
 return cm===noSurface?null:cm*.01;
}
