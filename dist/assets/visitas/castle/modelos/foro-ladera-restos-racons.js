import * as T from '../../../vendor/three.module.js';

// Relations visible in the municipal view. These are illustration units,
// without a confirmed camera station, survey, historical room or route.
export const FIGURE=Object.freeze({
 pieces:Object.freeze(['frente','alineacion-izquierda','alineacion-derecha']),
 survey:false,publicAccess:false,hypotheticalCompletion:false
});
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
const stone=['#867764','#9c8d75','#aa9b80','#776f5e','#7c7568','#aba48e','#9d8b72','#b6aa90','#977b61'].map(mat);
const soil=mat('#8d8061'),moss=mat('#716c4e'),terra=mat('#a27b5e'),dark=mat('#646563'),grout=mat('#635b4d');
function prism(w,h,d,x,y,z,m,t,rough=.12){
 const sh=new T.Shape();const c=Math.min(w*.14,d*.29,h*.35,.055),j=rough;
 for(const [a,b] of [[-w/2+c,-d/2], [w/2-c,-d/2], [w/2,-d/2+c], [w/2,d/2-c],[w/2-c,d/2],[-w/2+c,d/2],[-w/2,d/2-c],[-w/2,-d/2+c]].map(([a,b],i)=>[a+(rand(t,21+i)-.5)*c*1.25,b+(rand(t,61+i)-.5)*c*1.05])){
  if(sh.curves.length===0&&sh.currentPoint.x===0&&sh.currentPoint.y===0)sh.moveTo(a,b);else sh.lineTo(a,b);
 }
 sh.closePath();
 const bevel=Math.min(h*.11,d*.10,w*.07,.024);
 const g=new T.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSegments:1,bevelThickness:bevel,bevelSize:bevel,curveSegments:1,steps:1});
 g.rotateX(-Math.PI/2);
 const pos=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i),nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
  uv.setXY(i,(nx>nz&&nx>ny?c:a)*2.9+rand(t,601),(ny>=nx&&ny>=nz?c:b)*2.9+rand(t,631));
  if(b>h*.55)pos.setY(i,b+.029*(rand(t+a*63,c*33)-.5));
 }
 g.computeVertexNormals();
 const m3=new T.Mesh(g,m);m3.rotation.y=(rand(t,3)-.5)*j;m3.position.set(x,y,z);return m3;
}
export function slopeStudy(){
 const all=new T.Group();const group=(key)=>{const g=new T.Group();g.name=key;all.add(g);return g;};
 const front=group(FIGURE.pieces[0]),left=group(FIGURE.pieces[1]),right=group(FIGURE.pieces[2]),background=group('talud-cortado');
 const block=(g,w,h,d,x,y,z,i,color)=>g.add(prism(w,h,d,x,y,z,color??stone[Math.floor(rand(i,34)*stone.length)],i,.16));
 // The back wall is not reconstructed as a complete archaeological phase.
 for(let row=0;row<5;row++){
  let j=0,x=-3.13+(row%2)*.10;
  while(x<3.12){
   const i=row*31+j++,size=.26+.38*rand(i,2),w=Math.min(size,3.21-x);
   const maxHeight=x<-.9?1.55:x<.85?1.77:1.55;
   const h=.25+.11*rand(i,7);
   if(w>.09&&row*.312+h<maxHeight+.025)block(front,w-.029,h,.56+.064*rand(i,11),x+w/2,row*.312-.018,-1.03,i,
   (row<2&&x>.1&&x<1.38)?dark:(row===3&&x<-1.22&&x>-2.25)?terra:undefined);
   x+=w;
  }
 }
 // A dark lower patch and irregular warm material above: visual only.
 front.add(prism(6.11,1.31,.25,-.08,-.04,-1.18,grout,604,.01));
 // Low alignments emerge independently. Neither is extended to close a room.
 for(const [g,x,beg,end,tag] of [[left,-1.42,-.75,1.13,31],[right,1.43,-.61,2.01,62]]){
  for(let p=beg,j=0;p<end;j++){
   const i=tag+j,dd=Math.min(end-p,.22+.38*rand(i,9)),w=.35+.16*rand(i,2);
   if(dd>.08){
    const y=.12+.21*rand(i,6);
    block(g,w,y,dd-.018,x+.09*(rand(i,19)-.5),-.048,p+dd/2,i);
    if((g===right&&j<3)||(g===left&&j===0))block(g,w*.82,.11+.11*rand(i,10),dd*.82,x+.06,y-.035,p+dd/2,i+700);
   }p+=dd;
  }
 }
 block(left,.61,.32,.49,-1.75,-.055,1.64,1270);
 block(left,.72,.24,.46,-1.04,-.055,1.93,1271);
 block(right,.53,.27,.54,1.4,-.062,2.10,1272);
 const plane = new T.PlaneGeometry(7.5,6.1,52,48);plane.rotateX(-Math.PI/2);plane.translate(0,-.074,-.20);
 const P=plane.attributes.position,C=[];
 for(let i=0;i<P.count;i++){
  const x=P.getX(i),z=P.getZ(i),rise=Math.max(0,-z-1.42)*.33;
  const r=rand(i,208),s=.048*Math.cos(x*7.7+z*2.7)+.026*Math.sin(x*5.7-z*6.2),c=.44+s+.141*r;
  P.setY(i,-.071+rise+s*.44);const grass=.24+.50*Math.cos(x*2.1+z*1.51)**2;C.push(c*(1-grass*.17),c*(.92+grass*.05),c*(.67-grass*.16));
 }
 plane.setAttribute('color',new T.Float32BufferAttribute(C,3));plane.computeVertexNormals();
 all.add(new T.Mesh(plane,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
 for(let c=0;c<5;c++){
  const w=1.38,x=-2.77+c*1.38,h=.91+(4-c)*.13;
  background.add(prism(w,h,.57,x,.28,-2.61,dark,510+c,.01));
 }
 for(let row=0;row<4;row++)for(let j=0;j<20;j++){
  const i=row*20+j+400,w=.32+rand(i,11)*.18,x=-3.60+j*.36+(row%2)*.11;
  if((x>1.3&&row>2)||(x>2.65&&row>1)||(row>1&&rand(i,5)<.065))continue;
  const z=-2.11-.18*row+.17*rand(i,17);
  block(background,w,.34+rand(i,27)*.11,.38,x,.21+row*.36,z,i,stone[i%2===0?3:4]);
 }
 // A few spare blocks and vegetation indicate layered surface, not species
 // or mapped planting. Avoid the photographed frontal void.
 for(let i=0;i<64;i++){
  const x=(rand(i,17)-.5)*6.8,z=-2.72+rand(i,23)*5.12;
  if(z>-.52&&Math.abs(x)<.87)continue;
  if(i%4===0)block(background,.12+.18*rand(i,2),.07+.10*rand(i,3),.16+.15*rand(i,5),x,-.06,z,i+800);
  const patch=new T.BufferGeometry(),y=-.047+Math.max(0,-z-1.42)*.33,q=[];
  const h=.025+.075*rand(i,613);
  for(let j=0;j<6;j++){
   const offX=(rand(i,616+j)-.5)*.24,offZ=(rand(i,641+j)-.5)*.22;
   q.push(x+offX-.015,y,z+offZ,x+offX+.016,y,z+offZ,x+offX*1.4,y+h*(.62+rand(i,j)),z+offZ*1.5);
  }
  patch.setAttribute('position',new T.Float32BufferAttribute(q,3));patch.computeVertexNormals();
  const grass=mat(i%2?'#576241':'#6d7652');grass.map=null;grass.bumpMap=null;grass.side=T.DoubleSide;
  all.add(new T.Mesh(patch,grass));
 }
 all.userData=FIGURE;return all;
}
