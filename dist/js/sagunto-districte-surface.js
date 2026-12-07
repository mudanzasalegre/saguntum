import {createPavingTessellator} from './conforming-paving.js';

// EPSG:25830. Conservative interior of the paved junction seen in the ICV
// 2025 15 cm orthophoto. Not a route, kerb, or reconstructed plaza perimeter.
export const DISTRICTE_SURFACE=Object.freeze([
 [733048.33,4395882.49],[733052.09,4395883.54],[733055.84,4395887.90],
 [733061.70,4395889.10],[733069.05,4395890.00],[733076.56,4395892.40],
 [733078.36,4395890.45],[733073.71,4395887.15],[733066.95,4395883.24],
 [733062.15,4395880.09],[733055.69,4395877.99],[733052.69,4395876.64],
 [733048.33,4395878.44]
].map(Object.freeze));

export function districteGeometry({T,projectUtm,heightAt,inside=()=>true}){
 const points=DISTRICTE_SURFACE.map(([e,n])=>projectUtm(e-730000,4395000-n));
 if(!points.every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 const pos=[],uv=[];
 let invalid=false;
 const sampler=createPavingTessellator((x,z)=>{
  const y=heightAt(x,z);
  if(!Number.isFinite(y))invalid=true;
  return y;
 },{offset:.22});
 sampler.triangulate(points,[],(...v)=>{
  for(const [x,y,z] of v){pos.push(x,y,z);uv.push(x/2.6,z/2.6);}
 });
 if(invalid||!pos.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

export function createDistricteSurface(options){
 const geometry=districteGeometry(options);
 if(!geometry)return null;
 const {T}=options,canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d'),im=ctx.createImageData(128,128);
 let seed=1793;
 for(let i=0;i<im.data.length;i+=4){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const v=118+((seed>>>25)%20)-10;
  im.data[i]=v+2;im.data[i+1]=v;im.data[i+2]=v-5;im.data[i+3]=255;
 }
 ctx.putImageData(im,0,0);
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshStandardMaterial({map,roughness:.98,side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Plaça del Districte · interior de calçada ICV 2025';mesh.receiveShadow=true;
 return mesh;
}
