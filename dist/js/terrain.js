import {indexedNormals} from './atlas-indexed-normals.js';
import {fetchAtlasResource} from './atlas-runtime-json.js';
import {naturalPixels,terrainTint} from './atlas-appearance.js';
import * as THREE from 'three';
import {textureDimensions} from './atlas-render-policy.js';
export function createHeightSampler(data){
 const {width,height,elevations,bounds}=data;
 return function(x,z){
  let fx=Math.max(0,Math.min(width-1,(x-bounds.minX)/(bounds.maxX-bounds.minX)*(width-1))),fz=Math.max(0,Math.min(height-1,(z-bounds.minZ)/(bounds.maxZ-bounds.minZ)*(height-1)));
  const ix=Math.floor(fx),iz=Math.floor(fz),nx=Math.min(ix+1,width-1),nz=Math.min(iz+1,height-1);fx-=ix;fz-=iz;
  const a=elevations[iz*width+ix],b=elevations[iz*width+nx],c=elevations[nz*width+ix],d=elevations[nz*width+nx];
  return (a+(b-a)*fx)*(1-fz)+(c+(d-c)*fx)*fz;
 };
}
export const terrainShape={cx:50,cz:170,rx:990,rz:800};
export function inBounds(x,z,margin=0){const s=terrainShape;return ((x-s.cx)/(s.rx-margin))**2+((z-s.cz)/(s.rz-margin))**2<1;}
// Keep only compact grid lookup tables and the geometry's own Float32 positions.
// The diagonal matches the fan used below; clipped ellipse cells use the source query.
function createMeshHeightSampler(xs,zs,vertices,positions,fallback,detail){
 const width=xs.length;
 // Millions of pavement samples follow short adjoining edges. A small
 // lookup table starts each search at the left of its interval. The actual
 // float32 axis still determines the exact cell, including narrow end cells.
 function locate(axis){
  const first=axis[0],last=axis.length-1;
  const scale=2048/(axis[last]-first),start=new Uint32Array(2049);
  let i=0;
  for(let k=0;k<start.length;k++){
   while(i+1<last&&(axis[i+1]-first)*scale<=k)i++;
   start[k]=i;
  }
  return value=>{
   let i=start[Math.floor((value-first)*scale)]||0;
   while(i>0&&axis[i]>value)i--;
   while(i+1<last&&axis[i+1]<=value)i++;
   return i;
  };
 }
 const column=locate(xs),rowAt=locate(zs);
 return function(x,z){
  if(x<xs[0]||x>xs[xs.length-1]||z<zs[0]||z>zs[zs.length-1])return fallback(x,z);
  const col=column(x),row=rowAt(z),i=row*width+col;
  let a=vertices[i],b=vertices[i+width],c=vertices[i+width+1],d=vertices[i+1];
  if(a<0||b<0||c<0||d<0)return fallback(x,z);
  let u=(x-xs[col])/(xs[col+1]-xs[col]),v=(z-zs[row])/(zs[row+1]-zs[row]);
  const local=detail.get(i);
  if(local){
   const {nx,nz,grid}=local,w=nx+1,l=Math.min(nx-1,Math.floor(u*nx)),t=Math.min(nz-1,Math.floor(v*nz)),k=t*w+l;
   a=grid[k];b=grid[k+w];c=grid[k+w+1];d=grid[k+1];u=u*nx-l;v=v*nz-t;
  }
  const ya=positions[a*3+1],yb=positions[b*3+1],yc=positions[c*3+1],yd=positions[d*3+1];
  return v>=u?ya+(yc-yb)*u+(yb-ya)*v:ya+(yd-ya)*u+(yc-yd)*v;
 };
}

// Subdivide only selected coarse terrain cells. At an unrefined neighbour the
// new edge vertices stay on the original straight edge, so there is no crack
// or shift of the city grid. Geometry and height queries share the same split.
function refineTerrainCells({areas,xs,zs,vertices,positions,indices,eligible,add,sample,queryOnly}){
 const detail=new Map(),width=xs.length;
 if(!areas.length)return {detail,indices};
 const marked=new Map();
 for(const [key,{offset,area}] of eligible){
  const row=Math.floor(key/width),col=key%width;
  if(xs[col]>=area.maxX||xs[col+1]<=area.minX||zs[row]>=area.maxZ||zs[row+1]<=area.minZ)continue;
  const span=Math.max(xs[col+1]-xs[col],zs[row+1]-zs[row]);
  if(span>area.step+1e-6)marked.set(key,{offset,area,nx:Math.ceil((xs[col+1]-xs[col])/area.step),nz:Math.ceil((zs[row+1]-zs[row])/area.step)});
 }
 // Desktop and phone have different coarse steps. Use one subdivision
 // count across adjacent selected cells to share every point on their edges.
 const splits=new Map();
 for(const c of marked.values()){
  const max=splits.get(c.area)||[1,1];
  splits.set(c.area,[Math.max(max[0],c.nx),Math.max(max[1],c.nz)]);
 }
 // Marked cells retain row-major insertion order and never overlap.
 // Copy untouched triangles in runs instead of searching once per index.
 const refined=[],mix=(a,b,t)=>a+(b-a)*t;
 let next=0;
 for(const [key,{offset,area}] of marked){
  const [nx,nz]=splits.get(area),w=nx+1;
  const row=Math.floor(key/width),col=key%width;
  const a=vertices[key],b=vertices[key+width],c=vertices[key+width+1],d=vertices[key+1];
  const y=id=>positions[id*3+1];
  const boundary=[key-width,key+width,key-1,key+1].map(k=>marked.get(k)?.area!==area);
  const grid=new Int32Array(w*(nz+1)),sub=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/nz,x=mix(xs[col],xs[col+1],u),z=mix(zs[row],zs[row+1],v);
   let h; // Coarse vertices, including any foundation caps, are kept.
   if((j===0||j===nz)&&(i===0||i===nx)){
    grid[j*w+i]=j===0?(i===0?a:d):(i===0?b:c);
    continue;
   }
   if(j===0&&boundary[0])h=mix(y(a),y(d),u);
   else if(j===nz&&boundary[1])h=mix(y(b),y(c),u);
   else if(i===0&&boundary[2])h=mix(y(a),y(b),v);
   else if(i===nx&&boundary[3])h=mix(y(d),y(c),v);
   else h=sample(x,z);
   grid[j*w+i]=add({x,z},h);
  }
  detail.set(key,{nx,nz,grid});
  if(queryOnly)continue;
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const k=j*w+i;sub.push(grid[k],grid[k+w],grid[k+w+1],grid[k],grid[k+w+1],grid[k+1]);
  }
  for(;next<offset;next++)refined.push(indices[next]);
  refined.push(...sub);next=offset+6;
 }
 if(!detail.size||queryOnly)return {detail,indices};
 for(;next<indices.length;next++)refined.push(indices[next]);
 return {detail,indices:refined};
}

// A denser, regular mesh through the historic centre avoids the very long
// triangles of a radial fan. This is display tessellation, not survey accuracy.
export function buildTerrainGeometry(data,sample,patches=[],options={}){
 const {bounds}=data,s=options.shape||terrainShape,core=options.core||{minX:-360,maxX:620,minZ:-180,maxZ:550},coreStep=options.coreStep||2.5,outerStep=options.outerStep||10;
 function axis(min,max,lo,hi,extendWest){
  const a=[min];
  for(let v=min;v<max;){
   const start=v,step=v>=lo&&v<hi?coreStep:outerStep;
   v=Math.min(max,v+step);
   // Subdivide the western cells without moving their original edges.
   // The fine grid and the eastern part of the view keep the same phase.
   if(start<lo&&Number.isFinite(extendWest)&&v>extendWest){
    const parts=Math.ceil((v-start)/coreStep);
    for(let i=1;i<parts;i++)a.push(start+(v-start)*i/parts);
   }
   a.push(v);
  }
  return a;
 }
 const xs=axis(s.cx-s.rx,s.cx+s.rx,core.minX,core.maxX,options.extendFineGridWest),zs=axis(s.cz-s.rz,s.cz+s.rz,core.minZ,core.maxZ),positions=[],originalHeights=[],uvs=[],indices=[],edge=[],cache=new Map();
 const areas=Array.isArray(options.localDetail)?options.localDetail:options.localDetail?[options.localDetail]:[],eligible=new Map();
 const gridVertices=new Int32Array(xs.length*zs.length).fill(-1);
 // The reference and intermediate grids supply height queries only. Keep
 // their exact Float32 heights and splits, without building throwaway GPU
 // buffers for UVs, normals or triangles.
 const queryOnly=!!options.queryOnly;
 const corners=new Int32Array(gridVertices.length).fill(-1);
 const rawCorners=options.keepSourceHeights?new Float64Array(gridVertices.length):null;
 const horizontal=xs.map(x=>((x-s.cx)/s.rx)**2),vertical=zs.map(z=>((z-s.cz)/s.rz)**2);
 // A triangle spanning a foundation edge can interpolate above its flat floor
 // even when all sample queries honor that floor. Lower only the shared vertices
 // of cells that actually intersect a foundation; leave the survey data intact.
 const foundationCaps=new Map(),gradedCaps=new Map(),clearance=.03;
 const validPatches=patches.filter(p=>p.polygon?.length>=3&&Number.isFinite(p.height)&&p.polygon.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.z)));
 function cellAt(a,v){let lo=0,hi=a.length-1;while(lo+1<hi){const mid=(lo+hi)>>1;if(a[mid]<=v)lo=mid;else hi=mid;}return Math.max(0,Math.min(a.length-2,lo));}
 function polygonContains(x,z,p){let within=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i].z>z)!==(p[j].z>z)&&x<(p[j].x-p[i].x)*(z-p[i].z)/(p[j].z-p[i].z)+p[i].x)within=!within;return within;}
 function segmentMeetsCell(a,b,x0,x1,z0,z1){
  let enter=0,exit=1;
  for(const [origin,delta,min,max]of[[a.x,b.x-a.x,x0,x1],[a.z,b.z-a.z,z0,z1]]){
   if(Math.abs(delta)<1e-12){if(origin<min-1e-8||origin>max+1e-8)return false;continue;}
   const u=(min-origin)/delta,v=(max-origin)/delta;enter=Math.max(enter,Math.min(u,v));exit=Math.min(exit,Math.max(u,v));if(enter>exit+1e-10)return false;
  }
  return true;
 }
 function cellMeetsPolygon(x0,x1,z0,z1,p){
  if(p.some(v=>v.x>=x0&&v.x<=x1&&v.z>=z0&&v.z<=z1))return true;
  if([[x0,z0],[x0,z1],[x1,z1],[x1,z0]].some(([x,z])=>polygonContains(x,z,p)))return true;
  for(let i=0;i<p.length;i++)if(segmentMeetsCell(p[i],p[(i+1)%p.length],x0,x1,z0,z1))return true;
  return false;
 }
 for(const patch of validPatches){
  const px=patch.polygon.map(v=>v.x),pz=patch.polygon.map(v=>v.z),x0=Math.min(...px),x1=Math.max(...px),z0=Math.min(...pz),z1=Math.max(...pz);
  if(x1<xs[0]||x0>xs.at(-1)||z1<zs[0]||z0>zs.at(-1))continue;
  for(let row=cellAt(zs,z0-1e-8);row<=cellAt(zs,z1+1e-8);row++)for(let col=cellAt(xs,x0-1e-8);col<=cellAt(xs,x1+1e-8);col++){
   if(!cellMeetsPolygon(xs[col],xs[col+1],zs[row],zs[row+1],patch.polygon))continue;
   const key=row*(xs.length-1)+col;
   if(patch.heightAt){
    const planes=gradedCaps.get(key)||[];planes.push(patch.heightAt);gradedCaps.set(key,planes);continue;
   }
   const cap=patch.height-clearance;foundationCaps.set(key,Math.min(foundationCaps.get(key)??Infinity,cap));
  }
 }
 const inside=p=>((p.x-s.cx)/s.rx)**2+((p.z-s.cz)/s.rz)**2<=1.000000001;
 function put(x,z,y){
  const i=positions.length/3;
  positions.push(x,y,z);
  if(!queryOnly){
   originalHeights.push(y);
   uvs.push((x-bounds.minX)/(bounds.maxX-bounds.minX),1-(z-bounds.minZ)/(bounds.maxZ-bounds.minZ));
  }
  return i;
 }
 function add(p,h){
  const key=`${p.x.toFixed(4)},${p.z.toFixed(4)}`;
  const existing=cache.get(key);
  if(existing!==undefined)return existing;
  const i=put(p.x,p.z,h??sample(p.x,p.z));
  cache.set(key,i);return i;
 }
 // Regular corners already have an unambiguous integer address. Only
 // ellipse intersections and off-grid refinements need coordinate keys.
 // Keep clipped corners separate from the complete-cell query index.
 const rim=1-.001/Math.min(s.rx,s.rz);
 function corner(col,row){
  const key=row*xs.length+col;
  if(corners[key]!==-1)return corners[key];
  const x=xs[col],z=zs[row];
  if(horizontal[col]+vertical[row]>=rim)return corners[key]=add({x,z});
  const height=options.cornerHeight?options.cornerHeight(key,x,z):sample(x,z);
  if(rawCorners)rawCorners[key]=height;
  return corners[key]=put(x,z,height);
 }
 function writeCell(row,col,a,b,c,d){
  const i=row*xs.length+col,cell=i-row;
  gridVertices[i]=a;gridVertices[i+xs.length]=b;
  gridVertices[i+xs.length+1]=c;gridVertices[i+1]=d;
  const cap=foundationCaps.get(cell),planes=gradedCaps.get(cell);
  if(planes||cap!==undefined){
   for(const v of [a,b,c,d]){
    if(planes)for(const level of planes)positions[v*3+1]=Math.min(positions[v*3+1],level(positions[v*3],positions[v*3+2])-clearance);
    if(cap!==undefined)positions[v*3+1]=Math.min(positions[v*3+1],cap);
   }
  }else if(areas.length){
   for(const area of areas)if(xs[col]<area.maxX&&xs[col+1]>area.minX&&zs[row]<area.maxZ&&zs[row+1]>area.minZ){
    eligible.set(i,{offset:indices.length,area});break;
   }
  }
  if(!queryOnly)indices.push(a,b,c,a,c,d);
 }
 function crossing(a,b){const dx=(b.x-a.x)/s.rx,dz=(b.z-a.z)/s.rz,ax=(a.x-s.cx)/s.rx,az=(a.z-s.cz)/s.rz,A=dx*dx+dz*dz,B=2*(ax*dx+az*dz),C=ax*ax+az*az-1,D=B*B-4*A*C;if(D<0)return[];return[(-B-Math.sqrt(D))/(2*A),(-B+Math.sqrt(D))/(2*A)].filter(t=>t>1e-7&&t<1-1e-7).map(t=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}));}
 for(let row=0;row<zs.length-1;row++)for(let col=0;col<xs.length-1;col++){
   if(Math.max(horizontal[col],horizontal[col+1])+Math.max(vertical[row],vertical[row+1])<rim){
    writeCell(row,col,corner(col,row),corner(col,row+1),corner(col+1,row+1),corner(col+1,row));
    continue;
   }
   const q=[{x:xs[col],z:zs[row]},{x:xs[col],z:zs[row+1]},{x:xs[col+1],z:zs[row+1]},{x:xs[col+1],z:zs[row]}],p=[];
   for(let i=0;i<4;i++){if(inside(q[i])){p.push(q[i]);if(Math.abs(((q[i].x-s.cx)/s.rx)**2+((q[i].z-s.cz)/s.rz)**2-1)<1e-9)edge.push(q[i]);}for(const c of crossing(q[i],q[(i+1)%4])){p.push(c);edge.push(c);}}
   if(p.length<3)continue;
   const id=[...new Set(p.map(point=>{
    const i=q.indexOf(point);
    if(i===-1)return add(point);
    return corner(col+Number(i>1),row+Number(i===1||i===2));
   }))],cap=foundationCaps.get(row*(xs.length-1)+col);
   if(id.length===4&&q.every(inside)){writeCell(row,col,...id);continue;}
   const planes=gradedCaps.get(row*(xs.length-1)+col);
   if(planes)for(const i of id)for(const level of planes)positions[i*3+1]=Math.min(positions[i*3+1],level(positions[i*3],positions[i*3+2])-clearance);
   if(cap!==undefined)for(const i of id)positions[i*3+1]=Math.min(positions[i*3+1],cap);
   if(queryOnly)continue;
   for(let i=1;i<id.length-1;i++)if(id[0]!==id[i]&&id[i]!==id[i+1]&&id[0]!==id[i+1])indices.push(id[0],id[i],id[i+1]);
 }
 const refined=refineTerrainCells({areas,xs,zs,vertices:gridVertices,positions,indices,eligible,add,sample,queryOnly});
 if(queryOnly)return {rawCorners,meshHeightAt:createMeshHeightSampler(Float32Array.from(xs),Float32Array.from(zs),gridVertices,Float32Array.from(positions),sample,refined.detail)};
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));geo.setIndex(refined.indices);indexedNormals(geo);geo.computeBoundingSphere();
 const border=[...new Map(edge.map(p=>[`${p.x.toFixed(4)},${p.z.toFixed(4)}`,p])).values()].map(p=>({...p,y:positions[cache.get(`${p.x.toFixed(4)},${p.z.toFixed(4)}`)*3+1]})).sort((a,b)=>Math.atan2(a.z-s.cz,a.x-s.cx)-Math.atan2(b.z-s.cz,b.x-s.cx));
 let adjustedVertices=0,maximumLowering=0;for(let i=0;i<originalHeights.length;i++){const lowering=originalHeights[i]-positions[i*3+1];if(lowering>1e-8){adjustedVertices++;maximumLowering=Math.max(maximumLowering,lowering);}}
 geo.userData={locallyRefinedCells:refined.detail.size,coreMeshSpacingM:coreStep,outerMeshSpacingM:outerStep,sourceSampleCount:data.width*data.height,foundationAdjustment:{method:'Downward caps on shared vertices of cells intersecting a model foundation polygon; visual accommodation, not altered survey measurements.',patchCount:validPatches.length,intersectingCells:foundationCaps.size,adjustedVertices,maximumLoweringM:maximumLowering,clearanceM:clearance,groundQueryNote:'Analytical ground queries retain foundation levels. Future pedestrian collision must account for this rendered mesh accommodation and floor meshes.'}};
 const meshHeightAt=createMeshHeightSampler(Float32Array.from(xs),Float32Array.from(zs),gridVertices,geo.attributes.position.array,sample,refined.detail);
 return {geometry:geo,border,meshHeightAt};
}
export async function createTerrain({data,heightAt,surfaceHeight,renderer,patches=[],shape=terrainShape,photoUrl='./assets/data/orthophoto.jpg',meshOptions={},photoCanvas=null,localSurface=null,cooperate,photography}){
 const group=new THREE.Group();group.name='relieve-IGN';const {bounds}=data,s=shape;
 const sample=(x,z)=>surfaceHeight?surfaceHeight(x,z,heightAt(x,z)):heightAt(x,z);
 // Keep the source grid and the original ground sampling around the active visit.
 // The wider city can be represented by fewer vertices at the phone's viewing distance.
 if(renderer.atlasPhone){
  const focus=renderer.atlasFocus,spacing=meshOptions.coreStep||2.5;
  meshOptions={...meshOptions,coreStep:focus?spacing:Math.max(9,spacing),outerStep:Math.max(24,meshOptions.outerStep||0)};
  if(focus){
   meshOptions.core={minX:focus.x-190,maxX:focus.x+190,minZ:focus.z-190,maxZ:focus.z+190};
   if(Number.isFinite(meshOptions.phoneCoreMinX)&&meshOptions.phoneCoreMinX<meshOptions.core.minX){
    meshOptions.extendFineGridWest=meshOptions.phoneCoreMinX;
   }
  }
 }
 // A geographic crop as a sculpted landscape. Elliptical border is presentation only.
 // Both grids have the same axes and outline. Save the original doubles
 // before applying foundation caps. Only reuse them on the regular grid,
 // never at a clipped boundary, a subdivision or on the final overlay.
 if(cooperate)await cooperate();
 const architecture=buildTerrainGeometry(data,sample,patches,{...meshOptions,shape,queryOnly:!!localSurface,keepSourceHeights:!!localSurface});
 if(cooperate)await cooperate();
 const localOptions=localSurface?{...meshOptions,shape,localDetail:[localSurface.detail,...(meshOptions.localDetail||[])],queryOnly:!!localSurface.overlay}:null;
 const local=localSurface?buildTerrainGeometry(data,(x,z)=>localSurface.grade(x,z,sample(x,z)),patches,
   {...localOptions,cornerHeight:(key,x,z)=>localSurface.grade(x,z,architecture.rawCorners[key])}):architecture;
 if(localSurface)architecture.rawCorners=null;
 // Resume from the existing fine triangulation, not from raw altitudes.
 // Adding a detail area can otherwise resample the unmodified track nearby.
 if(cooperate)await cooperate();
 const overlay=localSurface?.overlay;
 const refined=overlay?buildTerrainGeometry(data,(x,z)=>overlay.grade(x,z,local.meshHeightAt(x,z)),patches,
   {...localOptions,queryOnly:false,localDetail:[...localOptions.localDetail,overlay.detail,...(overlay.additionalDetails??[])]}):local;
 const {geometry:geo,border}=refined,meshHeightAt=overlay?.postMesh?.(geo,refined.meshHeightAt)??refined.meshHeightAt,segments=border.length,architectureHeightAt=architecture.meshHeightAt;
 if(cooperate)await cooperate();
 let photo,natural,textureWarning=null;
 // Only full, identically registered photographs can be carried to another
 // drawing. Sagunto's focus-dependent mosaic always uses the normal path.
 if(photography){
  ({photo,natural}=photography);
 }else try{
  const limit=Math.min(renderer.capabilities.maxTextureSize,renderer.atlasProfile?.textureSize??4096);
  if(photoCanvas)photo=new THREE.CanvasTexture(await photoCanvas(limit));
  // Resize while decoding where supported so the GPU never receives the full regional JPEG.
  if(!photo&&renderer.atlasPhone&&typeof createImageBitmap==='function'){
   try{
    const response=await fetchAtlasResource(new URL(photoUrl,document.baseURI));
    if(!response.ok)throw Error('Ortofoto no disponible');
    const bitmap=await createImageBitmap(await response.blob(),{resizeWidth:limit,resizeQuality:'high'});
    try{
     const [w,h]=textureDimensions(bitmap.width,bitmap.height,limit);
     const scaled=document.createElement('canvas');scaled.width=w;scaled.height=h;
     const context=scaled.getContext('2d');if(!context)throw Error('Canvas de ortofoto no disponible');
     context.drawImage(bitmap,0,0,w,h);photo=new THREE.CanvasTexture(scaled);
    }finally{bitmap.close();}
   }catch{/* Safari versions with partial bitmap support use the standard loader. */}
  }
  if(!photo)photo=await new THREE.TextureLoader().loadAsync(photoUrl);
  const [width,height]=textureDimensions(photo.image.width,photo.image.height,limit);
  if(width!==photo.image.width||height!==photo.image.height){
   const scaled=document.createElement('canvas');scaled.width=width;scaled.height=height;
   const context=scaled.getContext('2d');if(!context)throw Error('Canvas de ortofoto no disponible');
   context.drawImage(photo.image,0,0,width,height);photo.image=scaled;photo.needsUpdate=true;
  }
  photo.colorSpace=THREE.SRGBColorSpace;photo.anisotropy=Math.min(renderer.atlasProfile?.safe?2:8,renderer.capabilities.getMaxAnisotropy());
  try{
   const c=document.createElement('canvas');c.width=width;c.height=height;
   const ctx=c.getContext('2d',{willReadFrequently:true});if(!ctx)throw Error('Canvas de color no disponible');
   ctx.drawImage(photo.image,0,0,width,height);
   for(let y=0;y<height;y+=128){
    if(cooperate)await cooperate();
    const pixels=ctx.getImageData(0,y,width,Math.min(128,height-y));naturalPixels(pixels.data);ctx.putImageData(pixels,0,y);
   }
   natural=new THREE.CanvasTexture(c);natural.colorSpace=THREE.SRGBColorSpace;natural.anisotropy=photo.anisotropy;
  }catch(error){textureWarning=String(error.message||error);natural=photo;}
 }catch(error){
  photo?.dispose();textureWarning=String(error.message||error);
  // An unavailable orthophoto must not prevent the geometry from opening.
  photo=new THREE.DataTexture(new Uint8Array([170,165,145,255]),1,1);photo.colorSpace=THREE.SRGBColorSpace;photo.needsUpdate=true;natural=photo;
 }
 if(cooperate)await cooperate();
 group.userData.textureWarning=textureWarning;
 const mat=new THREE.MeshStandardMaterial({map:natural,roughness:1,color:terrainTint});const mesh=new THREE.Mesh(geo,mat);mesh.receiveShadow=true;group.add(mesh);
 // Below-floor skirts connect foundations to the tiny mesh accommodations.
 // They stop below thresholds and never close an arcade or a courtyard above ground.
 const foundationPositions=[];
 // A ceiling on the terrain cannot support a wall. Around Santa María these
 // are the subgrade of the stairs, terraces and roadway. The masonry and
 // stair solids own their own sides, including the downhill return.
 for(const patch of patches){if(patch.mode==='lower-only'||patch.walkable||!patch.polygon?.length||!Number.isFinite(patch.height))continue;const top=patch.height-.04;
   for(let i=0;i<patch.polygon.length;i++){const a=patch.polygon[i],b=patch.polygon[(i+1)%patch.polygon.length],bottom=Math.min(top-6,sample(a.x,a.z)-3,sample(b.x,b.z)-3);foundationPositions.push(a.x,top,a.z,b.x,top,b.z,b.x,bottom,b.z,a.x,top,a.z,b.x,bottom,b.z,a.x,bottom,a.z);}
 }
 if(foundationPositions.length){const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(foundationPositions,3));fg.computeVertexNormals();const foundations=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({color:'#b4a58a',roughness:1,side:THREE.DoubleSide}));foundations.name='Zócalos bajo las cimentaciones';foundations.receiveShadow=true;group.add(foundations);}
 // Cutaway soil face. Decorative strata; not a geological reconstruction.
 const sideP=[],sideC=[],sideI=[],bottom=-28,layers=6;const palette=['#9b9676','#8e8768','#817b61','#777560','#657165','#536c65'];
 for(let band=0;band<=layers;band++)for(let i=0;i<=segments;i++){
  const {x,z,y:top}=border[i%segments],h=top+(bottom-top)*(band/layers);
  sideP.push(x,h,z);const color=new THREE.Color(palette[Math.min(band,palette.length-1)]);const grain=.95+Math.sin(i*13.37+band)*.05;color.multiplyScalar(grain);sideC.push(color.r,color.g,color.b);
 }
 for(let r=0;r<layers;r++)for(let i=0;i<segments;i++){const a=r*(segments+1)+i,b=a+segments+1;sideI.push(a,b,a+1,a+1,b,b+1);}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sideP,3));sg.setAttribute('color',new THREE.Float32BufferAttribute(sideC,3));sg.setIndex(sideI);sg.computeVertexNormals();const sides=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide}));sides.castShadow=true;sides.receiveShadow=true;group.add(sides);
 const base=new THREE.Mesh(new THREE.CylinderGeometry(1,1,6,160),new THREE.MeshStandardMaterial({color:'#344943',roughness:1}));base.scale.set(s.rx,1,s.rz);base.position.set(s.cx,-31,s.cz);base.receiveShadow=true;base.castShadow=true;group.add(base);
 return{group,mesh,shape:s,border,photo,natural,meshHeightAt,architectureHeightAt,setMode(mode){if(mat.userData.castlePhotoNatural)mat.userData.castlePhotoNatural.value=mode==='photo'?0:1;mat.map=mode==='photo'?photo:natural;mat.color.set(mode==='photo'?'#ffffff':terrainTint);mat.needsUpdate=true;}};
}
