// High-resolution ortho crops use the same terrain mesh, terrain modes and
// excavation cuts as the regional surface. Each can load independently.
import {TextureLoader} from 'three';

export function enableCastlePhoto(surface,project){
 const material=surface.mesh.material;
 if(material.userData.castlePhotoRequested)return;
 material.userData.castlePhotoRequested=true;
 let disposed=false;
 const layers=[],textures=new Set(),natural={value:material.map===surface.photo?0:1};
 material.userData.castlePhotoNatural=natural;
 material.addEventListener('dispose',()=>{disposed=true;for(const t of textures)t.dispose();});
 material.onBeforeCompile=shader=>{
  shader.uniforms.castleNatural=natural;
  let definitions='',vertex='',fragment='',samplers='';
  for(const [i,{texture,nw,se}] of layers.entries()){
   definitions+='varying vec2 castleUV'+i+';\n';
   samplers+='uniform sampler2D castlePhoto'+i+';\n';
   shader.uniforms['castlePhoto'+i]={value:texture};
   vertex+='castleUV'+i+'=(position.xz-vec2('+nw.x.toFixed(4)+','+nw.z.toFixed(4)+'))/vec2('+(se.x-nw.x).toFixed(4)+','+(se.z-nw.z).toFixed(4)+');\n';
   fragment+=`{vec2 uv=castleUV${i},edge=min(uv,1.0-uv);
    if(min(edge.x,edge.y)>0.0){
     vec3 rgb=texture2D(castlePhoto${i},vec2(uv.x,1.0-uv.y)).rgb;
     float luma=dot(rgb,vec3(.30,.52,.18));
     vec3 toned=vec3(.26,.26,.22)*luma+vec3(.61,.60,.59)*rgb+vec3(32.,34.,20.)/255.;
     vec3 local=sRGBTransferEOTF(vec4(mix(rgb,clamp(toned,0.0,1.0),castleNatural),1.0)).rgb;
     diffuseColor.rgb=mix(diffuseColor.rgb,diffuse*local,smoothstep(0.0,.045,min(edge.x,edge.y)));
    }}\n`;
  }
  shader.vertexShader=definitions+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vertex);
  shader.fragmentShader=definitions+samplers+'uniform float castleNatural;\n'+shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+fragment);
 };
 material.customProgramCacheKey=()=>'saguntum-castle-pnoa-'+layers.map(l=>l.id).join('-');
 for(const id of ['west','refectorio']){
  const path='./assets/data/castle-'+id+'-pnoa';
  fetch(path+'.json').then(r=>{if(!r.ok)throw Error('Extensión de ortofoto');return r.json();}).then(async metadata=>{
   if(disposed)return;
   const texture=await new TextureLoader().loadAsync(path+'.webp');
   if(disposed){texture.dispose();return;}
   textures.add(texture);texture.anisotropy=surface.photo.anisotropy;
   const b=metadata.geographicBounds;
   layers.push({id,texture,nw:project(b.west,b.north),se:project(b.east,b.south)});
   layers.sort((a,b)=>a.id==='west'?-1:b.id==='west'?1:0);
   material.needsUpdate=true;
  }).catch(()=>{/* The regional orthophoto covers any missing local crop. */});
 }
}
