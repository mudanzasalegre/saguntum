import {createPavingTessellator} from './conforming-paving.js';

// ICV RGB 2025, EPSG:25830, corroborated in PNOA 2024. The end cuts
// are visual transitions for this crossing, not new kerb or network lines.
// The centre stripe at N4395975.05 is faint in the ortho contrast profile.
export const PALOS_CROSSING_PLATFORM=Object.freeze([[733207.5,4395973.0],[733212.3,4395971.4],[733226.6,4395970.7],[733239.6,4395970.1],[733247.7,4395970.0],[733247.8,4395974.7],[733241.0,4395979.7],[733231.9,4395980.9],[733219.6,4395981.4],[733212.3,4395981.1],[733207.7,4395977.1]].map(Object.freeze));
export const PALOS_CROSSING_BANDS=Object.freeze([[733227.5,733232.1,4395980.2],[733227.4,733232.2,4395979.2],[733227.4,733232.1,4395978.2],[733227.3,733232.1,4395977.2],[733227.2,733232.0,4395976.2],[733227.25,733232.0,4395975.05,.42],[733227.2,733232.0,4395974.1],[733227.2,733231.9,4395973.1],[733227.2,733232.0,4395972.2],[733227.1,733232.0,4395971.1]].map(Object.freeze));
const WEST=733207.5,EAST=733247.8;
const OLD_CROSSING=13656764176;

export function hasDoctorPalosApproaches(data,tileId){
 if(tileId!=='3_-1')return false;
 const roads=data?.roads||[];
 return ['78286154:5','78286154:6'].every(id=>roads.some(r=>r.id===id&&r.surface==='asphalt'&&r.width===5.5&&r.oneway===1))
   &&(data?.objects||[]).some(isReplacedPalosCrossing);
}

export function isReplacedPalosCrossing(o){
 return o?.id===OLD_CROSSING&&o.kind==='crossing'&&o.x===3230.64&&o.z===-971.68&&o.heading===-1.6008&&o.width===5.5;
}

export function palosBandOutline([west,east,n]){
 const half=.19;
 return [[west,n-half],[east,n-half],[east,n+half],[west,n+half]];
}

export function palosCrossingData({projectUtm,physicalGrade,inside=()=>true}){
 const project=([e,n])=>projectUtm(e-730000,4395000-n);
 const border=PALOS_CROSSING_PLATFORM.map(project);
 const bands=PALOS_CROSSING_BANDS.map(b=>palosBandOutline(b).map(project));
 if(![...border,...bands.flat()].every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 let valid=true;
 const paving=createPavingTessellator((x,z)=>{
  const y=physicalGrade(x,z);
  if(!Number.isFinite(y))valid=false;
  return y;
 },{offset:0});
 const positions=[],inks=[],inkColors=[];
 // Anchor texture and feathering to the two measured approaches. Geometry
 // stays local and leaves the adjacent pavement visible at both ends.
 const west=project([WEST,4395975]),east=project([EAST,4395975]);
 const dx=east.x-west.x,dz=east.z-west.z,len=Math.hypot(dx,dz);
 const colors=[],uv=[];
 paving.triangulate(border,[],(...triangle)=>{
  for (const point of triangle){
   const [x,y,z]=point;positions.push(x,y,z);
   uv.push((x-west.x)/3.2,(z-west.z)/3.2);
   const p=((x-west.x)*dx+(z-west.z)*dz)/len;
   const fade=Math.max(0,Math.min(p/2.6,(len-p)/2.6,1));
   colors.push(1,1,1,fade*fade*(3-2*fade));
  }
 });
 bands.forEach((band,i)=>paving.triangulate(band,[],(...triangle)=>{
  const shade=PALOS_CROSSING_BANDS[i][3]??1;
  for (const [x,y,z] of triangle){inks.push(x,y+.014,z);inkColors.push(shade,shade,shade);}
 }));
 return valid&&positions.length&&inks.length?{positions,inks,inkColors,colors,uv}:null;
}

export function asphaltTexture(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const c=canvas.getContext('2d'),pixels=c.createImageData(128,128);
 let seed=6841;
 for(let i=0;i<pixels.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const on=(i/4)%128,row=Math.floor(i/512),grain=(seed>>>26)-32;
  const coarse=2*Math.sin(on*.19635+row*.09817)+1.2*Math.cos(on*.14726-row*.19635);
  const x=92+grain*.44+coarse;
  pixels.data[i]=x;pixels.data[i+1]=x+1;pixels.data[i+2]=x+3;pixels.data[i+3]=255;
 }
 c.putImageData(pixels,0,0);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}

export function createDoctorPalosCrossing({T,projectUtm,physicalGrade,inside}){
 const p=palosCrossingData({projectUtm,physicalGrade,inside});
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
 group.name='Doctor Palos · paso del encuentro de Benifairó';
 road.name='Doctor Palos · calzada contrastada';
 stripes.name='Doctor Palos · bandas contrastadas';
 // Both surfaces take shadows; the native network/collisions remain untouched.
 road.receiveShadow=stripes.receiveShadow=true;
 group.add(road,stripes);
 group.userData.bands=PALOS_CROSSING_BANDS.length;
 return group;
}
