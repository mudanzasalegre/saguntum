import * as THREE from 'three';
import {createWaterMask,createCoastEnvironment} from './coast-environment.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {solarWater,projectedShorelines} from './territory-coast-light.js';

function offshoreHorizon(water,mask,bounds){
 // Extend only marine edges clipped by the east/south sides of the dataset.
 // Keep mask, shoreline and navigation in their original geographic extent.
 const vertices=[];
 for(const {outer} of mask.polygons){
  for(let i=0,j=outer.length-1;i<outer.length;j=i++){
   const a=outer[j],b=outer[i];
   const cut=(Math.abs(a.x-bounds[2])<.05&&Math.abs(b.x-bounds[2])<.05)||
             (Math.abs(a.z-bounds[3])<.05&&Math.abs(b.z-bounds[3])<.05);
   if(!cut)continue;
   const start={x:a.x+33000,z:a.z+25000},end={x:b.x+33000,z:b.z+25000};
   // Wind both faces upward in Water's local XY plane (local Y = -northing offset).
   const ccw=(b.x-a.x)*(a.z-start.z)-(a.z-b.z)*(start.x-a.x)>0;
   for(const p of ccw?[a,b,start,b,end,start]:[a,start,b,b,start,end])vertices.push(p.x,-p.z,0);
  }
 }
 if(!vertices.length)return;
 const extension=new THREE.BufferGeometry(),base=water.geometry.toNonIndexed();
 extension.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
 extension.computeVertexNormals();
 extension.setAttribute('uv',new THREE.Float32BufferAttribute(Array.from({length:vertices.length/3*2},()=>0),2));
 const combined=mergeGeometries([base,extension]);water.geometry.dispose();base.dispose();extension.dispose();water.geometry=combined;
}

// Coarse renderer visibility is a sphere only. For the one territorial sea
// prove a strict miss on one of the four side planes before skipping a mirror.
// A compact hull proposes the separating plane, then the original vertices
// verify it. Use a world-metre margin, no assumed stop/camera orientation.
function territoryMirrorCull(geometry){
 const position=geometry.attributes.position;
 if(!position||position.itemSize!==3||position.normalized||position.isInterleavedBufferAttribute||!(position.array instanceof Float32Array)||position.count*3!==position.array.length)return ()=>false;
 const version=position.version,source=position.array,unique=new Map();
 for(let k=0;k<source.length;k+=3){
   const x=source[k],y=source[k+1];
   if(!Number.isFinite(x)||!Number.isFinite(y)||source[k+2]!==0)return ()=>false;
   unique.set(x+','+y,[x,y]);
 }
 const vertices=Array.from(unique.values()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 if(vertices.length<3)return ()=>false;
 function half(points){
   const out=[];
   for(const p of points){
     while(out.length>=2){
       const a=out[out.length-2],b=out[out.length-1];
       if((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0])>0)break;
       out.pop();
     }
     out.push(p);
   }
   return out.slice(0,-1);
 }
 const hull=[...half(vertices),...half(vertices.slice().reverse())];
 const clip=new THREE.Matrix4(),frustum=new THREE.Frustum(),margin=.5;
 return (mesh,renderer,camera)=>{
   if(renderer.isWebGLRenderer!==true||renderer.xr?.isPresenting===true||camera.isPerspectiveCamera!==true||camera.isArrayCamera===true||
      camera.coordinateSystem!==THREE.WebGLCoordinateSystem||camera.reversedDepth!==false||camera.view?.enabled||
      mesh.geometry!==geometry||geometry.attributes.position!==position||position.version!==version||position.array!==source)return false;
   const p=camera.projectionMatrix.elements,v=camera.matrixWorldInverse.elements,m=mesh.matrixWorld.elements;
   // Unknown, oblique, offset, or non-finite projections/transforms fail open.
   if(!p.every(Number.isFinite)||!v.every(Number.isFinite)||!m.every(Number.isFinite)||
      !(camera.near>0&&camera.far>camera.near&&Number.isFinite(camera.far))||
      !(p[0]>0&&p[5]>0&&p[10]<0&&p[14]<0&&p[11]===-1)||
      p[1]||p[2]||p[3]||p[4]||p[6]||p[7]||p[8]||p[9]||p[12]||p[13]||p[15]||
      v[3]||v[7]||v[11]||Math.abs(v[15]-1)>1e-10||m[3]||m[7]||m[11]||m[15]!==1)return false;
   frustum.setFromProjectionMatrix(clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,false);
   for(let i=0;i<4;i++){
     const plane=frustum.planes[i],n=plane.normal;
     const a=n.x*m[0]+n.y*m[1]+n.z*m[2],b=n.x*m[4]+n.y*m[5]+n.z*m[6];
     const c=n.x*m[12]+n.y*m[13]+n.z*m[14]+plane.constant;
     if(!Number.isFinite(a)||!Number.isFinite(b)||!Number.isFinite(c))return false;
     if(!hull.every(p=>a*p[0]+b*p[1]+c < -margin))continue;
     // This verifies the actual buffer, not the hull approximation. The margin
     // also avoids rounding a rasterised edge or horizon sliver out of view.
     let misses=true;
     for(let k=0;k<source.length;k+=3){
       if(source[k+2]!==0||!(a*source[k]+b*source[k+1]+c < -margin)){misses=false;break;}
     }
     if(misses)return true;
   }
   return false;
 };
}

// The same v32 Water, normals, Fresnel, shoreline colour, contact foam and
// reflection scheduler render a single territorial sea mask with its islands.
export function createTerritorySea({polygons,bounds,shorelines=[],project,heightAt,mobile=false,reduced=false,nativeEnvironment=null}){
 if(!polygons?.length)throw Error('Falta el polígono marino de la cartografía.');
 const metric=(x,z)=>({x,z}),mask=createWaterMask({polygons},metric);
 if(nativeEnvironment){
   const sea=nativeEnvironment.createNativeCoast({mask,shorelines,project,compact:mobile,reduced,manualClock:true});
   if(bounds)offshoreHorizon(sea.water,mask,bounds);
   return sea;
 }
 // Geographic coordinates are needed only by the original broad beach/port
 // colour classification. Geometry retains the exact input metric vertices.
 const lines=projectedShorelines(shorelines,project);
 const data={projectedShorelines:lines,waterLevelM:.08};
 const env=createCoastEnvironment({data,project:metric,heightAt,mask,mobile,reduced});
 if(bounds)offshoreHorizon(env.water,mask,bounds);
 env.water.material.defines={...env.water.material.defines,TERRITORIAL_COAST:1};
 const u=env.water.material.uniforms;
 Object.assign(u,{inspectPort:{value:false},inspectionOrigin:{value:new THREE.Vector2()},inspectionU:{value:new THREE.Vector2()},inspectionV:{value:new THREE.Vector2()}});
 let last=-1,lastY=Infinity,interval=0,previous=-Infinity,sunVisibility=1,solarStrength=u.sunStrength.value;
 const reflect=env.water.onBeforeRender,culled=territoryMirrorCull(env.water.geometry);
 const rotation=new THREE.Matrix4(),eye=new THREE.Vector3(),normal=new THREE.Vector3(),surface=new THREE.Vector3();
 let refreshAfterCull=false;
 env.water.onBeforeRender=function(renderer,scene,camera,...rest){
   if(culled(this,renderer,camera)){
     refreshAfterCull=true;
     u.eye.value.setFromMatrixPosition(camera.matrixWorld);
     return;
   }
   // Bypass both gates once, on the first possible front-facing draw after a
   // proven miss. Keep the pending refresh if approaching from below, or the
   // mirror throws. The existing Water callback still owns its state restore.
   const refresh=refreshAfterCull&&surface.setFromMatrixPosition(this.matrixWorld).sub(eye.setFromMatrixPosition(camera.matrixWorld))
     .dot(normal.set(0,0,1).applyMatrix4(rotation.extractRotation(this.matrixWorld)))<0;
   const now=performance.now();
   if(refresh||now-previous>=interval){
     if(refresh)env.invalidate();
     previous=reflect.call(this,renderer,scene,camera,...rest)===false?-Infinity:now;
     if(refresh&&previous!==-Infinity)refreshAfterCull=false;
   }else u.eye.value.setFromMatrixPosition(camera.matrixWorld);
 };
 return {group:env.group,water:env.water,stats:env.stats,mask,
  update(dt,tier=2,speed=0){
   // Preserve the native texture and refresh immediately after a change of light.
   interval=tier===0?95:tier===1?55:0;
   if(speed>75&&tier<3)interval=Math.max(interval,75);
   env.update(dt);
  },
  setInspection(cut){
   u.inspectPort.value=!!cut;
   if(cut){u.inspectionOrigin.value.set(cut[0],cut[1]);u.inspectionU.value.set(cut[2],cut[3]);u.inspectionV.value.set(cut[4],cut[5]);}
  },
  setAtlasLight(mode,direction){last=-1;lastY=Infinity;previous=-Infinity;sunVisibility=1;env.setLight(mode);solarStrength=u.sunStrength.value;if(direction)u.sunDirection.value.copy(direction);},
  setSun(direction,daylight){
   const light=THREE.MathUtils.clamp(daylight,0,1);
   u.sunDirection.value.copy(direction).normalize();
   if(Math.abs(last-light)<.002&&Math.abs(lastY-u.sunDirection.value.y)<.002)return;
   last=light;lastY=u.sunDirection.value.y;
   solarWater(u,lastY,light);
   solarStrength=u.sunStrength.value;u.sunStrength.value=solarStrength*sunVisibility;
   previous=-Infinity;env.invalidate();
  },
  setSunVisibility(value){
   const next=Number.isFinite(value)?THREE.MathUtils.clamp(value,0,1):1;
   if(next===sunVisibility)return;
   sunVisibility=next;u.sunStrength.value=solarStrength*sunVisibility;
   previous=-Infinity;env.invalidate();
  },
  dispose(){
   env.dispose();
   env.vegetation.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.geometry?.dispose();o.material?.dispose();});
   env.group.removeFromParent();
  }};
}
