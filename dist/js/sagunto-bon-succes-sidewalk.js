import {createPavingTessellator} from './conforming-paving.js';

// EPSG:25830, short west-side strip extracted inside the existing Simulator
// parcel-edge band, only where the adjacent Nos. 12–14 and photos agree.
export const BON_SUCCES_SIDEWALK=Object.freeze([
 [733152.456,4395769.530],[733153.775,4395770.951],[733156.775,4395775.551],
 [733159.479,4395780.757],[733160.418,4395782.400],[733162.387,4395782.400],
 [733159.322,4395776.846],[733154.287,4395768.770],[733151.507,4395768.770]
].map(Object.freeze));

export function bonSuccesAtlasSidewalkGeometry({T,projectUtm,heightAt,inside=()=>true}){
 const outline=BON_SUCCES_SIDEWALK.map(([e,n])=>projectUtm(e-730000,4395000-n));
 if(!outline.every(p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&inside(p.x,p.z)))return null;
 const pos=[],uv=[],colors=[],anchor=outline[0];
 const shades=['#a5a097','#9e9a92','#a9a69d'].map(c=>new T.Color(c));
 let noData=false;
 // A visual lift over the terrain/road layers, not a measured kerb height
 // and not part of the navigation surface.
 const sampler=createPavingTessellator((x,z)=>{
  const y=heightAt(x,z);
  if(!Number.isFinite(y))noData=true;
  return y;
 },{offset:.16});
 sampler.triangulate(outline,[],(...points)=>{
  for(const [x,y,z] of points){
   const u=(x-anchor.x)*.852+(z-anchor.z)*.524;
   const v=(x-anchor.x)*.524-(z-anchor.z)*.852;
   // Same world position has the same tone from either mesh triangle.
   const ia=Math.floor(u*.8),ib=Math.floor(v*.65);
   const c=shades[((ia*7+ib*13)%3+3)%3];
   pos.push(x,y,z);uv.push(u*.78,v*.78);colors.push(c.r,c.g,c.b);
  }
 });
 if(noData||!pos.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

export function createBonSuccesAtlasSidewalk(options){
 const geometry=bonSuccesAtlasSidewalkGeometry(options);
 if(!geometry)return null;
 const {T}=options,canvas=document.createElement('canvas');
 canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#bab8af';ctx.fillRect(0,0,96,96);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
  const n=222+((i*3+j*5)%17);
  ctx.fillStyle=`rgb(${n},${n-1},${n-4})`;
  ctx.fillRect(i*24+.5,j*24+.5,23,23);
 }
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.98,side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Bon Succés · acera oeste junto al 12 y el 14';
 mesh.receiveShadow=true;
 return mesh;
}
