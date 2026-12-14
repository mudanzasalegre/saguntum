import {attachLegacyMuseumPaving} from './theatre-pre-reform-museum-paving.js';
import * as T from '../assets/vendor/three.core.js';
import {project as projectUtm} from './territory-coordinates.js';
import {historicalTerrainUv,loadPreReformTerrainTexture} from './theatre-pre-reform-sim-ground.js';
import {PRE_REFORM_CONTROL} from './theatre-pre-reform-registration.js';

// Convert from the local Atlas equirectangular frame, not from its metre
// offsets treated as UTM. The three ties span this small local window.
export function historicalAtlasUv(project){
 const [lon,lat]=PRE_REFORM_CONTROL.center,step=.001;
 const anchor=project(lon,lat),east=project(lon+step,lat),north=project(lon,lat+step);
 const ex=east.x-anchor.x,ez=east.z-anchor.z,nx=north.x-anchor.x,nz=north.z-anchor.z,det=ex*nz-ez*nx;
 if(!Number.isFinite(det)||Math.abs(det)<1e-8)throw Error('Historical Atlas texture has no geographic tie');
 return (x,z)=>{
  const dx=x-anchor.x,dz=z-anchor.z,l=(dx*nz-dz*nx)/det,p=(ex*dz-ez*dx)/det;
  const utm=projectUtm(lon+l*step,lat+p*step);
  return historicalTerrainUv(utm.x,utm.z);
 };
}


// Scoped replacement for the historical reading. Do not drape the modern
// orthophoto onto the old stage: the modern roof would still be visible on
// the ground. Keep the rest of the terrain and the default geometry exact.
export function preReformAtlasGround(terrainMesh,historic,{radius=65,sampleRaw,project,loadIcv=loadPreReformTerrainTexture}={}){
 const original=terrainMesh.geometry,p=original.attributes.position,index=original.index?.array;
 if(!p||!index)throw Error('Historical terrain needs the Atlas indexed ground mesh.');
 const {x:ox,z:oz}=historic.root.position,far=[],near=[],nearSource=[],vertices=[],colors=[],photoMix=[],retained=new Map(),edges=new Set();
 function add(i){
  if(retained.has(i))return retained.get(i);
  const x=p.getX(i),z=p.getZ(i),old=p.getY(i),r=Math.hypot(x-ox,z-oz);
  const raw=sampleRaw?.(x,z);const fresh=historic.surfaceHeight(x,z,Number.isFinite(raw)?raw:old);
  const ramp=Math.max(0,Math.min(1,(radius-r)/4.5)),w=edges.has(i)?0:ramp*ramp*(3-2*ramp);
  vertices.push(x,Number.isFinite(fresh)?T.MathUtils.lerp(old,fresh,w):old,z);
  const t=.95+.043*Math.sin(x*.71+z*.63)+.031*Math.cos(x*.17-z*.42);
  colors.push(t,t*.991,t*.947);
  photoMix.push(edges.has(i)?0:T.MathUtils.smoothstep(radius-r,0,10));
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
 if(project){
  const readUv=historicalAtlasUv(project),uv=[];
  for(let i=0;i<vertices.length;i+=3)uv.push(...readUv(vertices[i],vertices[i+2]));
  if(uv.every(v=>Number.isFinite(v)&&v>=0&&v<=1)){
   patch.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   patch.setAttribute('historicalIcvMix',new T.Float32BufferAttribute(photoMix,1));
  }
 }
 patch.setAttribute('color',new T.Float32BufferAttribute(colors,3));patch.setIndex(near);patch.computeVertexNormals();patch.computeBoundingSphere();
 const m=new T.Mesh(patch,new T.MeshStandardMaterial({color:'#827861',roughness:1,vertexColors:true}));
 m.position.copy(terrainMesh.position);m.rotation.copy(terrainMesh.rotation);m.scale.copy(terrainMesh.scale);m.receiveShadow=true;m.visible=false;
 m.name='Entorno del teatro anterior a 1990 · terreno local';
 m.userData.terrainSource='neutral';
 m.userData.visualCaveaContact=caveaContact;
 terrainMesh.parent?.add(m);
 const museumPaving=attachLegacyMuseumPaving(m,historic.sheet);
 let disposed=false, pending=null;
 function setEnabled(on){terrainMesh.geometry=on&&!disposed?remainder:original;m.visible=!!on&&!disposed;}
 function enableIcvTexture(){
  if(disposed||!patch.hasAttribute('uv'))return Promise.resolve(false);
  if(!pending)pending=Promise.resolve().then(loadIcv).then(map=>{
   if(disposed){map.dispose();return false;}
   const tint=new T.Color('#fff9ee'),flat=m.material.color;
   const neutral=new T.Color().setRGB(flat.r/tint.r,flat.g/tint.g,flat.b/tint.b);
   // Feather the image to the neutral historical material on its last
   // metres; the grid perimeter must not read as a saw-tooth in aerial views.
   m.material.onBeforeCompile=shader=>{
    shader.uniforms.icvNeutralFactor={value:neutral};
    shader.vertexShader=shader.vertexShader
     .replace('#include <common>','#include <common>\nattribute float historicalIcvMix;\nvarying float vHistoricalIcvMix;')
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvHistoricalIcvMix=historicalIcvMix;');
    shader.fragmentShader=shader.fragmentShader
     .replace('#include <common>','#include <common>\nuniform vec3 icvNeutralFactor;\nvarying float vHistoricalIcvMix;')
     .replace('#include <map_fragment>',`#ifdef USE_MAP
      vec4 icvTexel=texture2D(map,vMapUv);
      diffuseColor*=mix(vec4(icvNeutralFactor,1.0),icvTexel,clamp(vHistoricalIcvMix,0.0,1.0));
      #endif`);
   };
   m.material.customProgramCacheKey=()=> 'historical-icv-edge-v1';
   m.material.map=map;flat.copy(tint);m.material.needsUpdate=true;
   m.userData.terrainSource='icv1977';return true;
  }).catch(()=>false);
  return pending;
 }
 return {patch:m,setEnabled,enableIcvTexture,counts:{near:near.length/3,far:far.length/3,caveaContact},dispose(){
  if(disposed)return;disposed=true;
  setEnabled(false);museumPaving?.dispose();m.removeFromParent();patch.dispose();m.material.map?.dispose();m.material.dispose();
  for(const key of Object.keys(remainder.attributes))remainder.deleteAttribute(key);
  remainder.dispose();
 }};
}
