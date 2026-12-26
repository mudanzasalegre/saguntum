import {Vector3} from 'three';
import {noSurface} from './territory-heritage-paving.js';

// El GLB del Calvari usa el eje de fachada corregido con LiDAR, mientras que
// la visita sin GLB conserva su registro OSM. Las caras activas, con índices
// o sin ellos, son la única fuente de altura para la escalinata.
const tread='Calvario · peldaños-ermita · stone';
const apron='Calvario · explanada · paving';
const validStep=(o)=>o.isMesh&&o.name===tread;
function support(objects){
 const rows=[],a=new Vector3(),b=new Vector3(),c=new Vector3();
 let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
 for(const mesh of objects){
  if(!mesh.geometry?.attributes.position)continue;
  const g=mesh.geometry,p=g.attributes.position,index=g.index;
  mesh.updateWorldMatrix(true,false);
  for(let i=0;i<(index?.count??p.count);i+=3){
   a.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(mesh.matrixWorld);
   b.fromBufferAttribute(p,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrixWorld);
   c.fromBufferAttribute(p,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrixWorld);
   const u=b.x-a.x,v=b.z-a.z,w=c.x-a.x,r=c.z-a.z,det=u*r-v*w;
   if(Math.abs(det)<1e-8)continue;
   const h=b.y-a.y,k=c.y-a.y;
   const slopeX=(h*r-k*v)/det,slopeZ=(u*k-w*h)/det;
   if(slopeX*slopeX+slopeZ*slopeZ>1.5)continue;
   const l=Math.min(a.x,b.x,c.x),t=Math.min(a.z,b.z,c.z),right=Math.max(a.x,b.x,c.x),bottom=Math.max(a.z,b.z,c.z);
   rows.push({l,t,right,bottom,x:a.x,z:a.z,y:a.y,h,k,u,v,w,r,det});
   x0=Math.min(l,x0);x1=Math.max(right,x1);z0=Math.min(t,z0);z1=Math.max(bottom,z1);
  }
 }
 function at(x,z){
  if(x<x0||x>x1||z<z0||z>z1)return null;
  let y=null;
  for(const a of rows){
   if(x<a.l||x>a.right||z<a.t||z>a.bottom)continue;
   const u=((x-a.x)*a.r-(z-a.z)*a.w)/a.det,v=(a.u*(z-a.z)-a.v*(x-a.x))/a.det;
   if(u<0||v<0||u+v>1)continue;
   y=Math.max(y??-Infinity,a.y+u*a.h+v*a.k);
  }
  return y;
 }
 return {x0,x1,z0,z1,at,count:rows.length};
}
function active(step){
 // El empaquetador puede dejar vacía la pieza propietaria si el material
 // nuevo requiere una o varias hijas. La huella nunca se toma de la iglesia.
 return [step,...step.children.filter(v=>v.isMesh&&v.userData.blenderDetail)];
}
function overlay(deck,old,now,apron){
 const {metres,left,top,width,height}=deck;
 const x0=Math.max(0,Math.floor((Math.min(old.x0,now.x0)-left)/metres));
 const z0=Math.max(0,Math.floor((Math.min(old.z0,now.z0)-top)/metres));
 const x1=Math.min(width-1,Math.floor((Math.max(old.x1,now.x1)-left)/metres));
 const z1=Math.min(height-1,Math.floor((Math.max(old.z1,now.z1)-top)/metres));
 const heights=deck.heights.slice();
 let coverage=deck.coverage;
 for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
  const x=left+(i+.5)*metres,z=top+(j+.5)*metres;
  const previous=old.at(x,z),next=now.at(x,z);
  if(previous===null&&next===null)continue;
  const cell=i+j*width;
  const ground=apron.at(x,z);
  const y=ground===null?next:next===null?ground:Math.max(next,ground);
  if(heights[cell]!==noSurface)coverage--;
  heights[cell]=y===null?noSurface:Math.round(y*100);
  if(heights[cell]!==noSurface)coverage++;
 }
 return {...deck,heights,coverage,triangles:deck.triangles+now.count-old.count};
}

// Simulador. Se conservan el paso, origen y resto de celdas, incluida la
// entrada de Sant Ramon. Se guarda como máximo una variante de la grada.
export function escucharGradasCalvari(item,invalidate){
 const group=item.group,deck=item.publicDeck;
 let step;
 const court=[];
 group.traverse(o=>{
  if(validStep(o))step=o;
  if(o.isMesh&&o.name===apron)court.push(o);
 });
 if(!step||!deck||!court.length)return null;
 const geometry=step.geometry,old=support([step]);
 let cached=null,background=null;
 let current=old;
 function apply(event){
  if(event.place!=='calvario')return;
  const meshes=active(step);
  if(meshes.length===1&&geometry===step.geometry){item.publicDeck=deck;current=old;}
  else{
   if(!cached||cached.geometries.length!==meshes.length||meshes.some((m,i)=>m.geometry!==cached.geometries[i])){
    const now=support(meshes);
    background??=support(court);
    cached={now,geometries:meshes.map(o=>o.geometry),grid:overlay(deck,old,now,background)};
   }
   item.publicDeck=cached.grid;current=cached.now;
  }
  // También pueden cambiar paredes sin variar la huella de las gradas.
  item.barrierPhase=null;
  invalidate();
 }
 group.addEventListener('blenderchange',apply);
 return {
  get corrected(){return item.publicDeck!==deck;},
  // En el último peldaño una celda de 32 cm podría tomar la altura de
  // la solera que continúa bajo la puerta. Usar la cara en el punto exacto.
  at(x,z){
   if(x<current.x0-.25||x>current.x1+.25||z<current.z0-.25||z>current.z1+.25)return null;
   background??=support(court);
   return current.at(x,z)??background.at(x,z);
  },
  dispose(){
   group.removeEventListener('blenderchange',apply);
   item.publicDeck=deck;cached=background=null;
  }
 };
}

// Atlas y modo compatible. Las consultas de cámara se hacen en coordenadas
// del Atlas. No se rasteriza el recinto entero ni se descarga un GLB aquí.
export function pisoDelCalvari(group,terrain){
 let step,stairs=null,extra=null;
 const owners=[];
 group.traverse(o=>{
  if(!o.isMesh)return;
  if(validStep(o))step=o;
  else if(o.userData.publicWalkingSurface===true&&o.userData.component!=='camino'&&o.userData.component!=='explanada')owners.push(o);
 });
 function reset(){stairs=extra=null;}
 function changed(e){if(e.place==='calvario')reset();}
 function at(x,z){
  if(x< -251||x> -151||z<58||z>132)return null;
  if(!stairs&&step)stairs=support(active(step));
  const tread=stairs?.at(x,z);
  if(tread!=null)return tread;
  const y=terrain(x,z);
  if(y!==undefined)return y;
  extra??=support(owners);
  return extra.at(x,z);
 }
 return {at,changed,reset};
}
