import * as T from 'three';
import {unpackAtlasResource,fetchAtlasResource} from './atlas-runtime-json.js';

const linearByte=Uint8Array.from({length:256},(_,c)=>
  Math.round(255*new T.Color().setRGB(c/255,0,0,T.SRGBColorSpace).r));

// SAG1 uses the native Atlas grid. SAG2 offsets positions from the anchor
// to keep the same 2.5 cm grid all the way to the coast. SAG3 has the same
// local frame with a 1 mm grid for small sites with masonry. These are the reduced
// exteriors only. Visits, historical states and navigation use native models.
export function readCastleOverview(buffer,name='Castillo de Sagunto'){
  const data=new DataView(buffer),magic=data.getUint32(0);
  const vertices=data.getUint32(4,true),triangles=data.getUint32(8,true);
  const start=24+vertices*6;
  const scale=magic===0x53414733?1000:40;
  if((magic!==0x53414731&&magic!==0x53414732&&magic!==0x53414733)||!triangles||buffer.byteLength!==start+9*triangles)
    throw Error('Modelo panorámico incompleto · '+name);
  const positions=new Float32Array(triangles*9),colors=new Uint8Array(triangles*9);
  // One flat normal per face. A signed byte per channel keeps the larger
  // exteriors within the phone budget and avoids temporary normal buffers.
  const normals=new Int8Array(triangles*9);
  const local=new Float32Array(vertices*3);
  for(let j=0;j<local.length;j++)local[j]=data.getInt16(24+j*2,true)/scale;
  for(let i=0;i<triangles;i++){
    const at=start+i*9,k=i*9;
    const r=linearByte[data.getUint8(at+6)],g=linearByte[data.getUint8(at+7)],b=linearByte[data.getUint8(at+8)];
    for(let j=0;j<3;j++){
      const index=data.getUint16(at+j*2,true),p=index*3,f=k+j*3;
      if(index>=vertices)throw Error('Índice panorámico incorrecto');
      positions[f]=local[p];positions[f+1]=local[p+1];positions[f+2]=local[p+2];
      colors[f]=r;colors[f+1]=g;colors[f+2]=b;
    }
    const bx=positions[k+3]-positions[k],by=positions[k+4]-positions[k+1],bz=positions[k+5]-positions[k+2];
    const cx=positions[k+6]-positions[k],cy=positions[k+7]-positions[k+1],cz=positions[k+8]-positions[k+2];
    const nx=by*cz-bz*cy,ny=bz*cx-bx*cz,nz=bx*cy-by*cx;
    const factor=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    const x=Math.round(nx*factor),y=Math.round(ny*factor),z=Math.round(nz*factor);
    for(let j=k;j<k+9;j+=3){normals[j]=x;normals[j+1]=y;normals[j+2]=z;}
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
  geo.setAttribute('normal',new T.BufferAttribute(normals,3,true));
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:1,vertexColors:true,side:T.DoubleSide}));
  mesh.name=name+' · vista de conjunto';
  mesh.castShadow=mesh.receiveShadow=true;
  const anchor=new T.Vector3(data.getFloat32(12,true),data.getFloat32(16,true),data.getFloat32(20,true));
  if(!anchor.toArray().every(Number.isFinite))throw Error('Anclaje panorámico incorrecto');
  if(magic!==0x53414731)mesh.position.copy(anchor);
  return {mesh,anchor,triangles};
}
export async function townOverview(id,name){
  try{
    const response=await fetchAtlasResource('../territory/atlas-relief/'+id+'-overview.bin');
    if(!response.ok)throw Error('HTTP '+response.status);
    return readCastleOverview(await (await unpackAtlasResource(response)).arrayBuffer(),name);
  }catch(error){
    console.warn('Se usará la silueta de referencia',error.message);
    return null;
  }
}
export const castleOverview=()=>townOverview('castle');

// Keep only the immutable, decoded buffers for the current region. A Mesh
// would retain its parent and the entire previous city. Each new view owns
// its material and uploads the buffers through the normal Three lifecycle.
export function streetReader(){
  const stored=new Map();
  const read=async(id,name='Castillo de Sagunto')=>{
    const previous=stored.get(id);
    if(!previous){
      const model=await townOverview(id,name);
      if(model){
        const {geometry,position}=model.mesh;
        stored.set(id,{geometry,position:position.clone(),anchor:model.anchor.clone(),triangles:model.triangles});
      }
      return model;
    }
    const mesh=new T.Mesh(previous.geometry,new T.MeshStandardMaterial({roughness:1,vertexColors:true,side:T.DoubleSide}));
    mesh.name=name+' · vista de conjunto';
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.position.copy(previous.position);
    return {mesh,anchor:previous.anchor.clone(),triangles:previous.triangles};
  };
  read.retain=(current,retained)=>{
    for(const {geometry} of stored.values())if(current.delete(geometry))retained.add(geometry);
  };
  return read;
}
