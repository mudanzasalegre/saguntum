import * as T from '../../../vendor/three.module.js';

// Eight clearly legible nosings in the 2014 photograph, adjoining the
// retaining face. Dimensions below are drawing units, not a site survey.
export const FIGURE=Object.freeze({
 nosings:Object.freeze([.16,.33,.51,.685,.866,1.02,1.189,1.355]),
 run:.263,width:.88,footCropped:true,survey:false,publicAccess:false
});
const stone='#817568',mortar='#5f594e';
const d=(i,j)=>{const a=Math.sin(i*128.33+j*173.8)*44716.751;return a-Math.floor(a);};
const texKey=new Map();
function material(tone,kind='wall'){
 const key=tone+kind;
 if(texKey.has(key))return texKey.get(key);
 const W=kind==='wall'?512:256,H=kind==='wall'?512:256,cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const ctx=cv.getContext('2d',{alpha:false});ctx.fillStyle=kind==='wall'?mortar:'#b9b3a5';ctx.fillRect(0,0,W,H);
 if(kind==='wall'){
  for(let n=0,y=-12;y<H;n++){
   const h=14+36*d(n,21);
   for(let j=0,x=-28;x<W;j++){
    const a=d(n,j+9),w=14+70*a,b=d(j,n+5),s=121+72*b;
    ctx.beginPath();ctx.moveTo(x+2,y+h*.32);ctx.lineTo(x+5,y+2);ctx.lineTo(x+w*.71,y+2.7*a);ctx.lineTo(x+w-2,y+h*.19);ctx.lineTo(x+w-3,y+h*.82);ctx.lineTo(x+w*.52,y+h-1);ctx.lineTo(x+3,y+h-2);ctx.closePath();
    ctx.fillStyle='rgb('+s+','+(s-9-14*a)+','+(s-24-16*a)+')';ctx.fill();x+=w;
   }y+=h;
  }
 }
 for(let i=0;i<20000;i++){
  const a=d(i,11),b=d(i,12),c=d(i,13);
  ctx.fillStyle=c<.51?'rgba(246,236,202,.13)':'rgba(36,30,22,.15)';
  ctx.fillRect(a*W,b*H,.9+c*2.7,.45+c*2);
 }
 const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;
 const m=new T.MeshStandardMaterial({map:t,color:tone,roughness:.98});
 texKey.set(key,m);return m;
}
function surfaceUV(geo,scale){
 const p=geo.attributes.position,n=geo.attributes.normal,u=geo.attributes.uv;
 for(let i=0;i<p.count;i++){
  const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i)),az=Math.abs(n.getZ(i)),onX=ax>az&&ax>ay,top=ay>=ax&&ay>=az;
  u.setXY(i,(onX?p.getZ(i):p.getX(i))*scale,(top?p.getZ(i):p.getY(i))*scale);
 }
 return geo;
}
function box(w,h,l,x,y,z,m){const a=new T.Mesh(surfaceUV(new T.BoxGeometry(w,h,l),.54),m);a.position.set(x,y,z);return a;}
export function stepStudy(){
 const group=new T.Group();const {nosings,run,width}=FIGURE;
 const wall=material('#c2b9ae'),jamb=material('#c9b9a7'),shadow=new T.MeshStandardMaterial({color:'#3a302a'});
 const slab=material('#c5c6bf','slab'),face=material('#a9a79c','slab');
 const total=run*nosings.length;
 // Only a doorway fragment, relative to the photographed run. Stop the
 // artificial section before making claims about the path or its landing.
 const bg=new T.Shape();
 bg.moveTo(-2.95,0);bg.lineTo(-2.95,3.8);bg.lineTo(1.47,3.8);bg.lineTo(1.47,0);
 bg.lineTo(-1.04,0);bg.lineTo(-1.04,1.70);bg.quadraticCurveTo(-1.79,2.52,-2.53,1.70);bg.lineTo(-2.53,0);bg.closePath();
 const arch=new T.Mesh(surfaceUV(new T.ExtrudeGeometry(bg,{depth:.20,bevelEnabled:false,curveSegments:26}),.43),jamb);arch.position.z=-total-.29;group.add(arch);
 // A short brick ring is legible above the dark leaf in the archival view.
 // The adjacent doorway is context; brick count, arch thickness and opening
 // beyond this cut are not surveyed.
 const colors=['#aa8062','#b58a67','#9f785c'];
 const arc=new T.QuadraticBezierCurve(new T.Vector2(-2.53,1.70),new T.Vector2(-1.79,2.52),new T.Vector2(-1.04,1.70));
 const offset=t=>{const p=arc.getPoint(t),d=arc.getTangent(t);return p.clone().add(new T.Vector2(-d.y,d.x).multiplyScalar(.145));};
 for(let i=0;i<20;i++){
  const t=(i+.07)/20,u=(i+.95)/20;
  const ring=new T.Shape([arc.getPoint(t),arc.getPoint(u),offset(u),offset(t)]);
  ring.closePath();const m=new T.Mesh(surfaceUV(new T.ShapeGeometry(ring),1.5),material(colors[i%3],'slab'));
  m.position.z=-total-.087;group.add(m);
 }
 group.add(box(2.15,2.31,.16,-1.785,1.155,-total-.40,shadow));
 // Retaining face, visible from the steps, carries a faint irregular crown.
 const outline=new T.Shape();outline.moveTo(-.12,0);outline.lineTo(total+.31,0);
 [[total+.31,1.60],[1.68,1.54],[.90,1.49],[.26,1.57],[-.12,1.52]].forEach(([x,y])=>outline.lineTo(x,y));outline.closePath();
 const bearing=new T.Mesh(new T.ExtrudeGeometry(outline,{depth:.19,bevelEnabled:false}),wall);
 bearing.geometry.rotateY(Math.PI/2);surfaceUV(bearing.geometry,.49);bearing.position.x=width/2+.033;group.add(bearing);
 for(let i=0;i<nosings.length;i++){
  const h=nosings[i],z=-(i+.5)*run,dx=(d(i,4)-.5)*.045,th=.102+(d(i,6)-.5)*.04;
  // Treads overhang stones a little; each visible edge has a worn, not
  // identical, end. Geometry invented only as a graphic at this scale.
  group.add(box(width-.03,h-th,run+.004,-.015,(h-th)/2,z,wall));
  const l=run+.031,ww=width+.014;
  const outline=new T.Shape();
  outline.moveTo(-ww/2+.044+(d(i,13)-.5)*.031,-l/2);
  outline.lineTo(ww/2-.022,-l/2-.003);
  outline.lineTo(ww/2,l/2-.019);
  outline.lineTo(-ww/2+.017,l/2);
  outline.lineTo(-ww/2-.009,l/2-.061);outline.closePath();
  const geometry=new T.ExtrudeGeometry(outline,{depth:th,bevelEnabled:false,curveSegments:1});geometry.rotateX(-Math.PI/2);surfaceUV(geometry,1.45);
  const a=new T.Mesh(geometry,[slab,face]);a.position.set(dx,h-th,z);group.add(a);
 }
 const datum=new T.MeshStandardMaterial({color:'#625d52',roughness:1});
 group.add(box(4.55,.09,total+.75,-.84,-.075,-(total+.25)/2,datum));
 group.name='Escalera baja: detalle visible en 2014, sin pie medido ni tránsito';
 group.userData=FIGURE;return group;
}
