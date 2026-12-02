import * as THREE from 'three';
import {project as territoryProject} from './territory-coordinates.js';
import {registerFrame} from './territory-heritage-catalog.js';

// Shared ensembles must be built together to retain the adjoining façades and views.
export function phoneDetailPlaces(place){
 if(place==='ayuntamiento'||place==='glorieta')return new Set(['glorieta','ayuntamiento']);
 if(place==='santa-maria'||place==='plaza-mayor')return new Set(['santa-maria','plaza-mayor']);
 if(place==='berenguer'||place==='diana')return new Set(['berenguer','diana']);
 if(place.startsWith('pantalan-'))return new Set(['pantalan-paseo','pantalan-maritimo']);
 if(place==='overview')return new Set(['castle','theatre']);
 if(place==='forum')return new Set(['castle']);
 return new Set([place]);
}
export function phoneContextNames(ids){
 const names=new Set();
 for(const id of ids){
  const file=({'barrio-obrero':'barrio','grau-vell':'grau','pantalan-paseo':'pantalan','pantalan-maritimo':'pantalan'})[id]||id;
  names.add(file+'-context');
 }
 if(ids.has('santa-maria')||ids.has('juderia'))names.add('berenguer-context');
 return names;
}
let index;
async function places(){
 if(!index)index=fetch('./assets/mobile/places.json').then(r=>{
  if(!r.ok)throw Error('Inventario de siluetas no disponible');return r.json();
 }).catch(error=>{index=null;throw error;});
 return index;
}
// Only distant landmarks use the overview meshes. The foreground has its authored
// materials, architectural detail, interior sections and documented cameras.
async function distantMesh(place,project,heightAt,material){
 const response=await fetch('./assets/mobile/'+place.id+'.mesh');
 if(!response.ok)throw Error('Silueta no disponible: '+place.id);
 const view=new DataView(await response.arrayBuffer());
 const radius=view.getFloat32(0,true),vertices=view.getUint16(4,true),faces=view.getUint16(6,true);
 if(view.byteLength!==8+6*vertices+9*faces+578||!radius)throw Error('Silueta incompleta');
 const [lon,lat]=place.coordinate,anchor=project(lon,lat),origin=territoryProject(lon,lat);
 const {a,b,c,d}=registerFrame({lon,lat,...origin},territoryProject),det=a*d-b*c;
 const positions=new Float32Array(faces*9),colors=new Float32Array(faces*9),tone=new THREE.Color();
 for(let f=0;f<faces;f++){
  const face=8+6*vertices+9*f;
  tone.setRGB(view.getUint8(face+6)/255,view.getUint8(face+7)/255,view.getUint8(face+8)/255,THREE.SRGBColorSpace);
  for(let j=0;j<3;j++){
   const vertex=8+6*view.getUint16(face+j*2,true),dx=view.getInt16(vertex,true)*radius/8192,dz=view.getInt16(vertex+4,true)*radius/8192;
   const k=9*f+3*j;
   positions[k]=(d*dx-b*dz)/det;positions[k+1]=view.getInt16(vertex+2,true)*radius/8192;positions[k+2]=(a*dz-c*dx)/det;
   tone.toArray(colors,k);
  }
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.BufferAttribute(positions,3));geometry.setAttribute('color',new THREE.BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);mesh.position.set(anchor.x,heightAt(anchor.x,anchor.z),anchor.z);mesh.name=place.name;
 return mesh;
}
export async function addDistantPlaces({region,include,project,heightAt,group,points}){
 const material=new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:1});
 let used=false;
 try{
  for(const place of await places()){
   if(place.region!==region||include(place.id))continue;
   const p=project(...place.coordinate);
   points[place.id]=new THREE.Vector3(p.x,heightAt(p.x,p.z)+3,p.z);
   try{group.add(await distantMesh(place,project,heightAt,material));used=true;}catch(error){console.warn(error.message);}
  }
 }catch(error){console.warn(error.message);}finally{if(!used)material.dispose();}
}
