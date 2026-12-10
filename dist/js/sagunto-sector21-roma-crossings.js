import {createPavingTessellator} from './conforming-paving.js';
import {asphaltTexture} from './sagunto-doctor-palos-crossing.js';

// ICV RGB 2025 / PNOA 2024, ETRS89 UTM 30N. Street-level evidence
// confirms the pavement and row counts; the photos are not render assets.
const records=[
 {id:13656764161,key:'oeste',anchor:[3095.43,-978.36,-1.6252],
  border:[[733092.08,4395982.19],[733096.98,4395982.04],[733097.05,4395977.25],[733092.01,4395977.21]],
  bands:[
   [733092.80,4395981.61,733096.45,4395981.58,.39,.94],
   [733092.70,4395980.83,733096.50,4395980.78,.36,.60],
   [733092.65,4395979.73,733096.51,4395979.66,.41,.76],
   [733092.64,4395978.83,733096.50,4395978.79,.34,.43],
   [733092.61,4395977.77,733096.42,4395977.72,.41,.90]
  ]},
 {id:13656764162,key:'norte',anchor:[3102.24,-988.82,-.0416],
  border:[[733100.10,4395990.46],[733103.58,4395990.48],[733103.47,4395985.61],[733100.04,4395985.66]],
  bands:[
   [733100.70,4395990.02,733100.66,4395986.11,.42,.80],
   [733101.83,4395990.02,733101.79,4395986.05,.44,.89],
   [733102.82,4395990.04,733102.76,4395986.13,.40,.83]
  ]}
].map(d=>Object.freeze({...d,anchor:Object.freeze(d.anchor),border:Object.freeze(d.border.map(Object.freeze)),bands:Object.freeze(d.bands.map(Object.freeze))}));
export const ROMA_CROSSINGS=Object.freeze(records);
export function romaCrossingObject(o,r){
 const [x,z,heading]=r.anchor;
 return o?.id===r.id&&o.kind==='crossing'&&o.x===x&&o.z===z&&o.heading===heading&&o.width===5.5;
}
export function romaTerritoryCrossings(data,tile){
 if(tile!=='3_-1')return [];
 const road=(id,a,b,x,z)=>data?.roads?.some(r=>r.id===id&&r.kind==='residential'&&r.width===5.5&&r.surface==='asphalt'&&
   r.oneway===1&&r.car&&!r.bridge&&!r.deck&&r.a===a&&r.b===b&&r.points?.some(p=>p[0]===x&&p[1]===z));
 const west=road('78286154:9','1747436239','1747436333',3095.4,-978.4);
 const north=road('1225784055:1','1225784055/13656764132/13656764162/3102.71/-1000.00','1747436239',3102.2,-988.8);
 return records.filter((r,i)=>(i===0?west:north)&&data.objects?.some(o=>romaCrossingObject(o,r)));
}
export function romaAtlasCrossings(data){
 if(data?.title)return [];
 const trunk=(id,lon,lat)=>data?.roads?.some(r=>r.id===id&&r.kind==='residential'&&r.surface==='asphalt'&&
   r.coordinates?.some(p=>p[0]===lon&&p[1]===lat));
 const base=trunk('78286154',-.2819457,39.6818452);
 if(!base)return [];
 return trunk('1225784055',-.2819457,39.6818452)?[...records]:[records[0]];
}
export function romaBandOutline([E,N,e,n,width]){
 const d=Math.hypot(e-E,n-N),dx=(n-N)*width/(2*d),dz=(E-e)*width/(2*d);
 return [[E-dx,N-dz],[e-dx,n-dz],[e+dx,n+dz],[E+dx,N+dz]];
}
export function romaCrossingData({section,projectUtm,physicalGrade,inside=()=>true}){
 if(!records.includes(section))return null;
 const project=([e,n])=>projectUtm(e-730000,4395000-n),border=section.border.map(project);
 const bands=section.bands.map(r=>romaBandOutline(r).map(project));
 if(![...border,...bands.flat()].every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 const edges=border.map((a,i)=>{const b=border[(i+1)%border.length],dx=b.x-a.x,dz=b.z-a.z;return [a,dx,dz,dx*dx+dz*dz];});
 const fade=(x,z)=>Math.min(...edges.map(([a,dx,dz,sq])=>{
   const s=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/sq));
   return Math.hypot(x-a.x-s*dx,z-a.z-s*dz);
 }));
 let valid=true;
 const paving=createPavingTessellator((x,z)=>{
   const y=physicalGrade(x,z);
   if(!Number.isFinite(y))valid=false;
   return y;
 },{offset:0});
 const positions=[],inks=[],colors=[],inkColors=[],uv=[];
 paving.triangulate(border,[],(...tri)=>{
   for(const [x,y,z] of tri){
     const alpha=Math.min(1,fade(x,z)/.44);
     positions.push(x,y,z);
     colors.push(1,1,1,alpha*alpha*(3-2*alpha));
     uv.push((x-border[0].x)/3.2,(z-border[0].z)/3.2);
   }
 });
 bands.forEach((b,i)=>paving.triangulate(b,[],(...tri)=>{
   const tone=section.bands[i][5];
   for(const [x,y,z] of tri){inks.push(x,y+.014,z);inkColors.push(tone,tone,tone);}
 }));
 return valid&&positions.length&&inks.length?{positions,inks,colors,inkColors,uv}:null;
}
export function createRomaCrossings({T,sections,projectUtm,physicalGrade,inside}){
 const group=new T.Group();group.name='Roma · pasos oeste y norte';
 const replaces=[];
 for(const section of sections){
   const f=romaCrossingData({section,projectUtm,physicalGrade,inside});
   if(!f)continue;
   const geom=(positions,colors,n)=>{
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
     g.setAttribute('color',new T.Float32BufferAttribute(colors,n));
     g.computeVertexNormals();g.computeBoundingSphere();return g;
   };
   const slab=geom(f.positions,f.colors,4);
   slab.setAttribute('uv',new T.Float32BufferAttribute(f.uv,2));
   const tex=asphaltTexture(T);
   const paved=new T.MeshStandardMaterial({map:tex,vertexColors:true,side:T.DoubleSide,
     roughness:.98,transparent:true,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
   paved.addEventListener('dispose',()=>tex.dispose());
   const marked=new T.MeshStandardMaterial({color:'#cbc8be',vertexColors:true,side:T.DoubleSide,
     roughness:.97,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
   const support=new T.Mesh(slab,paved),inks=new T.Mesh(geom(f.inks,f.inkColors,3),marked);
   support.name='Roma '+section.key+' · calzada localizada';
   inks.name='Roma '+section.key+' · bandas contrastadas';
   support.receiveShadow=inks.receiveShadow=true;
   group.add(support,inks);
   replaces.push(section.id);
 }
 if(!replaces.length)return null;
 group.userData.replaces=replaces;
 return group;
}
