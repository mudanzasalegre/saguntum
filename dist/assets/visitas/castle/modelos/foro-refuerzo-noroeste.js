import * as T from '../../../vendor/three.module.js';

const rand=(a,b)=>{const s=Math.sin(a*179.13+b*119.77)*43643.12;return s-Math.floor(s);};
function grain(){
 const n=128,bytes=new Uint8Array(n*n*4);
 const u=(x,y,n)=>{const a=Math.floor(x/n),b=Math.floor(y/n),s=(x%n)/n,t=(y%n)/n;
  const h=(i,j)=>rand(i%(128/n)+113,j%(128/n)+971);
  return (1-t)*(h(a,b)*(1-s)+h(a+1,b)*s)+t*(h(a,b+1)*(1-s)+h(a+1,b+1)*s);};
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const g=rand(i+391,j+717),v=Math.round(223+42*(u(i,j,16)-.5)+28*(u(i,j,4)-.5)+39*(g-.5)),p=4*(j*n+i);
  bytes[p]=v;bytes[p+1]=v-2;bytes[p+2]=v-5;bytes[p+3]=255;
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}
const tex=grain();
const mat=(color)=>new T.MeshStandardMaterial({color,map:tex,bumpMap:tex,bumpScale:.013,roughness:.985,flatShading:true});
function prism(w,h,d,x,y,z,m,t,rough=.12){
 const sh=new T.Shape();const c=Math.min(w*.14,d*.29,h*.35,.055),j=rough;
 for(const [a,b] of [[-w/2+c,-d/2], [w/2-c,-d/2], [w/2,-d/2+c], [w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]].map(([a,b],i)=>[a+(rand(t,21+i)-.5)*c*1.25,b+(rand(t,61+i)-.5)*c*1.05])){
  if(sh.curves.length===0&&sh.currentPoint.x===0&&sh.currentPoint.y===0)sh.moveTo(a,b);else sh.lineTo(a,b);
 }
 sh.closePath();
 const bevel=Math.min(h*.11,d*.10,w*.07,.037);
 const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel,curveSegments:1,steps:1});
 g.rotateX(-Math.PI/2);
 const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
  uv.setXY(i,(nx>nz&&nx>ny?c:a)*2.9+rand(t,601),(ny>=nx&&ny>=nz?c:b)*2.9+rand(t,631));
  if(b>h*.54){
   pos.setY(i,b+.055*(rand(t+a*63,c*33)-.5));
   pos.setX(i,a+.028*(rand(t+a*61,c*11)-.5));
   pos.setZ(i,c+.035*(rand(t+c*131,a*83)-.5));
  }
 }
 g.computeVertexNormals();
 const m3=new T.Mesh(g,m);m3.rotation.y=(rand(t,3)-.5)*j;m3.position.set(x,y,z);return m3;
}

const soil=mat('#766e52'),moss=mat('#6a7358');
const heavy=['#77776f','#8a8b81','#a5a297','#746f65','#9a9a8b','#626760'].map(mat);
const warm=['#ab8c73','#a07f67','#ae9179','#8d725b','#ac8c68'].map(mat);
const smaller=['#8c8473','#928f84','#837a6c','#6e6c63','#a59d89','#7a7a71','#9d8b75'].map(mat);
export const CORNER=Object.freeze({
 angle:90,resaltes:Object.freeze([-3.80,-2.36,-.86,.52]),
 closedBacking:true,dimensionsMeasured:false,physicalAccess:false,lowerPhotoYear:2021
});
const grade=(x,z)=>.16+.19*Math.max(0,x+1)+.065*z;
function block(parent,w,h,d,x,y,z,n,palette=smaller){
 const a=prism(w,h,d,x,y,z,palette[Math.floor(rand(n,34)*palette.length)],n,.12);parent.add(a);return a;
}
export function cornerStudy(){
 const all=new T.Group();
 const layer=(name)=>{const a=new T.Group();a.name=name;all.add(a);return a;};
 const front=layer('paños bajos cerrados'),cap=layer('muro alto apartado del refuerzo'),turn=layer('giro del aterrazamiento'),strong=layer('cuatro resaltes bajos');
 // Backing is continuous and blocks all of the spaces between the resaltes.
 // It is not a row of inferred doorways. Heights describe this model only.
 front.add(prism(6.87,2.4,.32,-1.25,-.035,-1.99,mat('#876b54'),811,.02));
 for(let row=0;row<5;row++){
  let j=0,x=-4.65+(row%2)*.13;
  while(x<2.11){
   const id=row*23+j++,w=Math.min(.59+.55*rand(id,17),2.13-x),y=row*.445;
   if(w>.12)block(front,w-.025,.36+.108*rand(id,24),.4,x+w/2,y,-1.84,id,warm);x+=w;
  }
 }
 for(let i=0;i<4;i++){
  const x=CORNER.resaltes[i],z=-1.38,d=[.58,.44,.54,.43][i],w=[.62,.49,.61,.54][i],base=grade(x,z)-.15;
  const stack=layer('resalte '+(i+1));strong.add(stack);
  for(let j=0,y=base;j<7&&y<2.15;j++){
   const id=71+i*31+j,h=Math.min(.28+.14*rand(id,14),2.26-y);
   const v=block(stack,w*(.83+.28*rand(id,13)),h,d+.08*rand(id,73),x+(rand(id,4)-.5)*.064,y,z,id,heavy);
   if(i===2&&y+h>2.05){
    const p=v.geometry.attributes.position;
    for(let k=0;k<p.count;k++){
     const y=p.getY(k),t=1-.21*Math.max(0,y/h);
     p.setXYZ(k,p.getX(k)*t,y,p.getZ(k)*t);
    }
    v.geometry.computeVertexNormals();v.rotation.y+=.19;
   }
   y+=h*.93;
  }
 }
 // The broad shoulder at the left and the light band above the low shafts
 // are separate from the four projections and the turn in the taller wall.
 for(let i=0;i<8;i++){
  block(strong,.72+.17*rand(i,151),.31+.12*rand(i,93),.82,-4.73,.02+i*.344,-1.24,840+i,heavy);
 }
 for(let i=0;i<9;i++){
  const w=.74+.13*rand(i,78);
  block(cap,w,.29+.078*rand(i,18),.66,-4.46+i*.765,2.27+.024*Math.sin(i),-1.68,260+i,heavy);
 }
 const n=8;
 cap.add(prism(7.05,2.22,.40,-1.18,2.56,-1.95,mat('#716b61'),301,.02));
 for(let row=0;row<n;row++){
  let j=0,x=-4.70+(row%2)*.09;
  while(x<2.48){
   const id=301+row*36+j++,y=2.58+row*.275,w=Math.min(.19+.42*rand(id,22),2.49-x);
   if(w>.08)block(cap,w-.019,.20+.117*rand(id,55),.46+.085*rand(id,58),x+w/2,y+(rand(id,31)-.5)*.045,-1.77,id);
   x+=w;
  }
 }
 // The research plan shows the right-angle change. The return is cropped
 // towards the slope and is deliberately not set in the main terrain.
 turn.add(prism(.49,3.98,3.87,2.34,.83,.03,mat('#706e63'),610,.02));
 for(let row=0;row<10;row++)for(let j=0;j<10;j++){
  const id=440+row*19+j,q=.18+.49*rand(id,17),z=-1.91+j*.40+(row%2)*.082,y=.93+row*.384;
  if((z>1.32&&row===9)||y<grade(2.22,z)-.02)continue;
  block(turn,.48+(j%3===0?.19:.035),.33+.074*rand(id,19),q,2.20-(j%3===0?.13:0),y,z,id,j%3===0?heavy:smaller);
 }
 const field=new T.PlaneGeometry(8.7,6.0,45,38).rotateX(-Math.PI/2);field.translate(-1.25,0,.485);
 const pos=field.attributes.position,arr=[];
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),m=.064*Math.sin(x*2.7+z*2.5)+.045*Math.cos(x*7.9+z*.91);
  pos.setY(i,grade(x,z)+m*.41-.10);
  const patch=.39+.56*Math.sin(x*2.9+z*2.7)**2;
  const c=.34+m+.13*rand(i,901);arr.push(c*(1-.18*patch),c*(.92+.03*patch),c*(.75-.19*patch));
 }
 field.setAttribute('color',new T.Float32BufferAttribute(arr,3));field.computeVertexNormals();
 all.add(new T.Mesh(field,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 for(let i=0;i<32;i++){
  const x=-5.10+rand(i,77)*7.0,z=-.48+rand(i,111)*3.65,y=grade(x,z)-.09;
  if(i<14)block(all,.19+.27*rand(i,3),.06+.13*rand(i,63),.18+.32*rand(i,27),x,y,z,930+i);
  else{
   const q=[],c=new T.BufferGeometry();
   for(let j=0;j<7;j++){
    const dx=(rand(i,51+j)-.5)*.22,dz=(rand(i,87+j)-.5)*.21;
    q.push(x+dx-.018,y,z+dz,x+dx+.017,y,z+dz,x+dx*1.6,y+.047+.058*rand(i,j),z+dz*1.5);
   }
   c.setAttribute('position',new T.Float32BufferAttribute(q,3));c.computeVertexNormals();
   const g=new T.MeshStandardMaterial({color:i%2?'#606b46':'#69754c',roughness:1,side:T.DoubleSide});
   all.add(new T.Mesh(c,g));
  }
 }
 const cut=[];
 const edge=(x,z)=>[x,grade(x,z)-.103,z];
 for(const [x0,z0,x1,z1] of [[-5.6,-2.515,-5.6,3.485],[-5.6,3.485,3.1,3.485],[3.1,3.485,3.1,-2.515],[3.1,-2.515,-5.6,-2.515]]){
  for(let i=0;i<36;i++){
   const a=edge(T.MathUtils.lerp(x0,x1,i/36),T.MathUtils.lerp(z0,z1,i/36)),b=edge(T.MathUtils.lerp(x0,x1,(i+1)/36),T.MathUtils.lerp(z0,z1,(i+1)/36));
   const u=[a[0],-.15,a[2]],v=[b[0],-.15,b[2]];
   cut.push(...a,...u,...v,...a,...v,...b);
  }
 }
 const section=new T.BufferGeometry();section.setAttribute('position',new T.Float32BufferAttribute(cut,3));section.computeVertexNormals();
 all.add(new T.Mesh(section,new T.MeshStandardMaterial({color:'#82765e',roughness:1,side:T.DoubleSide})));
 const boulder=prism(.91,.55,.72,-1.02,grade(-1.02,1.98)-.19,1.98,heavy[2],1002,.19);all.add(boulder);
 all.userData=CORNER;return all;
}
