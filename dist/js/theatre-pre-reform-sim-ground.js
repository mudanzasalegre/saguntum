import {attachLegacyMuseumPaving} from './theatre-pre-reform-museum-paving.js';
import * as T from '../assets/vendor/three.core.js';

// This is the replacement window, not a reconstruction of a parcel line.
// It follows the cavea on the hill and includes the footprint of both
// scene buildings and the older museum. Outside it the terrain stays modern.
export const PRE_REFORM_GROUND_RIM=Object.freeze([
 [-38,-52],[9,-52],[29,-39],[42,-23],[46,-11],[46,7],[42,20],[33,33],
 [17,43],[2,46],[-3,46],[-18,43],[-32,34],[-42,22],[-47,9],[-47,-15],[-43,-34]
].map(Object.freeze));

// A ground-only halo covers a bright curb visible in the contemporary
// orthophoto, outside the restored compound. Keep the 3D context cut
// unchanged. This overlay neither erases roads nor expands the old model.
export const PRE_REFORM_GROUND_HALO=Object.freeze([
 ...PRE_REFORM_GROUND_RIM.slice(0,12),[-33,39],[-57,29],[-68,11],
 [-68,-10],[-62,-23],[-53,-35],[-38,-47]
].map(Object.freeze));

export function historicalTerrainUv(x,z){
 // Territory coordinates relative to E 730000 / N 4395000. Source rectangle:
 // E 733360–733560, N 4395336–4395536, ETRS89 / UTM 30N.
 return [(x-3360)/200,1-(z+536)/200];
}

export async function loadPreReformTerrainTexture(){
 const tex=await new T.TextureLoader().loadAsync(new URL('../assets/data/theatre-pre-reform-icv1977.webp',import.meta.url).href);
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}

function pack(tri){
 const [p,u,v]=tri,ux=u.x-p.x,uz=u.z-p.z,vx=v.x-p.x,vz=v.z-p.z,det=ux*vz-uz*vx;
 if(Math.abs(det)<1e-10)throw Error('Degenerate historical terrain window');
 return [p.x,p.z,vz/det,-vx/det,-uz/det,ux/det];
}
function contains(cut,x,z){
 const [a,b,c,d,e,f]=cut,dx=x-a,dz=z-b,u=dx*c+dz*d,v=dx*e+dz*f;
 return u>=-1e-7&&v>=-1e-7&&u+v<=1.0000001;
}
function edgeDistance(x,z,ring){
 let d=Infinity;
 for(let i=0;i<ring.length;i++){
  const [a,b]=ring[i],[c,q]=ring[(i+1)%ring.length],u=c-a,v=q-b;
  const t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);
  d=Math.min(d,Math.hypot(x-a-u*t,z-b-v*t));
 }
 return d;
}
function spans(z,ring){
 const xs=[];
 for(let i=0;i<ring.length;i++){
  const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
  if(z<Math.min(b,d)||z>Math.max(b,d))continue;
  if(b===d){xs.push(a,c);continue;}
  xs.push(T.MathUtils.lerp(a,c,(z-b)/(d-b)));
 }
 if(xs.length<2)throw Error('Invalid historical terrain cross section');
 return [Math.min(...xs),Math.max(...xs)];
}

export function preReformTerritoryGround(historical,heightAt,{map=null}={}){
 const sheet=historical.sheet;sheet.updateMatrixWorld(true);
 const wc=(x,z)=>sheet.localToWorld(new T.Vector3(x,0,z));
 const rim=map?PRE_REFORM_GROUND_HALO:PRE_REFORM_GROUND_RIM;
 function cutFor(ring){
  const world=ring.map(([x,z])=>wc(x,z));
  const triangles=T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[]).map(face=>pack(face.map(i=>world[i])));
  const xs=world.map(p=>p.x),zs=world.map(p=>p.z),l=Math.min(...xs),r=Math.max(...xs),t=Math.min(...zs),b=Math.max(...zs);
  return {rect:[(l+r)/2,(t+b)/2,2/(r-l),0,0,2/(b-t)],triangles,outline:world.map(({x,z})=>({x,z}))};
 }
 const contextCut=cutFor(PRE_REFORM_GROUND_RIM);
 const triangles=rim===PRE_REFORM_GROUND_RIM?contextCut.triangles:cutFor(rim).triangles;
 const sectionZ=[...new Set(rim.map(p=>p[1]))].sort((a,b)=>a-b);
 const rows=[];
 for(let j=1;j<sectionZ.length;j++){
  const z0=sectionZ[j-1],z1=sectionZ[j],n=Math.ceil((z1-z0)/1.4);
  for(let i=0;i<n;i++)rows.push(T.MathUtils.lerp(z0,z1,i/n));
 }
 rows.push(sectionZ.at(-1));
 const cols=Math.ceil((map?114:94)/1.4),verts=[],colors=[],uv=[],elements=[];
 const right=wc(1,0).sub(wc(0,0)),downslope=wc(0,1).sub(wc(0,0));
 const reflected=right.x*downslope.z-right.z*downslope.x<0;
 for(let j=0;j<rows.length;j++){
  const z=rows[j],[rowLeft,rowRight]=spans(z,rim);
  for(let i=0;i<=cols;i++){
   const x=T.MathUtils.lerp(rowLeft,rowRight,i/cols),pt=wc(x,z),raw=heightAt(pt.x,pt.z);
   const reconstructed=historical.surfaceHeight(pt.x,pt.z,raw);
   const w=T.MathUtils.smoothstep(edgeDistance(x,z,rim),0,5.5);
   verts.push(pt.x,T.MathUtils.lerp(raw,reconstructed,w),pt.z);
   const m=.95+.029*Math.sin(pt.x*.58+pt.z*.43)+.013*Math.cos(pt.x*.37-pt.z*.46);
   colors.push(m,m,m);uv.push(...historicalTerrainUv(pt.x,pt.z));
   if(i<cols&&j<rows.length-1){
    const a=j*(cols+1)+i,k=a+cols+1;
    if(reflected)elements.push(a,a+1,k,a+1,k+1,k);else elements.push(a,k,a+1,a+1,k,k+1);
   }
  }
 }
 const caveaContact=historical.fitCaveaTerrain?.(verts,elements);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geo.setIndex(elements);geo.computeVertexNormals();geo.computeBoundingSphere();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:map?'#fff9ee':'#928776',map,roughness:1,vertexColors:true}));
 mesh.name='Terreno local anterior a 1990 · observación sin recorrido a pie';mesh.receiveShadow=true;
 mesh.userData.visualCaveaContact=caveaContact;
 const museumPaving=attachLegacyMuseumPaving(mesh,sheet);
 return {mesh,caveaContact,relief:{cuts:[],triangleCuts:triangles},contextCut,contains(x,z){return triangles.some(cut=>contains(cut,x,z));},
  dispose(){museumPaving?.dispose();mesh.removeFromParent();geo.dispose();mesh.material.dispose();map?.dispose();}};
}
