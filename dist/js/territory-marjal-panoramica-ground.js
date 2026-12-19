import * as T from 'three';
import {insideRing} from './territory-coordinates.js';

// The only wetland apron this finish owns. Match the exact distributed
// square, rather than altering the general square, track or terrain rules.
const closed=[[5043.4,4789.4],[5051.5,4797.6],[5059.9,4790.1],[5064.6,4789.1],[5068.8,4785],[5057.6,4774],[5043.4,4789.4]];
const ring=closed.slice(0,-1),left=5043.4,top=4774,right=5068.8,bottom=4797.6;
const width=right-left,height=bottom-top,offset=.018;
const clipEpsilon=1e-8;
export function isMarjalPanoramaApron(area){
 return area?.id==='w164648414'&&area.kind==='square'&&area.rings?.length===1&&
  area.rings[0].length===closed.length&&area.rings[0].every(([x,z],i)=>x===closed[i][0]&&z===closed[i][1]);
}
const outlines=T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]).map(face=>face.map(i=>ring[i]));
const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
function againstEdge(points,a,b,sign){
 const out=[];
 for(let i=0;i<points.length;i++){
  const p=points[i],q=points[(i+1)%points.length],ps=sign*cross(a,b,p),qs=sign*cross(a,b,q);
  const aIn=ps>=-clipEpsilon,bIn=qs>=-clipEpsilon;
  if(aIn)out.push(p);
  if(aIn!==bIn){
   const t=Math.max(0,Math.min(1,ps/(ps-qs)));
   out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]);
  }
 }
 return out;
}

// Clip against the terrain triangles actually being drawn at this distance.
// Sampling the raw 5 m heights here made a free-floating slab at lower LODs.
export function marjalPanoramaApronGeometry(terrain,x,z,w,h,div){
 if(div<60||x+w<=left||x>=right||z+h<=top||z>=bottom)return null;
 const attr=terrain.attributes.position,sourceNormals=terrain.attributes.normal;
 const dx=w/div,dz=h/div,cols=div+1;
 const fromI=Math.max(0,Math.floor((left-x)/dx)),untilI=Math.min(div,Math.ceil((right-x)/dx));
 const fromJ=Math.max(0,Math.floor((top-z)/dz)),untilJ=Math.min(div,Math.ceil((bottom-z)/dz));
 const positions=[],normals=[],uv=[],unit=new T.Vector3();
 for(let j=fromJ;j<untilJ;j++)for(let i=fromI;i<untilI;i++){
  const r=j*cols+i,d=r+cols;
  for(const ids of [[r,d,r+1],[r+1,d,d+1]]){
   const tri=ids.map(k=>[attr.getX(k),attr.getZ(k)]),y=ids.map(k=>attr.getY(k));
   const [a,b,c]=tri,det=cross(a,b,c),sign=Math.sign(det);
   if(Math.abs(det)<clipEpsilon)continue;
   for(const base of outlines){
    let shape=base;
    for(let k=0;k<3&&shape.length>=3;k++)shape=againstEdge(shape,tri[k],tri[(k+1)%3],sign);
    if(shape.length<3)continue;
    for(let k=1;k+1<shape.length;k++){
     const [a0,b0,c0]=[shape[0],shape[k],shape[k+1]],area=cross(a0,b0,c0);
     if(Math.abs(area)<clipEpsilon)continue;
     // Negative shoelace winding about x,z faces up in Three's coordinates.
     for(const p of area<0?[a0,b0,c0]:[a0,c0,b0]){
      const f=cross(b,c,p)/det,g=cross(c,a,p)/det,t=1-f-g;
      positions.push(p[0],f*y[0]+g*y[1]+t*y[2]+offset,p[1]);
      unit.set(...[0,1,2].map(n=>f*sourceNormals.array[ids[0]*3+n]+g*sourceNormals.array[ids[1]*3+n]+t*sourceNormals.array[ids[2]*3+n])).normalize();
      normals.push(...unit);uv.push((p[0]-left)/width,(p[1]-top)/height);
     }
    }
   }
  }
 }
 if(!positions.length)return null;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 return geometry;
}

function distanceToSegment(p,a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.min(1,Math.max(0,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));
 return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);
}
const noise=(x,z,s)=>{
 let g=Math.imul(x+41,374761393)^Math.imul(z+79,668265263)^Math.imul(s+21,1274126177);
 g=Math.imul(g^(g>>>13),1274126177);
 return ((g^(g>>>16))>>>0)/4294967296;
};
const meetingTrack=[[5041.4,4798.1],[5048.3,4794.4],[5062,4787.1],[5065.8,4787.7],[5101,4797.2]];
const stoneTone=[147,135,116],trackTone=[111,88,67];
export function marjalPanoramaApronMaterial(){
 const size=256,image=new Uint8Array(size*size*4);
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const x=left+(i+.5)*width/size,z=top+(j+.5)*height/size,p=[x,z],k=(j*size+i)*4;
  if(!insideRing(x,z,closed))continue;
  const edge=Math.min(...ring.map((a,q)=>distanceToSegment(p,a,ring[(q+1)%ring.length])));
  const macro=Math.sin(i*.153+Math.sin(j*.11))*.5+Math.sin(j*.077+Math.sin(i*.082))*.5;
  // A gradual dirt-to-gravel response only in the apron. The nearby
  // road's geometry, material and flags are independent and unchanged.
  let distance=Infinity;
  for(let n=1;n<meetingTrack.length;n++)distance=Math.min(distance,distanceToSegment(p,meetingTrack[n-1],meetingTrack[n]));
  const contact=1-T.MathUtils.smoothstep(distance,1.58,3.15);
  const light=(noise(i,j,0)-.5)*(35-12*contact)+macro*10,pebbles=noise(i,j,1)>.91?(24-12*contact):0;
  const shade=k=>Math.round(T.MathUtils.lerp(stoneTone[k],trackTone[k],contact)+light+pebbles);
  image[k]=shade(0);image[k+1]=shade(1);image[k+2]=shade(2);
  image[k+3]=255*T.MathUtils.smoothstep(edge,.03,.50);
 }
 const map=new T.DataTexture(image,size,size,T.RGBAFormat);
 map.name='Marjal · grava y tierra del mirador';
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return new T.MeshStandardMaterial({map,roughness:.98,depthWrite:false,transparent:true,alphaTest:.02});
}
