import * as T from 'three';
import {unpackAtlasResource} from './atlas-runtime-json.js';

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
  const tone=new T.Color();
  for(let i=0;i<triangles;i++){
    const at=start+i*9;
    tone.setRGB(data.getUint8(at+6)/255,data.getUint8(at+7)/255,data.getUint8(at+8)/255,T.SRGBColorSpace);
    for(let j=0;j<3;j++){
      const index=data.getUint16(at+j*2,true),p=24+index*6,k=i*9+j*3;
      if(index>=vertices)throw Error('Índice panorámico incorrecto');
      for(let d=0;d<3;d++)positions[k+d]=data.getInt16(p+2*d,true)/scale;
      colors[k]=Math.round(255*tone.r);colors[k+1]=Math.round(255*tone.g);colors[k+2]=Math.round(255*tone.b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
  geo.computeVertexNormals();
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
    const response=await fetch('./assets/territory/atlas-relief/'+id+'-overview.bin');
    if(!response.ok)throw Error('HTTP '+response.status);
    return readCastleOverview(await (await unpackAtlasResource(response)).arrayBuffer(),name);
  }catch(error){
    console.warn('Se usará la silueta de referencia',error.message);
    return null;
  }
}
export const castleOverview=()=>townOverview('castle');
