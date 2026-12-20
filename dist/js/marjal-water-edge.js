import * as T from 'three';

// Only colour the water already mapped. The distance to the nearest bank
// (including islands) is a visual approximation of suspended silt and shade.
// It is not a depth sample and must not affect terrain, levels or walking.
export function bankDistance(surface,mobile=false){
  const {minX,minZ,maxX,maxZ,outer,holes}=surface;
  const w=maxX-minX,h=maxZ-minZ,scale=Math.max(mobile?1.27:.66,w/512,h/512);
  const width=Math.max(2,Math.ceil(w/scale)),height=Math.max(2,Math.ceil(h/scale));
  const dx=w/width,dz=h/height,range=13;
  const distance=new Float32Array(width*height).fill(range*range);
  for(const ring of [outer,...holes])for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],u=b.x-a.x,v=b.z-a.z,den=u*u+v*v;
    if(!den)continue;
    const left=Math.max(0,Math.floor((Math.min(a.x,b.x)-range-minX)/dx));
    const top=Math.max(0,Math.floor((Math.min(a.z,b.z)-range-minZ)/dz));
    const right=Math.min(width,Math.ceil((Math.max(a.x,b.x)+range-minX)/dx));
    const bottom=Math.min(height,Math.ceil((Math.max(a.z,b.z)+range-minZ)/dz));
    for(let j=top;j<bottom;j++){
      const z=minZ+(j+.5)*dz-a.z;
      for(let k=left;k<right;k++){
        const x=minX+(k+.5)*dx-a.x,t=Math.min(1,Math.max(0,(x*u+z*v)/den));
        const d=(x-u*t)**2+(z-v*t)**2;
        if(d<distance[j*width+k])distance[j*width+k]=d;
      }
    }
  }
  const pixels=new Uint8Array(width*height);
  for(let j=0;j<height;j++)for(let k=0;k<width;k++){
    const x=(k+.5)*dx,z=(j+.5)*dz,i=j*width+k;
    const mottling=.87+.33*Math.sin(x*.29+Math.sin(z*.47))+.14*Math.sin(x*1.14-z*.83);
    pixels[i]=Math.round(255*Math.min(1,Math.sqrt(distance[i])/range*mottling));
  }
  const texture=new T.DataTexture(pixels,width,height,T.RedFormat);
  texture.name='Marjal · distancia a la orilla';
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.generateMipmaps=true;texture.needsUpdate=true;
  return {texture,uv:new T.Vector4(minX,minZ,1/w,1/h)};
}

export function shallowLagoon(material,surface,planar,mobile,moonlight={value:0}){
  const {texture,uv}=bankDistance(surface,mobile);
  const uniforms={bankMap:{value:texture},bankTransform:{value:uv}};
  material.addEventListener('dispose',()=>texture.dispose());
  if(planar){
    // Modulate the Fresnel response where reflected sky meets the reed bed.
    Object.assign(material.uniforms,uniforms);
    material.fragmentShader=material.fragmentShader.replace('uniform vec3 waterColor;',`
      uniform vec3 waterColor;
      uniform sampler2D bankMap;
      uniform vec4 bankTransform;
    `).replace('vec3 outgoingLight = albedo;',`
      float channel=texture2D(bankMap,(worldPosition.xz-bankTransform.xy)*bankTransform.zw).r;
      float openWater=smoothstep(.02,.78,channel);
      vec3 silt=waterColor*mix(vec3(.64,.40,.22),vec3(1.43,1.05,.69),smoothstep(.0,.32,channel));
      vec3 outgoingLight=mix(silt,albedo,.185+.72*openWater);
    `);
  }else{
    material.onBeforeCompile=shader=>{
      Object.assign(shader.uniforms,uniforms,{lagoonNight:moonlight});
      shader.vertexShader='varying vec2 vLagoon;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vLagoon=vec2(position.x,-position.y);');
      shader.fragmentShader='uniform float lagoonNight;uniform sampler2D bankMap;uniform vec4 bankTransform;varying vec2 vLagoon;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          float channel=texture2D(bankMap,(vLagoon-bankTransform.xy)*bankTransform.zw).r;
          vec3 sediment=mix(vec3(.72,.49,.30),vec3(1.54,1.13,.77),smoothstep(0.,.29,channel));
          diffuseColor.rgb*=mix(sediment,vec3(.85,1.,1.02),smoothstep(.10,.84,channel));
        `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor+=.24*(1.-smoothstep(.01,.53,channel));
        `).replace('#include <opaque_fragment>',`
          // The smaller pools have no reflection camera. Let their own
          // ripples break the moon path and fade it into the reed margin.
          if(lagoonNight>.001){
            vec3 eyeRay=normalize(vViewPosition);
            float horizon=1.-clamp(dot(normal,eyeRay),0.,1.);
            vec3 moonRay=normalize(mat3(viewMatrix)*vec3(960.,490.,-400.));
            float alignment=max(0.,dot(moonRay,reflect(-eyeRay,normal)));
            vec3 sky=mix(vec3(.016,.029,.047),vec3(.039,.065,.096),horizon*horizon);
            sky+=vec3(.62,.79,1.)*(.20*pow(alignment,420.)+.078*pow(alignment,24.));
            outgoingLight+=lagoonNight*sky*mix(.33,.90,smoothstep(.04,.75,channel));
          }
          #include <opaque_fragment>
        `);
    };
    material.customProgramCacheKey=()=> 'marjal-water-edge-v1';
  }
}
