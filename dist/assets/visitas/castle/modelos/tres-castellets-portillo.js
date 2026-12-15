import * as T from '../../../vendor/three.module.js';

// Normalised reading of the photographed eastern front; the depth is
// an illustration cut, never a metric section through the real wall.
export const PORTILLO=Object.freeze({
 crown:Object.freeze([[-3.0,3.8],[-1.42,3.8],[-1.42,3.34],[1.68,3.21],[1.68,2.88],[3.32,2.84],[3.32,2.28],[5.16,2.24]].map(Object.freeze)),
 sill:.67,jambTop:2.56,archTop:2.74,left:-.49,right:.49,displayDepth:.22,
 survey:false,physicalAccess:false
});

const noise=(a,b,c)=>{const s=Math.sin(184.57*a+78.11*b+144.90*c)*42317.2;return s-Math.floor(s);};
const ground=(x)=>.38-.105*(x+3)/8.16;
function stoneSkin(){
 const can=document.createElement('canvas'),W=1536,H=712;can.width=W;can.height=H;
 const ctx=can.getContext('2d',{alpha:false});
 ctx.fillStyle='#81715e';ctx.fillRect(0,0,W,H);
 const {crown}=PORTILLO;
 const xy=(x,y)=>[(x-crown[0][0])*W/8.16,(4-y)*H/4];
 function stone(row,i,x,y,w,h,top=false){
  const n=noise(i,row,4),m=noise(i,row,3);
  const x0=x+1.6,x1=x+w-1.6,y0=y+1.7,y1=y+h-1.7,mx=x+w*(.35+.24*m);
  ctx.beginPath();
  ctx.moveTo(x0+3*m,y0+h*.09);ctx.lineTo(mx,y0+1.2*n);
  ctx.lineTo(x1-w*.06,y0+h*.08);ctx.lineTo(x1,y0+h*.29);
  ctx.lineTo(x1-w*.047,y1-h*.15);ctx.lineTo(mx,y1-1.4*m);
  ctx.lineTo(x0+w*.065,y1-h*.05);ctx.lineTo(x0,y0+h*.55);ctx.closePath();
  const t=top?166+n*17:136+n*32+4*Math.sin(x*.024+y*.022);
  const g=ctx.createLinearGradient(x0,y0,x1,y1);
  const rgb=v=>'rgb('+v+','+(v-14)+','+(v-30)+')';
  g.addColorStop(0,rgb(Math.round(t+13)));g.addColorStop(.51,rgb(Math.round(t+1)));g.addColorStop(1,rgb(Math.round(t-16)));
  ctx.fillStyle=g;ctx.fill();
 }
 for(let j=0,y=-8;y<H;j++){
  const h=28+37*noise(j,3,7);let i=0,x=-52*noise(j,1,6);
  while(x<W){const scale=1-.30*T.MathUtils.smoothstep(x,W*.50,W*.79),w=(21+91*noise(i,j,7))*scale;
   if(x>W*.57&&noise(i,j,8)>.64){const mid=h*(.36+.18*noise(i,j,3));stone(j,2*i,x,y,w,mid);stone(j+11,2*i+1,x,y+mid,w,h-mid);}
   else stone(j,i,x,y,w,h);
   x+=w;i++;}
  y+=h;
 }
 // The second exterior view separates a coarse continuous cap from the
 // stones below it. The joint is illustrative, not a phase or material date.
 for(let i=0;i<crown.length-1;i++){
  const [a,b]=crown[i],[c,d]=crown[i+1];if(c-a<.02)continue;
  const [x0,y0]=xy(a,b),[x1,y1]=xy(c,d);
  ctx.save();ctx.translate(x0,y0);ctx.rotate(Math.atan2(y1-y0,x1-x0));
  const len=Math.hypot(x1-x0,y1-y0);
  ctx.fillStyle='#bba688';ctx.beginPath();
  ctx.moveTo(0,0);ctx.lineTo(len,0);ctx.lineTo(len,25);
  for(let x=len;x>0;x-=14)ctx.lineTo(x,25+5*noise(x,i,9));
  ctx.lineTo(0,25);ctx.fill();
  for(let n=0;n<len*7;n++){
   const x=len*noise(n,i,15),y=24*noise(n,i,16);
   ctx.fillStyle=n%3?'rgba(75,58,39,.2)':'rgba(248,226,194,.26)';
   ctx.fillRect(x,y,1+2*noise(n,i,17),1);
  }
  ctx.restore();
 }
 // Narrow brick arch band in the close photograph. Solely a face texture:
 // keep the aperture silhouette and the existing graphic cut unchanged.
 const {left,right,jambTop,archTop}=PORTILLO;
 const intrados=x=>archTop-(archTop-jambTop)*(x/right)**2;
 function archPoint(x,out){
  return xy(x+out*.56*x,jambTop+(intrados(x)-jambTop)+out);
 }
 function archBand(x0,x1,inner,outer,color){
  const poly=[archPoint(x0,inner),archPoint(x1,inner),archPoint(x1,outer),archPoint(x0,outer)];
  ctx.fillStyle=color;ctx.beginPath();poly.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();ctx.fill();
 }
 archBand(left,right,-.13,.185,'#8e745b');
 for(let i=0;i<18;i++){
  const x0=left+(right-left)*i/18+.003,x1=left+(right-left)*(i+1)/18-.003;
  const t=Math.round(156+22*noise(i,9,13));
  archBand(x0,x1,-.005,.168+.014*noise(i,10,9),'rgb('+t+','+(t-30)+','+(t-53)+')');
 }
 // Two visible dark recesses below the first lower crown. No depth or
 // function is inferred; the marks do not become holes in the mesh.
 for(const [x,y,w,h] of [[2.66,2.52,.11,.08],[3.07,2.20,.14,.12]]){
  const [px,py]=xy(x,y),[qx,qy]=xy(x+w,y-h);
  ctx.fillStyle='#8c7557';ctx.fillRect(px-2,py-2,qx-px+4,qy-py+4);
  ctx.fillStyle='#554738';ctx.beginPath();ctx.moveTo(px,py+1);ctx.lineTo(qx-1,py);
  ctx.lineTo(qx,qy-2);ctx.lineTo(px+2,qy);ctx.closePath();ctx.fill();
 }
 // Short irregular bands immediately below the aperture, not navigable steps.
 const [x,y]=xy(-.54,.66);
 for(let j=0;j<2;j++)for(let i=0;i<3;i++)stone(j+30,i,x+65*i,y+25*j,65,25);
 for(let i=0;i<53000;i++){
  const v=noise(i,5,4),w=noise(i,7,9),n=noise(i,11,7);
  ctx.fillStyle=n<.5?'rgba(26,18,12,.12)':'rgba(238,220,181,.10)';
  ctx.fillRect(v*W,w*H,1+2*n,1+n);
 }
 const tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
}

export function portilloStudy(){
 const {crown,sill,jambTop,archTop,left,right,displayDepth}=PORTILLO;
 const outline=new T.Shape();outline.moveTo(crown[0][0],ground(crown[0][0]));
 for(const [x,y] of crown)outline.lineTo(x,y);
 outline.lineTo(crown.at(-1)[0],ground(crown.at(-1)[0]));outline.closePath();
 const opening=new T.Path();opening.moveTo(left,sill);opening.lineTo(right,sill);
 opening.lineTo(right,jambTop);opening.quadraticCurveTo(0,jambTop+2*(archTop-jambTop),left,jambTop);
 opening.closePath();outline.holes.push(opening);
 const geo=new T.ExtrudeGeometry(outline,{steps:1,depth:displayDepth,bevelEnabled:false,curveSegments:18});
 const {position,uv}=geo.attributes;
 for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+3)/8.16,position.getY(i)/4);
 const face=new T.MeshStandardMaterial({map:stoneSkin(),roughness:1,color:'#f2dfbf'});
 const cut=new T.MeshStandardMaterial({color:'#82725d',roughness:1});
 const wall=new T.Mesh(geo,[face,cut]);wall.name='Lectura del frente exterior; sección de dibujo no medida';
 wall.userData={physicalAccess:false,survey:false,source:'Ricsol, vista exterior y croquis; Plan Director, figura de González Simancas'};
 return wall;
}

// Ricsol and Toniagusti show exposed rock at image-left, forward of the
// masonry. This is a local contextual fragment, not a surveyed rock cut,
// route, physical width estimate, or continuation of the fortification.
export function portilloRockWing(){
 const right=[-1.32,-1.47,-1.67,-1.61,-1.81,-2.07,-1.96,-2.13,-2.27,-2.17,-2.32];
 const y=[.11,.34,.61,.90,1.21,1.55,1.91,2.26,2.67,3.01,3.46];
 const front=[[.76,.81],[.80,.84],[.75,.99],[.88,.89],[.82,1.06],[.72,.92],[.86,1.02],[.69,.91],[.78,1.05],[.63,.90],[.66,.86]];
 const pos=[],colors=[];
 const shades=['#a08061','#967758','#a78566','#987758','#aa8a6d'].map(c=>new T.Color(c));
 function point(i,j){
  const u=i/9,k=noise(i,j,40)-.5;
  return [-4.18+(right[j]+4.18)*u+k*.14*Math.sin(Math.PI*u),
   y[j]+(.16*(1-u)+.06*Math.sin(u*11+j*.7))*(j?1:.21)+k*.13,
   .29+(front[j][0]+front[j][1]*Math.sin(u*Math.PI))*(1-u*.74)+k*.24];
 }
 function tri(a,b,c,row,col,t){
  pos.push(...a,...b,...c);
  for(const [x,y,z] of [a,b,c]){
   const stratum=Math.sin((y+.40*x)*12.6+.58*Math.sin(x*5.2));
   const stress=.88+.16*noise(x,y,z)+.055*stratum;
   const shade=shades[Math.floor(noise(x,y,70)*shades.length)];
   colors.push(shade.r*stress,shade.g*stress,shade.b*stress);
  }
 }
 for(let j=0;j<y.length-1;j++){
  for(let i=0;i<9;i++){
   const a=point(i,j),b=point(i+1,j),c=point(i+1,j+1),d=point(i,j+1);
   tri(a,b,c,j,i,51);tri(a,c,d,j,i,52);
  }
  // Close the visible receding edge. No depth is asserted beyond the cut.
  for(const [i,n] of [[0,12],[9,16]]){
   const a=point(i,j),b=point(i,j+1),c=[b[0]-.065,b[1],.21],d=[a[0]-.065,a[1],.21];
   tri(a,b,c,j,n,53);tri(a,c,d,j,n,54);
  }
 }
 const top=y.length-1;
 for(let i=0;i<9;i++){
  const a=point(i,top),b=point(i+1,top),c=[b[0],b[1]-.08,.21],d=[a[0],a[1]-.08,.21];
  tri(a,b,c,top,i,55);tri(a,c,d,top,i,56);
 }
 const g=new T.BufferGeometry(),uv=[];
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 // Keep the principal slope irregular without making its triangulation
 // a mosaic. Soften normals on each surface, not across the cut edges.
 const normals=g.attributes.normal,acc=new Map(),keys=[];
 for(let i=0;i<pos.length;i+=3){
  const n=i/3,t=Math.floor(n/3),band=t<220?(t%22<18?'front':t%22<20?'left-cut':'right-return'):'top';
  const [x,y,z]=pos.slice(i,i+3),key=band+':'+x+':'+y+':'+z;
  keys.push(key);uv.push((x+z*.44)/2.1,(y+x*.20)/1.8);
  const a=acc.get(key)||new T.Vector3();a.add(new T.Vector3(normals.getX(n),normals.getY(n),normals.getZ(n)));acc.set(key,a);
 }
 for(const v of acc.values())v.normalize();
 keys.forEach((key,i)=>{
  const v=acc.get(key);
  const n=new T.Vector3(normals.getX(i),normals.getY(i),normals.getZ(i)).lerp(v,.83).normalize();
  normals.setXYZ(i,n.x,n.y,n.z);
 });
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const can=document.createElement('canvas'),N=192;can.width=N;can.height=N;
 const ctx=can.getContext('2d',{alpha:false}),img=ctx.createImageData(N,N);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const group=Math.floor(((y+6*Math.sin(x*.115)+5*Math.sin(x*.038)+N)%N)/24);
  const cut=(y+6*Math.sin(x*.115)+5*Math.sin(x*.038)+N)%24;
  const edge=Math.min(cut,24-cut)<(1.05+noise(x,group,66)*1.5);
  const n=207+31*(noise(x,y,62)-.5)+20*(noise(Math.floor(x/4),Math.floor(y/5),63)-.5)-(edge?22:0);
  img.data[(y*N+x)*4]=n;img.data[(y*N+x)*4+1]=n-3;
  img.data[(y*N+x)*4+2]=n-7;img.data[(y*N+x)*4+3]=255;
 }
 ctx.putImageData(img,0,0);
 const tex=new T.CanvasTexture(can);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.SRGBColorSpace;
 const m=new T.Mesh(g,new T.MeshStandardMaterial({roughness:1,map:tex,bumpMap:tex,bumpScale:.035,vertexColors:true,side:T.DoubleSide}));
 m.name='Afloramiento local junto al portillo; corte interpretativo';
 m.userData={survey:false,physicalAccess:false};
 return m;
}
