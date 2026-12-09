import {createPavingTessellator} from './conforming-paving.js';

// Paved interior registered against PNOA 2021/2024 and ICV 2025.
// The ground view identifies the finish, not curb heights or planter bounds.
export const HOSPITAL_PAVING_UTM=Object.freeze([
 [733237.8,4395797.8],[733238.8,4395801.1],[733239.5,4395802.65],
 [733242.0,4395803.2],[733246.5,4395803.2],[733248.7,4395802.2],
 [733255.0,4395800.4],[733253.0,4395795.3],[733247.5,4395790.9],
 [733241.5,4395791.1],[733237.6,4395794.2],
].map(Object.freeze));

export function hospitalPavingGeometry({T,projectUtm,heightAt,inside=()=>true,lift=.105}){
 const outline=HOSPITAL_PAVING_UTM.map(([e,n])=>projectUtm(e-730000,4395000-n));
 if(!outline.every(({x,z})=>Number.isFinite(x)&&Number.isFinite(z)&&inside(x,z)))return null;
 const positions=[],uv=[];
 let invalidHeight=false;
 const paving=createPavingTessellator((x,z)=>{
   const y=heightAt(x,z);if(!Number.isFinite(y))invalidHeight=true;
   return y;
 },{offset:lift});
 paving.triangulate(outline,[],(...points)=>{
   for(const [x,y,z] of points){
     positions.push(x,y,z);
     uv.push((x-outline[0].x)/2.4,(z-outline[0].z)/2.4);
   }
 });
 if(invalidHeight||!positions.length)return null;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}

function stoneTexture(T){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');
 c.fillStyle='#9e998c';c.fillRect(0,0,256,256);
 for(let row=0;row<8;row++){
  for(let col=-1;col<6;col++){
   const shift=row%2?25.6:0,x=col*51.2+shift, y=row*32;
   const shade=((row*13+(col+5)%5*19)%9)-4;
   c.fillStyle=`rgb(${181+shade},${178+shade},${169+shade})`;
   c.fillRect(x+.55,y+.55,50.1,30.9);
  }
 }
 const tex=new T.CanvasTexture(canvas);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
 tex.anisotropy=4;return tex;
}

export function createHospitalPaving(options){
 const {T}=options,group=new T.Group();
 group.name='Plaça de l’Hospital · pavimento interior documentado';
 const g=hospitalPavingGeometry(options);
 if(!g)return group;
 const texture=stoneTexture(T);
 const mat=new T.MeshStandardMaterial({map:texture,roughness:.96,side:T.DoubleSide});
 mat.addEventListener('dispose',()=>texture.dispose());
 const mesh=new T.Mesh(g,mat);mesh.name=group.name;mesh.receiveShadow=true;group.add(mesh);
 return group;
}
