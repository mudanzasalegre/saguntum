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
