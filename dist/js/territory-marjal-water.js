import * as THREE from 'three';
import {createLandscapeWaterGeometry,createLandscapeWaterMask} from './landscape-environment.js';

// One documented, stable basin. Adjacent water and the intermittent zone
// deliberately stay as orthophotography. Reuse the classic Atlas surface,
// but do not use its depression of the ground, or its planar reflections.
export const MARJAL_PILOT_ID='osm-1134806034-0';

export function sampleMarjalWaterContact(surface,heightAt) {
  const count={inside:0,under:0,edge:0,edgeUnder:0};
  for(let z=surface.minZ+1;z<surface.maxZ;z+=2)for(let x=surface.minX+1;x<surface.maxX;x+=2){
    if(!surface.contains(x,z))continue;
    count.inside++;
    if(heightAt(x,z)<surface.levelM)count.under++;
  }
  for(const ring of [surface.outer,...surface.holes])for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],n=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2));
    for(let k=0;k<n;k++){
      const t=k/n;
      count.edge++;
      if(heightAt(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)<surface.levelM)count.edgeUnder++;
    }
  }
  return count;
}

const MAX_EDITORIAL_OPACITY=.34;
export function decodeMarjalPilotStyle(style,surface) {
  if(style?.version!==1||style.id!==MARJAL_PILOT_ID||style.maximumOpacity!==MAX_EDITORIAL_OPACITY)return null;
  const {bounds,width,height,rle4}=style;
  const size=width*height;
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<4||height<4||width>128||height>128||
    !Array.isArray(bounds)||bounds.length!==4||!bounds.every(Number.isFinite)||bounds[2]<=bounds[0]||bounds[3]<=bounds[1]||
    typeof rle4!=='string'||rle4.length>size*3)return null;
  if(!bounds.every((x,i)=>Math.abs(x-[surface.minX,surface.minZ,surface.maxX,surface.maxZ][i])<.025))return null;
  let codes;
  try {codes=atob(rle4);} catch {return null;}
  if(codes.length%2!==0)return null;
  const texels=new Uint8Array(size*4);
  let pixel=0,painted=0;
  for(let i=0;i<codes.length;i+=2){
    const count=codes.charCodeAt(i),weight=codes.charCodeAt(i+1);
    if(!count||weight>15||count>size-pixel)return null;
    const value=17*weight;
    if(value)painted+=count;
    for(let n=0;n<count;n++,pixel++){
      const p=pixel*4;texels[p]=texels[p+1]=texels[p+2]=value;texels[p+3]=255;
    }
  }
  if(pixel!==size||painted<size*.10)return null;
  return {bounds,width,height,texels};
}

function colorAndUV(geometry,decoded){
  const {bounds:[left,top,right,bottom],width,height,texels}=decoded;
  const texture=new THREE.DataTexture(texels,width,height,THREE.RGBAFormat);
  texture.name='Marjal · transparencia editorial ICV 2025';
  texture.minFilter=THREE.LinearFilter;
  texture.magFilter=THREE.LinearFilter;
  texture.needsUpdate=true;
  const position=geometry.attributes.position,uv=geometry.attributes.uv;
  // ShapeGeometry stores x east and y opposite terrain z. The alpha
  // source is row-major north to south, with texels sampled at centres.
  for(let i=0;i<position.count;i++){
    const u=(position.getX(i)-left)/(right-left),v=(-position.getY(i)-top)/(bottom-top);
    uv.setXY(i,(u*(width-1)+.5)/width,(v*(height-1)+.5)/height);
  }
  // No reflections, full opacity, coast material or terrain edit here.
  // Read the original ortho under the surface, even in the body of the pond.
  return new THREE.MeshStandardMaterial({color:0x6d5946,roughness:.88,metalness:0,
    transparent:true,opacity:MAX_EDITORIAL_OPACITY,depthWrite:false,alphaMap:texture});
}

export function createMarjalInlandPreview({data,style,project,heightAt}) {
  const chosen=data.region==='marjal'&&data.surfaces?.find(surface=>surface.id===MARJAL_PILOT_ID&&surface.kind==='lagoon');
  if(!chosen)return null;
  const [surface]=createLandscapeWaterMask({surfaces:[chosen]},project).surfaces;
  if(!surface)return null;
  const contact=sampleMarjalWaterContact(surface,heightAt);
  // A future DEM or editorial update must not justify raising the plane
  // or depressing the grid just to pass the check.
  if(contact.inside<150||contact.under/contact.inside<.90||contact.edgeUnder/contact.edge<.75)return null;
  const decoded=decodeMarjalPilotStyle(style,surface);
  // A stale crop must not fall back to the blue opaque V2 plane.
  if(!decoded)return null;
  const geometry=createLandscapeWaterGeometry([surface]);
  const material=colorAndUV(geometry,decoded);
  const mesh=new THREE.Mesh(geometry,material);
  mesh.name='Marjal dels Moros · lámina cartografiada (piloto)';
  mesh.rotation.x=-Math.PI/2;
  mesh.position.y=surface.levelM;
  mesh.userData={marjalPilotWater:true,surfaceId:surface.id,levelM:surface.levelM,contact,materialVariant:"ortofoto-con-velo"};
  return mesh;
}

// The heritage streaming item can be native or deserialized from the worker.
// Attach a world-aligned child to either representation without editing the
// worker payload, and release it together with the item as the visitor leaves.
export function attachMarjalInlandPreview(group,mesh) {
  if(!mesh)return;
  group.updateWorldMatrix(true,false);
  // registerFrame carries a small shear; Object3D.applyMatrix4() decomposes
  // its inverse into rotation/scale and tilts world-scale water vertices.
  // Keep the entire affine matrix instead of round-tripping through TRS.
  mesh.updateMatrix();
  mesh.matrix.premultiply(group.matrixWorld.clone().invert());
  mesh.matrixAutoUpdate=false;
  group.add(mesh);
}
