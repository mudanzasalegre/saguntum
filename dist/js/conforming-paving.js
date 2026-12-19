import * as THREE from '../assets/vendor/three.core.js';

// A shared piecewise-linear height field makes clipped paving faces meet even
// when a source contour introduces a T-junction. The 0.5 m grid divides Atlas'
// 2.5 m terrain cells, with the same (x0,z0) to (x1,z1) diagonal. Heights
// belong to grid vertices, never to independently lifted output triangles.
export function createPavingTessellator(ground,{step=.5,offset=.105}={}){
 const heights=new Map(),epsilon=1e-10,stats={triangles:0,gridVertices:0};
 const height=(i,j)=>{const key=i+','+j;if(!heights.has(key)){heights.set(key,ground(i*step,j*step)+offset);stats.gridVertices++;}return heights.get(key);};
 const area=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
 function clip(poly,a,b){
  const side=p=>-area(a,b,p),out=[];
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],dp=side(p),dq=side(q),insideP=dp>=-epsilon,insideQ=dq>=-epsilon;
   if(insideP)out.push(p);
   if(insideP!==insideQ){const t=dp/(dp-dq);out.push({x:p.x+(q.x-p.x)*t,z:p.z+(q.z-p.z)*t});}
  }
  return out.filter((p,i)=>!i||Math.hypot(p.x-out[i-1].x,p.z-out[i-1].z)>1e-8);
 }
 function triangulate(outline,holes=[],emit){
  const points=[outline,...holes].flat(),indices=THREE.ShapeUtils.triangulateShape(outline.map(p=>new THREE.Vector2(p.x,-p.z)),holes.map(r=>r.map(p=>new THREE.Vector2(p.x,-p.z))));
  for(const ix of indices){
   const source=ix.map(i=>points[i]),minX=Math.min(...source.map(p=>p.x)),maxX=Math.max(...source.map(p=>p.x)),minZ=Math.min(...source.map(p=>p.z)),maxZ=Math.max(...source.map(p=>p.z));
   for(let j=Math.floor(minZ/step);j<=Math.floor((maxZ-epsilon)/step);j++){
    // Long oblique street kerbs can cross hundreds of unrelated grid cells.
    // Cull only empty columns. The clipping planes and their order stay the
    // same, including when we consume this helper in the street worker.
    let left=minX,right=maxX;
    if(maxX-minX>step*5&&maxZ-minZ>step*2){
     left=Infinity;right=-Infinity;
     for(let k=0;k<3;k++){
      const a=source[k],b=source[(k+1)%3],low=j*step-epsilon,high=(j+1)*step+epsilon;
      if(Math.min(a.z,b.z)>high||Math.max(a.z,b.z)<low)continue;
      if(a.z>=low&&a.z<=high){left=Math.min(left,a.x);right=Math.max(right,a.x);}
      if(a.z!==b.z)for(const z of [low,high]){
       const t=(z-a.z)/(b.z-a.z);
       if(t>=0&&t<=1){const x=a.x+t*(b.x-a.x);left=Math.min(left,x);right=Math.max(right,x);}
      }
     }
     left=Math.max(minX,left-epsilon);right=Math.min(maxX,right+epsilon);
    }
    for(let i=Math.floor(left/step);i<=Math.floor((right-epsilon)/step);i++){
    const x=i*step,z=j*step,a={x,z},b={x,z:z+step},c={x:x+step,z:z+step},d={x:x+step,z};
    for(const [half,cell]of [[0,[a,b,c]],[1,[a,c,d]]]){
     let polygon=source;for(let edge=0;edge<3&&polygon.length>=3;edge++)polygon=clip(polygon,cell[edge],cell[(edge+1)%3]);
     if(polygon.length<3)continue;
     const ya=height(i,j),yb=height(i,j+1),yc=height(i+1,j+1),yd=height(i+1,j);
     const vertex=p=>{const u=(p.x-x)/step,v=(p.z-z)/step,y=half===0?ya+(yc-yb)*u+(yb-ya)*v:ya+(yd-ya)*u+(yc-yd)*v;return[p.x,y,p.z];};
     for(let n=1;n<polygon.length-1;n++)if(Math.abs(area(polygon[0],polygon[n],polygon[n+1]))>1e-9){emit(vertex(polygon[0]),vertex(polygon[n]),vertex(polygon[n+1]));stats.triangles++;}
    }
    }
   }
  }
 }
 function at(x,z){
  const i=Math.floor(x/step),j=Math.floor(z/step),u=x/step-i,v=z/step-j;
  const a=height(i,j),c=height(i+1,j+1);
  if(v>=u){const b=height(i,j+1);return a+(c-b)*u+(b-a)*v;}
  const d=height(i+1,j);
  return a+(d-a)*u+(c-d)*v;
 }
 // Split the kerb where its top crosses a grid edge or the a–c diagonal.
 // Sampling only the two endpoints would leave wedges open on steep streets.
 function edge(a,b,emit){
  const cuts=[0,1],dx=b.x-a.x,dz=b.z-a.z;
  for(const [origin,delta] of [[a.x,dx],[a.z,dz],[a.x-a.z,dx-dz]]){
   if(Math.abs(delta)<1e-8)continue;
   const end=origin+delta;
   for(let k=Math.floor(Math.min(origin,end)/step)+1;k*step<Math.max(origin,end);k++)
    cuts.push((k*step-origin)/delta);
  }
  cuts.sort((p,q)=>p-q);
  let prev=null,last=-1;
  for(const t of cuts){
   if(t-last<1e-8)continue;
   const x=a.x+t*dx,z=a.z+t*dz,point=[x,at(x,z),z];
   if(prev)emit(prev,point);
   prev=point;last=t;
  }
 }
 return {triangulate,stats,at,edge};
}
