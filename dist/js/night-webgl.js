import {cellSize,cellLimit,rowSize} from './night-grid.js';

const header=`
uniform highp sampler2D uNightBlocks;
uniform vec4 uNightFrame,uNightLayers;
uniform float uNightAmount;
vec4 saguntTexel(int id){
  return texelFetch(uNightBlocks,ivec2(id%${rowSize},id/${rowSize}),0);
}
vec3 saguntLight(vec3 p,vec3 n){
  vec2 cell=floor((p.xz-uNightFrame.xy)*(1./${cellSize}.));
  if(any(lessThan(cell,vec2(0.)))||any(greaterThanEqual(cell,uNightFrame.zw)))return vec3(0.);
  vec4 block=saguntTexel(int(cell.x+cell.y*uNightFrame.z));
  if(block.y<.5||p.y<block.z||p.y>block.w)return vec3(0.);
  vec3 total=vec3(0.);
  ivec4 offsets=ivec4(0);
  for(int j=0;j<${cellLimit};j++){
    if(j>=int(block.y))break;
    if(j%4==0)offsets=ivec4(saguntTexel(int(block.x)+j/4));
    int offset=offsets[j%4];
    vec4 lamp=saguntTexel(offset);
    vec3 incoming=lamp.xyz-p;
    float d2=dot(incoming,incoming);
    if(d2>=lamp.w)continue;
    incoming*=inversesqrt(max(d2,.00001));
    vec4 beam=saguntTexel(offset+1);
    float incidence=-dot(beam.xyz,incoming);
    if(incidence<=beam.w)continue;
    vec4 power=saguntTexel(offset+2);
    if(uNightLayers[int(power.a)]<.5)continue;
    float cone=smoothstep(beam.w,fract(power.a),incidence);
    float falloff=1.-d2/lamp.w;
    float face=.085+.915*max(dot(n,incoming),0.);
    total+=power.rgb*(face*cone*falloff*falloff/(d2+lamp.w*.041+.085));
  }
  return total;
}`;

const marker='#include <opaque_fragment>';
const addition=`
if(uNightAmount>.001){
  vec3 saguntPoint=cameraPosition+geometryPosition*mat3(viewMatrix);
  vec3 localLux=saguntLight(saguntPoint,geometryNormal*mat3(viewMatrix));
  outgoingLight+=uNightAmount*diffuseColor.rgb*localLux;
}
`+marker;

// Only after dusk is requested. Chaining existing material hooks keeps the
// custom wood, glass, photograph, instancing and indoor lighting in place.
export function receiveNight(material,field){
 if(!material?.isMeshStandardMaterial&&!material?.isMeshLambertMaterial&&!material?.isMeshPhongMaterial)return false;
 const old=material.onBeforeCompile,key=material.customProgramCacheKey();
 // Cutaways can copy both callbacks when the user opens a room.
 // In that case the receiver is already installed on the new material.
 if(key.includes('|sagunto-noche-1'))return false;
 material.customProgramCacheKey=()=>key+'|sagunto-noche-1';
 material.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer);
   if(shader.uniforms.uNightBlocks||!shader.fragmentShader.includes(marker)||!shader.fragmentShader.includes('#include <lights_fragment_begin>'))return;
   shader.uniforms.uNightBlocks=field.blocks;
   shader.uniforms.uNightFrame=field.frame;
   shader.uniforms.uNightLayers=field.layers;
   shader.uniforms.uNightAmount=field.amount;
   shader.fragmentShader=header+'\n'+shader.fragmentShader.replace(marker,addition);
 };
 material.needsUpdate=true;
 return true;
}

export function linkNightGL(renderer,field){
 const seen=new WeakSet(),draw=renderer.renderBufferDirect,prepare=renderer.compile;
 function register(material){
   if(!material||seen.has(material))return;
   seen.add(material);
   if(receiveNight(material,field))field.stats.receivers++;
 }
 renderer.compile=function(batch,camera,target){
   if(field.amount.value>.001)batch.traverseVisible(object=>{
     if(Array.isArray(object.material))object.material.forEach(register);
     else register(object.material);
   });
   return prepare.call(this,batch,camera,target);
 };
 // Only touch real receivers at their first submission. This also covers
 // buildings streamed while walking and transient harbour reflections.
 renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
   if(field.amount.value>.001)register(material);
   return draw.call(this,camera,scene,geometry,material,object,group);
 };
 return ()=>{renderer.renderBufferDirect=draw;renderer.compile=prepare;};
}
