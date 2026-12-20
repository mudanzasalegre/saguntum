import * as T from 'three';
import {territorySky} from './territory-sky.js';
import {urbanSun} from './territory-urban-sky.js';
import {atlasLights,atlasRim,applyAtlasLighting} from './atlas-appearance.js';
import {solarDirection} from './territory-solar.js';
import {shadowPlan,weatherLightPlan} from './territory-render-policy.js';
import {realismUniforms} from './territory-realism.js';

export function createAtmosphere(scene,renderer,sea,buildings,network,registration,nativeEnvironment=null,ultra=false) {
  const ambient=new T.HemisphereLight('#bfd8f1','#827366',1);
  const sun=new T.DirectionalLight('#fff2de',2.2);
  sun.castShadow=true;
  // Keep one directional shadow layout. Toggling it recompiles the town's
  // WebGL programs and in r180 can dispose native ShadowNodes still in use.
  // At night or long range the intensity is zero and no new depth pass runs.
  renderer.shadowMap.enabled=true;
  sun.shadow.autoUpdate=false;
  sun.shadow.intensity=0;
  Object.assign(sun.shadow.camera,{near:2,far:1250});
  const maxTextureSize=renderer.backend?.device?.limits.maxTextureDimension2D??renderer.capabilities.maxTextureSize;
  // r180 retains the first shadow view in native bind groups. Resizing that
  // texture when a visit comes into range destroys the view still in use.
  // Keep the maximum supported tier allocated, varying coverage and cadence.
  const fixedSize=nativeEnvironment?Math.min(maxTextureSize,ultra?4096:2048):0;
  sun.shadow.mapSize.setScalar(fixedSize||1024);
  // The Atlas lights use its east/south plotting grid. Rotate both vectors into UTM.
  function atlasDirection([x,y,z],out){
    return out.set(registration.a*x+registration.b*z,y,registration.c*x+registration.d*z).normalize();
  }
  const rim=new T.DirectionalLight(atlasRim.color,atlasRim.intensity);
  atlasDirection(atlasRim.direction,rim.position);
  scene.add(ambient,sun,sun.target,rim);
  const horizon=new T.Color(),zenith=new T.Color(),direction=new T.Vector3(),tint=new T.Color();
  const moon=atlasDirection(atlasLights.night.direction,new T.Vector3());
  const sky=territorySky(renderer,scene,direction,horizon,zenith,nativeEnvironment,moon);
  scene.fog=new T.FogExp2('#ced9df',.000035);
  if(nativeEnvironment)scene.fogNode=nativeEnvironment.atlasDistanceFog(scene,renderer);
  const right=new T.Vector3(),upPlane=new T.Vector3(),worldUp=new T.Vector3(0,1,0);
  const snapped=new T.Vector3();
  let light=1,span=0,lastPopulation='',lastRefresh=0,invalid=true,atlasMode=false,shadowEnabled=null;
  let lastHour=12,lastDate=null,atlasPreset='golden',shadowOpacity=1;
  function atlas(mode){
    atlasMode=true;atlasPreset=mode;shadowOpacity=1;
    scene.background=horizon;applyAtlasLighting(mode,scene,renderer,sun,ambient);
    if(nativeEnvironment){
      scene.background=nativeEnvironment.atlasBackdrop(horizon,renderer.toneMappingExposure);
      sea.setReflectionSky(horizon);
    }
    atlasDirection(atlasLights[mode].direction,direction);
    atlasDirection(atlasRim.direction,rim.position);rim.color.set(atlasRim.color);rim.intensity=atlasRim.intensity;
    sky.show(false);sea.setSunVisibility?.(1);sea.setAtlasLight(mode,direction);
    realismUniforms.night.value=0;buildings.night.value=0;network.setNight(0);invalid=true;
  }
  function setHour(hour,date){
    lastHour=hour;lastDate=date;
    atlasMode=false;rim.intensity=0;sky.show(true);
    if(nativeEnvironment)sea.setReflectionSky(null);
    atlasDirection(solarDirection(hour,date),direction);
    const plan=weatherLightPlan({elevation:direction.y,cloudiness:realismUniforms.cloudiness.value,haze:realismUniforms.haze.value});
    const {warmth,dusk,cloudiness,haze}=plan;
    light=plan.daylight;shadowOpacity=plan.shadowOpacity;
    renderer.toneMappingExposure=plan.exposure;
    horizon.set('#132031').lerp(tint.set('#bfd3df'),light)
      .lerp(tint.set('#bbc4ca'),cloudiness*light*.64).lerp(tint.set('#efb89a'),dusk*.65);
    zenith.set('#071224').lerp(tint.set('#4a81a8'),light)
      .lerp(tint.set('#8e9da9'),cloudiness*light*.78);
    scene.background=horizon;scene.fog.color.copy(horizon);
    scene.fog.density=plan.fogDensity;
    sun.color.set('#fff2de').lerp(tint.set('#ffb47c'),warmth*(1-.35*cloudiness));
    sun.intensity=plan.sunIntensity;
    ambient.color.set('#7992b8').lerp(tint.set('#ccdae7'),light).lerp(tint.set('#d7dbdf'),cloudiness*light*.52);
    ambient.groundColor.set('#373b46').lerp(tint.set('#867c69'),light);
    ambient.intensity=plan.ambientIntensity;scene.environmentIntensity=plan.environmentIntensity;
    const lunar=1-T.MathUtils.smoothstep(light,0,.2);
    // Keep the real solar direction for the almanac, the cloud field and
    // shadow selection. Moonlit water and masonry use a single marine bearing.
    if(lunar>0){
      rim.position.copy(moon);rim.color.set(atlasLights.night.sun);
      rim.intensity=.42*lunar*(1-.82*cloudiness);
      ambient.intensity+=.26*lunar;
      horizon.lerp(tint.set('#405673'),.42*lunar);
      scene.fog.color.copy(horizon);
    }
    sky.setWeather(cloudiness,haze);sky.setLight(light,dusk);sea.setSun(light<.07?moon:direction,light);
    sea.setSunVisibility?.(plan.sunVisibility);
    realismUniforms.night.value=plan.night;buildings.night.value=plan.night;
    network.setNight(buildings.night.value);invalid=true;
  }
  function update(camera,p,range,quality){
    sky.update(camera,quality);
    if(atlasMode)scene.fog.density=T.MathUtils.lerp(.000115,.000022,T.MathUtils.smoothstep(range,350,4900));
    const plan=shadowPlan({range,quality,atlasMode,aboveHorizon:direction.y>.035,previousExtent:span,maxTextureSize,fixedSize});
    const {enabled,extent,size:desiredSize}=plan;
    // Prime the native render target before a receiver can sample it, even
    // from the unshadowed overview. A sampled but never rendered depth map
    // would otherwise be recreated by its first render-target initialization.
    const prime=!!nativeEnvironment&&!sun.shadow.map;
    if(shadowEnabled!==enabled){
      shadowEnabled=enabled;invalid=true;
      sun.shadow.needsUpdate=enabled||prime;
    }
    sun.shadow.intensity=enabled?shadowOpacity:0;
    if(enabled&&sun.shadow.mapSize.x!==desiredSize){
      sun.shadow.mapSize.setScalar(desiredSize);
      if(!nativeEnvironment){sun.shadow.map?.dispose();sun.shadow.map=null;}
      span=0;invalid=true;
    }
    // Quantize the shadow footprint and snap its centre to whole shadow texels.
    // The smallest footprint resolves window reveals and pavilion columns.
    urbanSun(direction,p,enabled?extent:0);
    const distance=580+extent*1.55;
    if(span!==extent){
      span=extent;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,far:distance+extent*1.7+320});
      sun.shadow.camera.updateProjectionMatrix();
      sun.shadow.normalBias=plan.normalBias;
      sun.shadow.bias=-.00009;invalid=true;
    }
    const texel=plan.texel;
    right.crossVectors(worldUp,direction);
    if(right.lengthSq()<1e-8)right.set(1,0,0);else right.normalize();
    upPlane.crossVectors(direction,right).normalize();
    snapped.copy(p).addScaledVector(right,Math.round(p.dot(right)/texel)*texel-p.dot(right))
      .addScaledVector(upPlane,Math.round(p.dot(upPlane)/texel)*texel-p.dot(upPlane));
    const now=performance.now(),population=[buildings.shadowRevision,network.shadowRevision,buildings.aerialStats?.parts||0].join('/');
    if(invalid||snapped.distanceToSquared(sun.target.position)>Math.max(texel,1)**2||
       (enabled&&(population!==lastPopulation||(range<500&&now-lastRefresh>850)))){
      sun.target.position.copy(snapped);sun.position.copy(snapped).addScaledVector(direction,distance);
      renderer.shadowMap.needsUpdate=enabled||prime;sun.shadow.needsUpdate=enabled||prime;lastPopulation=population;lastRefresh=now;invalid=false;
    }
  }
  return {atlas,setHour,update,refreshWeather(){if(atlasMode)atlas(atlasPreset);else if(lastDate)setHour(lastHour,lastDate);},
    dispose(){sky.dispose();sun.shadow.dispose();},get daylight(){return atlasMode?1:light;},get night(){return realismUniforms.night.value;},
    get shadowSize(){return shadowEnabled?sun.shadow.mapSize.x:0;}};
}
