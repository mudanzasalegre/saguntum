import {createPavingTessellator} from './conforming-paving.js';
import {asphaltTexture} from './sagunto-doctor-palos-crossing.js';

// Separate south arm. Measured from the five ICV 2025 traces, with PNOA
// continuity as contrast. Approximate ink edges, not curb or road design.
export const BENIFAIRO_BANDS=Object.freeze([
 [733219.24,4395970.50,733218.98,4395966.05,.38,.80],
 [733219.97,4395970.47,733219.70,4395965.99,.40,.91],
 [733220.94,4395970.45,733220.77,4395965.87,.43,1],
 [733221.99,4395970.42,733221.76,4395965.85,.40,.82],
 [733222.85,4395970.39,733222.46,4395965.83,.36,.78],
].map(Object.freeze));
export const BENIFAIRO_PAINT_SUPPORT=Object.freeze([
 [733218.59,4395965.48],[733223.10,4395965.45],[733223.60,4395966.01],
 [733223.72,4395970.63],[733218.86,4395970.74],[733218.55,4395970.38],
].map(Object.freeze));

export function isReplacedBenifairoCrossing(o){
 return o?.id===13656764177&&o.kind==='crossing'&&o.x===3222.30&&o.z===-967.79&&o.heading===-.1186&&o.width===5.5;
}
export function hasBenifairoApproach(data,tileId){
 return tileId==='3_-1'&&(data?.roads||[]).some(r=>r.id==='162952062:0'&&r.a==='1747436375'&&
  r.width===5.5&&r.kind==='residential'&&r.car&&!r.bridge&&r.points?.[1]?.[0]===3222.3&&r.points[1][1]===-967.8)&&
  (data?.objects||[]).some(isReplacedBenifairoCrossing);
}

export function benifairoBandOutline([en,n,es,s,width]){
 const x=en-es,z=n-s,l=Math.hypot(x,z),dx=z/l*width*.5,dz=-x/l*width*.5;
 return [[es-dx,s-dz],[es+dx,s+dz],[en+dx,n+dz],[en-dx,n-dz]];
}

export function benifairoCrossingData({projectUtm,physicalGrade,inside=()=>true}){
 const project=([e,n])=>projectUtm(e-730000,4395000-n);
 const border=BENIFAIRO_PAINT_SUPPORT.map(project);
 const bands=BENIFAIRO_BANDS.map(b=>benifairoBandOutline(b).map(project));
 if(![...border,...bands.flat()].every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 let valid=true;
 const paving=createPavingTessellator((x,z)=>{
  const y=physicalGrade(x,z);
  if(!Number.isFinite(y))valid=false;
  return y;
 },{offset:0});
 // Fade inward from the visual support perimeter without changing the route.
 const edgeDistance=(x,z)=>Math.min(...border.map((a,i)=>{
  const b=border[(i+1)%border.length],dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz;
  const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/d2));
  return Math.hypot(x-a.x-t*dx,z-a.z-t*dz);
 }));
 const positions=[],uv=[],colors=[],inks=[],inkColors=[];
 paving.triangulate(border,[],(...triangle)=>{
  for (const [x,y,z] of triangle){
   const f=Math.min(1,edgeDistance(x,z)/.64);
   positions.push(x,y,z);uv.push((x-border[0].x)/3.2,(z-border[0].z)/3.2);
   colors.push(1,1,1,f*f*(3-2*f));
  }
 });
 bands.forEach((b,i)=>paving.triangulate(b,[],(...triangle)=>{
  const shade=BENIFAIRO_BANDS[i][5];
  for(const [x,y,z] of triangle){inks.push(x,y+.014,z);inkColors.push(shade,shade,shade);}
 }));
 return valid&&positions.length&&inks.length?{positions,uv,colors,inks,inkColors}:null;
}

export function createBenifairoCrossing({T,projectUtm,physicalGrade,inside}){
 const p=benifairoCrossingData({projectUtm,physicalGrade,inside});
 if(!p)return null;
 const geometry=values=>{
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(values,3));
  g.computeVertexNormals();g.computeBoundingSphere();return g;
 };
 const support=geometry(p.positions);
 support.setAttribute('color',new T.Float32BufferAttribute(p.colors,4));
 support.setAttribute('uv',new T.Float32BufferAttribute(p.uv,2));
 const tex=asphaltTexture(T);
 const asphalt=new T.MeshStandardMaterial({map:tex,roughness:.98,side:T.DoubleSide,
  vertexColors:true,transparent:true,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 asphalt.addEventListener('dispose',()=>tex.dispose());
 const paint=new T.MeshStandardMaterial({color:'#c6c7bf',vertexColors:true,roughness:.98,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const stripesGeometry=geometry(p.inks);
 stripesGeometry.setAttribute('color',new T.Float32BufferAttribute(p.inkColors,3));
 const road=new T.Mesh(support,asphalt),stripes=new T.Mesh(stripesGeometry,paint),group=new T.Group();
 group.name='Benifairó · paso del brazo sur';
 road.name='Benifairó · soporte visual localizado';
 stripes.name='Benifairó · cinco bandas contrastadas';
 road.receiveShadow=stripes.receiveShadow=true;
 group.add(road,stripes);
 group.userData.bands=BENIFAIRO_BANDS.length;
 return group;
}
