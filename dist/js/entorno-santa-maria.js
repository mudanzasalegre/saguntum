import {Color,Float32BufferAttribute} from 'three';
import {despiezado,canto,tesela,vestirPiedra} from './entorno-piedra.js';
import {asentarPilonas} from './entorno-sagrari.js';

// The pale nested frames are visible from Santa María's west entrance.
// Centres in the existing church frame, estimated from ICV 2025 and
// PNOA 2021. Widths, splits, colours and edge wear are interpretive.
// See docs/sagunto-miniatura/entornos/01-santa-maria.md.
export const tarongers=[
 {x0:-3.72,x1:2.37,z0:-43.51,z1:-31.94,width:.43},
 {x0:-2.36,x1:.90,z0:-41.03,z1:-34.42,width:.35}
];
const bevel=.011,rise=.0026;
const pale=new Color('#e0d4bd'),grey=new Color('#bdbab1'),nosing=new Color('#d1c7b5');
function stones(){
 const out=[];
 function course(x0,x1,z0,z1,alongX){
  const n=Math.max(1,Math.round(((alongX?x1-x0:z1-z0))/.84));
  for(let i=0;i<n;i++){
   const a=i/n,b=(i+1)/n;
   const box=alongX?[x0+(x1-x0)*a,x0+(x1-x0)*b,z0,z1]:[x0,x1,z0+(z1-z0)*a,z0+(z1-z0)*b];
   const k=out.length;
   out.push({box,alongX,id:k,shade:.968+((k*137)%37)/536});
  }
 }
 for(const {x0,x1,z0,z1,width} of tarongers){
  const w=width/2;
  for(const z of [z0,z1])course(x0-w,x1+w,z-w,z+w,true);
  for(const x of [x0,x1])course(x-w,x+w,z0+w,z1-w,false);
 }
 return out;
}
const blocks=stones();
const inside=(p,e)=>p[0]*e[0]+p[1]*e[1]+e[2];
const minus=(e,f)=>[e[0]-f[0],e[1]-f[1],e[2]-f[2]];
// Split an existing source triangle in place, interpolating both the
// authored ground and its smooth normal. Every returned shard is used once.
function split(poly,edge){
 const yes=[],no=[];
 let a=poly.at(-1),d=inside(a,edge);
 for(const b of poly){
  const e=inside(b,edge);
  if(d*e<0){
   const t=d/(d-e),c=a.map((v,i)=>v+(b[i]-v)*t);
   yes.push(c);no.push(c);
  }
  if(e>=0)yes.push(b);if(e<=0)no.push(b);
  a=b;d=e;
 }
 return [yes,no];
}
function cut(poly,edges,out){
 for(const e of edges){
  const [yes,no]=split(poly,e);
  if(no.length>2)out?.push(no);
  if(yes.length<3)return null;
  poly=yes;
 }
 return poly;
}
const overlaps=(x0,x1,z0,z1,[left,right,bottom,top])=>x1>left&&x0<right&&z1>bottom&&z0<top;
function westSquare(mesh,local,yaw,kit){
 const g=mesh.geometry,{position:p,normal:n,color:c}=g.attributes;
 const co=Math.cos(yaw),si=Math.sin(yaw);
 const position=[],normal=[],color=[],uv=[];
 let area=0,edges=0;
 const installed=new Set();
 const read=i=>{
  const x=p.getX(i),z=p.getZ(i),q=local(x,z);
  const u=(q.x+.022*Math.sin(.63*q.z+q.x*.9)+.016*Math.sin(.16*q.z))/kit.width;
  const v=(q.z+.027*Math.sin(.71*q.x+q.z*.29))/kit.depth;
  return [q.x,q.z,p.getY(i),x,z,n.getX(i),n.getY(i),n.getZ(i),u,v];
 };
 function emit(poly,base,stone=null,edge=null){
  if(!poly)return;
  const dx=edge?(edge[0]*co+edge[1]*si)*rise/bevel:0;
  const dz=edge?(edge[1]*co-edge[0]*si)*rise/bevel:0;
  for(let k=2;k<poly.length;k++){
   const a=poly[0],b=poly[k-1],d=poly[k];
   const det=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);
   if(Math.abs(det)<1e-11)continue;
   if(stone){area+=Math.abs(det)*.5;installed.add(stone.id);if(edge)edges++;}
   if(!stone){
    const A=a.slice(8),B=b.slice(8),D=d.slice(8);
    tesela(kit,A,B,D);uv.push(...A,...B,...D);
   }
   for(const v of [a,b,d]){
    const [x,z,y,X,Z,nx,ny,nz]=v;
    let offset=0,value=.985+.079*Math.cos(x*1.418+z*.91)*Math.sin(z*1.16-x*.37);
    if(stone){
     const f=edge?Math.max(0,Math.min(1,inside(v,edge)/bevel)):1;
     const [lo,hi,s,t]=stone.box,u=(x-lo)/(hi-lo),w=(z-s)/(t-s);
     const [a,b]=stone.alongX?canto(kit,u,w,stone.id):canto(kit,w,u,stone.id);
     uv.push(a,b);offset=rise*f;value=stone.shade*(.45+.55*f);
    }
    position.push(X,y+offset,Z);color.push(base.r*value,base.g*value,base.b*value);
    const a=nx-dx*ny,b=nz-dz*ny,len=Math.sqrt(a*a+ny*ny+b*b)||1;
    normal.push(a/len,ny/len,b/len);
   }
  }
 }
 for(let i=0;i<p.count;i+=3){
  const A=read(i),B=read(i+1),C=read(i+2),base=c.getX(i)>.54?nosing:grey;
  const x0=Math.min(A[0],B[0],C[0]),x1=Math.max(A[0],B[0],C[0]);
  const z0=Math.min(A[1],B[1],C[1]),z1=Math.max(A[1],B[1],C[1]);
  const triangle=[A,B,C];
  if(!overlaps(x0,x1,z0,z1,[-4,2.7,-43.8,-31.6])){emit(triangle,base);continue;}
  let remaining=[triangle];
  for(const stone of blocks){
   const {box}=stone;
   if(!overlaps(x0,x1,z0,z1,box))continue;
   const [l,h,s,t]=box;
   const planes=[[1,0,-l],[-1,0,h],[0,1,-s],[0,-1,t]],cap=[0,0,bevel];
   const rest=[];
   for(const face of remaining){
    const patch=cut(face,planes,rest);
    if(!patch)continue;
    // Partition a capped four-sided bevel by the closest edge. At the
    // corners the two planes meet on a diagonal with the same elevation.
    emit(cut(patch,planes.map(e=>minus(e,cap))),pale,stone);
    for(const edge of planes){
     const boundary=[minus(cap,edge)];
     for(const q of planes)if(q!==edge)boundary.push(minus(q,edge));
     emit(cut(patch,boundary),pale,stone,edge);
    }
   }
   remaining=rest;
   if(!remaining.length)break;
  }
  for(const poly of remaining)emit(poly,base);
 }
 // Walking and the road mask use the exact pre-bevel raster. Keep this
 // CPU-only attribute out of GPU buffers and packed worker payloads.
 Object.defineProperty(g,'entornoRasante',{value:p});
 g.setAttribute('position',new Float32BufferAttribute(position,3));
 g.setAttribute('normal',new Float32BufferAttribute(normal,3));
 g.setAttribute('color',new Float32BufferAttribute(color,3));
 g.setAttribute('uv',new Float32BufferAttribute(uv,2));
 g.computeBoundingBox();g.computeBoundingSphere();
 const audit={units:installed.size,area,bevelTriangles:edges,before:p.count/3,after:position.length/9};
 mesh.userData.tarongers=audit;
 vestirPiedra(mesh,kit,'tarongers');
 return audit;
}
function westStairs(mesh,local,yaw,kit){
 const {position:p,normal:n,uv}=mesh.geometry.attributes;
 const co=Math.cos(yaw),si=Math.sin(yaw),west=mesh.userData.santaMariaWestApproach;
 for(let i=0;i<p.count;i++){
  const q=local(p.getX(i),p.getZ(i)),y=p.getY(i);
  const x=n.getX(i)*co-n.getZ(i)*si,z=n.getX(i)*si+n.getZ(i)*co;
  const top=Math.abs(n.getY(i))>.7;
  const a=top||Math.abs(x)<Math.abs(z)?q.x:q.z;
  // Transverse flights have longer kerb units along the face of the riser.
  const b=top?q.z+30.50:y;
  uv.setXY(i,(a+(west?1.56:0))/kit.width,b/kit.depth+.14);
 }
 uv.needsUpdate=true;
 vestirPiedra(mesh,kit,west?'tres-huellas':'contrahuellas',.88);
}
function street(mesh,kit){
 const {uv}=mesh.geometry.attributes;
 // layCourse has already oriented the two materials across the street.
 // Only replace the sett tile and preserve the positioned drainage stripe.
 const read=i=>[uv.getX(i)*3.14/kit.width,uv.getY(i)*3.14/kit.depth];
 for(let i=0;i<uv.count;i+=3){
  const a=read(i),b=read(i+1),c=read(i+2);
  tesela(kit,a,b,c);
  uv.setXY(i,...a);uv.setXY(i+1,...b);uv.setXY(i+2,...c);
 }
 uv.needsUpdate=true;
 vestirPiedra(mesh,kit,mesh.userData.component,.92);
}
export function entornoSantaMaria(grounded,local,yaw,resources){
 let audit=null;
 grounded.traverse(mesh=>{
  if(!mesh.isMesh||mesh.userData.entorno||mesh.geometry.index)return;
  const {component,materialKind,streetCourse}=mesh.userData;
  if(component==='santa-maria-cervantes'){
   if(materialKind==='paving'&&mesh.parent.name.startsWith('Plaça dels Tarongers'))
    audit=westSquare(mesh,local,yaw,despiezado(resources,'adoquin'));
   if(materialKind==='stone'&&(mesh.userData.santaMariaWestApproach||mesh.parent.name.startsWith('Plaça dels Tarongers')))
    westStairs(mesh,local,yaw,despiezado(resources,'huella'));
  }
  if(streetCourse==='sett'&&(component==='santa-maria-cavallers'||component==='santa-maria-sagrario'))
   street(mesh,despiezado(resources,'adoquin'));
 });
 asentarPilonas(grounded);
 return audit;
}
