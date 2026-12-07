import {createPavingTessellator} from './conforming-paving.js';

// EPSG:25830. Infill on the south front of Sant Francesc by no. 27,
// within the corridor visible in ICV 2025 and away from the adjacent junction.
export const SANT_FRANCESC_SIDEWALK=Object.freeze([
 [733184.1,4395901.44],[733190.0,4395902.89],[733194.65,4395904.32],
 [733196.16,4395906.42],[733200.43,4395907.28],[733200.66,4395906.56],
 [733200.78,4395906.40],[733203.45,4395907.14],[733203.4,4395909.09],
 [733200.5,4395908.37],[733196.47,4395907.65],[733192.65,4395906.16],
 [733188.7,4395904.93],[733183.67,4395903.99]
].map(Object.freeze));

export function santFrancescSidewalkGeometry({T,projectUtm,heightAt,inside=()=>true}){
 const points=SANT_FRANCESC_SIDEWALK.map(([e,n])=>projectUtm(e-730000,4395000-n));
 if(!points.every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 const pos=[],uv=[], colors=[];
 const shades=['#9c9487','#a19a8e','#9e978a'].map(c=>new T.Color(c));
 let invalid=false;
 const sampler=createPavingTessellator((x,z)=>{
  const y=heightAt(x,z);
  if(!Number.isFinite(y))invalid=true;
  return y;
 },{offset:.105});
 sampler.triangulate(points,[],(...v)=>{
  const [x0,,z0]=v[0], tone=shades[Math.abs(Math.floor(x0*2)+Math.floor(z0*3)*31)%shades.length];
  for(const [x,y,z] of v){pos.push(x,y,z);uv.push(x*.55-z*.16,z*.55+x*.16);colors.push(tone.r,tone.g,tone.b);}
 });
 if(invalid||!pos.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

export function createSantFrancescSidewalk(options){
 const geometry=santFrancescSidewalkGeometry(options);
 if(!geometry)return null;
 const {T}=options, canvas=document.createElement('canvas');
 canvas.width=canvas.height=96;
 const ctx=canvas.getContext('2d');
 ctx.fillStyle='#cac6bc';ctx.fillRect(0,0,96,96);
 for(let row=0;row<8;row++)for(let col=-1;col<10;col++){
  const v=224+((row*17+col*13+84)%20+20)%20;
  ctx.fillStyle=`rgb(${v},${v-1},${v-3})`;
  ctx.fillRect(col*12+(row%2)*6, row*12, 11, 11);
 }
 const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const material=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.98,side:T.DoubleSide});
 material.addEventListener('dispose',()=>map.dispose());
 const mesh=new T.Mesh(geometry,material);
 mesh.name='Sant Francesc · continuidad de acera sur junto al 27';
 mesh.receiveShadow=true;
 return mesh;
}
