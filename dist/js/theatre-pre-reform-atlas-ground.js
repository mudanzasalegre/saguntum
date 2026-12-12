import {attachLegacyMuseumPaving} from './theatre-pre-reform-museum-paving.js';
import * as T from '../assets/vendor/three.core.js';

// Scoped replacement for the historical reading. Do not drape the modern
// orthophoto onto the old stage: the modern roof would still be visible on
// the ground. Keep the rest of the terrain and the default geometry exact.
export function preReformAtlasGround(terrainMesh,historic,{radius=65,sampleRaw}={}){
 const original=terrainMesh.geometry,p=original.attributes.position,index=original.index?.array;
 if(!p||!index)throw Error('Historical terrain needs the Atlas indexed ground mesh.');
 const {x:ox,z:oz}=historic.root.position,far=[],near=[],nearSource=[],vertices=[],colors=[],retained=new Map(),edges=new Set();
 function add(i){
  if(retained.has(i))return retained.get(i);
  const x=p.getX(i),z=p.getZ(i),old=p.getY(i),r=Math.hypot(x-ox,z-oz);
  const raw=sampleRaw?.(x,z);const fresh=historic.surfaceHeight(x,z,Number.isFinite(raw)?raw:old);
  const ramp=Math.max(0,Math.min(1,(radius-r)/4.5)),w=edges.has(i)?0:ramp*ramp*(3-2*ramp);
  vertices.push(x,Number.isFinite(fresh)?T.MathUtils.lerp(old,fresh,w):old,z);
  const t=.95+.043*Math.sin(x*.71+z*.63)+.031*Math.cos(x*.17-z*.42);
  colors.push(t,t*.991,t*.947);
  const k=vertices.length/3-1;retained.set(i,k);return k;
 }
 for(let i=0;i<index.length;i+=3){
  const a=index[i],b=index[i+1],c=index[i+2];
  const midX=(p.getX(a)+p.getX(b)+p.getX(c))/3,midZ=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
  if((midX-ox)**2+(midZ-oz)**2<=radius**2)nearSource.push(a,b,c);
  else{
   far.push(a,b,c);
   for(const k of [a,b,c])if(Math.hypot(p.getX(k)-ox,p.getZ(k)-oz)<radius+10)edges.add(k);
  }
 }
 for(const i of nearSource)near.push(add(i));
 if(!near.length)throw Error('No historical site footprint in loaded terrain.');
 const remainder=new T.BufferGeometry();
 for(const [key,a]of Object.entries(original.attributes))remainder.setAttribute(key,a);
 remainder.setIndex(far);remainder.boundingBox=original.boundingBox?.clone()??null;remainder.boundingSphere=original.boundingSphere?.clone()??null;
 const caveaContact=historic.fitCaveaTerrain?.(vertices,near);
 const patch=new T.BufferGeometry();patch.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 patch.setAttribute('color',new T.Float32BufferAttribute(colors,3));patch.setIndex(near);patch.computeVertexNormals();patch.computeBoundingSphere();
 const m=new T.Mesh(patch,new T.MeshStandardMaterial({color:'#827861',roughness:1,vertexColors:true}));
 m.position.copy(terrainMesh.position);m.rotation.copy(terrainMesh.rotation);m.scale.copy(terrainMesh.scale);m.receiveShadow=true;m.visible=false;
 m.name='Entorno del teatro anterior a 1990 · terreno local sin ortofoto actual';
 m.userData.visualCaveaContact=caveaContact;
 terrainMesh.parent?.add(m);
 const museumPaving=attachLegacyMuseumPaving(m,historic.sheet);
 function setEnabled(on){terrainMesh.geometry=on?remainder:original;m.visible=!!on;}
 return {patch:m,setEnabled,counts:{near:near.length/3,far:far.length/3,caveaContact},dispose(){
  setEnabled(false);museumPaving?.dispose();m.removeFromParent();m.geometry.dispose();m.material.dispose();
  for(const key of Object.keys(remainder.attributes))remainder.deleteAttribute(key);
  remainder.dispose();
 }};
}
