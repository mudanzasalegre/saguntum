import * as T from 'three';
import {unpackAtlasResource} from './atlas-runtime-json.js';

// This is the current Atlas model, decimated in its own local frame, for
// the skyline. No visit camera, archaeological state or floor level uses it.
export function readCastleOverview(buffer){
  const data=new DataView(buffer);
  const vertices=data.getUint32(4,true),triangles=data.getUint32(8,true);
  const start=24+vertices*6;
  if(data.getUint32(0)!==0x53414731||!triangles||buffer.byteLength!==start+9*triangles)
    throw Error('Modelo panorámico del castillo incompleto');
  const positions=new Float32Array(triangles*9),colors=new Uint8Array(triangles*9);
  const tone=new T.Color();
  for(let i=0;i<triangles;i++){
    const at=start+i*9;
    tone.setRGB(data.getUint8(at+6)/255,data.getUint8(at+7)/255,data.getUint8(at+8)/255,T.SRGBColorSpace);
    for(let j=0;j<3;j++){
      const index=data.getUint16(at+j*2,true),p=24+index*6,k=i*9+j*3;
      if(index>=vertices)throw Error('Índice panorámico incorrecto');
      for(let d=0;d<3;d++)positions[k+d]=data.getInt16(p+2*d,true)/40;
      colors[k]=Math.round(255*tone.r);colors[k+1]=Math.round(255*tone.g);colors[k+2]=Math.round(255*tone.b);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(positions,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3,true));
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({roughness:1,vertexColors:true,side:T.DoubleSide}));
  mesh.name='Castillo de Sagunto · vista de conjunto';
  mesh.castShadow=mesh.receiveShadow=true;
  const anchor=new T.Vector3(data.getFloat32(12,true),data.getFloat32(16,true),data.getFloat32(20,true));
  return {mesh,anchor,triangles};
}
export async function castleOverview(){
  try{
    const response=await fetch('./assets/territory/atlas-relief/castle-overview.bin');
    if(!response.ok)throw Error('HTTP '+response.status);
    return readCastleOverview(await (await unpackAtlasResource(response)).arrayBuffer());
  }catch(error){
    console.warn('Se usará la silueta de referencia',error.message);
    return null;
  }
}
