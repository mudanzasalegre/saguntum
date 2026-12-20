import * as T from 'three';
import {contactPlan,estimateTargetBytes} from './territory-render-policy.js';
import {queueVisiblePrograms} from './visible-programs.js';

// Contact shading from the visible depth buffer, in view-space metres.
// No second draw of the town or heritage models is required.
export function contactRenderer(renderer) {
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  let target,lastUsed=-Infinity,failed=false;
  const stats={active:false,samples:0,estimatedTargetBytes:0,failed:false};
  const size=new T.Vector2();
  const uniforms={image:{value:null},depthMap:{value:null},clip:{value:new T.Vector2()},
    projectionScale:{value:new T.Vector2()},projectionOffset:{value:new T.Vector2()},strength:{value:.78}};
  const material=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:'varying vec2 vUv; void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`
      uniform sampler2D image,depthMap;
      uniform vec2 clip,projectionScale,projectionOffset;
      uniform float strength;
      varying vec2 vUv;
      vec3 positionAt(vec2 uv){
        float depth=texture2D(depthMap,uv).r;
        float z=clip.x*clip.y/((clip.y-clip.x)*depth-clip.y);
        return vec3((uv*2.-1.+projectionOffset)*(-z)/projectionScale,z);
      }
      void main(){
        vec3 rgb=texture2D(image,vUv).rgb;
        vec3 p=positionAt(vUv);
        vec3 normalRaw=cross(dFdx(p),dFdy(p));
        float normalLength=length(normalRaw);
        vec3 normal=normalRaw/max(normalLength,1.e-8);
        float validDepth=texture2D(depthMap,vUv).r;
        if(strength>0.&&validDepth<.999999&&normalLength>1.e-8&&-p.z<165.&&-p.z>clip.x){
          vec2 dir=vec2(.737,.676);
          float shade=0.;
          for(int i=0;i<12;i++){
            float r=(float(i)+.8)/12.;
            // Spiral of samples spanning a reveal, a sill and a wall base.
            vec2 offset=dir*(.12+2.8*r*r)*projectionScale/max(.3,-2.*p.z);
            dir=mat2(-.737,.676,-.676,-.737)*dir;
            vec2 uv=vUv+offset;
            if(all(greaterThan(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)))){
              float depth=texture2D(depthMap,uv).r;
              vec3 delta=positionAt(uv)-p;
              float d=length(delta);
              // Suppress background/foreground halos across depth jumps.
              float depthAgreement=1.-smoothstep(.65,2.8,abs(delta.z));
              if(depth<.999999&&d>.015)shade+=max(0.,dot(normal,delta)/max(.01,d)-.12)*(1.-smoothstep(.14,2.85,d))*depthAgreement;
            }
          }
          rgb*=1.-min(.27,shade*.073)*strength*(1.-smoothstep(90.,165.,-p.z));
        }
        gl_FragColor=vec4(rgb,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const triangle=new T.BufferGeometry();
  triangle.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));
  const pass=new T.Mesh(triangle,material);pass.frustumCulled=false;
  const screen=new T.Scene(),screenCamera=new T.Camera();screen.add(pass);
  let prepared=null,offscreen,generation;
  function draw(scene,camera,places,linear,revision){
    // Three compiles distinct output colour and tone mapping variants for
    // the screen and for the linear contact pass. Submit the variants while
    // their real target is bound, before the first draw blocks on a link.
    if(prepared!==places||offscreen!==linear||generation!==revision){
      prepared=places;offscreen=linear;generation=revision;
      queueVisiblePrograms(renderer,scene,camera);
    }
    renderer.render(scene,camera);
  }
  function render(scene,camera,enabled,tier=2,places,revision){
    stats.active=false;
    // During a short flight preserve the linear output variant already in
    // memory, bypassing only the contact samples. A sustained change of
    // quality still frees the target and returns to a direct draw.
    const now=performance.now(),retained=target&&!enabled&&now-lastUsed<=3500;
    if((!enabled&&!retained)||!supported||failed){
      // A short burst of movement should not repeatedly allocate a full-size
      // multisampled depth target. Release it after sustained inactivity.
      if(target&&performance.now()-lastUsed>3500){target.dispose();target=null;stats.estimatedTargetBytes=0;}
      draw(scene,camera,places,false,revision);return;
    }
    if(enabled)lastUsed=now;
    renderer.getDrawingBufferSize(size);
    const plan=contactPlan({enabled:true,pixels:size.x*size.y,maxSamples:renderer.capabilities.maxSamples,tier});
    if(target&&target.samples!==plan.samples){target.dispose();target=null;}
    if(!target){
      target=new T.WebGLRenderTarget(size.x,size.y,{type:T.HalfFloatType,samples:plan.samples,depthBuffer:true});
      target.depthTexture=new T.DepthTexture(size.x,size.y,T.UnsignedIntType);
    }else if(target.width!==size.x||target.height!==size.y){target.setSize(size.x,size.y);}
    uniforms.strength.value=enabled?plan.strength:0;stats.samples=plan.samples;stats.estimatedTargetBytes=estimateTargetBytes(size.x,size.y,plan.samples);
    uniforms.image.value=target.texture;uniforms.depthMap.value=target.depthTexture;
    uniforms.clip.value.set(camera.near,camera.far);
    uniforms.projectionScale.value.set(camera.projectionMatrix.elements[0],camera.projectionMatrix.elements[5]);
    uniforms.projectionOffset.value.set(camera.projectionMatrix.elements[8],camera.projectionMatrix.elements[9]);
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(target);draw(scene,camera,places,true,revision);
      renderer.setRenderTarget(previous);renderer.render(screen,screenCamera);stats.active=enabled;
    }catch(error){
      failed=true;stats.failed=true;console.warn('Oclusión de contacto desactivada',error);
      renderer.setRenderTarget(previous);target?.dispose();target=null;stats.estimatedTargetBytes=0;
      draw(scene,camera,places,false,revision);
    }finally{renderer.setRenderTarget(previous);}
  }
  render.stats=stats;
  render.dispose=()=>{target?.dispose();target=null;triangle.dispose();material.dispose();};
  return render;
}
