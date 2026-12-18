import * as T from 'three';
import {maxLocalHeritage} from './territory-heritage-roadmask.js';
import {reliefDelta} from './territory-heritage-relief.js';
import {refineFosoTerrain} from './castle-ciudadela-foso-refine.js';
import {project} from './territory-coordinates.js';
import {createFosoNorthShoulder} from './castle-foso-north-shoulder.js';
import {createCiudadelaFosoEastToe} from './castle-ciudadela-foso-east-toe.js';
import {createDosMayoInnerHollow} from './castle-dos-mayo-inner-hollow.js';
import {describeGroundEffect,groundEffectsOf} from './territory-ground-effects.js';
import {insideTriangleCut} from './polygon-excavation.js';

function joinRectangles(rows){
 const result=[];
 for(const bounds of rows){
  let a=bounds;
  for(let i=0;i<result.length;){
   const b=result[i];
   if(a[2]<b[0]||b[2]<a[0]||a[3]<b[1]||b[3]<a[1]){i++;continue;}
   a=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])];
   result.splice(i,1);i=0;
  }
  result.push(a);
 }
 return result;
}

export function conservationGround({group,material,heightAt,bounds}){
 const original=material.onBeforeCompile,overlay=material.clone();
 const shoulder=createFosoNorthShoulder(project),eastToe=createCiudadelaFosoEastToe(project),innerHollow=createDosMayoInnerHollow(project);
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 const gradedDepth=depth.clone();
 material.shadowSide=overlay.shadowSide=T.FrontSide;
 const maxCuts=2*maxLocalHeritage+1;
 const cuts=Array.from({length:maxCuts},()=>new T.Vector4()),cross=Array.from({length:maxCuts},()=>new T.Vector2());
 const rectangles=Array.from({length:maxLocalHeritage},()=>new T.Vector4(1,1,-1,-1)),nCuts={value:0};
 const maxTriangles=64,triangles=Array.from({length:maxTriangles},()=>new T.Vector4()),triangleCross=Array.from({length:maxTriangles},()=>new T.Vector2()),nTriangles={value:0};
 function hook(target,coarse,appearance){
  describeGroundEffect(target,{photo:appearance?groundEffectsOf(material)?.photo:null,
    excavation:{coarse,rectangles,cuts,cross,nCuts,triangles,triangleCross,nTriangles}});
  target.customProgramCacheKey=()=>coarse?'territory-ground-with-cut':'territory-ground-graded';
  target.onBeforeCompile=function(shader,renderer){
   if(appearance)original.call(this,shader,renderer);
   Object.assign(shader.uniforms,{uSiteRects:{value:rectangles},uExc:{value:cuts},uExcCross:{value:cross},uExcCount:nCuts,uExcTriangles:{value:triangles},uExcTriangleCross:{value:triangleCross},uExcTriangleCount:nTriangles});
   shader.vertexShader='varying vec2 vSiteMetric;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSiteMetric=position.xz;');
   shader.fragmentShader=`varying vec2 vSiteMetric; uniform vec4 uSiteRects[${maxLocalHeritage}],uExc[${maxCuts}],uExcTriangles[${maxTriangles}]; uniform vec2 uExcCross[${maxCuts}],uExcTriangleCross[${maxTriangles}]; uniform int uExcCount,uExcTriangleCount;\n`+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    ${coarse?`for(int j=0;j<${maxLocalHeritage};j++){vec4 r=uSiteRects[j]; if(all(greaterThanEqual(vSiteMetric,r.xy))&&all(lessThanEqual(vSiteMetric,r.zw)))discard;}`:''}
    for(int i=0;i<${maxCuts};i++){if(i>=uExcCount)break;vec2 d=vSiteMetric-uExc[i].xy;if(abs(dot(d,uExc[i].zw))<=1.&&abs(dot(d,uExcCross[i]))<=1.)discard;}
    for(int i=0;i<${maxTriangles};i++){if(i>=uExcTriangleCount)break;vec2 d=vSiteMetric-uExcTriangles[i].xy;float u=dot(d,uExcTriangles[i].zw),v=dot(d,uExcTriangleCross[i]);if(u>=0.&&v>=0.&&u+v<=1.)discard;}`);
  };
 }
 hook(material,true,true);hook(overlay,false,true);
 hook(depth,true,false);hook(gradedDepth,false,false);
 let source=null,active=[],meshes=[],cutsNow=[],trianglesNow=[],pathContact=null,quarrySamples=[],innerHollowSamples=[];
 function grade(x,z,includeRefinement=true){
  let delta=0;
  for(const r of active){const d=reliefDelta(r,x,z,includeRefinement);if(Math.abs(d)>Math.abs(delta))delta=d;}
  return heightAt(x,z)+delta;
 }
 function gradeForWalking(x,z){
  const h=grade(x,z);
  for(const sample of innerHollowSamples){const y=sample(x,z,h);if(y!==null)return y;}
  for(const sample of quarrySamples){const y=sample(x,z,h);if(y!==null)return y;}
  return h;
 }
 function tile([l,t,r,b]){
  const w=Math.min(193,Math.ceil((r-l)/1.25)+1),h=Math.min(193,Math.ceil((b-t)/1.25)+1);
  const pos=new Float32Array(w*h*3),uv=new Float32Array(w*h*2),index=[];
  const [left,top,right,bottom]=bounds;
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
   const x=l+col*(r-l)/(w-1),z=t+row*(b-t)/(h-1),i=row*w+col;
   pos[3*i]=x;pos[3*i+1]=grade(x,z);pos[3*i+2]=z;
   uv[2*i]=(x-left)/(right-left);uv[2*i+1]=1-(z-top)/(bottom-top);
   if(row<h-1&&col<w-1)index.push(i,i+w,i+1,i+1,i+w,i+w+1);
  }
  const patches=active.flatMap(q=>[q.refinement?.bounds,q.neckRefinement?.bounds,q.coneRefinement?.bounds,q.apronRefinement?.bounds,q.forumNorthRefinement?.bounds,q.sanFernandoToeRefinement?.bounds,q.ciudadelaEastApronRefinement?.bounds,q.almenaraLowStripRefinement?.bounds,q.dosMayoSouthRockRefinement?.bounds,q.tresCastelletsRefinement?.bounds,q.tresCastelletsLowerRefinement?.bounds,q.fosoInnerRefinement?.bounds]).filter(q=>q&&q[0]<r&&q[2]>l&&q[1]<b&&q[3]>t);
  const contacts=active.map(q=>q.gravelRenderContact).filter(Boolean);
  const g=new T.BufferGeometry();
  if(patches.length||contacts.length){
   // Split only cells intersecting the small refinement. Midpoints along
   // exterior edges stay on the original straight edge to avoid cracks.
   const dx=(r-l)/(w-1),dz=(b-t)/(h-1),sub=6;
   const hit=(q,col,row)=>l+col*dx<q[2]&&l+(col+1)*dx>q[0]&&t+row*dz<q[3]&&t+(row+1)*dz>q[1];
   const valid=(col,row)=>col>=0&&row>=0&&col<w-1&&row<h-1;
   const refined=(col,row)=>valid(col,row)&&patches.some(q=>hit(q,col,row));
   const wanted=(col,row)=>valid(col,row)&&(refined(col,row)||contacts.some(q=>hit(q.bounds,col,row)));
   const pbuf=Array.from(pos),ubuf=Array.from(uv),indices=[],seen=new Map(),unrefined=new Map();
   function original(index){
    if(!unrefined.has(index))unrefined.set(index,grade(pos[3*index],pos[3*index+2],false));
    return unrefined.get(index);
   }
   for(let row=0;row<h-1;row++)for(let col=0;col<w-1;col++){
    const i=row*w+col;
    if(!wanted(col,row)){indices.push(i,i+w,i+1,i+1,i+w,i+w+1);continue;}
    const vertex=(u,v)=>{
     if(u%sub===0&&v%sub===0)return i+u/sub+v/sub*w;
     const key=(row*sub+v)*(w*sub)+(col*sub+u);
     if(seen.has(key))return seen.get(key);
     const x=l+(col+u/sub)*dx,z=t+(row+v/sub)*dz;
     const fx=u/sub,fz=v/sub,a0=original(i),b0=original(i+1),c0=original(i+w),d0=original(i+w+1);
     const floor=fx+fz<=1?a0+(b0-a0)*fx+(c0-a0)*fz:d0+(c0-d0)*(1-fx)+(b0-d0)*(1-fz);
     // Keep the original triangle exactly wherever the correction is zero,
     // including the known covered passages. Do not resample their floor.
     const graded=grade(x,z),analyticBase=grade(x,z,false);
     const existingDetailed=refined(col,row)&&
      (u>0||refined(col-1,row))&&(u<sub||refined(col+1,row))&&
      (v>0||refined(col,row-1))&&(v<sub||refined(col,row+1));
     const A=pos[i*3+1],B=pos[(i+1)*3+1],C=pos[(i+w)*3+1],D=pos[(i+w+1)*3+1];
     const coarseVisible=fx+fz<=1?A+(B-A)*fx+(C-A)*fz:D+(C-D)*(1-fx)+(B-D)*(1-fz);
     let y=existingDetailed?floor+graded-analyticBase:coarseVisible;
     if(contacts.length&&
        (u>0||wanted(col-1,row))&&(u<sub||wanted(col+1,row))&&
        (v>0||wanted(col,row-1))&&(v<sub||wanted(col,row+1))){
      for(const c of contacts){
       const [x0,z0,x1,z1]=c.bounds;
       if(x>x0&&x<x1&&z>z0&&z<z1){
        // The path already uses the analytic grade. Correct only excess of the
        // rendered terrain facet; don't move the road, terrain datum or stairs.
        y-=c.weight(x,z)*Math.min(.24,Math.max(0,y-graded));
        break;
       }
      }
     }
     const n=pbuf.length/3;seen.set(key,n);pbuf.push(x,y,z);
     ubuf.push((x-left)/(right-left),1-(z-top)/(bottom-top));return n;
    };
    for(let v=0;v<sub;v++)for(let u=0;u<sub;u++){
     const a=vertex(u,v),b=vertex(u,v+1),c=vertex(u+1,v),d=vertex(u+1,v+1);
     indices.push(a,b,c,c,b,d);
    }
   }
   g.setAttribute('position',new T.Float32BufferAttribute(pbuf,3));g.setAttribute('uv',new T.Float32BufferAttribute(ubuf,2));g.setIndex(indices);
  }else{
   g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setIndex(index);
  }
  g.computeVertexNormals();
  for(const p of active){
   const q=p.dosMayoQuarryBench;
   if(!q)continue;
   const a=q.detail;
   const detail={minX:Math.max(l,a.minX),maxX:Math.min(r,a.maxX),minZ:Math.max(t,a.minZ),maxZ:Math.min(b,a.maxZ)};
   if(detail.minX>=detail.maxX||detail.minZ>=detail.maxZ)continue;
   const localGrade=(x,z,y)=>{
    const v=Math.max(0,Math.min(1,Math.min(x-l,r-x,z-t,b-z)/2.50));
    return y+v*v*(3-2*v)*(q.grade(x,z,y)-y);
   };
   const inherited=(x,z)=>grade(x,z);
   const sample=refineFosoTerrain(g,inherited,{detail,grade:localGrade,meshStep:.45});
   quarrySamples.push((x,z,raw)=>{
    if(x<=detail.minX||x>=detail.maxX||z<=detail.minZ||z>=detail.maxZ||localGrade(x,z,raw)<=raw+.002)return null;
    return Math.max(raw,sample(x,z));
   });
  }
  for(const p of active)for(const q of [p.ciudadelaOuterScarp,p.ciudadelaInsideApron,p.ciudadelaEastInsideStrip]){
   if(!q)continue;
   const a=q.detail;
   const detail={minX:Math.max(l,a.minX),maxX:Math.min(r,a.maxX),minZ:Math.max(t,a.minZ),maxZ:Math.min(b,a.maxZ)};
   if(detail.minX>=detail.maxX||detail.minZ>=detail.maxZ)continue;
   const localGrade=(x,z,y)=>{
    const v=Math.max(0,Math.min(1,Math.min(x-l,r-x,z-t,b-z)/2.50));
    return y+v*v*(3-2*v)*(q.grade(x,z,y)-y);
   };
   refineFosoTerrain(g,(x,z)=>grade(x,z),{detail,grade:localGrade,meshStep:.26});
  }
  const s=shoulder.detail;
  // Only after the local Castle mesh is active. The 1 m buffer keeps
  // this away from the gravel, contact sampler and walkable surfaces.
  if(active.some(p=>p.fosoInnerRefinement)&&l<s.minX&&t<s.minZ&&r>s.maxX&&b>s.maxZ){
   refineFosoTerrain(g,(x,z)=>grade(x,z),shoulder);
  }
  const eastern=eastToe.detail;
  if(active.some(p=>p.fosoInnerRefinement)&&l<eastern.minX&&t<eastern.minZ&&r>eastern.maxX&&b>eastern.maxZ){
   refineFosoTerrain(g,(x,z)=>grade(x,z),eastToe);
  }
  const hollow=innerHollow.detail;
  if(active.some(p=>p.fosoInnerRefinement)&&l<hollow.minX&&t<hollow.minZ&&r>hollow.maxX&&b>hollow.maxZ){
   const sample=refineFosoTerrain(g,(x,z)=>grade(x,z),innerHollow);
   // Free walking over this one patch follows the rendered ground. The
   // camera itinerary and paths skirt it; no hidden floor is opened.
   innerHollowSamples.push((x,z,raw)=>innerHollow.grade(x,z,raw)<raw-.002?sample(x,z):null);
  }
  g.computeBoundingSphere();
  const mesh=new T.Mesh(g,overlay);mesh.castShadow=mesh.receiveShadow=true;
  mesh.customDepthMaterial=gradedDepth;group.add(mesh);return mesh;
 }
 // Small index over the actual drawn faces, built only for the corrected
 // shelf. It lets the existing path ribbons follow the render, not the DEM.
 function indexPathContact(patch){
  const [l,t,r,b]=patch.bounds,size=1.5,columns=Math.ceil((r-l)/size)+1,buckets=new Map();
  const cell=(x,z)=>Math.floor((z-t)/size)*columns+Math.floor((x-l)/size);
  for(const mesh of meshes){
   const {position:p}=mesh.geometry.attributes,ids=mesh.geometry.index.array,v=p.array;
   for(let i=0;i<ids.length;i+=3){
    const a=ids[i]*3,c=ids[i+1]*3,d=ids[i+2]*3,loX=Math.min(v[a],v[c],v[d]),hiX=Math.max(v[a],v[c],v[d]),
     loZ=Math.min(v[a+2],v[c+2],v[d+2]),hiZ=Math.max(v[a+2],v[c+2],v[d+2]);
    if(loX>r||hiX<l||loZ>b||hiZ<t)continue;
    const den=(v[c+2]-v[d+2])*(v[a]-v[d])+(v[d]-v[c])*(v[a+2]-v[d+2]);
    if(Math.abs(den)<1e-8)continue;
    const f={v,a,c,d,den};
    for(let row=Math.max(0,Math.floor((loZ-t)/size));row<=Math.floor((Math.min(b,hiZ)-t)/size);row++)
     for(let col=Math.max(0,Math.floor((loX-l)/size));col<=Math.floor((Math.min(r,hiX)-l)/size);col++){
      const n=row*columns+col;let faces=buckets.get(n);if(!faces)buckets.set(n,faces=[]);faces.push(f);
     }
   }
  }
  function weight(x,z){if(patch.direct)return (x>=l&&x<=r&&z>=t&&z<=b)?1:0;const u=Math.max(0,Math.min(1,reliefDelta(patch,x,z)/.28));return u*u*(3-2*u);}
  function sample(x,z){
   if(weight(x,z)===0)return null;
   let y=null;
   for(const {v,a,c,d,den} of buckets.get(cell(x,z))||[]){
    const u=((v[c+2]-v[d+2])*(x-v[d])+(v[d]-v[c])*(z-v[d+2]))/den,
     w=((v[d+2]-v[a+2])*(x-v[d])+(v[a]-v[d])*(z-v[d+2]))/den,k=1-u-w;
    if(Math.min(u,w,k)>=-1e-7){const h=u*v[a+1]+w*v[c+1]+k*v[d+1];if(y===null||h>y)y=h;}
   }
   return y;
  }
  return {weight,sample};
 }
 function conformCiudadelaExit(){
  // Project only this short, pre-existing route onto the actual drawn faces.
  // Leave the theatre, routing layer, and other paths alone.
  const path=[];
  source?.group.traverse(m=>{if(m.isMesh&&m.userData.component==='dos-mayo-salida-rellano')path.push(m);});
  if(!path.length)return;
  const pt=new T.Vector3(),box=new T.Box3(),inverse=new T.Matrix4();
  for(const m of path){
   m.updateWorldMatrix(true,false);
   const p=m.geometry.attributes.position;
   for(let i=0;i<p.count;i++)box.expandByPoint(pt.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));
  }
  if(box.isEmpty())return;
  const sample=indexPathContact({direct:true,bounds:[box.min.x-.25,box.min.z-.25,box.max.x+.25,box.max.z+.25]}).sample;
  for(const m of path){
   const p=m.geometry.attributes.position;
   inverse.copy(m.matrixWorld).invert();
   for(let i=0;i<p.count;i++){
    pt.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);
    const y=sample(pt.x,pt.z);
    if(y===null)continue;
    pt.y=y+.095;pt.applyMatrix4(inverse);p.setY(i,pt.y);
   }
   p.needsUpdate=true;
   m.geometry.computeVertexNormals();
   m.geometry.computeBoundingSphere();
   m.geometry.computeBoundingBox();
  }
 }
 function update(){
  const next=source?.relief||[];
  if(next.length===active.length&&next.every((p,i)=>p===active[i]))return;
  const sameGrades=next.length===active.length&&next.every((p,i)=>p.delta===active[i].delta&&p.refinement===active[i].refinement&&p.neckRefinement===active[i].neckRefinement&&p.coneRefinement===active[i].coneRefinement&&p.apronRefinement===active[i].apronRefinement&&p.forumNorthRefinement===active[i].forumNorthRefinement&&p.sanFernandoToeRefinement===active[i].sanFernandoToeRefinement&&p.ciudadelaEastApronRefinement===active[i].ciudadelaEastApronRefinement&&p.almenaraLowStripRefinement===active[i].almenaraLowStripRefinement&&p.dosMayoSouthRockRefinement===active[i].dosMayoSouthRockRefinement&&p.tresCastelletsRefinement===active[i].tresCastelletsRefinement&&p.tresCastelletsLowerRefinement===active[i].tresCastelletsLowerRefinement&&p.fosoInnerRefinement===active[i].fosoInnerRefinement&&p.gravelRenderContact===active[i].gravelRenderContact&&p.dosMayoQuarryBench===active[i].dosMayoQuarryBench&&p.ciudadelaOuterScarp===active[i].ciudadelaOuterScarp&&p.ciudadelaInsideApron===active[i].ciudadelaInsideApron&&p.ciudadelaEastInsideStrip===active[i].ciudadelaEastInsideStrip);
  active=next;
  const regions=joinRectangles(next.flatMap(p=>[p.bounds,p.tresCastelletsRefinement?.bounds,p.tresCastelletsLowerRefinement?.bounds]).filter(Boolean)),holes=next.flatMap(p=>p.cuts||[]),triangleHoles=next.flatMap(p=>p.triangleCuts||[]);
  if(holes.length>maxCuts||triangleHoles.length>maxTriangles)throw new Error('Demasiadas ventanas arqueológicas simultáneas');
  if(!sameGrades){
   for(const mesh of meshes){mesh.removeFromParent();mesh.geometry.dispose();}
   quarrySamples=[];innerHollowSamples=[];
   meshes=regions.map(tile);
   const patch=next.find(p=>p.tresCastelletsRefinement)?.tresCastelletsRefinement;
   pathContact=patch?indexPathContact(patch):null;
   rectangles.forEach((v,i)=>regions[i]?v.fromArray(regions[i]):v.set(1,1,-1,-1));
   conformCiudadelaExit();
  }
  holes.forEach((q,i)=>{cuts[i].set(q[0],q[1],q[2],q[3]);cross[i].set(q[4],q[5]);});
  nCuts.value=holes.length;cutsNow=holes;
  triangleHoles.forEach((q,i)=>{triangles[i].set(q[0],q[1],q[2],q[3]);triangleCross[i].set(q[4],q[5]);});
  nTriangles.value=triangleHoles.length;trianglesNow=triangleHoles;
 }
 return {depth,setSource(value){
   if(source!==value)for(const mat of [material,overlay,depth,gradedDepth])value?.maskRoadMaterial?.(mat,true);
   source=value;update();
  },update,grade:gradeForWalking,getPathContact(){return pathContact;},
  canStand(x,z,onPublicDeck=false){return !cutsNow.some(([cx,cz,a,b,c,d])=>Math.abs((x-cx)*a+(z-cz)*b)<=1&&Math.abs((x-cx)*c+(z-cz)*d)<=1)&&(onPublicDeck||!trianglesNow.some(t=>insideTriangleCut(t,x,z)));}
 };
}
