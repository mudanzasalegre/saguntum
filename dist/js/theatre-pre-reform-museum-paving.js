import * as T from '../assets/vendor/three.core.js';
import {museumFrontFrame,PRE_REFORM_MUSEUM_FRONT} from './theatre-pre-reform-museum.js';

// Visual reading of the regular pale bands and darker panels at the foot
// of the 1952 museum. Dimensions and material are not surveyed.
export const LEGACY_MUSEUM_PAVING=Object.freeze({
 fromV:PRE_REFORM_MUSEUM_FRONT.terraceDepth+.14,toV:6.25,sideInset:.26,
 lift:.014,jointApproxM:.115,reference:'Llueca, Arse 19, p. 434 (PDF p. 7)',
 surveyed:false
});
export function museumPavingMap(){
 const w=384,h=192,data=new Uint8Array(w*h*4);
 const {width}=museumFrontFrame(),D=LEGACY_MUSEUM_PAVING,uWidth=width-2*D.sideInset,vWidth=D.toV-D.fromV;
 let seed=814201;const stoneNoise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const u=(i+.5)/w,v=(j+.5)/h,k=4*(j*w+i);
  const a=u*4.92,raw=Math.abs(a-Math.round(a))*uWidth/4.92;
  const cross=Math.min(Math.abs(v-.27),Math.abs(v-.62)) * vWidth;
  const grout=1-T.MathUtils.smoothstep(Math.min(raw,cross),D.jointApproxM*.35,D.jointApproxM*.67);
  const grain=19*(stoneNoise()-.5)+3.6*Math.sin(i*.48+j*.31)+2.8*Math.sin(i*.19-j*.40);
  const fade=T.MathUtils.smoothstep(Math.min(u,1-u)*uWidth,0,.29)*T.MathUtils.smoothstep(Math.min(v,1-v)*vWidth,0,.33);
  const tone=99+grain+grout*(69+3*Math.sin(a));
  data.set([tone+4,tone+2,tone-4,Math.round(255*fade)],k);
 }
 const t=new T.DataTexture(data,w,h,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;
 t.name='Antiguo museo · líneas claras del pavimento histórico';return t;
}
function clip(poly,key,edge,keepAbove){
 if(!poly.length)return poly;
 const next=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],pa=(a[key]-edge)*(keepAbove?1:-1),pb=(b[key]-edge)*(keepAbove?1:-1);
  if(pa>=0)next.push(a);
  if((pa>=0)!==(pb>=0)){
   const t=pa/(pa-pb),p=a.map((n,k)=>T.MathUtils.lerp(n,b[k],t));p[key]=edge;next.push(p);
  }
 }
 return next;
}
// Cut the overlay out of the triangles the viewer already draws. It is
// independent of its DEM resolution and cannot change the active floor.
export function attachLegacyMuseumPaving(ground,sheet){
 const p=ground.geometry.attributes.position,index=ground.geometry.index?.array;
 if(!p||!index)return null;
 ground.updateWorldMatrix(true,false);sheet.updateWorldMatrix(true,false);
 const toSheet=new T.Matrix4().copy(sheet.matrixWorld).invert().multiply(ground.matrixWorld);
 const {metric,width}=museumFrontFrame(),D=LEGACY_MUSEUM_PAVING,l=D.sideInset,r=width-l,b=D.fromV,t=D.toV;
 const points=[],arr=[],uv=[],temp=new T.Vector3();
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  temp.set(x,y,z).applyMatrix4(toSheet);
  const m=metric(temp.x,temp.z);points.push([x,y,z,m.u,m.v]);
 }
 function add(v){arr.push(v[0],v[1]+D.lift,v[2]);uv.push((v[3]-l)/(r-l),(v[4]-b)/(t-b));}
 for(let i=0;i<index.length;i+=3){
  const tri=[points[index[i]],points[index[i+1]],points[index[i+2]]];
  if(tri.every(q=>q[3]<l)||tri.every(q=>q[3]>r)||tri.every(q=>q[4]<b)||tri.every(q=>q[4]>t))continue;
  const q=clip(clip(clip(clip(tri,3,l,true),3,r,false),4,b,true),4,t,false);
  for(let j=1;j<q.length-1;j++){
   const [x,y,z]=[q[0],q[j],q[j+1]];
   if(Math.abs((y[0]-x[0])*(z[2]-x[2])-(y[2]-x[2])*(z[0]-x[0]))<1e-8)continue;
   add(x);add(y);add(z);
  }
 }
 if(!arr.length)return null;
 const shape=new T.BufferGeometry();
 shape.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 shape.computeVertexNormals();shape.computeBoundingSphere();
 const map=museumPavingMap();
 const material=new T.MeshStandardMaterial({color:'#fffdf7',map,roughness:.98,side:T.DoubleSide,transparent:true,opacity:.99,forceSinglePass:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const overlay=new T.Mesh(shape,material);overlay.name='Antiguo museo · pavimento con bandas claras antes de 1990';
 overlay.receiveShadow=true;overlay.userData={historicalEra:'before-1990',visualOnly:true,surveyed:false,reference:D.reference};
 overlay.raycast=()=>{}; // never change picking or walkability
 ground.add(overlay);
 return {mesh:overlay,triangles:arr.length/9,dispose(){overlay.removeFromParent();shape.dispose();material.dispose();map.dispose();}};
}
