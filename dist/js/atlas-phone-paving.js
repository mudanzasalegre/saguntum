// Match the adjacent Atlas surfaces without loading the complete façades
// and interiors of a second visit. Sample the finished ground under each grid.
import * as T from 'three';
import {createPavingTessellator} from './conforming-paving.js';
import {pavingTexture} from './puerto-dormida-ground.js';
import {decodeAtlasPayload,fetchAtlasResource} from './atlas-runtime-json.js';

export async function pavingOutlines(){
 const r=await fetchAtlasResource('../territory/atlas-relief/plazas.bin');
 if(!r.ok)throw Error('Pavimentos del casco · HTTP '+r.status);
 return decodeAtlasPayload(r);
}
export function addPhonePaving({group,baked},data,project,grade,terrain){
 if(!data)return;
 const pos=[],uv=[],road=[],roadUV=[];
 const height=(x,z)=>Math.max(grade(x,z)+.161,terrain(x,z)+.094);
 const field=createPavingTessellator(height,{step:1.25,offset:0});
 function write(vertices,texture,...corners){
  for(const [x,y,z] of corners){
   vertices.push(x,y,z);texture.push((.92*x+.39*z)/4,(.92*z-.39*x)/2.75);
  }
 }
 const emit=(a,b,c)=>write(pos,uv,a,b,c);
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
 for(const id of ['calvario','circo','forum-plaza','berenguer','museo']){
  if(!baked.has(id)||!data[id])continue;
  const {indices,vertices,asphalt=[]}=data[id];
  const points=vertices.map(([x,z])=>[x,height(x,z),z]);
  for(let i=0;i<indices.length;i+=3)emit(points[indices[i]],points[indices[i+1]],points[indices[i+2]]);
  for(let i=0;i<asphalt.length;i+=3)write(road,roadUV,points[asphalt[i]],points[asphalt[i+1]],points[asphalt[i+2]]);
 }
 if(!pos.length)return;
 function layer(vertices,texture,kind,color,name){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(texture,2));g.computeVertexNormals();
  const map=pavingTexture(kind);
  const m=new T.Mesh(g,new T.MeshStandardMaterial({color,map,roughness:.94,side:T.DoubleSide}));
  m.name=name;m.receiveShadow=true;
  m.userData.ownedResources={textures:[map]};group.add(m);
 }
 layer(pos,uv,'paving',0xc2b7a7,'Plazas y accesos del casco');
 if(road.length)layer(road,roadUV,'asphalt',0x72787a,'Calzadas del Circo y del Fórum');
}

// The same five planting pits, projected centres, heights and crown radii as
// the authored Circus context. Keep them on the city's vegetation layer.
export function addCircusTrees(parent,trees,project,ground){
 const trunk=new T.InstancedMesh(new T.CylinderGeometry(.13,.21,1,7),new T.MeshStandardMaterial({color:0x817666}),trees.length);
 const crowns=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1}),trees.length*6);
 const pose=new T.Object3D(),palette=[0x6d8054,0x78885b,0x8b9566,0x627c50,0x78935b,0x70834c];
 for(const [i,[lon,lat,h,r]] of trees.entries()){
  const {x,z}=project(lon,lat),y=ground(x,z)+.11;
  pose.position.set(x,y+.34*h,z);pose.scale.set(1,h*.68,1);pose.rotation.set(0,i,0);
  pose.updateMatrix();trunk.setMatrixAt(i,pose.matrix);
  for(let k=0;k<6;k++){
   const a=k*2.399+i;
   pose.position.set(x+Math.cos(a)*r*.4,y+h*(.74+.04*Math.sin(a*3)),z+Math.sin(a)*r*.4);
   pose.scale.set(r*.68,h*.24,r*.64);pose.rotation.set(0,a,0);
   pose.updateMatrix();crowns.setMatrixAt(6*i+k,pose.matrix);
   crowns.setColorAt(6*i+k,new T.Color(palette[(i+k)%6]));
  }
 }
 for(const mesh of [trunk,crowns]){
  mesh.name='Arbolado de la plaza del Circo';
  mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
 }
}
