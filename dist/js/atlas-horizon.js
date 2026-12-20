import * as T from 'three';
import {moonGLSL} from './lunar-light.js';
import {atlasLights} from './atlas-appearance.js';

// A camera-centred sky for street views only. Keep the miniature's original
// background, visibility and scene lights at the regional scale.
export function atlasHorizon(scene){
  const sun={value:new T.Vector3()},golden={value:0},night={value:0},weight={value:0},back={value:scene.background};
  const material=new T.ShaderMaterial({
    depthWrite:false,depthTest:true,side:T.BackSide,toneMapped:false,
    uniforms:{uSun:sun,uWarm:golden,uNight:night,uSkyWeight:weight,uBackdrop:back},
    vertexShader:`
      varying vec3 vSky;
      void main(){
        vSky=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
      }`,
    fragmentShader:`
      uniform vec3 uSun,uBackdrop;
      uniform float uWarm,uSkyWeight,uNight;
      ${moonGLSL}
      varying vec3 vSky;
      float hashSky(vec2 p){
        vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
        p3+=dot(p3,p3.yzx+33.33);
        return fract((p3.x+p3.y)*p3.z);
      }
      float vapour(vec2 p){
        vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(hashSky(i),hashSky(i+vec2(1.,0.)),f.x),
                   mix(hashSky(i+vec2(0.,1.)),hashSky(i+1.),f.x),f.y);
      }
      void main(){
        vec3 d=normalize(vSky);
        float y=max(0.,d.y),mu=max(0.,dot(d,uSun));
        vec3 low=mix(vec3(.736,.838,.872),vec3(.945,.761,.534),uWarm);
        vec3 high=mix(vec3(.058,.258,.514),vec3(.098,.242,.391),uWarm);
        vec3 sky=mix(low,high,1.-exp(-3.55*y));
        float haze=pow(mu,5.)*.18+pow(mu,55.)*.38;
        vec3 warm=mix(vec3(1.,.959,.896),vec3(1.,.741,.396),uWarm);
        sky+=warm*haze;
        vec2 p=d.xz/max(y,.035)*vec2(.86,1.44);
        float noise=.56*vapour(p)+.28*vapour(p*2.7)+.16*vapour(p*7.2);
        float cloud=smoothstep(.525,.86,noise)*smoothstep(.022,.23,y);
        sky=mix(sky,mix(vec3(.98),vec3(.99,.88,.734),uWarm),.52*cloud);
        sky+=warm*(.42*pow(mu,860.)+smoothstep(.999935,.999988,mu));
        if(uNight>.5){
          float air=1.-exp(-5.3*y);
          vec3 coast=mix(vec3(.053,.081,.132),vec3(.118,.086,.084),
                         (1.-smoothstep(-.8,.4,d.x))*.89);
          sky=mix(coast,vec3(.002,.006,.022),air);
          sky=mix(sky,vec3(.035,.045,.080),cloud*.71);
          vec2 pos=vec2(atan(d.z,d.x)*148.,asin(min(1.,y))*241.);
          vec2 local=fract(pos)-.5;
          float star=step(.992,hashSky(floor(pos)))*exp(-17.*dot(local,local));
          sky+=vec3(.34,.38,.48)*star*smoothstep(.08,.38,y)*(1.-cloud);
          sky+=lunarLight(d,uSun,1.-cloud);
        }
        gl_FragColor=vec4(mix(uBackdrop,sky,uSkyWeight),1.);
        #include <colorspace_fragment>
      }`
  });
  const sky=new T.Mesh(new T.BoxGeometry(2,2,2),material);
  sky.frustumCulled=false;sky.visible=false;sky.renderOrder=9999;sky.name='Horizonte mediterráneo';
  scene.add(sky);
  const day=new T.Color('#dfecef'),evening=new T.Color('#f7e1c1'),dusk=new T.Color('#3d5066');
  let lastLight='';
  return (range,mode,density,allow)=>{
    const amount=allow?1-T.MathUtils.smoothstep(range,210,670):0;
    if(!amount&&!sky.visible)return;
    sky.visible=amount>0;weight.value=amount;
    if(lastLight!==mode){
      lastLight=mode;sun.value.fromArray(atlasLights[mode].direction).normalize();
      golden.value=mode==='golden'?1:0;night.value=mode==='night'?1:0;
    }
    scene.fog.color.copy(scene.background).lerp(night.value?dusk:golden.value?evening:day,amount);
    scene.fog.density=T.MathUtils.lerp(density,night.value?.00058:.00075,amount);
  };
}
