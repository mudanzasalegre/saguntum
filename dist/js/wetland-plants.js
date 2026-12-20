import * as T from '../assets/vendor/three.core.js';
import {grove} from './planted-grove.js';
import {leafPrint} from './context-trees.js';

// All plant coordinates and variation belong to the existing survey
// groups. These unit drawings are shared across both wetland visits.
const tau=2*Math.PI;
function stems(kind){
 const reed=kind==='reed',cattail=kind==='cattail';
 let seed=reed?2783:cattail?913:kind==='grass'?8113:9134;
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const pos=[],tints=[],ix=[],tint=new T.Color();
 function vertex(p,col,light){
  tint.set(col).multiplyScalar(light);
  pos.push(...p);tints.push(tint.r,tint.g,tint.b);
  return pos.length/3-1;
 }
 const draw=(p,a,r,y)=>[p[0]+r*Math.cos(a),p[1]+y,p[2]+r*Math.sin(a)];
 function stalk(p,q,r0,r1,col,n=3){
  const k=pos.length/3;
  for(let i=0;i<n;i++){
   const a=tau*i/n;
   vertex(draw(p,a,r0,0),col,.67);
   vertex(draw(q,a,r1,0),col,1.04);
   const v=k+2*i,w=k+2*((i+1)%n);
   ix.push(v,v+1,w,w,v+1,w+1);
  }
 }
 function blade(p,a,h,r,w,col,drop){
  const mid=draw(p,a,r*.416,h*.72),tip=draw(p,a,r,h-drop);
  const x=a+1.571,b=x+.44;
  const i=vertex(draw(p,x,-w*.51,0),col,.38);
  vertex(draw(p,x,w*.51,0),col,.47);
  vertex(draw(mid,b,-w,0),col,.94);
  vertex(draw(mid,b,w,0),col,.89);
  vertex(tip,col,1.21);
  ix.push(i,i+1,i+2,i+1,i+3,i+2,i+2,i+3,i+4);
 }
 if(reed||cattail){
  for(let i=0;i<(reed?6:5);i++){
   const a=i*2.399+random()*.43;
   const h=(reed?.96:1.04)+random()*.604;
   const p=draw([0,0,0],a,.11+.295*random(),-.054);
   const bend=.046+random()*.141,top=draw(p,a,bend,h);
   const c=i%4===0?0xa9a469:i%3===0?0x78844c:0x91a04f;
   stalk(p,top,.013,.0076,c);
   if(reed){
    for(let j=0;j<5;j++){
     const y=.18+.146*j;
     const root=draw(p,a,bend*y,h*y);
     blade(root,a+j*2.73,.27+random()*.189,.23+random()*.155,.018+random()*.017,
      j===0?0x95814c:c,random()*.39);
    }
    // Loose, drooping seed head at the end of selected stems.
    if(i%3!==0){
     const n=draw(top,a,.092,.183);
     stalk(top,n,.0082,.004,0xbb9353);
     for(let j=0;j<5;j++){
      const q=draw(top,a,j*.0149,j*.03);
      blade(q,a+(j%2?1.36:-.96),.137,.132-j*.009,.019,j%2?0xdfba81:0xb78a58,j%3===0?.139:.088);
     }
    }
   }else{
    for(let j=0;j<5;j++)blade(p,a+j*2.19,h*(.615+.238*random()),.162+random()*.262,.0216,c,j%3===0?.18:0);
    const head=draw(top,a,.006,.228);
    stalk(top,head,.038,.033,0x71442b,6);
    stalk(head,draw(head,a,.001,.075),.027,.007,0x8c7046);
   }
  }
 }else{
  const dry=kind==='grass';
  for(let i=0;i<(dry?15:12);i++){
   const a=2.399*i+random()*.4,f=i%3,root=draw([0,-.045,0],a+(i%2?.6:-.6),.04+random()*.269,0);
   const c=dry?[0xb3a472,0x9d955c,0x85814d]:[0x828b54,0x9a9c5b,0x6a8148];
   blade(root,a,(dry?.45:.31)+random()*.557,.04+.228*random(),.016+random()*.023,c[f],.08*random());
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(tints,3));g.setIndex(ix);
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return g;
}

export function leafy(){
 return new T.MeshStandardMaterial({map:leafPrint(),roughness:.985,vertexColors:true,side:T.DoubleSide,alphaTest:.34});
}

export function marshPlant(kind){
 const group=new T.Group();
 let geometry,mat;
 if(kind==='salt'||kind==='shrub'){
  const salt=kind==='salt',plants=grove();
  const colors=salt?['#afa068','#867b52','#6d8351','#aa7658']:['#7c934e','#77874a','#587239','#8c9351'];
  plants.shrub({y:salt?.172:.368,rx:salt?.496:.862,ry:salt?.275:.577,rz:salt?.481:.877,
   count:salt?9:10,seed:96,colours:colors});
  geometry=plants.geometry().foliage;
  mat=leafy();
 }else{
  geometry=stems(kind);
  mat=new T.MeshStandardMaterial({roughness:.971,vertexColors:true,side:T.DoubleSide});
 }
 const mesh=new T.Mesh(geometry,mat);
 mesh.name='Plantilla '+kind;group.add(mesh);
 return group;
}
