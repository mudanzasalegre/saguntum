// Sagunto's roof and ground sheets share the same aerial image, metre grid and GPU texture.
// Keep the original metric UVs for tile grain, relief and roughness at street level.
import {Vector4} from 'three';

export function applySaguntoRoofPhotography(buildings,photo,bounds){
 if(!photo?.image||photo.image.width<2||photo.image.height<2||!bounds)return 0;
 const {minX,minZ,maxX,maxZ}=bounds;
 if(![minX,minZ,maxX,maxZ].every(Number.isFinite)||maxX<=minX||maxZ<=minZ)return 0;
 const extent=new Vector4(minX,minZ,1/(maxX-minX),1/(maxZ-minZ));
 let batches=0;
 for(const mesh of buildings.children){
  if(!mesh.userData.saguntoRoof)continue;
  const material=mesh.material;
  if(!material?.isMeshStandardMaterial)continue;
  const compile=material.onBeforeCompile,priorKey=material.customProgramCacheKey();
  material.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);
   shader.uniforms.uSaguntoRoofPhoto={value:photo};
   shader.uniforms.uSaguntoRoofExtent={value:extent};
   shader.vertexShader='uniform vec4 uSaguntoRoofExtent;\nvarying vec2 vSaguntoRoofUV;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>',
    '#include <begin_vertex>\n vSaguntoRoofUV=(position.xz-uSaguntoRoofExtent.xy)*uSaguntoRoofExtent.zw;\n vSaguntoRoofUV.y=1.0-vSaguntoRoofUV.y;'
   );
   shader.fragmentShader='uniform sampler2D uSaguntoRoofPhoto;\nvarying vec2 vSaguntoRoofUV;\n'+shader.fragmentShader.replace(
    '#include <color_fragment>',
    `#include <color_fragment>
     vec3 aerial=texture2D(uSaguntoRoofPhoto,vSaguntoRoofUV).rgb;
     vec2 edge=min(vSaguntoRoofUV,1.0-vSaguntoRoofUV);
     float coverage=smoothstep(0.0,0.001,min(edge.x,edge.y));
     float luma=dot(aerial,vec3(0.2126,0.7152,0.0722));
     // Trees leaning over a parcel and dark cast shadows are poor roof samples.
     float vegetation=smoothstep(0.008,0.075,aerial.g-max(aerial.r,aerial.b));
     float weight=0.87*coverage*(1.0-vegetation)*smoothstep(0.008,0.065,luma);
     diffuseColor.rgb=mix(diffuseColor.rgb,aerial,weight);`
   );
  };
  material.customProgramCacheKey=()=>priorKey+'-sagunto-aerial-roof-2';
  material.needsUpdate=true;
  batches++;
 }
 buildings.userData.photographicRoofBatches=batches;
 return batches;
}
