import {Vector3} from 'three';

// These lamps belong to a room. In the WebGL renderer a change to the
// scene-wide number of point lights creates a new set of shaders for every
// visible material, including the terrain and thousands of unrelated walls.
// Keep the original Object3Ds, positions, decay and Three lighting equation
// and share a bounded set of uniforms only with the host's materials.
const capacity=8;
const declarations=`
uniform int atlasLampCount;
uniform vec4 atlasLampPosition[${capacity}];
uniform vec4 atlasLampColor[${capacity}];
`;
const lighting=`
#if defined( RE_Direct )
 for(int n=0;n<${capacity};n++){
  if(n>=atlasLampCount)break;
  vec4 source=atlasLampPosition[n];
  vec3 ray=source.xyz-geometryPosition;
  float distanceToLamp=length(ray);
  if(source.w>0.0&&distanceToLamp>=source.w)continue;
  vec4 power=atlasLampColor[n];
  directLight.direction=normalize(ray);
  directLight.color=power.rgb*getDistanceAttenuation(distanceToLamp,source.w,power.w);
  directLight.visible=true;
  RE_Direct(directLight,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
 }
#endif
`;

function connect(m,uniforms){
 const before=m.onBeforeCompile,key=m.customProgramCacheKey();
 m.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  const marker='#include <lights_fragment_begin>';
  if(!shader.fragmentShader.includes(marker))return;
  Object.assign(shader.uniforms,uniforms);
  shader.fragmentShader=declarations+shader.fragmentShader.replace(marker,marker+lighting);
 };
 m.customProgramCacheKey=()=>key+'|atlas-interior-v1';
 m.needsUpdate=true;
}

export function lightRooms(rooms){
 const groups=[],point=new Vector3(),seen=new Set();
 for(const root of rooms){
  if(!root)continue;
  const sources=[],materials=new Set();
  const context=root.userData.context?.group;
  function collect(o){
   // The neighbouring houses and street furniture sit outside the exhibit.
   if(o===context)return;
   if(o.isPointLight&&!o.castShadow)sources.push(o);
   if(o.isMesh)for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if(m?.isMeshStandardMaterial||m?.isMeshPhongMaterial||m?.isMeshLambertMaterial)materials.add(m);
   }
   for(const c of o.children)collect(c);
  }
  collect(root);
  // A larger or unknown installation stays with the standard lighting path.
  if(!sources.length||sources.length>capacity||!materials.size||[...materials].some(m=>seen.has(m)))continue;
  const pos=new Float32Array(4*capacity),power=new Float32Array(4*capacity),count={value:0};
  const u={atlasLampPosition:{value:pos},atlasLampColor:{value:power},atlasLampCount:count};
  for(const light of sources)light.layers.disableAll();
  for(const m of materials){connect(m,u);seen.add(m);}
  groups.push({sources,pos,power,count});
 }
 function update(camera){
  if(!groups.length)return;
  camera.updateWorldMatrix(true,false);
  for(const {sources,pos,power,count}of groups){
   let i=0;
   for(const lamp of sources){
    if(!(lamp.intensity>0))continue;
    let parent=lamp;
    while(parent&&parent.visible)parent=parent.parent;
    if(parent)continue;
    // Match Three's CPU transform into the current camera frame. In
    // particular, keep the fractional part of coordinates near the port.
    lamp.getWorldPosition(point).applyMatrix4(camera.matrixWorldInverse);
    const k=4*i++,c=lamp.color;
    point.toArray(pos,k);pos[k+3]=lamp.distance;
    power[k]=c.r*lamp.intensity;power[k+1]=c.g*lamp.intensity;power[k+2]=c.b*lamp.intensity;
    power[k+3]=lamp.decay;
   }
   count.value=i;
  }
 }
 return {update,groups};
}
