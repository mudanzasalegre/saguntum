import * as T from '../assets/vendor/three.core.js';
import {sandEdge} from './puerto-playa-data.js';
import {utmToAtlas} from './territory-coordinates.js';

// The public waterline is at 8 cm. At its coarse DEM cells the return
// sometimes represents the dry dune instead. Blend only the beach face
// of this particular reach. Keep the harbour, pier and all other beaches.
const width=23.4;
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
function limit(z){return ease((z-675.3)/5)*ease((1754-z)/22);}
export function beachSlope(original,project,toUtm,subgrade=false){
 const path=project?sandEdge.map(p=>project(...utmToAtlas(...p))):sandEdge.map(([x,z])=>({x,z}));
 const minX=Math.min(...path.map(p=>p.x))-width-2,maxX=Math.max(...path.map(p=>p.x))+26;
 const minZ=path[0].z-2,maxZ=path.at(-1).z+2;
 return (x,z)=>{
   const y=original(x,z);
   if(x<minX||x>maxX||z<minZ||z>maxZ)return y;
   const p=toUtm?toUtm(x,z):{x,z},weight=limit(p.z);
   if(!weight)return y;
   for(let j=1;j<sandEdge.length;j++){
     const [a,b]=sandEdge[j-1],[u,v]=sandEdge[j];
     if(p.z>v)continue;
     const d=a+(u-a)*(p.z-b)/(v-b)-p.x;
     if(d>width||d< -24)return y;
     const fall=weight*(1-ease(Math.max(0,d)/width));
     const h=y+(.061-y)*fall;
     // Keep the coarse bed under the separate, much finer sand mesh.
     // Do not apply this offset to the height used for feet.
     return subgrade?h-(p.z<729?.428:.186)*fall:h;
   }
   return y;
 };
}

// Smooth wet-sand colours leading inland. Each station is interpolated
// from the actual water polygon. Use the same height as the walk sampler.
export function beachWash(b,frame,finish,origin,projectUtm,grade){
 frame(origin);
 const amplitudes=[1,.98,.98,.97,.94,.88,.81,.72,.56,.38,.16,.069,0];
 const alpha=[];
 let previous=null;
 for(let j=1;j<sandEdge.length;j++){
   const [x,z]=sandEdge[j-1],[X,Z]=sandEdge[j];
   const count=Math.ceil(Math.hypot(X-x,Z-z)/2.34);
   for(let k=j===1?0:1;k<=count;k++){
     const a=x+(X-x)*k/count,c=z+(Z-z)*k/count;
     if(c>1754)break;
     const width=limit(c),pulse=.65*Math.sin(c*.139)+.39*Math.sin(c*.419)+.18*Math.cos(c*.93);
     const row=[0,.58,.88,1.31,2.52,4.87+pulse,6.45+pulse,8.64+pulse,12.58,15.4,18.3,21.5,23.5].map(d=>{
       const p=projectUtm(a-d,c);
       const y=grade(p.x,p.z)+width*(d<=.01?.013:d<2?.041:.086);
       return [a-d,y,c];
     });
     const colours=[0xab9475,0xab9475,0xaf9473,0xb39973,0xbca07b,0xc7af87,0xceb98e,0xd4bf96,0xdbc69e,0xdfc79c,0xdec699,0xdec699];
     if(previous)for(let i=0;i<row.length-1;i++){
       const quad=[previous[i],previous[i+1],row[i+1],row[i]];
       b.face(colours[i],...quad);
       alpha.push(amplitudes[i]*width,amplitudes[i+1]*width,amplitudes[i+1]*width,amplitudes[i]*width);
     }
     previous=row;
   }
 }
 b.section('Arena húmeda');
 const face=finish('Franja húmeda de la orilla','sand',false);
 const colours=face.geometry.attributes.color,rgba=new Uint8Array(alpha.length*4);
 for(let i=0;i<alpha.length;i++){
   rgba.set(colours.array.subarray(i*3,i*3+3),4*i);
   rgba[i*4+3]=Math.round(255*alpha[i]);
 }
 face.geometry.setAttribute('color',new T.Uint8BufferAttribute(rgba,4,true));
 Object.assign(face.material,{transparent:true,depthWrite:false,bumpMap:face.material.map,bumpScale:.007});
}
