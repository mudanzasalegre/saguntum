import * as THREE from 'three';
import {paseoFloor,roofTrace,atSpine,canopyHalfWidth,tripodProfile,transitionProfile} from './pantalan-profile.js';

// A spatial reading of the retained supports and seven current pergolas.
// Existing decks stay unchanged and never bridge removed gaps. Never derive
// current elements from the historical reconstruction or proposed works.
export function pantalanComponents({pier,paseo,a,frame,atlasProject}){
 const [ux,uz]=pier.axis.unit,point=(s,y,c)=>{
  const p=frame.world(a.x+ux*s-uz*c,a.z+uz*s+ux*c);
  return [p.x,y,p.z];
 };
 const local=ll=>{
  const q=atlasProject(...ll),dx=q.x-a.x,dz=q.z-a.z;
  return {s:dx*ux+dz*uz,c:-dx*uz+dz*ux};
 };
 const up=new THREE.Vector3(0,1,0),fixedBottom=-.92;
 function batch(name){
  const pos=[],col=[],indices=[],vertices=new Map();
  function triangle(a,b,c,material){
   const {r,g,b:blue}=material;
   for(const p of [a,b,c]){
    const q=point(...p).map(Math.fround),key=q.join('/')+'|'+r+'/'+g+'/'+blue;
    if(!vertices.has(key)){vertices.set(key,pos.length/3);pos.push(...q);col.push(r,g,blue);}
    indices.push(vertices.get(key));
   }
  }
  function quad(a,b,c,d,material){triangle(a,b,c,material);triangle(a,c,d,material);}
  function tube(a,b,r,material,sides=6,{caps=false}={}){
   const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),dir=bv.clone().sub(av).normalize();
   const q=new THREE.Quaternion().setFromUnitVectors(up,dir);
   const edge=(p,i)=>{const theta=2*Math.PI*i/sides;return new THREE.Vector3(r*Math.cos(theta),0,r*Math.sin(theta)).applyQuaternion(q).add(p).toArray();};
   for(let i=0;i<sides;i++){
    const A=edge(av,i),B=edge(av,i+1),C=edge(bv,i+1),D=edge(bv,i);
    quad(A,D,C,B,material);
    if(caps){triangle(a,A,B,material);triangle(b,D,C,material);}
   }
  }
  function ribbon(sections,material){
   for(let i=1;i<sections.length;i++){
    const A=sections[i-1],B=sections[i];
    for(let j=0;j<A.length;j++){const k=(j+1)%A.length;quad(A[j],B[j],B[k],A[k],material);}
   }
   for(const [j,end] of [[0,sections[0]],[1,sections.at(-1)]]){
    const c=j?[...end].reverse():end;
    for(let i=1;i<c.length-1;i++)triangle(c[0],c[i],c[i+1],material);
   }
  }
  function box(s,y,c,w,h,d,material){
   ribbon([-1,1].map(sign=>[[s+sign*w*.5,y+h*.5,c-d*.5],[s+sign*w*.5,y+h*.5,c+d*.5],
    [s+sign*w*.5,y-h*.5,c+d*.5],[s+sign*w*.5,y-h*.5,c-d*.5]]),material);
  }
  return {triangle,quad,tube,ribbon,box,finish(){
   const geo=new THREE.BufferGeometry();
   geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.setIndex(indices);geo.computeVertexNormals();
   const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,flatShading:true,roughness:.88}));
   m.name=name;return m;
  }};
 }
 const color=hex=>new THREE.Color(hex);
 const piles=batch('Apoyos marítimos preservados · reserva'),pergolas=batch('Siete pérgolas y apoyos · reserva');
 const concrete=color(0xc5b6a4),wood=color(0x9e7859),rust=color(0x746355),steel=color(0x7d8480),pale=color(0xdad1bd);
 const {top,bottom,heads,radius,cap,halfDepth}=tripodProfile,spread=(top-bottom)/4;
 const capTriangles=THREE.ShapeUtils.triangulateShape(cap.map(q=>new THREE.Vector2(...q)),[]);
 function member(lo,hi){
  // Clip below the surface along the actual leg axis; the buried length
  // is outside this representation, not a new sea floor or obstruction.
  const t=(fixedBottom-lo[1])/(hi[1]-lo[1]);
  const a=lo.map((x,i)=>x+t*(hi[i]-x));
  piles.tube(a,hi,radius,rust);
 }
 function tripod(s,c,k){
  for(const [dx,dz] of heads){
   const len=Math.hypot(dx,dz),x=s+dx,z=c+dz;
   member([x+dx/len*spread,bottom,z+dz/len*spread],[x,top,z]);
  }
  const ends=[-1,1].map(sign=>cap.map(([z,y])=>[s+sign*halfDepth,y,c+z]));
  for(let i=0;i<cap.length;i++){const j=(i+1)%cap.length;
   piles.quad(ends[0][i],ends[0][j],ends[1][j],ends[1][i],k);
  }
  for(const [i,j,k0] of capTriangles){
   piles.triangle(ends[0][i],ends[0][k0],ends[0][j],k);
   piles.triangle(ends[1][i],ends[1][j],ends[1][k0],k);
  }
 }
 for(const rec of pier.preservedSupports){
  const {s,c}=local(rec.coordinate),transition=rec.station>=1170,k=s>=1260?steel:concrete;
  tripod(s,c+(transition?transitionProfile.mainOffset:0),transition?k:concrete);
  if(!transition)continue;
  const {pairOffset,pairHead,pairFoot}=transitionProfile,c0=c+pairOffset;
  for(const sign of [-1,1])member([s+sign*pairFoot,bottom,c0],[s+sign*pairHead,top,c0]);
  piles.box(s,3.8,c0,1.8,.7,4.4,k);
  piles.box(s,3.25,c0,1.7,.40,1.8,k);
 }
 for(const r of roofTrace){
  const {knots,start,end,h,posts}=r,length=end-start,roof=s=>paseoFloor(s)+h+.43*Math.sin((s-start)/length*Math.PI);
  const c=s=>atSpine(knots,s);
  pergolas.ribbon(knots.map(([s,z])=>{
   const y=roof(s);return [[s,y+.38,z-.24],[s,y+.38,z+.24],[s,y-.48,z+.24],[s,y-.48,z-.24]];
  }),pale);
  // Simplified open rhythm of the seven roofs, not a solid canopy or
  // individual copied lamas. The full model keeps the complete 600-ish set.
  const count=Math.ceil(length/4.7);
  for(let j=0;j<count;j++){
   const s=start+(j+.5)*length/count;
   pergolas.box(s,roof(s)+.035,c(s),.22,.30,2*canopyHalfWidth,wood);
  }
  for(const s of posts){
   if(roofTrace.some(q=>q.h<h&&s>=q.start&&s<=q.end&&Math.abs(atSpine(q.knots,s)-c(s))<canopyHalfWidth+.28))continue;
   pergolas.tube([s,paseoFloor(s),c(s)],[s,roof(s),c(s)],.46,pale,3);
  }
 }
 // Reuse the terrestrial visual batch. IMG4474 shows one open orange
 // hopper and an inclined arm at the seaward side of the footway. The
 // placement and the envelope come from the already-tested detail; this
 // coarse view does not add a collision, access, or second machine offshore.
 if(paseo?.id==='pantalan-paseo'&&paseo.hopperCoordinate?.length===2&&paseo.hopperCoordinate.every(Number.isFinite)){
  const {s,c}=local(paseo.hopperCoordinate),y=paseoFloor(s)+.05;
  const orange=color(0xd25b2c),shadow=color(0xb24b25),lip=color(0xd76332);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]],p=(dx,dy,dz)=>[s+dx,y+dy,c+dz];
  for(let i=0;i<corners.length;i++){
   const [u,v]=corners[i],[w,z]=corners[(i+1)%corners.length];
   pergolas.quad(p(u*.92,3.90,v*.92),p(w*.92,3.90,z*.92),p(w*3.25,7,z*3.25),p(u*3.25,7,v*3.25),i%2?orange:shadow);
  }
  for(const z of [-2.2,2.2]){
   pergolas.box(s,y+1.05,c+z,7,.32,.28,shadow);
   for(const x of [-2.7,2.7]){
    pergolas.box(s+x,y+2.38,c+z,.20,4.86,.20,orange);
    pergolas.tube(p(x,4.68,z),p(x*.77,5.55,z*.90),.095,shadow,4);
   }
  }
  const row=(t,h)=>[-.68,.68].map(x=>p(x-.43*t,2.1+2.1*t+h,.4-10.7*t));
  pergolas.ribbon([0,1].map(t=>[...row(t,-.14),...row(t,-.53).reverse()]),orange);
  for(const x of [-1,1]) {
   const q=(t,h)=>row(t,h)[x<0?0:1];
   pergolas.quad(q(0,.27),q(1,.27),q(1,.38),q(0,.38),lip);
  }
 }
 return [piles.finish(),pergolas.finish()];
}
