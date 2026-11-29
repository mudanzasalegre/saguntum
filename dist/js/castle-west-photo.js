// Add the local PNOA to the existing terrain material, using the same heights,
// shadows and excavation cuts. Only visitors who open the castle fetch the crop.
import {TextureLoader} from 'three';

export function enableCastlePhoto(surface,project) {
 const material=surface.mesh.material;
 if(material.userData.castlePhotoRequested)return;
 material.userData.castlePhotoRequested=true;
 let disposed=false,texture;
 material.addEventListener('dispose',()=>{disposed=true;texture?.dispose();});
 const base='./assets/data/castle-west-pnoa';
 Promise.all([fetch(base+'.json').then(r=>{
  if(!r.ok)throw Error('Sin extensión de ortofoto');return r.json();
 }),new TextureLoader().loadAsync(base+'.webp').then(t=>{
  if(disposed)t.dispose();else texture=t;
  return t;
 })]).then(([metadata])=>{
  if(disposed||!texture)return;
  const b=metadata.geographicBounds,nw=project(b.west,b.north),se=project(b.east,b.south);
  texture.anisotropy=surface.photo.anisotropy;
  const uniform={value:material.map===surface.photo?0:1};
  material.userData.castlePhotoNatural=uniform;
  material.onBeforeCompile=shader=>{
   shader.uniforms.westPhoto={value:texture};
   shader.uniforms.westNatural=uniform;
   shader.vertexShader='varying vec2 westUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    westUV=(position.xz-vec2(${nw.x.toFixed(4)},${nw.z.toFixed(4)}))/vec2(${(se.x-nw.x).toFixed(4)},${(se.z-nw.z).toFixed(4)});`);
   shader.fragmentShader='varying vec2 westUV; uniform sampler2D westPhoto; uniform float westNatural;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 edge=min(westUV,1.0-westUV);
    if(min(edge.x,edge.y)>0.0){
      vec3 rgb=texture2D(westPhoto,vec2(westUV.x,1.0-westUV.y)).rgb;
      float luma=dot(rgb,vec3(.30,.52,.18));
      vec3 natural=vec3(.26,.26,.22)*luma+vec3(.61,.60,.59)*rgb+vec3(32.,34.,20.)/255.;
      vec3 local=sRGBTransferEOTF(vec4(mix(rgb,clamp(natural,0.0,1.0),westNatural),1.0)).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*local,smoothstep(0.0,.045,min(edge.x,edge.y)));
    }`);
  };
  material.customProgramCacheKey=()=>'saguntum-west-pnoa';
  material.needsUpdate=true;
 }).catch(()=>{/* Regional PNOA remains available without the local crop. */});
}
