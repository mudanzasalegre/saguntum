// Match the adjacent Atlas surfaces without loading the complete façades
// and interiors of a second visit. Sample the finished ground under each grid.
import * as T from 'three';
import {createPavingTessellator} from './conforming-paving.js';
import {pavingTexture} from './puerto-dormida-ground.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

export async function pavingOutlines(){
 const r=await fetch('./assets/territory/atlas-relief/plazas.bin');
 if(!r.ok)throw Error('Pavimentos del casco · HTTP '+r.status);
 return decodeAtlasPayload(r);
}
export function addPhonePaving({group,baked},data,project,grade,terrain){
 if(!data)return;
 const pos=[],uv=[];
 const height=(x,z)=>Math.max(grade(x,z)+.161,terrain(x,z)+.094);
 const field=createPavingTessellator(height,{step:1.25,offset:0});
 function emit(...corners){
  for(const [x,y,z] of corners){
   pos.push(x,y,z);uv.push((.92*x+.39*z)/4,(.92*z-.39*x)/2.75);
  }
 }
 for(const id of ['plaza-mayor','santa-maria']){
  if(!baked.has(id))continue;
  for(const polygon of data[id]){
   const [outline,...holes]=polygon.map(ring=>{
    const p=ring.map(ll=>project(...ll));
    if(p[0].x===p.at(-1).x&&p[0].z===p.at(-1).z)p.pop();
    return p;
   });
   field.triangulate(outline,holes,emit);
  }
 }
 if(baked.has('calvario')){
  const {indices,vertices}=data.calvario;
  const points=vertices.map(([x,z])=>[x,height(x,z),z]);
  for(let i=0;i<indices.length;i+=3)emit(points[indices[i]],points[indices[i+1]],points[indices[i+2]]);
 }
 if(!pos.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const map=pavingTexture('paving');
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:0xc2b7a7,map,roughness:.94,side:T.DoubleSide}));
 m.name='Plazas y accesos del casco';m.receiveShadow=true;
 m.userData.ownedResources={textures:[map]};group.add(m);
}
