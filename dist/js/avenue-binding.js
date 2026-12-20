import * as T from 'three';
import {describeGroundEffect} from './territory-ground-effects.js';

// Keep the default network on screen until every particular tile has arrived.
// Passing a blank mask leaves a complete map on an offline or failed fetch.
export function avenueLayer(options){
  const blank=new T.DataTexture(new Uint8Array(1),1,1,T.RedFormat);
  blank.needsUpdate=true;
  const mask={value:blank},axisX={value:new T.Vector3()},axisZ={value:new T.Vector3()};
  const projection={mask,axisX,axisZ};
  function maskRoad(material,ground=false){
    if(!options.atlas)describeGroundEffect(material,{avenues:projection});
    const old=material.onBeforeCompile,key=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>key+(ground?'-avenue-bed':'-avenues');
    material.onBeforeCompile=function(shader,renderer){
      old.call(this,shader,renderer);
      Object.assign(shader.uniforms,{avenueMask:mask,avenueX:axisX,avenueZ:axisZ});
      shader.vertexShader='uniform vec3 avenueX,avenueZ;varying vec2 vAvenue;\n'+shader.vertexShader
        .replace('#include <begin_vertex>',`#include <begin_vertex>
          vAvenue=vec2(dot(avenueX,vec3(position.xz,1.)),dot(avenueZ,vec3(position.xz,1.)));`);
      shader.fragmentShader='uniform sampler2D avenueMask; varying vec2 vAvenue;\n'+shader.fragmentShader
        .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
          if(all(greaterThanEqual(vAvenue,vec2(0.))) && all(lessThan(vAvenue,vec2(1.))) &&
             texture2D(avenueMask,vAvenue).r>${ground?'.95':'.2'})discard;`);
    };
  }
  let loading,stream,retired=false;
  function update(x,z,alt,night=0,parking=true){
    if(retired)return false;
    if(!loading&&options.parent.visible&&alt<188){
      loading=import('./avenue-stream.js').then(({avenues})=>{
        if(!retired)stream=avenues({...options,projection});
      }).catch(e=>console.warn('Se conserva el viario de base',e));
    }
    if(!stream)return false;
    try{return stream.update(x,z,options.parent.visible?alt:Infinity,night,parking);}
    catch(error){
      const failed=stream;
      stream=null;
      console.warn('Se conserva el viario de base',error);
      failed.dispose();mask.value=blank;
      return true;
    }
  }
  return {update,maskRoad,
    get lamps(){return stream?.lamps??[];},
    get stats(){return stream?.stats;},
    walkTop:(x,z)=>stream?.walkTop(x,z)??-Infinity,
    lift:(x,z)=>stream?.lift(x,z)||0,
    covers:(x,z)=>!!stream?.covers(x,z),
    collides:(x,z,r,y)=>stream?.collides(x,z,r,y)||false,
    setNight:n=>stream?.setNight(n),
    suspend:()=>stream?.suspend(),
    dispose(){retired=true;stream?.dispose();blank.dispose();}
  };
}
