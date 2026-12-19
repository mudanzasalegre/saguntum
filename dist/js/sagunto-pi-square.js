import * as T from 'three';
import {createPavingTessellator} from './conforming-paving.js';
import {pavingTexture} from './puerto-dormida-ground.js';

// The front apron is OSM way 733182269 from cartography.json, projected
// to the same UTM frame as the cadastral footprint. It is an area, not a
// centreline. Retain the steps and the path at the doors as separate ways.
export const piApron=[
 [2974.57,-749.39],[2974.41,-745.42],[2974.40,-743.05],[2974.33,-740.75],
 [2974.27,-738.83],[2974.22,-736.91],[2974.17,-734.97],[2974.12,-733.05],
 [2975.49,-733.96],[2977.88,-733.57],[2978.21,-736.48],[2983.61,-736.30],
 [2989.30,-736.01],[2996.85,-735.29],[2999.38,-735.08],[3001.87,-736.06],
 [3003.04,-737.40],[3004,-738.95],[3004.57,-740.99],[3004.86,-742.09],
 [3006.28,-747.24],[2976.80,-749.21]
];

// Approximate limits in the ICV 2025 orthophoto. The canopies conceal
// corners of the beds. The municipal views show light coping and soil.
const garden=[[2976.8,-749.21],[3006.28,-747.24],[3009.5,-762.75],[3008.28,-766.24],
 [2981.26,-768.5],[2976.62,-766.71]];
const pads=[
 [[2979.4,-764.6],[2983.5,-764.4],[2982.8,-751.4],[2978.81,-751.6]],
 [[2986.1,-751.12],[2994.58,-750.55],[2994.49,-748.52],[2985.94,-749.08]],
 [[2997.3,-750.42],[3004.38,-750.01],[3003.85,-747.94],[2997.15,-748.36]],
 [[2986.4,-767.42],[3004.92,-766.04],[3004.76,-764.21],[2986.26,-765.40]]
];
const green=[[2985.08,-764.29],[3004.02,-762.94],[3002.78,-751.62],[2984.41,-753.03]];

export function createPiSquare({projectUtm,heightAt,compact=false}){
 const group=new T.Group();
 group.name='Plaça del Pi · explanada y jardín';
 const p=([x,z])=>projectUtm(x,z),anchor=p(piApron[0]),end=p(piApron[6]);
 const angle=Math.atan2(end.z-anchor.z,end.x-anchor.x),u=Math.cos(angle),v=Math.sin(angle);
 const sampler=createPavingTessellator(heightAt,{offset:0,step:compact?1.25:1});
 const solid=[],colour=[],slabs=[],uv=[];
 function fill(points,tint){
  const c=new T.Color(tint);
  for(const a of points){solid.push(...a);colour.push(c.r,c.g,c.b);}
 }
 function layer(ring,height,tint){
  sampler.triangulate(ring.map(p),[],(...tri)=>{
   const top=tri.map(([x,y,z])=>[x,y+height,z]);
   if(tint){fill(top,tint);return;}
   for(const [x,y,z] of top){
    const dx=x-anchor.x,dz=z-anchor.z;
    slabs.push(x,y,z);uv.push((dx*u+dz*v)/3.3,(dz*u-dx*v)/5.76);
   }
  });
 }
 // A common height field keeps the two paving areas on both sides
 // of the 5_-2 / 6_-2 tile boundary joined.
 layer(piApron,.119);layer(garden,.119);
 layer(green,.19,'#53786a');
 const patch=(x,z,r,n)=>Array.from({length:n},(_,i)=>{
  const a=i*Math.PI*2/n;
  return [x+r*Math.cos(a),z+r*Math.sin(a)];
 });
 layer(patch(2994.19,-758,3.8,14),.208,'#a34f43');
 layer(patch(2987.94,-757.73,2,12),.208,'#d0a152');
 const interpolate=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
 function strip(a,b,width,bottom,top,tint){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[1]-a[1])/length*width*.5,dz=(a[0]-b[0])/length*width*.5;
  const n=Math.ceil(length/.75);
  const corners=([x,z])=>{
   const mid=p([x,z]),y=heightAt(mid.x,mid.z);
   return [[dx,dz,bottom],[-dx,-dz,bottom],[-dx,-dz,top],[dx,dz,top]].map(([i,j,k])=>{
    const pt=p([x+i,z+j]);return [pt.x,y+k,pt.z];
   });
  };
  let s=corners(a);
  for(let i=1;i<=n;i++){
   const e=corners(interpolate(a,b,i/n));
   for(let j=1;j<=3;j++)fill([s[j],e[j],e[(j+1)%4],s[j],e[(j+1)%4],s[(j+1)%4]],tint);
   s=e;
  }
 }
 for(const ring of pads){
  layer(ring,.36,'#836a52');
  for(const [j,a] of ring.entries()){
   const b=ring[(j+1)%ring.length];
   strip(a,b,.235,.055,.547,'#d8ceb7');
   strip(a,b,.347,.526,.626,'#e5deca');
  }
 }
 function mesh(name,position,tint,material){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(position,3));
  if(tint)g.setAttribute('color',new T.Float32BufferAttribute(tint,3));
  else g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();g.computeBoundingSphere();
  const result=new T.Mesh(g,new T.MeshStandardMaterial({roughness:.92,side:T.DoubleSide,
   polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,...material}));
  result.name=name;result.receiveShadow=true;result.castShadow=!!tint;group.add(result);
 }
 mesh('Plaça del Pi · losas',slabs,null,{map:pavingTexture('paving'),color:'#afaba3'});
 mesh('Plaça del Pi · jardineras y juegos',solid,colour,{vertexColors:true});
 return group;
}
