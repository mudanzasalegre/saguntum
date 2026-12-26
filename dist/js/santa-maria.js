import * as THREE from 'three';
import {addEvangelioChapelEntrance} from './santa-maria-evangelio-floor.js';

// Santa María: an architectural reading of the conserved church. The OSM
// perimeter is registered to the published plans of Cabrera (1987) / Gomis,
// reproduced and discussed by Zaragozá (2000). It is not a measured survey.
// The absent portal sculpture, lost altarpiece and blocked crypt are not rebuilt.
const PI=Math.PI,TAU=PI*2,YAW=1.173;
const LON_SCALE=111320*Math.cos(39.679*PI/180);
const ID=new THREE.Matrix4(),UP=new THREE.Vector3(0,1,0);
const noise=n=>{const x=Math.sin(n*127.13+31.7)*43758.5453;return x-Math.floor(x);};
export const santaMariaPeriods=[
 {id:'medieval',label:'Fábrica medieval identificable',color:'#d6bd8b'},
 {id:'modern',label:'Ampliaciones de los siglos XVI–XVIII',color:'#d4a578'},
 {id:'contemporary',label:'Campanario y conservación contemporánea',color:'#77b8c7'},
 {id:'mixed',label:'Fábrica conservada con transformaciones',color:'#be98d6'},
 {id:'interpretation',label:'Geometría didáctica aproximada',color:'#929ba0'}
];
const PERIOD_COLORS=Object.fromEntries(santaMariaPeriods.map(p=>[p.id,p.color]));
const COMPONENTS={
 'santa-maria-conjunto':[],
 'santa-maria-portada-norte':['portada-norte','muro-norte'],
 'santa-maria-escalinata':['santa-maria-escalinata'],
 'santa-maria-portada-sur':['portada-sur','muro-sur','faroles-mediodia'],
 'santa-maria-portada-principal':['portada-principal','muro-occidental'],
 'santa-maria-naves':['pilares','arcadas','pavimento','bancos'],
 'santa-maria-bovedas':['nervios','bovedas','boveda-abside','revestimiento-bovedas','revestimiento-abside'],
 'santa-maria-capillas':['capillas','pilares-capillas','cupula','linterna-epistola'],
 'santa-maria-abside':['abside','traceria-abside','contrafuertes-abside','faja-sagrari-abside','faja-central-abside'],
 'santa-maria-contrafuertes':['puentes-agua','contrafuertes','gargolas','gargola-cavallers-baja'],
 'santa-maria-campanario':['campanario-base','campanario','campanas','corona-hierro'],
 'santa-maria-reloj':['reloj','campanario'],
 'santa-maria-plaza-mayor':['santa-maria-plaza-mayor'],
 'santa-maria-cavallers':['santa-maria-cavallers'],
 'santa-maria-sagrario':['santa-maria-sagrario'],
 'santa-maria-berenguer':['santa-maria-berenguer']
};
const STOPS=[
 ['santa-maria-conjunto','Santa María en su entorno','conjunto',-1,-3,18,32,[80,62,75]],
 ['santa-maria-portada-norte','La portada gótica del norte','exterior',19.42,.35,5.5,5.6,[8,9,18]],
 ['santa-maria-escalinata','La escalinata y sus inscripciones','entorno',23.2,.35,0.4,9,[27,15,2]],
 ['santa-maria-portada-sur','La portada del sur','exterior',-21.55,.35,5.4,5.4,[-24,9,-1]],
 ['santa-maria-portada-principal','La portada barroca','exterior',-1.1,-27.72,9.3,10,[2,12,-35]],
 ['santa-maria-naves','Tres naves y pilares octogonales','interior',-1.1,-3.4,9,17,[32,34,-32]],
 ['santa-maria-bovedas','Bóvedas y nervios','interior',-1.1,2.6,18,12,[26,28,-24]],
 ['santa-maria-capillas','Capillas entre contrafuertes','interior',16.1,5.7,7.6,8,[24,28,-15]],
 ['santa-maria-abside','El ábside y sus tracerías','exterior',-1.1,17,13.5,12,[-24,18,32]],
 ['santa-maria-contrafuertes','Contrafuertes y puentes de agua','exterior',-12,-3.4,20,12,[-32,20,6]],
 ['santa-maria-campanario','El Campanar de la Vila','campanario',16.46,11.2,28,26,[34,16,35]],
 ['santa-maria-reloj','El reloj público','campanario',19.5,11.2,24,5,[22,5,10]],
 ['santa-maria-plaza-mayor','La Plaça Major','entorno',56.556444,20.794145,-2,21,[21,30,31]],
 ['santa-maria-cavallers','Carrer dels Cavallers','entorno',25.4,-16,-2,13,[25,24,-12]],
 ['santa-maria-sagrario','Sagrario y los restos antiguos','entorno',1.62,23.6,1.5,12,[-12,24,27]],
 ['santa-maria-berenguer','Casa dels Berenguer','entorno',-29.320773,19.929806,6,12,[-27,26,25]]
];
// Pattern envelope in the same authored metric frame as the naves. The
// stone pattern is procedural, never sampled from the 2023 panorama.
// No inferred tiling in closed rooms, steps, sacristies or below the altar.
const naveFloor={texture:[-24,-30,22,25],court:[-16.02,-25.72,13.97,13.79],tile:.61,border:.32,angle:PI/4};
const MATERIALS={
 negroRetablo:{color:'#ffffff',roughness:.36,map:'negroRetablo'},
 huecoDorado:{color:'#ac8a56',roughness:.69,metalness:.12},
 tablaDorada:{color:'#bdab7c',roughness:.72,metalness:.06},
 linoAltar:{color:'#e4dfd4',roughness:.96},
 orlaAltar:{color:'#e4dfd4',roughness:.96,map:'orlaAltar',transparent:true,alphaTest:.47},
 pañoTalla:{color:'#c7b598',roughness:.94},
 calCabecera:{color:'#f0ece1',roughness:.95},
 blauLlanterna:{color:'#40515f',roughness:.48,metalness:.04},
 relleuLlanterna:{color:'#58707c',roughness:.55},
 buitLlanterna:{color:'#847760',roughness:.94},
 sillarNaves:{color:'#dedbd0',roughness:.97,map:'sillarNaves'},
 sillarPlaçaTorre:{color:'#ded7c6',roughness:.96,map:'stone'},
 dovelaNaves:{color:'#8d8980',roughness:.94},
 fileteCabecera:{color:'#b49a65',roughness:.84,metalness:.06},
 sombraClave:{color:'#63513b',roughness:.88},
 rematePortadaEvangelio:{color:'#d5cdb8',roughness:.94},
 hierroFarol:{color:'#393c3b',roughness:.83,metalness:.16},
 vidrioFarol:{color:'#bdc2c0',roughness:.7},
 vidrioInterior:{color:'#ece0c7',roughness:.48,map:'vidrioInterior'},
 panoMediodia:{color:'#a08f7e',roughness:.95},juntaMediodia:{color:'#b4aa99',roughness:.95},
 vidrioPilar:{color:'#d8d1c4',roughness:.86,transparent:true,opacity:.93},
 vidrioNorteBajo:{color:'#dce1df',roughness:.86,transparent:true,opacity:.93},
 stone:{color:'#bdb4a0',roughness:.96,map:'stone'},trim:{color:'#d5cdb8',roughness:.9},
 brick:{color:'#b47461',roughness:.97,map:'brick'},tiles:{color:'#b78d63',roughness:.95,map:'tiles'},
 losetaCapillaClara:{color:'#dbd4c3',roughness:.80},losetaCapillaOscura:{color:'#504c44',roughness:.84},
 cartouche:{color:'#ad9783',roughness:.97},plaster:{color:'#dfdcd0',roughness:.97},dameroNaves:{color:'#fffdf8',roughness:.76,map:'dameroNaves'},paving:{color:'#bcb8ab',roughness:.98,map:'floor'},
 trujaRoja:{color:'#844336',roughness:.84},trujaHierro:{color:'#4e4b45',roughness:.7,metalness:.27},broncePlaça:{color:'#77745e',roughness:.77,metalness:.45},bronceCrist:{color:'#8c7b62',roughness:.74,metalness:.48},wood:{color:'#73523e',roughness:.9},metal:{color:'#4c4a42',roughness:.63,metalness:.5},
 portaWestField:{color:'#a0935e',roughness:.80,metalness:.40},portaWestScroll:{color:'#b8a469',roughness:.73,metalness:.43},portaWestStud:{color:'#665d46',roughness:.77,metalness:.43},
 bronze:{color:'#928268',roughness:.72,metalness:.55},esferaReloj:{color:'#dde1dc',roughness:.82},marcasReloj:{color:'#786843',roughness:.83},brass:{color:'#b1a16b',roughness:.70,metalness:.46},gold:{color:'#b59b62',roughness:.76,metalness:.20},blue:{color:'#527785',roughness:.5},
 glass:{color:'#c4ae79',roughness:.4,transparent:true,opacity:.47},dark:{color:'#5a5851',roughness:.97}
};
function texture(type){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
 if(type==='brassMediodia'){
  // Original quiet relief cue for the bottom two fields only. Leave the
  // upper, already modelled relief and its colour exactly as before.
  const W=256,H=384;c.width=W;c.height=H;
  ctx.fillStyle='#fff';ctx.fillRect(0,0,W,H);
  for(const mid of[.25,.75]){
   const x0=W*(mid-.203),x1=W*(mid+.203),y0=H*(1-.458),y1=H*(1-.053);
   ctx.save();ctx.beginPath();ctx.rect(x0,y0,x1-x0,y1-y0);ctx.clip();
   ctx.fillStyle='#faf9f5';ctx.fillRect(x0,y0,x1-x0,y1-y0);
   const pitch=.0370*W,rs=.0134*H;
   for(let j=0,yy=y0-rs;yy<y1+rs;yy+=rs,j++)for(let xx=x0-pitch+(j%2)*pitch*.5;xx<x1+pitch;xx+=pitch){
    const r=pitch*.52,h=rs*.84;
    ctx.beginPath();ctx.moveTo(xx-r,yy+h*.53);ctx.quadraticCurveTo(xx,yy-h*.77,xx+r,yy+h*.53);
    ctx.lineWidth=.85;ctx.strokeStyle='rgba(99,80,48,.23)';ctx.stroke();
    ctx.beginPath();ctx.moveTo(xx-r*.92,yy+h*.63);ctx.quadraticCurveTo(xx,yy-h*.53,xx+r*.92,yy+h*.63);
    ctx.lineWidth=.53;ctx.strokeStyle='rgba(255,255,255,.82)';ctx.stroke();
   }
   ctx.restore();
  }
  const map=new THREE.CanvasTexture(c);map.name='Santa María · escata baixa del portal de migdia';
  // This map is also sampled at constant neutral UVs by the raised brass.
  // Some anisotropic samplers return black there; retain the trilinear mips.
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=1;return map;
 }
 if(type==='orlaAltar'){
  const W=256,H=128;c.width=W;c.height=H;
  ctx.fillStyle='#efe9df';ctx.fillRect(0,0,W,17);ctx.strokeStyle='#e2dbce';
  ctx.lineWidth=2;
  for(let i=0;i<16;i++){
   const x=i*16;
   for(let j=0;j<4;j++){
    const y=15+j*19,dx=j%2?7:0;
    ctx.beginPath();ctx.moveTo(x+dx,y);ctx.lineTo(x+dx+8,y+12);ctx.lineTo(x+dx+16,y);ctx.stroke();
   }
   if(i%2===0){ctx.beginPath();ctx.arc(x+16,69,15,0,Math.PI);ctx.stroke();}
  }
  ctx.fillStyle='#eee8de';for(let i=0;i<48;i++){const x=i*W/48;ctx.fillRect(x,16,2,63+(i%3)*3);}
  const t=new THREE.CanvasTexture(c);t.name='Santa María · vorada de lli del frontal';
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 if(type==='negroRetablo'){
  // Original grey-white veining, no corresponding photographs are sampled.
  const N=512;c.width=c.height=N;ctx.fillStyle='#35383b';ctx.fillRect(0,0,N,N);
  for(let n=0;n<15000;n++){const q=n*11+23;ctx.fillStyle=n%2?'rgba(152,155,158,.084)':'rgba(24,22,25,.15)';ctx.fillRect(noise(q)*N,noise(q+62)*N,.5+noise(q+11)*2.1,.55+noise(q+56)*1.4);}
  for(let i=0;i<18;i++){
   const k=i*211+91,m=.32+noise(k+8)*.70,sign=i%4===0?-1:1,ph=noise(k)*8,y0=-185+noise(k+7)*880,A=4+noise(k+5)*27;
   ctx.beginPath();
   for(let j=0;j<=110;j++){
    const u=j*N/110,v=y0+m*u*sign+A*Math.sin(j*.14+ph)+.37*A*Math.cos(j*.38+ph*.49);
    if(j)ctx.lineTo(u,v);else ctx.moveTo(u,v);
   }
   ctx.lineWidth=.6+noise(k+18)*3.1;ctx.strokeStyle=i%4?'rgba(207,200,189,.33)':'rgba(142,145,145,.32)';ctx.stroke();
  }
  const t=new THREE.CanvasTexture(c);t.name='Santa María · màrmol negre vetejat de la capçalera';
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 if(type==='vidrioInterior'){
  // Translucent alabaster sheets installed during twentieth-century work.
  // Continuous mineral streaks, not stained-glass figures or copied pixels.
  const W=384,H=1536,top=H*.21,C=2,R=10,dx=W/C,dy=(H-top)/R;
  c.width=W;c.height=H;
  ctx.fillStyle='#504c45';ctx.fillRect(0,0,W,H);
  const chalk=['#d9cdb5','#ede1c5','#d6cabc','#dcc7a8','#bdbaad','#ddceba','#ebd9b2','#c6bdad','#c6ad90','#d4c7b1','#e1d7bc'];
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){
   const k=i*683+j*471+18,x=i*dx,y=top+j*dy;
   ctx.save();ctx.beginPath();ctx.rect(x+2.6,y+1.35,dx-5.2,dy-2.7);ctx.clip();
   ctx.fillStyle=chalk[Math.floor(noise(k)*chalk.length)];ctx.fillRect(x,y,dx,dy);
   const sign=noise(k+2)<.18?-1:1,co=.48+noise(k+19)*.58;
   for(let jj=0;jj<20;jj++){
    const seed=k+jj*67,y0=y-105+noise(seed+3)*(dy+218),wave=6+noise(seed+23)*17,kink=noise(seed+41)*27.;
    ctx.beginPath();
    for(let n=0;n<=38;n++){
     const px=x+n*dx/38,py=y0+sign*co*n*dx/38+wave*Math.sin(n*.18+seed)+kink*Math.sin(n*.055+seed*.03)+3.6*Math.cos(n*.62+seed);
     if(n)ctx.lineTo(px,py);else ctx.moveTo(px,py);
    }
    const l=noise(seed+7);
    ctx.strokeStyle=jj%4?'rgba(246,232,194,.21)':'rgba(104,96,79,.20)';
    ctx.lineWidth=2+l*(jj%4?17:10);ctx.stroke();
    if(jj%3===0){ctx.strokeStyle='rgba(137,113,87,.16)';ctx.lineWidth=.85+2.4*l;ctx.stroke();}
   }
   for(let n=0;n<1150;n++){
    const h=k+n*19;ctx.fillStyle=n%2?'rgba(253,245,219,.15)':'rgba(103,91,67,.12)';
    ctx.fillRect(x+dx*noise(h),y+dy*noise(h+101),.52+noise(h+12)*1.57,.62+noise(h+16)*2.1);
   }
   ctx.restore();
  }
  // Rough glow behind the tracery crown; the model retains the carved
  // geometrical frame. Never recreate the lost multicoloured medieval glass.
  for(let j=0;j<20;j++){
   const k=j*67+23,x=W*(.20+noise(k+10)*.60),y=top*(.24+noise(k+11)*.72),r=8+noise(k+3)*17;
   const glow=ctx.createRadialGradient(x,y,2,x,y,r);glow.addColorStop(0,'rgba(239,221,176,.65)');glow.addColorStop(.55,'rgba(197,171,122,.39)');glow.addColorStop(1,'rgba(154,137,110,0)');
   ctx.fillStyle=glow;ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  ctx.fillStyle='#777364';ctx.fillRect(W/2-2.0,top*.57,4.0,H);
  const t=new THREE.CanvasTexture(c);t.name='Santa María · alabastro veteado, cara de nave';
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
 }
 if(type==='sillarNaves'){
  // Hand-generated neutral limestone ashlar. The dated photos provide the
  // scale and contrast of the joints, never pixels sampled into the texture.
  const N=512,R=12,C=5;c.width=c.height=N;
  const h=N/R,w=N/C,rowH=i=>i*h+(noise(((i%R+R)%R)*139+332)-.5)*13;
  ctx.fillStyle='#827e74';ctx.fillRect(0,0,N,N);
  for(let row=-1;row<=R;row++)for(let col=-1;col<=C;col++){
   const k=(row%R+R)%R,id=k*113+((col%C+C)%C)*997+45;
   const next=k*113+(((col+1)%C+C)%C)*997+45;
   const x=(col+(k%2)*.49)*w+(noise(id+3)-.5)*26;
   const xx=(col+1+(k%2)*.49)*w+(noise(next+3)-.5)*26;
   const y=rowH(row),yy=rowH(row+1);
   const p=1.5+noise(id+2)*2.1,ry=(noise(id+4)-.5)*1.8,z=.75+noise(id+5)*.8;
   const l=156+Math.floor(noise(id+31)*26),r=l+2+Math.floor(noise(id+78)*3),g=l,b=l-4-Math.floor(noise(id+49)*4);
   ctx.beginPath();ctx.moveTo(x+p+2,y+z+ry);ctx.lineTo(xx-p-3,y+1.6+ry);
   ctx.quadraticCurveTo(xx-1.6,y+z,xx-p, y+5.3);
   ctx.lineTo(xx-p-.2,yy-5.0);ctx.quadraticCurveTo(xx-p-2.6,yy-z,xx-p-6.0,yy-1.4);
   ctx.lineTo(x+p+4.0,yy-z);ctx.quadraticCurveTo(x+p,yy-z,x+p,yy-5.2);
   ctx.lineTo(x+z,y+4.8);ctx.closePath();
   ctx.fillStyle=`rgb(${r},${g},${b})`;ctx.fill();
   ctx.strokeStyle='rgba(61,56,48,.21)';ctx.lineWidth=1.1;ctx.stroke();
   ctx.save();ctx.clip();
   for(let j=0;j<20;j++){
    const seed=id*13+j*971,f=noise(seed+50);
    ctx.fillStyle=j%3?'rgba(246,239,221,.035)':'rgba(57,49,39,.047)';
    ctx.beginPath();ctx.ellipse(x+noise(seed+1)*(xx-x),y+noise(seed+3)*(yy-y),
     2.3+f*10,.9+noise(seed+32)*4,noise(seed+43)*1.2-.60,0,TAU);ctx.fill();
   }
   ctx.fillStyle='rgba(236,226,207,.14)';ctx.fillRect(x+5,y+3,Math.max(1,xx-x-10),1.3);
   ctx.restore();
  }
  for(let i=0;i<19800;i++){
   const n=i*17+29;
   ctx.fillStyle=i%3?'rgba(48,47,45,.083)':'rgba(242,236,226,.122)';
   ctx.fillRect(noise(n)*N,noise(n+16)*N,.39+noise(n+29)*2.1,.42+noise(n+50)*1.8);
  }
  const t=new THREE.CanvasTexture(c);t.name='Santa María · carreus grisos de les naus';
  t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 if(type==='dameroNaves'){
  const [x0,z0,x1,z1]=naveFloor.texture,[lx,lz,rx,rz]=naveFloor.court;
  // About 20 texels/metre; mipmaps keep the dark/cream repeat legible
  // without aliasing in the high cutaway view.
  const W=1024,H=1024;c.width=W;c.height=H;
  const X=x=>(x-x0)/(x1-x0)*W,Z=z=>(z-z0)/(z1-z0)*H;
  const b=naveFloor.border,t=naveFloor.tile;
  ctx.fillStyle='#b8b4a8';ctx.fillRect(0,0,W,H);
  ctx.fillStyle='#4b4a46';ctx.fillRect(X(lx),Z(lz),X(rx)-X(lx),Z(rz)-Z(lz));
  ctx.save();ctx.beginPath();ctx.rect(X(lx+b),Z(lz+b),X(rx-b)-X(lx+b),Z(rz-b)-Z(lz+b));ctx.clip();
  const beige=[[197,194,182],[187,184,174],[203,199,186],[192,189,175]];
  const gray=[[71,70,70],[80,79,77],[76,77,76],[67,66,67]];
  const sin=Math.sin(naveFloor.angle),cos=Math.cos(naveFloor.angle);
  const rotate=(u,v)=>[cos*u-sin*v,sin*u+cos*v];
  // Grid defined in metres, then projected into the existing floor UVs.
  for(let i=-54;i<=54;i++)for(let j=-54;j<=54;j++){
   const k=i*914+j*2113+9197,[a,z]=rotate(i*t,j*t);
   if(a<lx-1||a>rx+1||z<lz-1||z>rz+1)continue;
   const tint=((i+j)&1?gray:beige)[Math.floor(noise(k)*4)];
   const pad=.004,l=t*.5-pad,points=[[-l,-l],[l,-l],[l,l],[-l,l]];
   ctx.beginPath();for(const [m,[u,v]] of points.entries()){
    const [x0,z0]=rotate(u,v);m?ctx.lineTo(X(a+x0),Z(z+z0)):ctx.moveTo(X(a+x0),Z(z+z0));
   }
   ctx.closePath();ctx.fillStyle='rgb('+tint.join(',')+')';ctx.fill();
   for(let f=0;f<10;f++){
    const [x0,z0]=rotate((noise(k+12*f+5)-.5)*t*.96,(noise(k+31*f+9)-.5)*t*.96);
    ctx.fillStyle=f%2?'rgba(26,24,24,.10)':'rgba(242,236,223,.12)';
    ctx.fillRect(X(a+x0),Z(z+z0),.7+noise(k+f)*2.1,.55+noise(k+f+209)*1.3);
   }
  }
  ctx.restore();
  const tmap=new THREE.CanvasTexture(c);tmap.name='Santa María · suelo: damero en diagonal';tmap.colorSpace=THREE.SRGBColorSpace;tmap.anisotropy=4;return tmap;
 }
 if(type==='floor'){
  ctx.fillStyle='#c4c2b9';ctx.fillRect(0,0,256,256);
  for(let row=0;row<4;row++)for(let col=0;col<4;col++){const value=192+Math.floor(noise(row*7+col)*9);ctx.fillStyle=`rgb(${value},${value},${value-5})`;ctx.fillRect(col*64+1,row*64+1,62,62);}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 ctx.fillStyle=type==='brick'?'#947066':type==='tiles'?'#9d7a59':'#a9a392';ctx.fillRect(0,0,256,256);
 const rows=type==='tiles'?19:type==='brick'?23:15,cols=type==='brick'?10:type==='tiles'?14:6;
 for(let r=0;r<rows;r++)for(let col=-1;col<=cols;col++){
  const n=noise(r*39+col+99),w=256/cols,h=256/rows,x=col*w+(r%2?w/2:0),y=r*h;
  ctx.fillStyle=type==='brick'?`hsl(${12+n*6},${20+n*15}%,${41+n*17}%)`:type==='tiles'?`hsl(${22+n*9},${27+n*17}%,${40+n*16}%)`:`hsl(${37+n*8},${9+n*8}%,${53+n*15}%)`;
  ctx.fillRect(x+.6,y+.6,w-1.2,h-1.1);ctx.fillStyle='rgba(255,245,220,.13)';ctx.fillRect(x+1,y+1,w-2,.7);
 }
 for(let i=0;i<2200;i++){ctx.fillStyle=i%2?'rgba(40,38,31,.08)':'rgba(245,235,210,.09)';ctx.fillRect(noise(i+71)*256,noise(i+14)*256,1.3,.8);}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
class Batch{
 constructor(){this.parts=new Map();this.boxGeo=new THREE.BoxGeometry(1,1,1).toNonIndexed();}
 key(component,period='mixed',kind='stone'){return component+'|'+period+'|'+kind;}
 geom(key,geo,m=ID,tint=1){
  const g=geo.index?geo.toNonIndexed():geo;if(!g.attributes.normal)g.computeVertexNormals();
  let out=this.parts.get(key);if(!out){out={p:[],n:[],u:[],c:[]};this.parts.set(key,out);}
  const p=g.attributes.position,n=g.attributes.normal,v=new THREE.Vector3(),nv=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(m);
  const wrappedColumn=key.startsWith('pilares|')&&key.endsWith('|sillarNaves')&&geo.type==='CylinderGeometry'?g.attributes.uv:null;
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m);nv.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();out.p.push(v.x,v.y,v.z);out.n.push(nv.x,nv.y,nv.z);
   const ax=Math.abs(nv.x),ay=Math.abs(nv.y),az=Math.abs(nv.z),scale=key.endsWith('|brick')?2.8:3.4;
   const sideUV=wrappedColumn&&ay<.2?wrappedColumn.getX(i)*2:undefined;
   if(key.endsWith('|dameroNaves')){
    const [lx,lz,rx,rz]=naveFloor.texture;
    // Reuse a complete coloured portion of the nave tile map for the
    // presbytery top. Whole diagonal repeats preserve the grid's phase.
    const z=key.startsWith('presbiterio|')?v.z-6*naveFloor.tile*Math.SQRT2:v.z;
    out.u.push((v.x-lx)/(rx-lx),1-(z-lz)/(rz-lz));
   }else out.u.push(sideUV??(ay>ax&&ay>az?v.x:ax>az?v.z:v.x)/scale,(ay>ax&&ay>az?v.z:v.y)/scale);
   out.c.push(tint,tint,tint);
  }
  if(g!==geo)g.dispose();
 }
 box(k,x,y,z,w,h,d,yaw=0,tint=1){if(w<=0||h<=0||d<=0)return;this.geom(k,this.boxGeo,new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(UP,yaw),new THREE.Vector3(w,h,d)),tint);}
 raw(k,p,tint=1){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();this.geom(k,g,ID,tint);g.dispose();}
 cylinder(k,x,y,z,rTop,rBottom,h,n=12,tint=1){const g=new THREE.CylinderGeometry(rTop,rBottom,h,n);this.geom(k,g,new THREE.Matrix4().makeTranslation(x,y,z),tint);g.dispose();}
 beam(k,a,b,r=.07,tint=1,n=7){const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),v=vb.clone().sub(va),h=v.length();if(h<1e-5)return;const g=new THREE.CylinderGeometry(r,r,h,n),m=new THREE.Matrix4().compose(va.add(vb).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(UP,v.normalize()),new THREE.Vector3(1,1,1));this.geom(k,g,m,tint);g.dispose();}
 finish(group){
  const textures={stone:texture('stone'),brick:texture('brick'),tiles:texture('tiles'),floor:texture('floor'),dameroNaves:texture('dameroNaves'),vidrioInterior:texture('vidrioInterior'),negroRetablo:texture('negroRetablo'),orlaAltar:texture('orlaAltar'),sillarNaves:texture('sillarNaves'),...(this.parts.get('portada-sur|mixed|brass')?.lowerShellFaceUV?{brassMediodia:texture('brassMediodia')}:{})},materials=[],geometries=[];
  for(const[key,arr]of this.parts){
   const[component,period,kind]=key.split('|'),paleGlass=kind==='glass'&&['traceria-abside','cabecera-lateral'].includes(component),innerGlass=kind==='vidrioInterior';
   // The exterior remains diffuse and pale. The room-facing cap uses its
   // own stained-glass material and cannot be seen from outside.
   const def=paleGlass?{color:'#d9e3de',roughness:.52,transparent:true,opacity:.83}:MATERIALS[kind],
    m=new THREE.MeshStandardMaterial({color:def.color,roughness:def.roughness,metalness:def.metalness||0,map:arr.lowerShellFaceUV?textures.brassMediodia:def.map?textures[def.map]:null,transparent:!!def.transparent,opacity:def.opacity??1,alphaTest:def.alphaTest??0,vertexColors:true,side:paleGlass||innerGlass?THREE.FrontSide:THREE.DoubleSide,
     ...(paleGlass?{emissive:'#adc6bf',emissiveIntensity:.15}:innerGlass?{emissive:'#f3d9b1',emissiveIntensity:.52,emissiveMap:textures.vidrioInterior}:{})});
   // In this formerly untextured batch, find a neutral sample for the
   // jamb, ornaments and reverse. Only the recorded face uses door UVs.
   const uv=arr.lowerShellFaceUV?new Float32Array(arr.u.length).fill(.75):arr.u;
   if(arr.lowerShellFaceUV)for(const[i,u,v]of arr.lowerShellFaceUV){uv[i]=u;uv[i+1]=v;}
   const g=new THREE.BufferGeometry();for(const[name,a,size]of[['position',arr.p,3],['normal',arr.n,3],['uv',uv,2],['color',arr.c,3]])g.setAttribute(name,new THREE.Float32BufferAttribute(a,size));g.computeBoundingBox();g.computeBoundingSphere();
   const mesh=new THREE.Mesh(g,m);mesh.name='Santa María · '+component+' · '+kind;mesh.castShadow=component!=='marca-sagrari-abside'&&!(component==='campanario-base'&&kind==='vidrioNorteBajo')&&kind!=='glass'&&kind!=='vidrioPilar'&&kind!=='orlaAltar'&&kind!=='panoMediodia'&&kind!=='juntaMediodia'&&!innerGlass;mesh.receiveShadow=!innerGlass;
   mesh.userData={santaMariaFabric:true,component,period,materialKind:kind,baseColor:m.color.clone(),baseMap:m.map,baseEmissiveMap:m.emissiveMap,sourceKeys:['sm-cabrera-1987','sm-zaragoza-2000','sm-turismo'],dimensionStatus:'Approximate visual / plan registration; not a measured elevation'};
   group.add(mesh);materials.push(m);geometries.push(g);
  }
  this.boxGeo.dispose();return{materials,textures:Object.values(textures),geometries};
 }
}
function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d);}
function path(points,Class=THREE.Shape){const s=new Class();s.moveTo(...points[0]);for(const p of points.slice(1))s.lineTo(...p);s.closePath();return s;}
function shapeMesh(b,k,s,x,y,z,depth=.7,yaw=0,tint=1,openFloorY=null,frontStone=null){
 let g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:18,steps:1});g.translate(0,0,-depth/2);
 // Door reveals meet an independently owned floor/threshold. Their extruded
 // bottom caps otherwise coincide with that walkable surface and self-occlude.
 if(openFloorY!==null){
  const keep=[],p=g.attributes.position;for(let i=0;i<p.count;i+=3)if(![0,1,2].every(j=>Math.abs(p.getY(i+j)-openFloorY)<1e-5))keep.push(i,i+1,i+2);
  const trimmed=new THREE.BufferGeometry();for(const[name,a]of Object.entries(g.attributes)){const out=[];for(const i of keep)for(let j=0;j<a.itemSize;j++)out.push(a.array[i*a.itemSize+j]);trimmed.setAttribute(name,new THREE.Float32BufferAttribute(out,a.itemSize));}g.dispose();g=trimmed;
 }
 const m=new THREE.Matrix4().makeRotationY(yaw);m.setPosition(x,y,z);
 const [part,period,kind]=k.split('|');
 const split=(part==='arcadas'||part==='capillas')&&kind==='sillarNaves'&&Math.abs(Math.cos(yaw))<.00001
  ? (part==='arcadas'?22.53:16.05)-y : null;
 if(split!==null){
  // The outside face of the interior arcade continues above the aisle
  // roof as a clerestory. Restore its exterior masonry exactly there.
  const inside=[],outside=[],p=g.attributes.position,n=g.attributes.normal;
  const clip=(poly,h,up)=>{
   const q=[];const keep=val=>up?val>=h:val<=h;
   for(let j=0;j<poly.length;j++){
    const a=poly[(j+poly.length-1)%poly.length],e=poly[j],aIn=keep(a[1]),eIn=keep(e[1]);
    if(aIn!==eIn){const t=(h-a[1])/(e[1]-a[1]);q.push([a[0]+(e[0]-a[0])*t,h,a[2]+(e[2]-a[2])*t]);}
    if(eIn)q.push(e);
   }
   return q;
  };
  const emit=(out,poly)=>{
   for(let j=1;j+1<poly.length;j++){
    const A=new THREE.Vector3(...poly[0]),B=new THREE.Vector3(...poly[j]),C=new THREE.Vector3(...poly[j+1]);
    if(B.clone().sub(A).cross(C.clone().sub(A)).lengthSq()>1e-14)out.push(...poly[0],...poly[j],...poly[j+1]);
   }
  };
  for(let i=0;i<p.count;i+=3){
   const pts=Array.from({length:3},(_,j)=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]);
   const front=n.getZ(i)*Math.sign(x)*Math.sign(Math.sin(yaw))>.99;
   if(front&&pts.some(p=>p[1]>split)){
    emit(outside,clip(pts,split,true));emit(inside,clip(pts,split,false));
   }else if(n.getY(i)>.99&&pts[0][1]>split){
    emit(outside,pts);
   }else emit(inside,pts);
  }
  for(const [positions,key]of[[inside,k],[outside,b.key(part+'-cara-exterior',period,'stone')]]){
   if(!positions.length)continue;
   const tmp=new THREE.BufferGeometry();tmp.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
   tmp.computeVertexNormals();b.geom(key,tmp,m,tint);tmp.dispose();
  }
 }else if(frontStone){
  // Repartition just the exterior cap of a tower wall. The two stone
  // bands are part of the face, not added planes or full-depth pilasters.
  const {start,clearHalf}=frontStone,brick=[],ashlar=[],p=g.attributes.position,n=g.attributes.normal;
  const cut=(poly,axis,val,hi)=>{
   const keep=q=>hi?q[axis]>=val:q[axis]<=val,out=[];
   for(let j=0;j<poly.length;j++){
    const a=poly[(j+poly.length-1)%poly.length],e=poly[j],A=keep(a),E=keep(e);
    if(A!==E){const t=(val-a[axis])/(e[axis]-a[axis]);out.push(a.map((v,i)=>v+(e[i]-v)*t));}
    if(E)out.push(e);
   }
   return out;
  };
  const emit=(out,poly)=>{
   for(let j=1;j+1<poly.length;j++){
    const a=poly[0],c=poly[j],d=poly[j+1];
    if(Math.abs((c[0]-a[0])*(d[1]-a[1])-(c[1]-a[1])*(d[0]-a[0]))>1e-10)out.push(...a,...c,...d);
   }
  };
  for(let i=0;i<p.count;i+=3){
   const pts=Array.from({length:3},(_,j)=>[p.getX(i+j),p.getY(i+j),p.getZ(i+j)]);
   if(n.getZ(i)<.999){brick.push(...pts.flat());continue;}
   const top=cut(pts,1,start,true);
   emit(brick,cut(pts,1,start,false));
   emit(brick,cut(cut(top,0,-clearHalf,true),0,clearHalf,false));
   emit(ashlar,cut(top,0,-clearHalf,false));emit(ashlar,cut(top,0,clearHalf,true));
  }
  for(const [vertices,key]of[[brick,k],[ashlar,b.key(part,period,'sillarPlaçaTorre')]]){
   if(!vertices.length)continue;
   const tmp=new THREE.BufferGeometry();tmp.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
   tmp.computeVertexNormals();b.geom(key,tmp,m,tint);tmp.dispose();
  }
 }else{
  b.geom(k,g,m,tint);
  if(part==='portada-sur'&&period==='medieval'&&kind==='stone')mediodiaFrontFinish(b,g,m,tint);
 }
 g.dispose();
}
// The southern porch's partly smooth infill is a surface finish, not a
// substitute for the masonry or an opening (Joanbanjo 2011; photo 246, 2024).
function mediodiaFrontFinish(b,g,m,tint){
 const pos=g.attributes.position,n=g.attributes.normal,panel=[],joint=[];
 const cutoff=(p,y,above)=>{
  const keep=a=>above?a[1]>=y:a[1]<=y,q=[];
  for(let i=0;i<p.length;i++){
   const a=p[(i+p.length-1)%p.length],d=p[i],one=keep(a),two=keep(d);
   if(one!==two){const w=(y-a[1])/(d[1]-a[1]);q.push([a[0]+w*(d[0]-a[0]),y,a[2]]);}
   if(two)q.push(d);
  }
  return q;
 };
 const [head,band,top]=[Math.fround(4.65),5.86,5.97];
 const add=(out,poly)=>{
  for(let i=1;i+1<poly.length;i++){
   const [a,d,e]=[poly[0],poly[i],poly[i+1]];
   if(Math.abs((d[0]-a[0])*(e[1]-a[1])-(d[1]-a[1])*(e[0]-a[0]))<1e-6)continue;
   for(const point of[a,d,e])out.push(point[0],point[1],point[2]+.012);
  }
 };
 for(let i=0;i<pos.count;i+=3)if(n.getZ(i)>.99){
  const tri=Array.from({length:3},(_,j)=>[pos.getX(i+j),pos.getY(i+j),pos.getZ(i+j)]);
  add(panel,cutoff(cutoff(tri,head,true),band,false));
  add(joint,cutoff(cutoff(tri,band,true),top,false));
 }
 for(const [a,kind]of[[panel,'panoMediodia'],[joint,'juntaMediodia']]){
  const mesh=new THREE.BufferGeometry();mesh.setAttribute('position',new THREE.Float32BufferAttribute(a,3));mesh.computeVertexNormals();
  b.geom(b.key('portada-sur','medieval',kind),mesh,m,tint);mesh.dispose();
 }
}
function arch(w,h,pointed=true){
 const r=w/2,spring=pointed?h-w*.78:h-r,p=[[-r,0],[-r,spring]];
 if(pointed){for(let i=1;i<=18;i++){const a=PI-i*PI/54;p.push([r+2*r*Math.cos(a),spring+(h-spring)*Math.sin(a)/(Math.sqrt(3)/2)]);}for(let i=1;i<=18;i++){const a=PI/3-i*PI/54;p.push([-r+2*r*Math.cos(a),spring+(h-spring)*Math.sin(a)/(Math.sqrt(3)/2)]);}}
 else for(let i=1;i<=36;i++){const a=PI-i*PI/36;p.push([r*Math.cos(a),spring+r*Math.sin(a)]);}
 p.push([r,0]);return p;
}
const rect=(w,h)=>[[-w/2,0],[w/2,0],[w/2,h],[-w/2,h]];
function wall(b,k,{x,y=0,z,w,h,d=.85,yaw=0,holes=[],frontStone=null}){
 const s=path(rect(w,h));for(const a of holes){const points=(a.rect?rect(a.w,a.h):arch(a.w,a.h,a.pointed!==false)).map(([u,v])=>[u+(a.u||0),v+(a.y||0)]);s.holes.push(path(points.reverse(),THREE.Path));}shapeMesh(b,k,s,x,y,z,d,yaw,1,holes.find(a=>a.walkThrough)?.y??null,frontStone);
}
function ring(b,k,{x,y,z,w,h,t=.22,d=.18,yaw=0,pointed=true,openBase=false,rebate=0}){
 const outer=arch(w+t*2,h+t,pointed).map(([u,v])=>[u,v-t*.3]),inner=arch(w-2*rebate,h-rebate,pointed).reverse();
 // A doorway archivolt is a U-shaped surround, not a closed frame across the
 // walking surface. The old bottom strip coincided with the stair landing and
 // produced a black self-occluding line even though downward rays hit stone.
 const s=openBase?path([...outer,...inner]):path(outer);if(!openBase)s.holes.push(path(inner,THREE.Path));shapeMesh(b,k,s,x,y,z,d,yaw);
}
function onFace(x,z,yaw,u,v=0){return[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];}
function star(b,k,x,y,z,r,points=5,yaw=0){
 const coords=[];for(let i=0;i<points;i++){const a=TAU*i/points;coords.push([Math.sin(a)*r,Math.cos(a)*r]);}
 const step=points===8?3:2;for(let i=0;i<points;i++){const a=coords[i],c=coords[(i+step)%points],[ax,az]=onFace(x,z,yaw,a[0]),[cx,cz]=onFace(x,z,yaw,c[0]);b.beam(k,[ax,y+a[1],az],[cx,y+c[1],cz],.048,.96,6);}
}
function headWindowGlass(b,k,{x,y,z,w,h,yaw}){
 const comp=k.split('|')[0],period=k.split('|')[1],glass=b.key(comp,period,'glass'),facing=b.key(comp,period,'vidrioInterior');
 const g=new THREE.ExtrudeGeometry(path(arch(w-.08,h-.08)),{depth:.018,bevelEnabled:false,curveSegments:18,steps:1});
 g.translate(0,0,-.009);
 // This is the same thin extruded pane; its exterior/edge and room-facing
 // cap are separated by the actual normals, with neither moved nor duplicated.
 const p=g.attributes.position,n=g.attributes.normal,m=new THREE.Matrix4().makeRotationY(yaw);
 m.setPosition(x,y+.04,z);
 for(const useInside of[false,true]){
  const pos=[],norm=[],uv=[];
  for(let q=0;q<p.count;q+=3){
   if((n.getZ(q)<-.99)!==useInside)continue;
   for(let j=q;j<q+3;j++){const u=p.getX(j),v=p.getY(j);pos.push(u,v,p.getZ(j));norm.push(n.getX(j),n.getY(j),n.getZ(j));uv.push(.5+u/w,v/h);}
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(norm,3));
  const key=useInside?facing:glass;
  b.geom(key,geo,m);
  if(useInside){const result=b.parts.get(key);result.u.splice(result.u.length-uv.length,uv.length,...uv);}
  geo.dispose();
 }
 g.dispose();
}
function traceriedWindow(b,k,{x,y,z,w,h,yaw=0,starPoints=0,mullions=1,glazed=true,apseTracery=false}){
 ring(b,k,{x,y,z,w,h,t:.18,d:.20,yaw,rebate:apseTracery?.021:0});const inner=b.key(k.split('|')[0],k.split('|')[1],'trim');
 const split=h-w*.8;for(let i=1;i<=mullions;i++){const u=-w/2+i*w/(mullions+1),[xx,zz]=onFace(x,z,yaw,u,.02);b.box(inner,xx,y+split/2,zz,.085,split,.14,yaw);}
 if(starPoints){const[xx,zz]=onFace(x,z,yaw,0,.04),cy=y+h-w*.55,r=w*.29,g=new THREE.TorusGeometry(r,.055,6,28),m=new THREE.Matrix4().makeRotationY(yaw);m.setPosition(xx,cy,zz);b.geom(inner,g,m);g.dispose();star(b,inner,xx,cy,zz,r*.84,starPoints,yaw);}
 else {const lobes=mullions+1;for(let j=0;j<lobes;j++){const u=-w/2+(j+.5)*w/lobes,[xx,zz]=onFace(x,z,yaw,u,.04);ring(b,inner,{x:xx,y:y+split-.15,z:zz,w:w/lobes*.88,h:w/lobes*.9,t:.065,d:.12,yaw});}}
 if(apseTracery){
  // The documented openings in the polygonal head show two tiers of
  // paired lobes under each star, and a trefoil shoulder over each light.
  // Local proportions are a visual reconstruction, not glass dimensions.
  const front=(u,v,d=.066)=>{const [xx,zz]=onFace(x,z,yaw,u,d);return[xx,y+v,zz];};
  for(const side of[-1,1]){
   const u=side*w*.229;
   for(const [t,n,r]of[[1.097,3,.166],[1.435,4,.171]]){
    const y0=h-t*w,band=[],N=48;
    const ringPoint=(a,stage)=>{
     const cut=r*(.77+.22*Math.cos(n*(a-PI/2)));
     const outer=n===3?.199:.204;
     const [rad,d]=[[outer,.030],[outer,.070],[outer-.015,.105],[cut+.013,.105],[cut,.073],[cut,.031]][stage];
     return front(u+w*rad*Math.cos(a),y0+w*rad*Math.sin(a),d);
    };
    for(let i=0;i<N;i++)for(let j=1;j<6;j++){
     const a=i*TAU/N,c=(i+1)*TAU/N;
     quad(band,ringPoint(a,j-1),ringPoint(c,j-1),ringPoint(c,j),ringPoint(a,j));
    }
    b.raw(inner,band,.93);
   }
   const v=h-w*1.84;
   const curve=new THREE.CatmullRomCurve3([
    [-.208,0],[-.181,.070],[-.134,.115],[-.088,.107],[-.069,.174],[0,.225],
    [.069,.174],[.088,.107],[.134,.115],[.181,.070],[.208,0]
   ].map(([dx,dy])=>new THREE.Vector3(...front(u+dx*w,v+dy*w,.077))));
   const g=new THREE.TubeGeometry(curve,48,.018*w,8,false);
   b.geom(inner,g,ID,.94);g.dispose();
   for(let j=1,stop=h-w*1.93;j<=9;j++){
    const vv=stop*j/10;
    const [px,pz]=onFace(x,z,yaw,u,.022);
    b.box(inner,px,y+vv,pz,w*.464,.024,.038,yaw,.51);
   }
  }
 }
 if(glazed){
  if(['traceria-abside','cabecera-lateral'].includes(k.split('|')[0]))headWindowGlass(b,k,{x,y,z,w,h,yaw});
  else shapeMesh(b,b.key(k.split('|')[0],k.split('|')[1],'glass'),path(arch(w-.08,h-.08)),x,y+.04,z,.018,yaw);
 }
}
// The lower lancet on the tower side of the Evangelio portal is a single
// recessed light. The four joints and the lobed head are visible in
// Joanbanjo (2011) and the separate Turisme view. Keep the existing glass plane.
function evangelioTowerLancet(b,K,{x,y,z,w,h,yaw}){
 const rim=K('muro-norte','medieval','trim'),pane=K('muro-norte','medieval','vidrioNorteBajo');
 ring(b,rim,{x,y,z,w,h,t:.18,d:.20,yaw});
 const innerX=x,innerZ=z;
 shapeMesh(b,pane,path(arch(w-.08,h-.08)),innerX,y+.04,innerZ,.018,yaw);
 const lightTop=h-1.42*w;
 for(const f of [.20,.40,.60,.80]){
  const [px,pz]=onFace(innerX,innerZ,yaw,0,.022);
  b.box(rim,px,y+.08+(lightTop-.08)*f,pz,w-.095,.023,.024,yaw,.66);
 }
 const P=(u,v,d)=>{const [px,pz]=onFace(innerX,innerZ,yaw,w*u,d);return[px,y+v,pz];};
 // A restrained shoulder below the small lobed head, not an exact carving.
 const shoulder=[[-.41,-.09],[-.38,.02],[-.30,.125],[-.18,.165],[-.107,.105],
  [-.094,.202],[0,.306],[.094,.202],[.107,.105],[.18,.165],[.30,.125],[.38,.02],[.41,-.09]];
 const curve=new THREE.CatmullRomCurve3(shoulder.map(([u,v])=>new THREE.Vector3(...P(u,lightTop+v*w,.038))));
 const rail=new THREE.TubeGeometry(curve,24,.023*w,6,false);
 b.geom(rim,rail,ID,.94);rail.dispose();
 const ringHead=path(Array.from({length:36},(_,i)=>{const a=i/36*TAU;return[Math.cos(a)*w*.225,Math.sin(a)*w*.225];}));
 ringHead.holes.push(path(Array.from({length:36},(_,i)=>{const a=-i/36*TAU,r=w*(.149+.036*Math.cos(4*a));return[Math.cos(a)*r,Math.sin(a)*r];}),THREE.Path));
 const [px,pz]=onFace(innerX,innerZ,yaw,0,.038);
 shapeMesh(b,rim,ringHead,px,y+h-.84*w,pz,.039,yaw,.90);
}
// The narrow window at the foot of the tower, under the Plaça clock,
// has one pale light with transverse joints and two vertically aligned
// small heads (Joanbanjo 2011; photograph 224, April 2024). It is not
// one of the openings opposite the Evangelio portal or a belfry opening.
function campanarBaseLancet(b,K,{x,y,z,w,h,yaw}){
 const rim=K('campanario-base','mixed','trim'),pane=K('campanario-base','mixed','vidrioNorteBajo');
 ring(b,rim,{x,y,z,w,h,t:.18,d:.20,yaw});
 shapeMesh(b,pane,path(arch(w-.08,h-.08)),x,y+.04,z,.018,yaw);
 const P=(u,v,d)=>{const [xx,zz]=onFace(x,z,yaw,u*w,d);return[xx,y+v,zz];};
// Do not change aperture, reveal depth, or outer frame. In this visual
// reading there is no vertical mullion across the light.
 const shoulder=h-1.6*w;
 for(const f of [.31,.62,.97]){
  const [xx,zz]=onFace(x,z,yaw,0,.022);
  b.box(rim,xx,y+f*shoulder,zz,w-.096,.019,.023,yaw,.63);
 }
 for(const v of [shoulder,h-.91*w]){
  // Shallow lobed shoulder, not a tracing of the stone decoration.
  const contour=[[-.42,-.125],[-.34,.005],[-.18,.104],[-.10,.087],
   [-.104,.202],[0,.275],[.104,.202],[.10,.087],[.18,.104],[.34,.005],[.42,-.125]];
  const curve=new THREE.CatmullRomCurve3(contour.map(([u,f])=>new THREE.Vector3(...P(u,v+f*w,.031))));
  const arc=new THREE.TubeGeometry(curve,22,.020*w,6,false);
  b.geom(rim,arc,ID,.74);arc.dispose();
 }
}
// The low lancet beside the southern portal aligns with the Virgen del Pilar
// chapel in the parish account. The 2019 and 2024 photos show a single light
// with three horizontal joints, a trefoil and a circled lobed head. Keep the
// existing wall opening and surround. This is a reading of the stone shapes,
// not a measured carving or a claim about the pane's material.
function pilarChapelWindow(b,K,{x,y,z,w,h,yaw}){
 const rim=K('muro-sur','medieval','trim'),pane=K('muro-sur','medieval','vidrioPilar');
 ring(b,rim,{x,y,z,w,h,t:.18,d:.20,yaw});
 shapeMesh(b,pane,path(arch(w-.08,h-.08)),x,y+.04,z,.018,yaw);
 const lightTop=h-1.42*w;
 for(const f of [.25,.5,.75]){
  const [px,pz]=onFace(x,z,yaw,0,.023);
  b.box(rim,px,y+.08+(lightTop-.08)*f,pz,w-.095,.023,.032,yaw,.61);
 }
 const at=(u,v,d=.046)=>{
  const [px,pz]=onFace(x,z,yaw,u*w,d);return new THREE.Vector3(px,y+v,pz);
 };
 // One trefoil shoulder, not two side-by-side lancets.
 const points=[[-.42,-.01],[-.38,.096],[-.33,.16],[-.25,.182],[-.19,.132],
  [-.17,.23],[-.097,.293],[0,.333],[.097,.293],[.17,.23],[.19,.132],
  [.25,.182],[.33,.16],[.38,.096],[.42,-.01]];
 const profile=new THREE.CatmullRomCurve3(points.map(([u,v])=>at(u,lightTop+v*w)));
 const band=new THREE.TubeGeometry(profile,44,.023*w,6,false);
 b.geom(rim,band,ID,.94);band.dispose();
 // The lobe outline is schematic. No fine rib pattern or iconography is traced.
 const rose=path(Array.from({length:48},(_,i)=>{
  const a=i*TAU/48;return[Math.cos(a)*w*.220,Math.sin(a)*w*.220];
 }));
 rose.holes.push(path(Array.from({length:48},(_,i)=>{
  const a=-i*TAU/48,r=w*(.151+.034*Math.cos(4*a));return[Math.cos(a)*r,Math.sin(a)*r];
 }),THREE.Path));
 const [cx,cz]=onFace(x,z,yaw,0,.044);
 shapeMesh(b,rim,rose,cx,y+h-.83*w,cz,.052,yaw,.92);
}
function flatSolid(b,k,poly,y,h,tint=1){const shape=path(poly.map(([x,z])=>[x,-z])),g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false,steps:1});g.rotateX(-PI/2);g.translate(0,y,0);b.geom(k,g,ID,tint);g.dispose();}
// Compare Joanbanjo (2011) and the Wikiloc detail (2025 publication).
// Raised bands and studs only; neither medallion figure is redrawn.
function westernDoorLeaves(b,K,{id,x,z,y,yaw,w,h}){
 const field=K(id,'mixed','portaWestField'),scroll=K(id,'mixed','portaWestScroll'),stud=K(id,'mixed','portaWestStud');
 const point=(u,yy,d)=>{const [px,pz]=onFace(x,z,yaw,u,d);return[px,yy,pz];};
 const block=(k,u,v,d,width,height,depth,tint=1)=>{
  const [px,py,pz]=point(u,y+v,d);b.box(k,px,py,pz,width,height,depth,yaw,tint);
 };
 const ribbons=[];
 // Flat-backed relief strips tapered within the bands, not a tracing of
 // the individual ornaments. Mesh never backs into the metal leaf.
 function line(seq,width,d=.097){
  for(let i=1;i<seq.length;i++){
   const [u0,v0]=seq[i-1],[u1,v1]=seq[i],len=Math.hypot(u1-u0,v1-v0);if(len<1e-5)continue;
   const du=(v1-v0)/len*width*.5,dv=-(u1-u0)/len*width*.5;
   quad(ribbons,point(u0-du,y+v0-dv,d),point(u1-du,y+v1-dv,d),point(u1+du,y+v1+dv,d+.006),point(u0+du,y+v0+dv,d+.006));
  }
 }
 const bead=new THREE.SphereGeometry(1,8,5),q=new THREE.Quaternion().setFromAxisAngle(UP,yaw);
 let indexedRows=0;
 for(const side of[-1,1]){
  const mid=side*w/4,half=w*.200;
  for(const height of [.25,.75]){
   const cy=h*height,ph=h*.427;
   block(field,mid,cy,.079,2*half,ph,.018,height>.5?1:.93);
   for(const axis of[-1,1]){
    block(scroll,mid+axis*half,cy,.094,.023,ph,.015,.76);
    block(scroll,mid,cy+axis*ph/2,.095,2*half,.022,.014,.77);
   }
  }
  for(const u of[side*w*.042,side*w*.475]){
   indexedRows++;
   for(let j=0;j<37;j++){
    const v=h*(.064+j*.0241);
    const shaft=j%7===1?.027:.025;
    const where=new THREE.Vector3(...point(u,y+v,.082));
    b.geom(stud,bead,new THREE.Matrix4().compose(where,q,new THREE.Vector3(shaft,shaft*1.03,.024)),.83+.14*noise(j*17+indexedRows*41));
   }
  }
  const heel=h*.542,top=h*.956,cy=(heel+top)*.5;
  for(const edge of[-1,1]){
   const u=mid+edge*(half-.111);
   for(let j=0;j<8;j++){
    const v=heel+.129+j*(top-heel-.243)/7;
    const points=Array.from({length:23},(_,k)=>{
     const t=k/22,angle=.32+TAU*1.14*t,r=.087-.075*t;
     return[u+(j%2?-1:1)*edge*Math.cos(angle)*r,v+Math.sin(angle)*r*1.29];
    });
    line(points,.014);
   }
   for(let j=0;j<4;j++){
    const u=mid+(j-1.5)*.24,v=edge<0?heel+.065:top-.065;
    const points=Array.from({length:20},(_,k)=>{
     const t=k/19,angle=TAU*1.14*t,r=.061-.047*t;return[u+Math.cos(angle)*r*1.60,v+(j%2?-1:1)*Math.sin(angle)*r*.77];
    });
    line(points,.014,.101);
   }
  }
  // The left cartouche has a broader, flatter lower silhouette; the
  // right-hand relief is taller. The documented figures stay unmodelled.
  const contour=Array.from({length:65},(_,i)=>{
   const a=i/64*TAU,c=Math.cos(a),q=Math.sin(a);
   const v=side<0?.286:.366,r=side<0?.282:.228;
   const wave=1+(side<0?.09:.055)*Math.cos(6*a);
   return[mid+r*c*wave,cy+q*v*wave-.034];
  });
  line(contour,.025,.113);
  line(contour.map(([u,v])=>[mid+(u-mid)*.91,cy+(v-cy)*.91]),.011,.108);
 }
 b.raw(scroll,ribbons,.95);bead.dispose();
 return {studRows:indexedRows,featuredLeaves:2,upperFields:2,figuresCopied:false,dimensions:'estimated from two photographs; not a survey'};
}
function doorLeaves(b,K,{id,x,z,y=.12,yaw,w,h,finish='wood'}){
 const leaf=K(id,'mixed',finish),detail=K(id,'mixed',finish==='wood'?'metal':'brass');
 const leafStart=b.parts.get(leaf)?.p.length??0;
 b.box(leaf,x,y+h/2,z,w,h,.14,yaw);
 if(id==='portada-sur'){
  // Mark the same six front vertices for local texture coordinates; retain
  // the mesh, faces and collision order, with no second slab or decal.
  const part=b.parts.get(leaf),cos=Math.cos(yaw),sin=Math.sin(yaw);
  part.lowerShellFaceUV=[];
  for(let i=leafStart;i<part.p.length;i+=3)if(part.n[i]*sin+part.n[i+2]*cos>.999){
   const u=(part.p[i]-x)*cos-(part.p[i+2]-z)*sin;
   part.lowerShellFaceUV.push([i/3*2,u/w+.5,(part.p[i+1]-y)/h]);
  }
 }
 if(id==='portada-norte'){
  // Joanbanjo (2011) and politronko (published 2025) distinguish a
  // muted ochre/olive exterior from the inner face (photo 264, 2024).
  // Change only the colour of the six exterior vertices of the same slab.
  // This is a visual approximation, not an identification of its alloy.
  const part=b.parts.get(leaf),wood=new THREE.Color(MATERIALS[finish].color),skin=new THREE.Color('#a59865');
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  for(let i=leafStart;i<part.n.length;i+=3)if(part.n[i]*nx+part.n[i+2]*nz>.999){
   part.c[i]*=skin.r/wood.r;part.c[i+1]*=skin.g/wood.g;part.c[i+2]*=skin.b/wood.b;
  }
 }
 if(id==='portada-principal'){
  const west=westernDoorLeaves(b,K,{id,x,z,y,yaw,w,h});
  const [xx,zz]=onFace(x,z,yaw,0,.086);b.box(detail,xx,y+h/2,zz,.038,h,.025,yaw,.65);
  return west;
 }
 // Generic lower borders remain unchanged. The northern outer upper
 // fields read as continuous in the two photographs: retain the middle
 // seam, not the invented upper frames and studs from the common routine.
 // Do not open the dark rectangles at the foot or add undetermined relief.
 for(const side of[-1,1]){
  const u=side*w*.25,pw=w*.46;
  for(const f of(id==='portada-norte'?[.25]:[.25,.75])){
   const cy=y+h*f,ph=h*.46;
   for(const edge of[-1,1]){const[qx,qz]=onFace(x,z,yaw,u+edge*pw/2,.091);b.box(detail,qx,cy,qz,.045,ph,.035,yaw,.86);}
   for(const edge of[-1,1]){const[qx,qz]=onFace(x,z,yaw,u,.091);b.box(detail,qx,cy+edge*ph/2,qz,pw,.045,.035,yaw,.86);}
   for(let j=1;j<6;j++){const[qx,qz]=onFace(x,z,yaw,u-pw/2+j*pw/6,.115);b.box(detail,qx,cy+ph*.42,qz,.035,.035,.025,yaw,.72);b.box(detail,qx,cy-ph*.42,qz,.035,.035,.025,yaw,.72);}
  }
 }
 // The two upper fields of the south door have a small staggered scallop
 // relief visible in the dated Joanbanjo photo. Do not copy the photos or
 // extrapolate the partially visible figurative work into the lower fields.
 if(id==='portada-sur'){
  const relief=[],pitch=.121,rowPitch=.062,leafSpan=w*.46;
  const point=(u,yy,push)=>{const [px,pz]=onFace(x,z,yaw,u,push);return[px,yy,pz];};
  for(const side of[-1,1]){
   const center=side*w/4,half=leafSpan/2-.078;
   for(let j=0,yy=y+h*.688;yy+.056<y+h*.956-.066;j++,yy+=rowPitch){
    for(let u=center-half+.067+(j%2)*pitch*.5;u+.061<center+half;u+=pitch){
     // Leave the central ornament area readable rather than filling it
     // with an invented motif. The plain lower panels are untouched.
     if(Math.hypot((u-center)/.32,(yy-(y+h*.709))/.33)<1)continue;
     const arc=(r,angle,push)=>point(u+r*.0605*Math.cos(angle),yy+r*.056*Math.sin(angle),push);
     const shoulder=[u,yy+.019],pole=point(...shoulder,.086);
     const core=angle=>point(shoulder[0]+.60*.0605*Math.cos(angle),shoulder[1]+.58*.047*Math.sin(angle),.085);
     for(let q=0;q<6;q++){
      const a=q*PI/6,c=(q+1)*PI/6;
      const inner=core(a),next=core(c);
      quad(relief,arc(1,a,.072),arc(1,c,.072),next,inner);
      relief.push(...inner,...next,...pole);
     }
     quad(relief,arc(1,PI,.072),arc(1,0,.072),core(0),core(PI));
     relief.push(...core(PI),...core(0),...pole);
    }
   }
  }
  b.raw(detail,relief,.97);
 }
 const[xx,zz]=onFace(x,z,yaw,0,.086);b.box(detail,xx,y+h/2,zz,.038,h,.025,yaw,.65);
}
// The Evangelio tympanum is empty of its lost figures, not of its supports.
// Joanbanjo: north tympanum (08-01-2011) and frontal portal (31-08-2011).
// These are relative, deliberately simplified stone silhouettes, not a tracing.
function northPortalRemnants(b,K,{x,y,z,yaw,w,h,archH}){
 const stone=K('portada-norte','mixed','trim'),rise=archH-h;
 const shelfY=h+rise*.225,topY=h+rise*.844;
 const emit=(u,v,points,front,tint)=>{
  const back=.22; // tympanum face is .24: embed a small part, never float.
  const [px,pz]=onFace(x,z,yaw,u,(back+front)/2);
  shapeMesh(b,stone,path(points),px,y+v,pz,front-back,yaw,tint);
 };
 for(const off of[-.239,0,.224]){
  const u=w*off,r=w*.044;
  emit(u,shelfY,[[-r,0],[-r,.038],[-.65*r,.076],[.65*r,.076],[r,.038],[r,0]],.43,.84);
  emit(u,shelfY+.076,[[-r*.92,0],[-r*.92,.038],[r*.92,.038],[r*.92,0]],.457,.94);
 }
 // Central canopy fragment: stepped lower lip and plain taper only. Neither
 // a statue nor any of the indistinct carved faces is restored here.
 emit(0,topY-.24,[[-.105,0],[-.21,.082],[-.23,.154],[.23,.154],[.21,.082],[.105,0]],.48,.78);
 emit(0,topY-.10,[[-.23,0],[-.23,.09],[-.18,.138],[.18,.138],[.23,.09],[.23,0]],.49,.91);
 emit(0,topY+.033,[[-.18,0],[-.16,.145],[0,.255],[.16,.145],[.18,0]],.424,.92);
 // Narrow sill tying the three still-empty bases together; keep the lintel,
 // arch rings, doors, threshold and masonry entry aperture exactly as before.
 const [sx,sz]=onFace(x,z,yaw,0,.285);
 b.box(stone,sx,y+shelfY-.039,sz,w*.88,.06,.12,yaw,.90);
}

// The three Mediodía archivolts end differently: the outer one springs
// from two carved corbels with distinguishable headdresses, not two cubes.
// Serrano 2018; Rosario Torrejón 2022 and dated photos. Relative profiles
// only; no guessed face anatomy, heraldry, chronology, or surveyed offsets.
function southPortalCorbels(b,K,{x,y,z,yaw,outerW,archH,rings}){
 const stone=K('portada-sur','mixed','trim'),outer=rings-1,span=outerW+outer*.43;
 const spring=archH+outer*.29-span*.78,depth=.16+outer*.13;
 // Front-view left: rolled cloth with a lateral fold. Right: wider hood
 // falling around the lower, narrow volume. Each profile is y, centre
 // shift, half-width and front projection, relative to the ring's spring.
 const profiles=[
  [[-.43,.015,.05,.083],[-.34,.009,.101,.142],[-.22,-.018,.133,.178],[-.115,-.027,.158,.157],[-.043,-.043,.174,.132],[.035,-.021,.151,.093]],
  [[-.43,0,.048,.077],[-.33,.012,.098,.128],[-.225,.009,.149,.158],[-.126,-.007,.171,.172],[-.053,.009,.167,.134],[.035,.004,.137,.092]]
 ];
 const N=14,back=depth-.09;
 for(let side=0;side<2;side++){
  const u=(side?1:-1)*(span/2+.065), profile=profiles[side], positions=[];
  const point=([v,offset,r,push],a)=>{
   const d=(back+depth+push)/2+(depth+push-back)/2*Math.cos(a);
   const [px,pz]=onFace(x,z,yaw,u+offset+r*Math.sin(a),d);
   return[px,y+spring+v,pz];
  };
  for(let j=1;j<profile.length;j++)for(let i=0;i<N;i++){
   const a=i*TAU/N,c=(i+1)*TAU/N;
   quad(positions,point(profile[j-1],a),point(profile[j-1],c),point(profile[j],c),point(profile[j],a));
  }
  for(const [j,sign]of[[0,-1],[profile.length-1,1]]){
   const line=profile[j],[v,offset,,push]=line, [px,pz]=onFace(x,z,yaw,u+offset,(back+depth+push)/2);
   for(let i=0;i<N;i++)positions.push(px,y+spring+v,pz,...point(line,(i+(sign>0?0:1))*TAU/N),...point(line,(i+(sign>0?1:0))*TAU/N));
  }
  b.raw(stone,positions,.90+side*.025);
 }
}

function portal(b,K,{id,x,z,y=.12,yaw,w=3.5,h=4.8,archH=7.4,rings=4,period='medieval',finish='wood'}){
 const k=K(id,period,'trim'),outerW=w+1.0;
 // The opening reaches the ground: use one open-bottom contour. A rectangular
 // hole touching the outer contour made ExtrudeGeometry retain a downward
 // face across the threshold, causing a black band against the paving.
 const tympanum=path([...arch(outerW,archH),[w/2,0],[w/2,h],[-w/2,h],[-w/2,0]]);shapeMesh(b,K(id,period,'stone'),tympanum,x,y,z,.48,yaw);
 for(let n=0;n<rings;n++){const[xx,zz]=onFace(x,z,yaw,0,.16+n*.13);ring(b,k,{x:xx,y,z:zz,w:outerW+n*.43,h:archH+n*.29,t:.105,d:.16,yaw,openBase:true});}
 for(const side of[-1,1])for(let n=0;n<rings;n++){
  const[xx,zz]=onFace(x,z,yaw,side*(outerW/2+.19+n*.21),.13+n*.12);b.cylinder(k,xx,y+1.9,zz,.12,.12,3.8,8);b.box(k,xx,y+.15,zz,.30,.30,.30);b.box(k,xx,y+3.8,zz,.33,.23,.33);
 }
 if(id==='portada-sur')southPortalCorbels(b,K,{x,y,z,yaw,outerW,archH,rings});
 else for(const side of[-1,1]){const[xx,zz]=onFace(x,z,yaw,side*(outerW/2+.94),.32);b.box(k,xx,y+3.75,zz,.42,.48,.5);}
 const[dX,dZ]=onFace(x,z,yaw,0,-.30);doorLeaves(b,K,{id,x:dX,z:dZ,y,yaw,w:w-.08,h,finish});
 if(id==='portada-norte'){
  northPortalRemnants(b,K,{x,y,z,yaw,w,h,archH});
  // Seen externally in the Joanbanjo (2011) and politronko (2025) views.
  // Distinguish the narrow foot and wider crest from the tympanum canopy.
  // The foot is angular and continues the archivolt's stone tone; the crown
  // keeps the darker, uncarved silhouette. Proportions are interpretive.
  const key=K(id,'mixed','rematePortadaEvangelio'),back=-.052;
  const spring=y+archH+(rings-1)*.29+.105;
  // Rise peaks at the centre of the shallow chevron moulding.
  // Rows: v, half-span, front depth, rise and angular mix.
  const rows=[[-.120,.103,.615,0,.92],[-.026,.111,.628,0,.96],
   [.048,.122,.631,.010,.96],[.099,.140,.623,.060,.96],
   [.130,.170,.640,.062,.96],[.158,.165,.624,.058,.88],
   [.197,.121,.590,.048,.88],[.257,.121,.580,.018,.82],
   [.305,.172,.603,.007,.38],[.325,.268,.632],[.415,.379,.624],[.552,.361,.622],
   [.675,.289,.583],[.779,.192,.513],[.868,.113,.419],[.958,.050,.348],[1.010,.018,.284]];
  const n=14,p=[];
  const point=([v,w,f,rise=0,angular=0],a)=>{
   const sin=Math.sin(a),cos=Math.cos(a);
   if(!angular){
    const [px,pz]=onFace(x,z,yaw,w*sin,back+(f-back)*(.5+.5*cos));
    return[px,spring+v,pz];
   }
   const shape=(num,power)=>(1-angular)*num+angular*Math.sign(num)*Math.pow(Math.abs(num),power);
   const u=shape(sin,.73),d=shape(cos,.47);
   const [px,pz]=onFace(x,z,yaw,w*u,back+(f-back)*(.5+.5*d));
   return[px,spring+v+rise*(1-Math.abs(u))*Math.max(0,cos),pz];
  };
  for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
   const a=TAU*i/n,c=TAU*(i+1)/n;
   quad(p,point(rows[j-1],a),point(rows[j-1],c),point(rows[j],c),point(rows[j],a));
  }
  for(const [j,sign]of[[0,-1],[rows.length-1,1]]){
   const f=rows[j],[px,pz]=onFace(x,z,yaw,0,(back+f[2])/2);
   for(let i=0;i<n;i++)p.push(px,spring+f[0],pz,...point(f,(i+(sign<0?1:0))*TAU/n),...point(f,(i+(sign>0?1:0))*TAU/n));
  }
  b.raw(key,p);
  // Preserve the original linear colour of the upper silhouette while the
  // foot takes the stone tone of the existing archivolt. No image texture.
  const colors=b.parts.get(key).c,rim=new THREE.Color('#d5cdb8'),crown=new THREE.Color('#aaa396').multiplyScalar(.94);
  for(let i=0;i<colors.length;i+=3){
   const t=THREE.MathUtils.smoothstep(p[i+1]-spring,.269,.325);
   colors[i]=THREE.MathUtils.lerp(1,crown.r/rim.r,t);
   colors[i+1]=THREE.MathUtils.lerp(1,crown.g/rim.g,t);
   colors[i+2]=THREE.MathUtils.lerp(1,crown.b/rim.b,t);
  }
 }
}
function roof(b,k,{x0,x1,z0,z1,y0,y1}){
 const p=[];quad(p,[x0,y0,z0],[x1,y1,z0],[x1,y1,z1],[x0,y0,z1]);b.raw(k,p);
 // Tile rows belong to the material. The former cylinders every .55 m were
 // almost tangent to the roof and shimmered when the camera moved away.
}
function vault(b,K,{id='bovedas',x0,x1,z0,z1,spring,top,crossTop=null,period='mixed',web=true,decorated=false,omitStartRib=false,diagonalRibs=true}){
 const cx=(x0+x1)/2,cz=(z0+z1)/2,a=(x1-x0)/2,d=(z1-z0)/2,k=K(id,period,'plaster'),rib=K('nervios',period,'trim');
 // Four intersecting webs; exact stereotomy and deformation are not surveyed.
 const crownAt=x=>crossTop?crossTop[0]+(crossTop[1]-crossTop[0])*(x-x0)/(x1-x0):top;
 const yAt=(x,z)=>{
  const u=((x-cx)/a)**2,v=((z-cz)/d)**2;
  let m=Math.min(u,v);
  // A deliberately non-specific smooth web where both plans omit diagonal
  // ribs. Keep the existing section at the four perimeter arches and do not
  // use the smoothed sketch to assert barrel vs. sail vault geometry.
  if(!diagonalRibs){
   const blend=Math.max(0,1-Math.abs(u-v)/.28);
   m=Math.max(0,m-.07*blend*blend*Math.max(0,1-u)*Math.max(0,1-v));
  }
  return spring+(crownAt(x)-spring)*Math.sqrt(Math.max(0,1-m));
 },centerHeight=yAt(cx,cz);
 if(web){const p=[],N=14;for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=x0+(x1-x0)*i/N,xx=x0+(x1-x0)*(i+1)/N,z=z0+(z1-z0)*j/N,zz=z0+(z1-z0)*(j+1)/N;quad(p,[x,yAt(x,z),z],[xx,yAt(xx,z),z],[xx,yAt(xx,zz),zz],[x,yAt(x,zz),zz]);}b.raw(k,p,.98);}
 const ribPairs=[...(diagonalRibs?[[[x0,z0],[x1,z1]],[[x1,z0],[x0,z1]]]:[]),...(!omitStartRib?[[[x0,z0],[x1,z0]]]:[]),[[x0,z1],[x1,z1]],[[x0,z0],[x0,z1]],[[x1,z0],[x1,z1]]];
 for(const pair of ribPairs){
  let prev;for(let i=0;i<=24;i++){const t=i/24,x=pair[0][0]+(pair[1][0]-pair[0][0])*t,z=pair[0][1]+(pair[1][1]-pair[0][1])*t,y=yAt(x,z),p=[x,y-.14,z];if(prev)b.beam(rib,prev,p,.13,1,6);prev=p;}
 }
 if(diagonalRibs)b.cylinder(rib,cx,centerHeight-.18,cz,.29,.25,.26,12);
 if(decorated){
  // Shallow Baroque stucco bands visible in the dated interior photographs.
  // They are a finish over simple rib vaulting, not a claim of extra stone ribs.
  const moulding=K('revestimiento-bovedas','modern','plaster'),gilt=K('revestimiento-bovedas','modern','gold');
  const ribbon=(points,width,drop,key)=>{const p=[];for(let q=0;q<points.length-1;q++){const A=points[q],B=points[q+1],dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),nx=-dz/len*width/2,nz=dx/len*width/2;for(let j=0;j<18;j++){const P=t=>[A[0]+dx*t,A[1]+dz*t],a=P(j/18),d=P((j+1)/18),V=(v,sg)=>[v[0]+sg*nx,yAt(v[0]+sg*nx,v[1]+sg*nz)-drop,v[1]+sg*nz];quad(p,V(a,-1),V(d,-1),V(d,1),V(a,1));}}b.raw(key,p);};
  for(const side of[-1,1])for(const end of[-1,1]){
   const points=[[cx+side*a*.94,cz+end*d*.94],[cx+side*a*.36,cz+end*d*.18],[cx,cz]];
   ribbon(points,.32,.075,moulding);ribbon(points,.040,.105,gilt);
  }
  b.cylinder(gilt,cx,centerHeight-.27,cz,.52,.59,.12,24);
  const tor=new THREE.TorusGeometry(.65,.045,6,36);tor.rotateX(PI/2);tor.translate(cx,centerHeight-.32,cz);b.geom(gilt,tor);tor.dispose();
 }
}
function cornice(b,k,x,z,w,d,y){b.box(k,x,y,z,w+.23,.23,d+.23);b.box(k,x,y+.22,z,w+.48,.16,d+.48);}
function bell(b,k,x,y,z,s=1){const p=[[.08,.65],[.16,.56],[.22,.32],[.30,.03],[.46,-.18],[.48,-.27],[.36,-.29]].reverse().map(([r,h])=>new THREE.Vector2(r*s,h*s)),g=new THREE.LatheGeometry(p,18);g.translate(x,y,z);b.geom(k,g);g.dispose();b.cylinder(k,x,y-.28*s,z,.06*s,.07*s,.6*s,8);}
// Only two documented readings, not an assignment of all bells to openings.
function documentedBelfryBell(b,K,{x,y,z,yaw,r,bronzeHeight,kind}){
 const k=K('campanas','contemporary',kind),s=r/.48,old=.94;
 const scaleY=bronzeHeight/old,origin=y+.29*scaleY;
 const p=[[.08,.65],[.16,.56],[.22,.32],[.30,.03],[.46,-.18],[.48,-.27],[.36,-.29]].reverse()
  .map(([u,h])=>new THREE.Vector2(u*s,h*scaleY));
 const g=new THREE.LatheGeometry(p,28);g.translate(x,origin,z);b.geom(k,g);g.dispose();
 b.cylinder(k,x,y+.125,z,.044,.052,.23,10);
 return {center:[x,y+bronzeHeight*.5,z],lipY:y,diameter:2*r,height:bronzeHeight,yaw};
}
function plazaBellYoke(b,K,{x,y,z,yaw}){
 const k=K('campanas','contemporary','trujaRoja'),iron=K('campanas','contemporary','trujaHierro');
 const w=[[0,.64],[.18,.66],[.24,.52],[.35,.37],[.61,.297],[.91,.37],[1.13,.47],[1.24,.55],[1.31,.57]];
 const point=(u,h,d)=>{const [nx,nz]=onFace(x,z,yaw,u,d);return[nx,y+h,nz];};
 for(let j=1;j<w.length;j++){
  const [a,u]=w[j-1],[c,v]=w[j];
  for(const d of[-.205,.205])quadTo(b,k,point(-u,a,d),point(u,a,d),point(v,c,d),point(-v,c,d));
  for(const f of[-1,1])quadTo(b,k,point(u*f,a,-.205),point(u*f,a,.205),point(v*f,c,.205),point(v*f,c,-.205));
 }
 const box=(key,u,v,d,width,h,depth)=>{const[x1,y1,z1]=point(u,v,d);b.box(key,x1,y1,z1,width,h,depth,yaw);};
 box(k,0,.135,0,1.31,.27,.44);box(k,0,1.325,0,1.19,.07,.45);
 for(const a of[-.21,0,.21])box(iron,a,.70,.236,.043,1.17,.028);
 for(const d of[.385,1.115])box(iron,0,d,.240,.54,.055,.038);
 // The painted silhouette and its face straps are visible. Do not invent the
 // rear motor or sculpt an inscription not readable from the exterior.
 return {shape:'notched painted wooden yoke',faceStraps:3,faceCrossBraces:2};
}
function quadTo(b,k,a,c,d,e){const v=[];quad(v,a,c,d,e);b.raw(k,v);}
// The single street-facing dial has a pale face, two moulded stone
// rings and radial Roman numerals (including IIII). Model the reading,
// not the photographic texture, maker's inscription or working clock.
function clock(b,K,x,y,z,yaw,r=1.02){
 const face=K('reloj','contemporary','esferaReloj'),trim=K('reloj','contemporary','trim'),marks=K('reloj','contemporary','marcasReloj'),metal=K('reloj','contemporary','metal');
 const center=(v)=>{const[p,q]=onFace(x,z,yaw,0,v);const m=new THREE.Matrix4().makeRotationY(yaw);m.setPosition(p,y,q);return m;};
 const disk=new THREE.CircleGeometry(.82*r,64);b.geom(face,disk,center(.008));disk.dispose();
 const ringAt=(k,radius,tube,depth)=>{const g=new THREE.TorusGeometry(radius*r,tube*r,8,64);b.geom(k,g,center(depth));g.dispose();};
 ringAt(trim,.948,.075,.025);ringAt(trim,.866,.040,.035);
 ringAt(marks,.808,.007,.020);ringAt(marks,.544,.005,.021);
 const pt=(u,v,d)=>{const[p,q]=onFace(x,z,yaw,u,d);return[p,y+v,q];};
 const glyphs={I:[[-.13,.48,.13,.48],[0,.49,0,-.49],[-.13,-.48,.13,-.48]],V:[[-.22,.49,0,-.49],[0,-.49,.22,.49]],X:[[-.22,.49,.22,-.49],[-.22,-.49,.22,.49]]};
 const hours=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];
 for(const [i,numeral]of hours.entries()){
  const a=TAU*i/12,cos=Math.cos(a),sin=Math.sin(a),s=.235*r,step=.56;
  const glyph=(u,v)=>{const radial=.678*r+v*s;return pt(s*u*cos+radial*sin,-s*u*sin+radial*cos,.025);};
  for(const [j,l]of Array.from(numeral).entries())for(const [x0,y0,x1,y1]of glyphs[l]){
   const offset=(j-(numeral.length-1)/2)*step;
   b.beam(marks,glyph(x0+offset,y0),glyph(x1+offset,y1),.012*r,1,6);
  }
 }
 // Static sculpted hand silhouettes, not an indication of the actual time.
 const hand=(angle,length,width,depth)=>{
  const sin=Math.sin(angle),cos=Math.cos(angle),point=(u,v)=>pt(r*(u*cos+v*sin),r*(-u*sin+v*cos),depth);
  const poly=[point(-width,-.13),point(width,-.13),point(width*.42,length*.63),point(0,length),point(-width*.42,length*.63)];
  b.raw(metal,[...poly[0],...poly[1],...poly[2],...poly[0],...poly[2],...poly[4],...poly[2],...poly[3],...poly[4]]);
 };
 hand(-.51,.49,.043,.049);hand(1.33,.68,.032,.054);
 const hub=new THREE.CircleGeometry(.049*r,16);b.geom(metal,hub,center(.061));hub.dispose();
 return {faceYaw:yaw,dialCount:1,hours,ringCount:2,center:[x,y,z],outerDiameter:2.046*r,syntheticHands:true};
}

export function createSantaMaria({record,project,heightAt=()=>0,visitData}={}){
 if(!record?.footprint?.length)throw new Error('Santa María requires its mapped footprint');
 const center=project(...record.coordinate),c=Math.cos(YAW),s=Math.sin(YAW),worldOutline=record.footprint.slice(0,-1).map(p=>project(...p));
 const toWorld=(x,z)=>({x:center.x+x*c+z*s,z:center.z-x*s+z*c});
 const toLocal=(x,z)=>{const dx=x-center.x,dz=z-center.z;return{x:dx*c-dz*s,z:dx*s+dz*c};};
 const footprintLocal=worldOutline.map(p=>toLocal(p.x,p.z));
 const heights=worldOutline.map(p=>heightAt(p.x,p.z)).sort((a,b)=>a-b),south=toWorld(-21.55,.35);
 const base=Math.max(heights[Math.floor(heights.length/2)]+.12,heightAt(south.x,south.z)+.14);
 const localWorld=(x,y,z)=>{const p=toWorld(x,z);return new THREE.Vector3(p.x,base+y,p.z);};
 const geographical=(x,z)=>{const p=toWorld(x,z);return[p.x/LON_SCALE-.278,39.679-p.z/111320];};
 const frame={center,coordinate:record.coordinate,base,yaw:YAW,toWorld,toLocal,localWorld,geographical,footprintLocal,worldOutline,outline:record.footprint,westThreshold:{x:-1.1,z:-28.1,y:base+.12,width:3.85},southThreshold:{x:-22.0,z:.35,y:base+.12,width:3.35}};
 const group=new THREE.Group();group.name='Santa María · iglesia conservada';group.position.set(center.x,base,center.z);group.rotation.y=YAW;
 const b=new Batch(),K=(...a)=>b.key(...a),planComponents=[];
 const plan=(id,points,kind,period,closed=true)=>planComponents.push({id,coordinates:points.map(([x,z])=>geographical(x,z)),kind,period,closed,interpretive:period==='interpretation'});
 const qa={openings:[],floorSamples:[],registeredCenter:record.coordinate,yaw:YAW,documented:{naves:3,tramos:4,gothicMainVaultBays:2,apseWindows:3,apseButtresses:4,mainVaultHeightM:24,towerOverallHeightM:58},floorRegistration:{base,method:'Approximate church floor accommodates the high southern threshold in IGN MDT; no measured pavement level is claimed.'},crypt:{modelled:false,reason:'The cited description records a blocked crypt; no reliable interior geometry is available.'},doorLeaves:'Timber or metal-clad leaves occupy the actual pierced reveals; QA distinguishes leaves and glazing from structural blockage.',windowTracery:'Simplified five- and eight-point patterns, not a sculptural facsimile.'};
 const recordOpening=(id,x,y,z,yaw,width,height,distance=2,kind='window')=>{const o=localWorld(x,y,z),direction=[-Math.sin(yaw),0,-Math.cos(yaw)];qa.openings.push({id,kind,width,height,distance,localOrigin:[x,y,z],localDirection:direction,origin:o.toArray(),direction:[direction[0]*c+direction[2]*s,0,-direction[0]*s+direction[2]*c]});};

 // A thin occupied floor and subgrade foundation replace the old solid block.
 flatSolid(b,K('cimiento','interpretation','stone'),footprintLocal.map(p=>[p.x,p.z]),-5.6,5.52,.87);
 flatSolid(b,K('pavimento','mixed','dameroNaves'),footprintLocal.map(p=>[p.x,p.z]),-.08,.20);
 qa.naveFloor={...naveFloor,textureOrigin:'synthesized; pattern and border observed, pitch and outline approximate',heightsPreserved:true};
 // Paving joints are in the material; raised strips 8 mm above this surface
 // caused unnecessary depth competition in regional and interior views.
 for(const[x,z]of[[-1,-22],[-1,-9],[-1,4],[-1,13],[10,-9],[-12,-9],[16,-6]])qa.floorSamples.push(localWorld(x,.12,z).toArray());
 qa.evangelioChapelEntrance=addEvangelioChapelEntrance(b,K);
 plan('nave-central',[[-8.2,-27.4],[5.8,-27.4],[5.8,14.85],[-8.2,14.85]],'nave','mixed');
 plan('nave-norte',[[5.8,-27.4],[14.1,-27.4],[14.1,14.85],[5.8,14.85]],'nave','mixed');
 plan('nave-sur',[[-16.2,-27.4],[-8.2,-27.4],[-8.2,14.85],[-16.2,14.85]],'nave','mixed');

 // Outer chapel walls: four narrow medieval windows and a later western bay.
 const northHoles=[{u:-.35,w:4.5,h:7.45,y:.12,walkThrough:true},...[11.2,5.55,-5.75,-11.85].map(z=>({u:-z,w:.92,h:7.1,y:4.45})),{u:20.8,w:1.2,h:2.2,y:5.0,rect:true}];
 wall(b,K('muro-norte','mixed','stone'),{x:19.42,z:-6.35,w:42.2,h:13.45,yaw:PI/2,holes:northHoles.map(o=>({...o,u:o.u-6.35}))});
 const southHoles=[{u:.35+6.35,w:4.4,h:7.2,y:.12,walkThrough:true},{u:5.7+6.35,w:1.25,h:6.6,y:4.4},{u:-10.5+6.35,w:1.25,h:2.4,y:5.4,rect:true},{u:-20.7+6.35,w:1.0,h:2.5,y:5.3,rect:true}];
 wall(b,K('muro-sur','mixed','stone'),{x:-21.55,z:-6.35,w:42.2,h:13.45,yaw:-PI/2,holes:southHoles});
 portal(b,K,{id:'portada-norte',x:19.86,z:.35,yaw:PI/2,w:3.45,h:4.7,archH:7.45,rings:4});
 portal(b,K,{id:'portada-sur',x:-21.99,z:.35,yaw:-PI/2,w:3.35,h:4.65,archH:7.2,rings:3,finish:'brass'});
 for(const z of[5.55,-5.75,-11.85]){
  const light={x:19.87,y:4.45,z,w:.92,h:7.1,yaw:PI/2};
  if(z===5.55)evangelioTowerLancet(b,K,light);
  else traceriedWindow(b,K('muro-norte','medieval','trim'),light);
  recordOpening('capilla-norte-'+z,20.4,7,z,PI/2,.6,3,2.1);
 }
 pilarChapelWindow(b,K,{x:-22.0,y:4.4,z:5.7,w:1.25,h:6.6,yaw:-PI/2});recordOpening('capilla-sur',-22.6,7,5.7,-PI/2,.8,3,2.1);
 // Two wall lanterns bracket the Mediodía door, not a row of street lights.
 // Rutas Jaume I views establish the pair. The close 2021 view establishes
 // the tapered glass, iron hood and scrolls, not their measured sizes.
 const farolInd=K('faroles-mediodia','contemporary','hierroFarol'),farolGlass=K('faroles-mediodia','contemporary','vidrioFarol');
 const lanterns=[{z:-7.05,y:5.12},{z:8.05,y:5.17}];
 for(const {z,y} of lanterns){
  const pt=(u,v,d)=>[-21.96-d,y+v,z+u],ax=.50;
  const ring=(r,h)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>pt(u,h,ax+v)),lower=ring(.113,-.23),upper=ring(.248,.26),eaves=ring(.275,.27),innerWall=pt(0,-.59,.015),collar=pt(0,-.31,ax);
  const glass=[],roofFaces=[],roofPoint=pt(0,.45,ax);
  for(let i=0;i<4;i++){const j=(i+1)%4;
   quad(glass,lower[i],lower[j],upper[j],upper[i]);
   roofFaces.push(...eaves[i],...eaves[j],...roofPoint);
   for(const [a,d,r] of [[lower[i],upper[i],.016],[upper[i],upper[j],.023],[lower[i],lower[j],.020]])b.beam(farolInd,a,d,r,1,6);
  }
  b.raw(farolGlass,glass);b.raw(farolInd,roofFaces);
  b.box(farolInd,-21.96-.015,y-.59,z,.05,.22,.14,0);
  b.beam(farolInd,innerWall,collar,.025,1,7);b.beam(farolInd,pt(0,-.34,.04),collar,.026,1,7);
  b.beam(farolInd,collar,pt(0,-.22,ax),.034,1,7);
  b.beam(farolInd,roofPoint,pt(0,.54,ax),.026,1,6);
  for(const sgn of[-1,1]){
   let prev=pt(sgn*.224,.245,ax);
   for(let j=0;j<=15;j++){const a=j/15*TAU*1.10,r=.064*(1-.82*j/15),p=pt(sgn*(.247+r*Math.cos(a)),.347+r*Math.sin(a),ax);
    b.beam(farolInd,prev,p,.012,1,5);prev=p;
   }
  }
 }
 qa.southLanterns={mount:'existing exterior wall, decorative; no dynamic lighting or cable invented',positions:lanterns,estimated:true};
 // The aisle heads flank the polygonal apse; the southern outer compartment
 // is a sacristy, not an additional invented continuation of the central nave.
 for(const[x,w]of[[-12.2,8.0],[9.95,8.3]]){
  const head=path([[-w/2,0],[w/2,0],[w/2,x<0?22.5:16.9],[-w/2,x<0?16.9:22.5]]);
  head.holes.push(path(arch(2.35,11.7).map(([u,v])=>[u,v+3.2]).reverse(),THREE.Path));shapeMesh(b,K('cabecera-lateral','mixed','stone'),head,x,0,14.85,.85);
  traceriedWindow(b,K('cabecera-lateral','medieval','trim'),{x,y:3.2,z:15.3,w:2.35,h:11.7,starPoints:5,mullions:1});recordOpening('ventanal-cabecera-'+x,x,8,16,0,2.0,8,2.4);
 }
 wall(b,K('sacristia','mixed','stone'),{x:-18.88,z:14.85,w:5.35,h:13.45,holes:[{w:.65,h:1.5,y:3.4,pointed:false},{w:.65,h:1.5,y:8.2,pointed:false}]});
 shapeMesh(b,K('sacristia','mixed','stone'),path([[-2.675,13.45],[2.675,13.45],[2.675,16.1],[-2.675,13.85]]),-18.88,0,14.85,.85);
 for(const y of[3.4,8.2])traceriedWindow(b,K('sacristia','mixed','trim'),{x:-18.88,y,z:15.3,w:.65,h:1.5,mullions:0});
 for(const side of[-1,1]){const x=side===1?19.42:-21.55;b.box(K('cornisas','mixed','trim'),x,13.48,-6.35,1.16,.30,42.4);}
 for(const[id,x,yaw]of[['norte',19.42,PI/2],['sur',-21.55,-PI/2]])recordOpening('portada-'+id,x+Math.sin(yaw)*1.25,2.25,.35,yaw,3.2,4.3,2.6,'door');
 b.box(K('umbrales','mixed','stone'),19.85,.025,.35,1.0,.19,4.2);b.box(K('umbrales','mixed','stone'),-22.0,.025,.35,1.0,.19,4.2);
 plan('portada-norte',[[19.4,-2],[20.4,-2],[20.4,2.7],[19.4,2.7]],'portal','medieval');
 plan('portada-sur',[[-22.3,-2],[-21.5,-2],[-21.5,2.7],[-22.3,2.7]],'portal','medieval');

 // Octagonal supports, open longitudinal arcades and chapel arches. Two large
 // medieval rib-vault bays survive between the short head and later west bay.
 const bayEnds=[-27.35,-15.65,-3.45,8.8,14.85],chapelEnds=[-27.35,-21.55,-15.65,-9.55,-3.45,2.65,8.8,14.85];
 for(const x of[-8.2,5.8])for(const z of bayEnds.slice(0,-1)){
  const zz=z===bayEnds[0]?z+.92:z; // west supports remain inside the later facade
  b.cylinder(K('pilares','medieval','sillarNaves'),x,7.9,zz,.89,.96,15.8,8);b.cylinder(K('pilares','medieval','dovelaNaves'),x,.31,zz,1.12,1.19,.62,8);b.cylinder(K('pilares','mixed','dovelaNaves'),x,15.72,zz,1.02,.92,.36,8);
 }
 // Open brackets on the aisle-facing, footward faces of the two eastern
 // Evangelio piers (Joanbanjo 2011; April 2024 oblique). Only the visible
 // low metal frames are registered; no bulbs, uplight, wiring or fittings
 // inferred on unseen faces. Heights and hardware profile are approximate.
 {
  const fix=K('pilares','contemporary','metal'),angle=PI+PI/8,y=2.90;
  const normX=Math.sin(angle),normZ=Math.cos(angle),apothem=(.96+(.89-.96)*y/15.8)*Math.cos(PI/8);
  for(const z of[-3.45,8.8]){
   const at=(u,dy,depth,w,h,l)=>b.box(fix,5.8+normX*(apothem+depth)+Math.cos(angle)*u,y+dy,
    z+normZ*(apothem+depth)-Math.sin(angle)*u,w,h,l,angle,.92);
   for(const u of[-.29,.29])at(u,0,.048,.041,.19,.156);
   for(const dy of[-.064,.061])at(0,dy,.112,.54,.033,.036);
   for(const u of[-.185,0,.185])at(u,-.001,.109,.029,.108,.028);
  }
 }
 for(const x of[-8.2,5.8])for(let i=0;i<bayEnds.length-1;i++){
  const z0=bayEnds[i],z1=bayEnds[i+1],z=(z0+z1)/2,w=z1-z0,pointed=i===3,openH=pointed?16.8:18.65,period=i===0?'modern':'mixed',holes=[{u:0,w:w-1.55,h:openH,y:.12,pointed}];
  if(i===1||i===2)holes.push({u:0,w:1.30,h:2.10,y:21.2,rect:true});
  // The apse owns the two lateral walls of the short eastern bay. Emitting
  // both here and below produced coincident faces over an entire arcade.
  if(i!==3)wall(b,K('arcadas',period,'sillarNaves'),{x,z,w,h:24.9,d:.72,yaw:PI/2,holes});
  const outside=x>0?PI/2:-PI/2;recordOpening('arcada-'+x+'-'+i,x+Math.sin(outside)*1.1,6,z,outside,Math.min(3,w-2),8,2.2,'arcade');
  // A shallow lip owns the exposed reveal. On the lateral arches of the
  // apse the plain surround and the cut wall otherwise share a depth plane.
  ring(b,K('arcadas',period,'dovelaNaves'),{x:x+.02,y:.12,z,w:w-1.55,h:openH,t:.25,d:.88,yaw:PI/2,pointed,openBase:true,rebate:i===3?.036:0});
  if(i===1||i===2){for(const sign of[-1,1]){const xx=x+sign*.42;ring(b,K('claristorio','mixed','trim'),{x:xx,y:19.75,z,w:2.7,h:4.4,t:.16,d:.13,yaw:sign*PI/2});b.box(K('claristorio','mixed','trim'),xx,22.25,z,.15,2.18,.095);}}
 }
 for(const x of[-16.2,14.1])for(let i=0;i<chapelEnds.length-1;i++){
  const z0=chapelEnds[i],z1=chapelEnds[i+1],w=z1-z0,z=(z0+z1)/2,medieval=i>=2;
  // This doorway's two coplanar bottom faces duplicate the independently
  // owned nave floor at .12. Remove only those faces, never the arch or jambs.
  wall(b,K('capillas',medieval?'medieval':'modern','sillarNaves'),{x,z,w,h:16.45,d:.66,yaw:PI/2,holes:[{w:w-1.12,h:10.8,y:.12,pointed:medieval,walkThrough:x>0&&i===5}]});
  ring(b,K('capillas',medieval?'medieval':'modern','dovelaNaves'),{x,y:.12,z,w:w-1.12,h:10.8,t:.20,d:.80,yaw:PI/2,pointed:medieval,openBase:true});
  for(const zz of[z0,z1])b.box(K('pilares-capillas',medieval?'medieval':'modern','sillarNaves'),x,6.8,zz,1.15,13.6,.9);
  const outer=x>0?19.42:-21.55;for(const zz of[z0,z1])b.box(K('capillas',medieval?'medieval':'modern','sillarNaves'),(x+outer)/2,5.6,zz,Math.abs(outer-x),11.2,.7);
  const x0=Math.min(x,outer)+.4,x1=Math.max(x,outer)-.4;
  const diagonalRibs=!(x<0&&(i===2||i===3));
  vault(b,K,{id:'bovedas-capillas',x0,x1,z0:z0+.4,z1:z1-.4,spring:7.7,top:11.65,period:medieval?'medieval':'modern',diagonalRibs});
  (qa.chapelVaults??=[]).push({side:x>0?'evangelio':'epistola',bay:i,bounds:[x0,x1,z0+.4,z1-.4],spring:7.7,crown:11.65,diagonalRibs,
    metricStatus:diagonalRibs?'Existing model; not measured in this pass.':'Both published plans omit the diagonal X. Curvature and individual chapel attribution unverified.'});
  plan('capilla-'+(x>0?'n':'s')+'-'+i,[[x,z0],[outer,z0],[outer,z1],[x,z1]],'chapel',medieval?'medieval':'modern');
 }
 for(let i=0;i<3;i++){
  vault(b,K,{x0:-8.2,x1:5.8,z0:bayEnds[i],z1:bayEnds[i+1],spring:16.25,top:24,period:i===0?'modern':'mixed',decorated:true,omitStartRib:i>0});
  // The lateral envelope must meet both arcade walls and remain below the
  // pitched roof. Its secondary transverse rise is an interpretive fit; the
  // same function positions webs, ribs and keys, so no detail floats above it.
  for(const[x0,x1]of[[-16.15,-8.25],[5.85,14.05]]){
   const south=x0<0,side=south?'epistola':'evangelio',end=[16.2,18.75],crossTop=south?end:[18.75,16.2];
   if(i!==0){vault(b,K,{id:'bovedas-laterales',x0,x1,z0:bayEnds[i],z1:bayEnds[i+1],spring:11.85,top:18.75,crossTop,period:'mixed',omitStartRib:true});continue;}
   // Cabrera's plan and Gomis's section distinguish two oval ceilings at the
   // feet. They cover only the eastern half of this bay, not the western
   // compartment. Above-roof lantern geometry is a separate survey cue.
   const z0=bayEnds[i],z1=bayEnds[i+1],centerX=(x0+x1)/2,Cz=-18.82;
   const spring=11.85,a=(x1-x0)/2,d=(z1-z0)/2,cz=(z0+z1)/2;
   const baseY=(x,z)=>spring+(crossTop[0]+(crossTop[1]-crossTop[0])*(x-x0)/(x1-x0)-spring)*
    Math.sqrt(Math.max(0,1-Math.min(((x-centerX)/a)**2,((z-cz)/d)**2)));
   const A=a*.845,B=2.64,opening=16.02,apex=south?17.51:17.65;
   // Connect the outside rectangular envelope to the oval with a smooth
   // annular spandrel. A single shared edge prevents overlapping ceilings.
   const circle=(angle,r)=>[centerX+A*Math.cos(angle)*r,Cz+B*Math.sin(angle)*r],blend=t=>t*t*(3-2*t);
   const maxRadius=angle=>{
    const dx=A*Math.cos(angle),dz=B*Math.sin(angle);
    const tx=dx>1e-8?(x1-centerX)/dx:dx< -1e-8?(x0-centerX)/dx:Infinity;
    const tz=dz>1e-8?(z1-Cz)/dz:dz< -1e-8?(z0-Cz)/dz:Infinity;
    return Math.min(tx,tz);
   };
   const angles=Array.from({length:72},(_,j)=>j*TAU/72);
   for(const x of[x0,x1])for(const z of[z0,z1]){
    let t=Math.atan2((z-Cz)/B,(x-centerX)/A);
    if(t<0)t+=TAU;
    if(!angles.some(u=>Math.abs(u-t)<1e-7))angles.push(t);
   }
   angles.sort((a,b)=>a-b);
   const inside=[],rest=[],band=K('ovales-pies-'+side,'modern','plaster'),trimO=K('ovales-pies-'+side,'modern','trim');
   const surface=(angle,t)=>{
    const [x,z]=circle(angle,t),v=apex-(apex-opening)*(1-Math.sqrt(Math.max(0,1-t*t)));
    return[x,v,z];
   };
   const spandrel=(angle,t)=>{
    const r=1+(maxRadius(angle)-1)*t,[x,z]=circle(angle,r),[X,Z]=circle(angle,maxRadius(angle));
    return[x,opening+(baseY(X,Z)-opening)*blend(t),z];
   };
   for(let j=0;j<angles.length;j++){
    const a=angles[j],b=angles[(j+1)%angles.length];
    for(let k=0;k<14;k++)quad(inside,surface(a,k/14),surface(b,k/14),surface(b,(k+1)/14),surface(a,(k+1)/14));
    for(let k=0;k<17;k++)quad(rest,spandrel(a,k/17),spandrel(b,k/17),spandrel(b,(k+1)/17),spandrel(a,(k+1)/17));
   }
   b.raw(band,inside);b.raw(band,rest,.98);
   for(let j=0;j<angles.length;j++){
    const a=angles[j],d=angles[(j+1)%angles.length],u=surface(a,1),v=surface(d,1);
    u[1]-=.085;v[1]-=.085;b.beam(trimO,u,v,.114,1,7);
   }
   // Retain the perimeter bands, not the former diagonal X.
   const rim=K('nervios','modern','trim');
   for(const [[A0,Z0],[A1,Z1]]of[[[x0,z0],[x1,z0]],[[x0,z1],[x1,z1]],[[x0,z0],[x0,z1]],[[x1,z0],[x1,z1]]]){
    let prev=null;for(let j=0;j<=24;j++){
     const x=A0+(A1-A0)*j/24,z=Z0+(Z1-Z0)*j/24,p=[x,baseY(x,z)-.14,z];
     if(prev)b.beam(rim,prev,p,.13,1,6);prev=p;
    }
   }
   if(!south){
    // Cabrera records a small gilded finial in the undecorated north oval.
    // Keep an abstract, subdued rosette without reproducing imagined detail.
    const key=K('ovales-pies-'+side,'modern','gold');
    b.cylinder(key,centerX,apex-.091,Cz,.143,.105,.093,14);
    for(let i=0;i<8;i++){const a=i*TAU/8,ca=Math.cos(a),sa=Math.sin(a);
     b.beam(key,[centerX+ca*.09,apex-.148,Cz+sa*.09],[centerX+ca*.25,apex-.17,Cz+sa*.25],.024,1,5);
    }
   }
   (qa.footVaults??=[]).push({side,center:[centerX,Cz],radii:[A,B],spanZ:[z0,z1],opening,apex,section:'oval, closed roof overview',metricStatus:'Plan shape confirmed in Cabrera and Gomis; curvature and springing are approximate and the opening to the roof is not asserted.'});
  }
 }
 for(const[x0,x1]of[[-16.15,-8.25],[5.85,14.05]])vault(b,K,{id:'bovedas-laterales',x0,x1,z0:8.8,z1:14.85,spring:11.85,top:18.75,crossTop:x0<0?[16.2,18.75]:[18.75,16.2],period:'medieval',omitStartRib:true});

 // Five-sided head: three genuinely pierced, high traceried facets. Four
 // external buttresses align with the mapped projections of the perimeter.
 const apse=[[-8.2,8.8],[-8.2,14.85],[-4.9,18.15],[2.5,18.9],[5.8,14.85],[5.8,8.8]],facetWindows=[1,2,3];
 for(let i=0;i<apse.length-1;i++){
  const a=apse[i],d=apse[i+1],dx=d[0]-a[0],dz=d[1]-a[1],w=Math.hypot(dx,dz),yaw=Math.atan2(-dz,dx),x=(a[0]+d[0])/2,z=(a[1]+d[1])/2,has=facetWindows.includes(i),ww=i===2?2.8:2.35;
  wall(b,K('abside','medieval','stone'),{x,z,w,h:25,d:.95,yaw,holes:has?[{w:ww,h:17.3,y:3.35}]:[{w:w-1.55,h:16.8,y:.12}]});
  if(has){const nx=Math.sin(yaw),nz=Math.cos(yaw);traceriedWindow(b,K('traceria-abside','medieval','trim'),{x:x+nx*.49,y:3.35,z:z+nz*.49,w:ww,h:17.3,yaw,starPoints:i===2?5:8,mullions:1,apseTracery:true});recordOpening('ventanal-abside-'+i,x+nx*1.2,10,z+nz*1.2,yaw,ww-.3,10,2.6);}
  if(i===1){
   // The photographed Sagrari-facing facet has a weather course at its
   // sill (Joanbanjo 2011; reidrac 2008). Keep this to the wall face:
   // profile and projection approximate, no new molding on the buttresses.
   const run=w/2-.30,profile=[[.425,3.176],[.628,3.176],[.628,3.225],[.580,3.263],[.425,3.322]];
   const at=(u,[depth,y])=>{const [px,pz]=onFace(x,z,yaw,u,depth);return[px,y,pz];};
   const a=profile.map(p=>at(-run,p)),c=profile.map(p=>at(run,p)),strip=[];
   for(let j=0;j<a.length;j++){const k=(j+1)%a.length;quad(strip,a[j],c[j],c[k],a[k]);}
   for(let j=1;j<a.length-1;j++)strip.push(...a[0],...a[j],...a[j+1],...c[0],...c[j+1],...c[j]);
   b.raw(K('faja-sagrari-abside','mixed','stone'),strip,.92);
   // One small square impression appears at the same place in Joanbanjo
   // (2011) and reidrac (2008). Exterior surface cue only, not a drilled hole.
   const mark=[],s=(u,y)=>at(u,[.487,y]);
   quad(mark,s(-1.61,6.25),s(-1.43,6.25),s(-1.43,6.41),s(-1.61,6.41));
   b.raw(K('marca-sagrari-abside','medieval','dark'),mark,.82);
  }
  if(i===2){
   // A narrow weather course crosses the central face immediately under
   // the five-point lancet (Joanbanjo 2011; 2024 view from Sagrari; Gomis).
   // Its exposed profile is interpretive. The back is sunk into the stone;
   // no copied ashlar, continuation on the buttresses or altered opening.
   const run=w/2-.16,profile=[[.438,3.151],[.628,3.151],[.628,3.214],[.561,3.273],[.438,3.308]];
   const at=(u,[depth,y])=>{const [px,pz]=onFace(x,z,yaw,u,depth);return[px,y,pz];};
   const a=profile.map(p=>at(-run,p)),c=profile.map(p=>at(run,p)),strip=[];
   for(let j=0;j<a.length;j++){const k=(j+1)%a.length;quad(strip,a[j],c[j],c[k],a[k]);}
   for(let j=1;j<a.length-1;j++)strip.push(...a[0],...a[j],...a[j+1],...c[0],...c[j+1],...c[j]);
   b.raw(K('faja-central-abside','mixed','stone'),strip,.92);
  }
  b.box(K('abside','mixed','trim'),x,25.02,z,w+.12,.28,1.12,yaw);
 }
 for(const[x,z]of[[-8.2,14.85],[-4.9,18.15],[2.5,18.9],[5.8,14.85]]){
  const yaw=Math.atan2(x+1.2,z-11.7),nx=Math.sin(yaw),nz=Math.cos(yaw),cx=x+nx*.55,cz=z+nz*.55;
  const stone=K('contrafuertes-abside','medieval','stone');
  if(x===-4.9&&z===18.15){
   // Testero de Gomis, p. 73: the support between central and Epistle
   // windows steps back above mid-height. The 2024 oblique confirms that
   // the outward face is inclined there, not the whole buttress. Register
   // against the same window and retain the foot, back and existing cap.
   // The setback depth is a visual approximation, not a measured profile.
   const ringAt=(y,v)=>[[-.57,-.9],[.57,-.9],[.57,v],[-.57,v]].map(([u,d])=>{
    const[px,pz]=onFace(cx,cz,yaw,u,d);return[px,y,pz];
   }),slices=[[0,.9],[16.25,.9],[17.4,.64],[24.8,.64]].map(([y,v])=>ringAt(y,v)),faces=[];
   for(let j=1;j<slices.length;j++)for(let i=0;i<4;i++){const k=(i+1)%4;quad(faces,slices[j-1][i],slices[j][i],slices[j][k],slices[j-1][k]);}
   const [a,d,e,f]=slices[0], [A,D,E,F]=slices.at(-1);
   quad(faces,a,d,e,f);quad(faces,F,E,D,A);b.raw(stone,faces);
  }else b.box(stone,cx,12.4,cz,1.14,24.8,1.8,yaw);
  b.box(K('contrafuertes-abside','mixed','trim'),cx,25,cz,1.32,.32,2.0,yaw);
 }
 for(const[x,z]of[[-8.7,14.9],[6.15,14.85]]){b.cylinder(K('torretas','medieval','stone'),x,24.8,z,.85,.85,3.3,8);b.cylinder(K('torretas','mixed','tiles'),x,26.95,z,0,1.08,1.15,8);}
 const apRoof=[],peak=[-1.2,27.7,14.85],ridgeStart=[-1.2,27.7,8.8];for(let i=0;i<apse.length-1;i++){const a=apse[i],d=apse[i+1];if(i===0)quad(apRoof,[a[0],25.2,a[1]],[d[0],25.2,d[1]],peak,ridgeStart);else if(i===4)quad(apRoof,peak,[a[0],25.2,a[1]],[d[0],25.2,d[1]],ridgeStart);else apRoof.push(a[0],25.2,a[1],d[0],25.2,d[1],...peak);if(i>0)b.beam(K('remates-cubierta','mixed','tiles'),[a[0],25.35,a[1]],[-1.2,27.85,14.85],.10);}
 b.raw(K('cubiertas','mixed','tiles'),apRoof);plan('abside',apse,'apse','medieval');
 // Radial ribs of the apse remain readable when its didactic web is removed.
 for(const[x,z]of apse){let prev;for(let i=0;i<=24;i++){const t=i/24,p=[x+(-1.2-x)*t,16.25+7.75*Math.sin(t*PI/2),z+(12.0-z)*t];if(prev)b.beam(K('nervios','medieval','trim'),prev,p,.14);prev=p;}}
 // The web rises in lunettes above each high window. A flat spring line
 // around every facet would cut off the glass and leave the west wedge open.
 const apWeb=[],edgeAt=(i,u)=>16.25+((i===apse.length-1?24:22.7)-16.25)*Math.sqrt(Math.max(0,1-(2*u-1)**2));
 for(let i=0;i<apse.length;i++){
  const A=apse[i],B=apse[(i+1)%apse.length],P=(u,t)=>{const x=A[0]+(B[0]-A[0])*u,z=A[1]+(B[1]-A[1])*u,y=edgeAt(i,u);return[x+(-1.2-x)*t,y+(24-y)*Math.sin(t*PI/2),z+(12-z)*t];};
  for(let j=0;j<18;j++)for(let k=0;k<14;k++)quad(apWeb,P(j/18,k/14),P((j+1)/18,k/14),P((j+1)/18,(k+1)/14),P(j/18,(k+1)/14));
  if(i<apse.length-1){let prev;for(let j=0;j<=32;j++){const p=P(j/32,0);p[1]-=.13;if(prev)b.beam(K('nervios','mixed','trim'),prev,p,.12);prev=p;}}
 }
 b.raw(K('boveda-abside','mixed','plaster'),apWeb);
 // Surviving finish in both dated ceiling photographs: broad pale strips
 // with two narrow, muted fillets. These are not added structural ribs.
 const calAp=K('revestimiento-abside','modern','calCabecera'),fileteAp=K('revestimiento-abside','modern','fileteCabecera'),claveAp=K('revestimiento-abside','modern','sombraClave');
 const limeAp=[],goldAp=[];
 const stripAp=(out,A,lo,hi,start,end,drop,n)=>{
  const at=(u,t)=>A(u,t,drop);
  for(let j=0;j<n;j++){const v=start+(end-start)*j/n,w=start+(end-start)*(j+1)/n;
   quad(out,at(lo,v),at(lo,w),at(hi,w),at(hi,v));}
 };
 // Four visible radial divides between the side walls and the three lancets.
 for(let i=1;i<=4;i++){
  const [x,z]=apse[i],dx=-1.2-x,dz=12-z,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
  // A single continuous strip follows the underside of each already existing
  // radial rib. Its two fillets use the same stations and the same profile.
  const A=(u,t,d)=>{
   const w=u*Math.min(1,(1-t)*L*.83);
   return[x+dx*t+nx*w,16.25+7.75*Math.sin(t*PI/2)-d+.13*Math.abs(u),z+dz*t+nz*w];
  };
  stripAp(limeAp,A,-.46,0,.026,.964,.305,47);stripAp(limeAp,A,0,.46,.026,.964,.305,47);
  for(const [lo,hi]of[[-.421,-.378],[-.340,-.302],[.302,.340],[.378,.421]]){
   stripAp(goldAp,A,lo,hi,.074,.964,.350,47);
  }
  for(const t of[.35,.67])for(const sg of[-1,1]){
   const u=sg*.261;stripAp(goldAp,A,u-.047,u+.047,t,t+.018,.359,4);
  }
  // Narrow shadow blocks under the pale springing, not a reconstruction of carvings.
  b.cylinder(claveAp,x+dx/L*.53,16.12,z+dz/L*.53,.42,.36,.175,8);
 }
 // The two shallow shoulders sweep sideways from the cluster. There is
 // no line joining the short upright flourish to the transverse band.
 for(const i of[0,5]){
  const [x,z]=apse[i],dx=-1.2-x,dz=12-z,L=Math.hypot(dx,dz),nx=-dz/L,nz=dx/L;
  const A=(u,t,d)=>{
   const w=u*Math.min(1,(1-t)*L*.83);
   return[x+dx*t+nx*w,16.25+7.75*Math.sin(t*PI/2)-d+.13*Math.abs(u),z+dz*t+nz*w];
  };
  stripAp(limeAp,A,-.39,0,.048,.952,.308,43);
  stripAp(limeAp,A,0,.39,.048,.952,.308,43);
  for(const [lo,hi]of[[-.329,-.284],[-.253,-.219],[.219,.253],[.284,.329]]){
   stripAp(goldAp,A,lo,hi,.089,.952,.355,43);
  }
  for(const t of[.40,.67])for(const sg of[-1,1]){
   const u=sg*.164;stripAp(goldAp,A,u-.042,u+.042,t,t+.018,.360,4);
  }
 }
 // A single transverse stencilled zone at the documented bay transition.
 // This overlays the true vault profile, without thickening the structure.
 const westArch=(t,u,d)=>{
  const x=-8.2+14*t,y=16.25+7.75*Math.sqrt(Math.max(0,1-(2*t-1)**2));
  return[x,y-d,8.71+u];
 };
 for(const [out,ends,drop]of[
  [limeAp,[-.39,0],.318],[limeAp,[0,.39],.318],
  [goldAp,[-.345,-.303],.36],[goldAp,[-.247,-.22],.36],
  [goldAp,[.22,.247],.36],[goldAp,[.303,.345],.36]
 ]){
  for(let n=0;n<64;n++){
   const ta=.027+n*.946/64,tb=.027+(n+1)*.946/64;
   quad(out,westArch(ta,ends[0],drop),westArch(tb,ends[0],drop),westArch(tb,ends[1],drop),westArch(ta,ends[1],drop));
  }
 }
 for(const center of[.258,.5,.742]){
  // Three small stylised floral stamps repeat on the band; no exact copy
  // of the photographed motifs. Evaluate their profile on the arch itself.
  const pt=(r,a,d)=>westArch(center+r*Math.cos(a)/14,r*Math.sin(a),d);
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   b.beam(claveAp,pt(.024,a,.381),pt(.139,a,.381),.020,1,6);
   for(const s of[-1,1])b.beam(fileteAp,pt(.077,a,.395),pt(.178,a+s*.175,.395),.011,1,6);
  }
  for(let i=0;i<24;i++)b.beam(fileteAp,pt(.169,TAU*i/24,.392),pt(.169,TAU*(i+1)/24,.392),.013,1,5);
 }
 b.raw(calAp,limeAp);b.raw(fileteAp,goldAp);
 // Low relief read as an ochre-brown medallion. The flourish is schematic,
 // not a tracing of the original gilding or its iconography.
 b.cylinder(claveAp,-1.2,23.77,12,.46,.39,.14,24);
 const collarAp=new THREE.TorusGeometry(.36,.045,7,40);
 collarAp.rotateX(PI/2);collarAp.translate(-1.2,23.665,12);b.geom(fileteAp,collarAp);collarAp.dispose();
 const rosetteAngles=[...apse.slice(1,-1).map(([x,z])=>Math.atan2(z-12,x+1.2)),-PI/2];
 for(const a of rosetteAngles){
  const at=(r,dt=0)=>[-1.2+Math.cos(a+dt)*r,23.704-.12*r,12+Math.sin(a+dt)*r];
  b.beam(claveAp,at(.26),at(.98),.067,1,7);
  for(const sg of[-1,1]){
   b.beam(fileteAp,at(.33,sg*.21),at(.62,sg*.17),.025,1,5);
   b.beam(fileteAp,at(.62,sg*.17),at(.91,sg*.07),.022,1,5);
  }
  const [rx,ry,rz]=at(.98);b.cylinder(fileteAp,rx,ry,rz,.083,.061,.095,9);
 }
 for(const[x,z]of apse.slice(1,-1)){const dx=-1.2-x,dz=12-z,len=Math.hypot(dx,dz),px=x+dx/len*.50,pz=z+dz/len*.50;b.cylinder(K('pilares-abside','medieval','stone'),px,8.12,pz,.34,.38,16.24,8);b.cylinder(K('pilares-abside','mixed','trim'),px,16.13,pz,.45,.37,.32,8);}
 qa.vaultEnvelope={mainHeight:24,mainBays:3,shortHead:true,continuousBays:true,apseFacetsClosed:6,windowLunettes:true,decoratedWebs:true,lateralRise:{arcadeSide:18.75,chapelSide:16.2,metricStatus:'Interpretive transverse fit below the existing roof, not a surveyed vault profile.'},sourceKeys:['sm-cabrera-1987','sm-zaragoza-2000','sm-interior-photo-vaults']};
 // The low modern sanctuary screen visible in both 2011 and the published
 // 2026 photographs, not a reconstruction of the pre-1936 altarpiece.
 const screenFloor=.36,sx=-1.2,pres=(k)=>K('presbiterio','interpretation',k);
 // EGA26, figs. 3 and 6: the checker pattern continues around the altar.
 // Separate the two upward-facing triangles of the existing platform.
 // No second slab, new step, re-drawn border, or altered surface height.
 const altarDeck=b.boxGeo,altarDeckMatrix=new THREE.Matrix4().makeScale(11.4,.24,5.6).setPosition(sx,.24,13.3);
 for(const face of altarDeck.groups){
  const g=new THREE.BufferGeometry();
  for(const name of ['position','normal','uv']){
   const a=altarDeck.attributes[name],i=face.start*a.itemSize;
   g.setAttribute(name,new THREE.BufferAttribute(a.array.slice(i,i+face.count*a.itemSize),a.itemSize));
  }
  b.geom(pres(face.materialIndex===2?'dameroNaves':'paving'),g,altarDeckMatrix);
  g.dispose();
 }
 const screen=[[-4.86,14.64],[-2.13,15.56],[2.13,15.56],[4.86,14.64]];
 for(let i=0;i<3;i++){
  const [u0,z0]=screen[i],[u1,z1]=screen[i+1],x=sx+(u0+u1)/2,z=(z0+z1)/2;
  const w=Math.hypot(u1-u0,z1-z0),yaw=Math.atan2(z0-z1,u1-u0);
  wall(b,pres('negroRetablo'),{x,y:screenFloor+.16,z,w,h:1.88,d:.235,yaw,holes:i===1?[{w:1.12,h:1.44,y:.14}]:[]});
  b.box(pres('negroRetablo'),x,screenFloor+.085,z,w+.04,.17,.48,yaw);
  b.box(pres('trim'),x,screenFloor+2.075,z,w+.075,.18,.295,yaw);
  const fields=i===1?[[-1.40,.74],[1.40,.74]]:[[0,1.58]];
  for(const [u,ww]of fields){const[xx,zz]=onFace(x,z,yaw,u,-.126);
   b.box(pres('tablaDorada'),xx,screenFloor+1.05,zz,ww,1.04,.023,yaw);
  }
  if(i!==1){
   const[xx,zz]=onFace(x,z,yaw,(i===0?-1:1)*(w/2-.078),-.097);
   b.box(pres('trim'),xx,screenFloor+1.056,zz,.14,2.12,.28,yaw);
  }
 }
 const dz=15.44;
 ring(b,pres('negroRetablo'),{x:sx,y:screenFloor+.30,z:dz,w:1.11,h:1.43,t:.135,d:.11});
 shapeMesh(b,pres('huecoDorado'),path(arch(1.05,1.39)),sx,screenFloor+.30,15.72,.045);
 b.box(pres('trim'),sx,screenFloor+.34,15.24,1.22,.13,.69);
 const sagr=screenFloor+.40, tabZ=15.22;
 for(const [h,w,d,y,col]of[[.10,.83,.44,.05,'gold'],[.11,.76,.41,.154,'gold'],[.58,.53,.30,.48,'huecoDorado'],[.12,.77,.44,.815,'gold'],[.072,.70,.42,.911,'gold']])
  b.box(pres(col),sx,sagr+y,tabZ,w,h,d);
 for(const side of[-1,1]){
  const xx=sx+side*.328;
  b.cylinder(pres('gold'),xx,sagr+.476,tabZ-.14,.052,.059,.59,12);
  for(const yy of[.198,.760])b.box(pres('gold'),xx,sagr+yy,tabZ-.14,.135,.056,.14);
 }
 shapeMesh(b,pres('gold'),path(arch(.37,.53,false)),sx,sagr+.206,tabZ-.18,.037);
 for(const i of[-1,1])b.box(pres('huecoDorado'),sx+i*.095,sagr+.44,tabZ-.202,.018,.34,.014);
 ring(b,pres('huecoDorado'),{x:sx,y:sagr+.215,z:tabZ-.202,w:.327,h:.488,pointed:false,t:.024,d:.022});
 for(const sign of[-1,1]){
  const tx=sx+sign*.224;
  b.cylinder(pres('gold'),tx,sagr+.452,tabZ-.164,.024,.026,.441,10);
  b.box(pres('huecoDorado'),tx,sagr+.233,tabZ-.160,.063,.041,.070);
  b.box(pres('gold'),tx,sagr+.676,tabZ-.160,.061,.041,.070);
 }
 for(let i=0;i<12;i++){
  const t=i*TAU/12;
  b.beam(pres('huecoDorado'),[sx+.023*Math.cos(t),sagr+.43+.023*Math.sin(t),tabZ-.216],[sx+.057*Math.cos(t),sagr+.43+.057*Math.sin(t),tabZ-.216],.007,1,6);
 }
 b.cylinder(pres('gold'),sx,sagr+.98,tabZ,.14,.30,.082,20);
 for(let i=0;i<9;i++){
  const theta=PI*i/8,r=.22;
  b.beam(pres('gold'),[sx+.07*Math.cos(theta),sagr+1.05+.07*Math.sin(theta),tabZ-.07],[sx+r*Math.cos(theta),sagr+1.05+r*Math.sin(theta),tabZ-.07],.012,1,6);
 }
 // Location and stepped support of the figure are visible; identity details
 // and sculptural likeness are not reconstructed.
 for(const [yy,w,h]of[[2.14,1.21,.14],[2.247,.82,.11],[2.318,.58,.048]])b.box(pres('trim'),sx,screenFloor+yy,15.58,w,h,.58);
 const sy=screenFloor+2.342;
 b.cylinder(pres('gold'),sx,sy+.031,15.58,.113,.155,.065,12);
 b.cylinder(pres('pañoTalla'),sx,sy+.222,15.58,.106,.161,.32,10);
 b.cylinder(pres('pañoTalla'),sx,sy+.423,15.58,.088,.106,.081,10);
 const head=new THREE.SphereGeometry(.070,12,8),headM=new THREE.Matrix4().makeTranslation(sx,sy+.531,15.56);
 b.geom(pres('pañoTalla'),head,headM);head.dispose();
 b.beam(pres('pañoTalla'),[sx-.081,sy+.397,15.568],[sx-.155,sy+.26,15.49],.036,1,8);
 b.beam(pres('pañoTalla'),[sx+.08,sy+.395,15.568],[sx+.123,sy+.30,15.471],.036,1,8);
 // A restrained Mary-and-child silhouette; no facial likeness or exact
 // iconographic relief reconstructed from the photographs.
 const child=new THREE.SphereGeometry(.041,10,7);
 b.geom(pres('pañoTalla'),child,new THREE.Matrix4().makeTranslation(sx+.112,sy+.47,15.461));child.dispose();
 b.beam(pres('pañoTalla'),[sx+.122,sy+.421,15.465],[sx+.079,sy+.329,15.463],.032,1,8);
 for(const side of[-1,1]){
  for(let j=0;j<6;j++){
   const u=side*(.041+j*.011);
   b.beam(pres('pañoTalla'),[sx+u*.72,sy+.345,15.484+Math.abs(u)*.23],[sx+u*1.25,sy+.108,15.449+Math.abs(u)*.28],.012,.88+j*.025,5);
  }
 }
 for(let j=0;j<13;j++){
  const t=j*TAU/13;
  b.beam(pres('gold'),[sx+.068*Math.cos(t),sy+.533+.068*Math.sin(t),15.572],[sx+.111*Math.cos(t),sy+.533+.111*Math.sin(t),15.572],.0055,1,6);
 }
 // Freestanding dark stone mensa with a plain linen cloth. Ritual furniture
 // and temporary holders are deliberately not fixed to the pavement.
 const altarZ=12.92,top=screenFloor+.92;
 b.box(pres('negroRetablo'),sx,screenFloor+.055,altarZ,3.43,.11,1.22);
 for(const u of[-1.18,1.18]){
  b.box(pres('negroRetablo'),sx+u,screenFloor+.465,altarZ,.41,.82,.68);
  for(const yy of[.104,.198,.823])b.box(pres('negroRetablo'),sx+u,screenFloor+yy,altarZ,.51,.051,.77);
 }
 b.box(pres('negroRetablo'),sx,top-.084,altarZ,3.50,.19,1.12);
 b.box(pres('linoAltar'),sx,top+.018,altarZ,3.57,.030,1.16);
 const linen=[],bottom=x=>top-.44+.009*Math.sin(x*11)+.004*Math.sin(x*39);
 for(let j=0;j<90;j++){
  const x=-1.79+j*3.58/90,z=-1.79+(j+1)*3.58/90,at=(u,y)=>[sx+u,y,altarZ-.588-.007*Math.sin(u*19)];
  quad(linen,at(x,bottom(x)),at(z,bottom(z)),at(z,top+.030),at(x,top+.030));
 }
 for(const side of[-1,1]){
  const x=sx+side*1.79,p0=[x,top-.416,altarZ-.583],p1=[x,top-.345,altarZ+.583];
  quad(linen,p0,p1,[x,top+.03,p1[2]],[x,top+.03,p0[2]]);
 }
 b.raw(pres('linoAltar'),linen);
 const edge=[],edgeUV=[];
 for(let j=0;j<72;j++){
  const x=-1.79+j*3.58/72,u=-1.79+(j+1)*3.58/72,z=x=>altarZ-.596-.007*Math.sin(x*19);
  quad(edge,[sx+x,bottom(x)-.071,z(x)],[sx+u,bottom(u)-.071,z(u)],
   [sx+u,bottom(u)+.009,z(u)],[sx+x,bottom(x)+.009,z(x)]);
  edgeUV.push(j/6,0,(j+1)/6,0,(j+1)/6,1,j/6,0,(j+1)/6,1,j/6,1);
 }
 const edgeKey=pres('orlaAltar');
 b.raw(edgeKey,edge);b.parts.get(edgeKey).u.splice(0,edgeUV.length,...edgeUV);
 qa.sanctuaryFittings={existingPlatformUnchanged:true,screen:'Three sections with dark veined stone and four ochre panels',iconography:'Interpretive silhouette only; not the historical altarpiece or a surveyed position.',approximate:true};
 // Reversible furnishing only establishes human scale and a central aisle.
 // Its count/layout is schematic; it is not an inventory of movable heritage.
 // Only the raised, pointed head of the aisle-end cheek seen in the
 // April 2024 photographs. Seat, supports, back and occupied plan are
 // unchanged; the full foot of the cheek is not inferred.
 const pewHead=path([[.144,1.151],[.292,1.151],[.292,1.190],[.257,1.233],
  [.190,1.316],[.131,1.247],[.128,1.189]]);
 let pewCount=0;
 for(let z=-21.5;z<7.0;z+=1.8){
  if(Math.abs(z-.35)<2.0)continue;
  for(const x of[-4.75,2.35]){
   const wood=K('bancos','interpretation','wood');
   b.box(wood,x,.60,z,4.45,.11,.52);b.box(wood,x,.91,z-.26,4.45,.57,.105);
   for(const dx of[-1.65,1.65])b.box(wood,x+dx,.35,z,.11,.48,.46);
   for(const end of[-2.169,2.169])shapeMesh(b,wood,pewHead,x+end,0,z,.104,PI/2,.83);
   pewCount++;
  }
 }
 qa.furnishings={pewCount,interpretive:true,centralAisleWidthM:2.65,crossAisleAtLocalZ:.35,sourceKeys:['sm-interior-photo-east','sm-interior-photo-west'],note:'Schematic seating for scale; no claim to the current number or movable-heritage inventory.'};

 // Three height levels, tiled roofs and round drainage bridges. These bridges
 // are not presented as correctly calculated Gothic flying buttresses.
 for(const[x0,x1,y0,y1,central]of[[-8.2,-1.2,25.2,27.7,true],[-1.2,5.8,27.7,25.2,true],[-16.5,-8.55,16.9,22.5,false],[6.15,14.4,22.5,16.9,false],[-21.9,-16.5,13.7,16.0,false],[14.4,19.8,16.0,13.7,false]])roof(b,K('cubiertas','mixed','tiles'),{x0,x1,z0:-27.25,z1:central?8.8:14.9,y0,y1});
 b.beam(K('remates-cubierta','mixed','tiles'),[-1.2,27.85,-27.25],[-1.2,27.85,14.85],.10);
 for(const side of[-1,1])for(const z of[-15.65,-3.45,8.8]){
  const inner=side>0?6.1:-8.5,outer=side>0?14.2:-16.4,w=Math.abs(outer-inner),cx=(inner+outer)/2,points=side>0?[[-w/2,16.45],[w/2,16.45],[w/2,18.1],[-w/2,24.15]]:[[-w/2,16.45],[w/2,16.45],[w/2,24.15],[-w/2,18.1]];
  const sh=path([points[1],points[2],points[3],points[0],...arch(w-1.05,(w-1.05)/2,false).map(([u,v])=>[u,v+16.45])]);shapeMesh(b,K('puentes-agua','mixed','stone'),sh,cx,0,z,.72,0);
  b.box(K('contrafuertes','mixed','stone'),outer,9.3,z,1.35,18.6,1.1);b.box(K('contrafuertes','modern','trim'),outer,18.78,z,1.6,.35,1.35);b.cylinder(K('contrafuertes','modern','trim'),outer,19.3,z,.14,.3,.7,6);
  b.beam(K('puentes-agua','mixed','trim'),[inner,24.3,z],[outer,18.4,z],.12);b.box(K('gargolas','mixed','stone'),outer+side*.65,17.95,z,1.1,.25,.32,0,.8);
 }
 // Carrer dels Cavallers: the first complete paired outlet toward the
 // feet after the north portal. The upper piece is unchanged. Register only
 // the lower projection to the modelled cornice, not to an inferred survey.
 {
  const z=-3.45,face=20,top=13.63,k=K('gargola-cavallers-baja','mixed','stone');
  const end=(x,low,high,w)=>[[x,low,z-w],[x,high,z-w],[x,high,z+w],[x,low,z+w]];
  const root=end(face-.18,top-.23,top-.055,.21),tip=end(face+.65,top-.265,top-.09,.15),p=[];
  quad(p,root[3],root[2],root[1],root[0]);quad(p,tip[0],tip[1],tip[2],tip[3]);
  for(let i=0;i<4;i++){const j=(i+1)%4;quad(p,root[i],root[j],tip[j],tip[i]);}
  b.raw(k,p,.88);
 }
 // Both tiled lanterns are distinguishable in registered PNOA flights;
 // the 2025 true ortho supports the south footprint, grading north shadow
 // as weaker evidence. Only the north side retains its existing anchor.
 const roofAtLantern=(x,side)=>side==='evangelio'
  ?22.5+(16.9-22.5)*(x-6.15)/(14.4-6.15)
  :16.9+(22.5-16.9)*(x+16.5)/(-8.55+16.5);
 const feetLanterns=[
  {id:'cupula',side:'evangelio',x:10.20,z:-21.20,r:1.26,h:3.53,form:'ball'},
  {id:'linterna-epistola',side:'epistola',x:-10.28,z:-18.05,r:1.22,h:3.51,form:'cross'}
 ];
 for(const {id,side,x,z,r,h,form}of feetLanterns){
  const level=roofAtLantern(x,side);const stone=K(id,'modern','stone'),trim=K(id,'modern','trim');
  const glaze=K(id,'modern','blauLlanterna'),ridge=K(id,'modern','relleuLlanterna'),niche=K(id,'modern','buitLlanterna'),metal=K(id,'modern','metal');
  const at=(a,rad,y)=>[x+Math.sin(a)*rad,y,z+Math.cos(a)*rad],baseTop=level+.72,drumTop=level+1.93;
  const bath=[];
  for(let i=0;i<8;i++){
   const a=PI/8+i*PI/4,beta=a+PI/4,A=at(a,r,baseTop),B=at(beta,r,baseTop);
   quad(bath,[A[0],roofAtLantern(A[0],side)-.055,A[2]],[B[0],roofAtLantern(B[0],side)-.055,B[2]],B,A);
  }
  b.raw(stone,bath,.93);
  b.cylinder(trim,x,baseTop+.062,z,r*1.04,r*1.08,.124,8);
  b.cylinder(stone,x,(baseTop+drumTop)/2+.018,z,r*.84,r*.92,drumTop-baseTop,8,.95);
  for(let i=0;i<4;i++){
   const a=i*PI/2+PI/8; // the four major faces of the octagonal drum
   const c=Math.cos(a),s=Math.sin(a),rFace=r*.845,fx=x+s*rFace,fz=z+c*rFace;
   // Recesses read as dark and shallow. No unverified open window through the roof.
   shapeMesh(b,niche,path(arch(r*.47,.65,false)),fx,baseTop+.22,fz,.028,a,.91);
   ring(b,trim,{x:fx+s*.022,z:fz+c*.022,y:baseTop+.19,w:r*.49,h:.69,yaw:a,
    pointed:false,openBase:true,t:.060,d:.059});
   for(const u of[-r*.29,r*.29]){
    const [px,pz]=onFace(fx,fz,a,u,.030);
    b.box(trim,px,baseTop+.54,pz,.094,.82,.14,a);
    for(const [dy,w]of[[.16,.135],[.94,.139]])b.box(trim,px,baseTop+dy,pz,w,.107,.18,a);
   }
  }
  b.cylinder(trim,x,drumTop-.043,z,r*1.04,r*.91,.15,8);
  b.cylinder(trim,x,drumTop+.071,z,r*1.12,r*1.04,.094,8);
  const t0=drumTop+.105,t1=level+h-.22;
  const surface=(a,t)=>{
   const cap=Math.pow(Math.cos(t*PI/2),.78);
   const rip=.995+.032*Math.cos(16*a)*(1-t*.58);
   return at(a,r*(1.105*cap+.038*t)*rip,t0+(t1-t0)*t);
  };
  // Broad glazed blue courses and raised seams with subdued tonal variation.
  for(let j=0;j<12;j++){
   const row=[];
   for(let i=0;i<48;i++){
    const a=TAU*i/48,beta=TAU*(i+1)/48;
    quad(row,surface(a,j/12),surface(beta,j/12),surface(beta,(j+1)/12),surface(a,(j+1)/12));
   }
   b.raw(glaze,row,.86+.13*noise(j*9+(side==='epistola'?253:41)));
  }
  for(let i=0;i<16;i++){
   const a=TAU*i/16;
   for(let j=0;j<14;j++){
    const A=surface(a,j/14),B=surface(a,(j+1)/14);A[1]+=.019;B[1]+=.019;
    b.beam(ridge,A,B,.020*(1-j/26),.84+i%4*.041,5);
   }
  }
  b.cylinder(trim,x,t1+.032,z,.116,.153,.14,10);
  if(form==='cross'){
   b.cylinder(metal,x,t1+.226,z,.021,.028,.33,7);
   b.beam(metal,[x-.123,t1+.286,z],[x+.123,t1+.286,z],.022,1,7);
  }else{
   const sphere=new THREE.SphereGeometry(.100,10,7);
   b.geom(metal,sphere,new THREE.Matrix4().makeTranslation(x,t1+.175,z));sphere.dispose();
  }
 }
 qa.roofLanterns=feetLanterns.map(({id,side,x,z,r,h})=>({id,side,x,z,r,h,
  base:roofAtLantern(x,side),dimensionStatus:'Plan visually registered from two PNOA flights and ICV; height and moulding inferred, not surveyed.',
  documentary:['Cabrera 1987','PNOA 2021/2024','ICV 2025']}));

 // West front: the photographs show a tall, flat-topped central screen and
 // stepped lateral wings. Its outline does not follow the six roof pitches.
 // The niches and mouldings are visual approximations, registered to the same
 // door/ground anchors; the public terraces and stairs belong to context.
 const westSilhouette=[[-21.55,0],[19.42,0],[19.42,13.85],[14.4,13.85],[14.4,17.35],[6.15,17.35],[6.15,28.1],[-8.55,28.1],[-8.55,20.4],[-16.5,20.4],[-16.5,13.85],[-21.55,13.85]];
 const westProfile=path(westSilhouette.map(([x,y])=>[-(x+1.1),y])),nicheY=8.35,nicheH=3.65,nicheW=2.35;
 westProfile.holes.push(path(rect(3.85,5.25).map(([u,v])=>[u,v+.12]).reverse(),THREE.Path));
 westProfile.holes.push(path(arch(nicheW,nicheH,false).map(([u,v])=>[u,v+nicheY]).reverse(),THREE.Path));
 shapeMesh(b,K('muro-occidental','modern','stone'),westProfile,-1.1,0,-27.68,.85,PI,1,.12);
 const west=K('portada-principal','modern','trim'),faceZ=-28.18;
 // Two orders of attached composite pilasters. Preserve the spacing and
 // opening anchors; model the stone head and its shallow carving separately
 // from the shaft so the scrolls do not get swallowed by a full-height box.
 const compoundCapital=(x,y,z,s=1)=>{
  const body=[],n=24;
  const levels=[[0,.235,.273],[.057,.260,.308],[.101,.239,.283],[.245,.264,.307],[.414,.316,.349],
   [.490,.345,.366],[.541,.328,.352],[.567,.359,.384],[.606,.390,.411],[.637,.390,.411],[.661,.351,.363]];
  const perimeter=(level,i)=>{
   const [h,w,d]=level,a=TAU*i/n,cs=Math.cos(a),sn=Math.sin(a);
   return[x+s*w*Math.sign(cs)*Math.abs(cs)**.37,y+s*h,z+s*d*Math.sign(sn)*Math.abs(sn)**.42];
  };
  for(let i=0;i<n;i++)for(let j=1;j<levels.length;j++)quad(body,perimeter(levels[j-1],i),perimeter(levels[j-1],i+1),perimeter(levels[j],i+1),perimeter(levels[j],i));
  for(let i=0;i<n;i++)body.push(x,y+s*levels.at(-1)[0],z,...perimeter(levels.at(-1),i),...perimeter(levels.at(-1),i+1));
  b.raw(west,body,.86);
  const carving=[],point=(u,v,d)=>[x+s*u,y+s*v,z-s*d];
  // Three flaring leaf tongues merge into the bell rather than attaching
  // separate discs. Their channels have a lower ridge and finer margins.
  for(const [u,spread]of[[0,0],[-.151,-.057],[.151,.057]]){
   const leaf=(j,v)=>{
    const t=j/11,opening=.036+.032*Math.sin(PI*t);
    const crest=Math.max(0,1-v*v)**.8;
    const edge=.294+.066*t;
    const x0=u+spread*t+v*opening*(1-.83*t**3);
    return point(x0,.082+.302*t+.024*v*v*Math.sin(PI*t),edge+crest*(.030+.024*Math.sin(PI*t))+.012*(1-v*v)*Math.cos(5*PI*t));
   };
   for(let j=0;j<11;j++)for(let k=0;k<8;k++)quad(carving,leaf(j,k/4-1),leaf(j+1,k/4-1),leaf(j+1,(k+1)/4-1),leaf(j,(k+1)/4-1));
  }
  b.raw(west,carving,.90);
  for(const side of[-1,1]){
   const curve=[];
   for(let i=0;i<=36;i++){
    const t=i/36,angle=-1.38+TAU*1.14*t,r=.116*(1-t)**.88+.008;
    curve.push(new THREE.Vector3(...point(side*(.272+r*Math.cos(angle)),.443+r*Math.sin(angle)*.83,.354+.086*Math.sin(PI*.76*t))));
   }
   const scroll=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(curve),36,.025*s,7,false);
   b.geom(west,scroll,ID,.94);scroll.dispose();
  }
 };
 for(const side of[-1,1])for(const spread of[2.85,4.15]){
  const x=-1.1+side*spread;
  b.box(west,x,3.43,faceZ,.43,6.56,.54);
  b.box(west,x,1.0,faceZ,.76,1.76,.75);
  b.box(west,x,1.92,faceZ,.87,.18,.83);
  compoundCapital(x,6.64,faceZ);
  b.box(west,x,7.357,faceZ,.525,.124,.659,0,.92);
  b.box(west,x,7.416,faceZ,.63,.055,.716,0,.90);
 }
 for(const side of[-1,1])b.box(west,-1.1+side*2.16,2.86,faceZ-.06,.37,5.50,.46);
 const lintel=[[-3.45,5.72],[-2.08,5.72],[-2.08,6.15],[-.95,6.15],[-.95,5.85],[.95,5.85],[.95,6.15],[2.08,6.15],[2.08,5.72],[3.45,5.72]];
 // The acodado stone surround has stepped faces, not a row of round rods.
 // Offset each right-angle corner once so adjacent runs have one mitred joint.
 const surround=[],rails=[[-.184,-.055],[-.132,-.162],[-.090,-.223],[-.045,-.292],[.038,-.297],[.082,-.241],[.128,-.198],[.175,-.075]];
 const along=(a,d)=>[Math.sign(d[0]-a[0]),Math.sign(d[1]-a[1])];
 const atRail=(i,[offset,d])=>{
  const A=lintel[i],U=i?along(lintel[i-1],A):[1,0],V=i+1<lintel.length?along(A,lintel[i+1]):[1,0];
  const dx=U[0]===V[0]?U[0]:U[0]+V[0],dy=U[1]===V[1]?U[1]:U[1]+V[1];
  return[-1.1+A[0]-dy*offset,A[1]+dx*offset,faceZ+d];
 };
 for(let i=0;i<lintel.length-1;i++)for(let j=1;j<rails.length;j++)quad(surround,atRail(i,rails[j-1]),atRail(i+1,rails[j-1]),atRail(i+1,rails[j]),atRail(i,rails[j]));
 for(const i of[0,lintel.length-1])for(let j=1;j<rails.length;j++)surround.push(-1.1+lintel[i][0],lintel[i][1],faceZ-.02,...atRail(i,rails[j-1]),...atRail(i,rails[j]));
 b.raw(west,surround,.92);
 // Joanbanjo (2011) and politronko (published 2025) show the same
 // horizontal cornice returning behind the two paired pilasters.
 // Only its middle face recedes: retain the course levels, backs,
 // original end limits and pilaster contacts. Depth is interpretive.
 const westCorniceStage=(y,w,h,d,returnDepth)=>{
  const x=-1.1,end=w*.5,shoulder=2.28,front=faceZ-d*.5,back=faceZ+d*.5,inset=front+returnDepth;
  flatSolid(b,west,[
   [x-end,back],[x-end,front],[x-shoulder,front],[x-shoulder,inset],
   [x+shoulder,inset],[x+shoulder,front],[x+end,front],[x+end,back]
  ],y-h*.5,h);
 };
 for(const[y,w]of[[7.55,10.1],[7.88,10.6]]){
  westCorniceStage(y,w,.27,.80,.154);
  westCorniceStage(y+.20,w+.20,.15,.95,.188);
 }
 // Empty, physically recessed shell niche. A dark plate over an uncut wall
 // cannot describe its concavity and used to read as a painted black opening.
 ring(b,west,{x:-1.1,y:nicheY,z:faceZ,w:nicheW,h:nicheH,t:.20,d:.38,yaw:PI,pointed:false});
 const niche=[],nicheRadius=nicheW/2,depth=.70,front=-28.11,spring=nicheY+nicheH-nicheRadius;
 for(let i=0;i<32;i++){const t0=-PI/2+i*PI/32,t1=-PI/2+(i+1)*PI/32,P=(t,y)=>[-1.1+nicheRadius*Math.sin(t),y,front+depth*Math.cos(t)];quad(niche,P(t0,nicheY),P(t1,nicheY),P(t1,spring),P(t0,spring));}
 const shell=(t,phi)=>[-1.1+nicheRadius*Math.cos(phi)*Math.sin(t),spring+nicheRadius*Math.sin(phi),front+depth*Math.cos(phi)*Math.cos(t)];
 for(let i=0;i<32;i++)for(let j=0;j<12;j++)quad(niche,shell(-PI/2+i*PI/32,j*PI/24),shell(-PI/2+(i+1)*PI/32,j*PI/24),shell(-PI/2+(i+1)*PI/32,(j+1)*PI/24),shell(-PI/2+i*PI/32,(j+1)*PI/24));
 b.raw(K('portada-principal','modern','stone'),niche,.92);
 b.box(west,-1.1,nicheY+.02,front+.35,nicheW,.16,.74);
 for(let i=1;i<12;i++){const theta=-PI/2+i*PI/12;let prev;for(let j=0;j<=18;j++){const p=shell(theta,j*PI/36);p[2]-=.035;if(prev)b.beam(west,prev,p,.025,.88,6);prev=p;}}
 for(const spread of[-3.2,-2.0,2.0,3.2]){
  const x=-1.1+spread,inner=Math.abs(spread)<3;
  b.box(west,x,10.02,faceZ,inner?.365:.415,3.32,inner?.475:.546);
  b.box(west,x,8.46,faceZ,.64,.34,.68,0,.90);
  b.box(west,x,8.65,faceZ,.71,.075,.735,0,.93);
  compoundCapital(x,11.67,faceZ,inner?.83:.79);
  if(inner){
   // The two inner pilasters project a shorter rounded shoulder just
   // below their capitals, distinct from the uninterrupted outer shafts.
   const shoulder=new THREE.SphereGeometry(1,14,9);
   b.geom(west,shoulder,new THREE.Matrix4().compose(new THREE.Vector3(x,11.28,faceZ-.16),new THREE.Quaternion(),new THREE.Vector3(.37,.121,.244)),.88);
   shoulder.dispose();
  }
 }
 // The side ornaments are backed by stone and seated on the same ledge.
 // The documented fluted finials are represented without invented figures.
 const finialBlank=new THREE.SphereGeometry(1,14,9);
 const ornament=(x,y,z,sx,sy,sz,tint=.92,angle=0)=>b.geom(west,finialBlank,new THREE.Matrix4().compose(
  new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),angle),new THREE.Vector3(sx,sy,sz)),tint);
 for(const side of[-1,1]){
  const x=-1.1+side*4.12,twin=-1.1+side*2.74;
  b.box(west,twin,12.25,faceZ,2.52,.25,.81);b.box(west,twin,12.44,faceZ,2.65,.15,.93);
  b.box(west,x,8.52,faceZ,.63,.36,.63,0,.91);
  b.box(west,x,8.75,faceZ,.69,.12,.76);
  b.box(west,x,8.95,faceZ,.42,.29,.51,0,.90);
  b.box(west,x,9.133,faceZ,.55,.09,.65);
  b.cylinder(west,x,9.30,faceZ,.145,.215,.23,10,.89);
  ornament(x,9.61,faceZ-.06,.27,.25,.263,.91);
  for(let i=0;i<8;i++){
   const a=i*TAU/8;
   ornament(x+.155*Math.cos(a),9.62,faceZ-.06+.147*Math.sin(a),.092,.217,.092,.89,-.30*Math.cos(a));
  }
  b.cylinder(west,x,9.86,faceZ,.224,.176,.13,10,.93);
  b.cylinder(west,x,10.005,faceZ,.045,.155,.16,8,.88);
  const trail=path([[0,8.73],[.23,8.79],[.43,9.17],[.48,9.53],[.44,10.23],[.37,10.79],[.235,10.68],[.14,10.33],[.19,9.95],[0,9.66]].map(([u,v])=>[side*u,v]));
  const branch=-1.1+side*3.48;
  shapeMesh(b,west,trail,branch,0,faceZ,.42,0,.90);
  for(const [u,y,angle]of[[.16,9.10,.28],[.29,9.47,-.25],[.30,9.85,.29],[.31,10.15,-.41],[.31,10.41,.4],[.31,10.58,-.35]]){
   ornament(branch+side*u,y,faceZ-.253,.099,.156,.073,.93,side*angle);
  }
  const cap=side>0?-1.1+3.62:-1.1-3.62,pyramid=-1.1+side*2.07;
  b.box(west,cap,12.64,faceZ,.44,.28,.48);
  b.cylinder(west,cap,12.88,faceZ,.085,.13,.21,10);
  ornament(cap,13.07,faceZ,.149,.158,.146);
  b.box(west,pyramid,12.62,faceZ,.47,.24,.49);
  b.cylinder(west,pyramid,13.00,faceZ,0,.26,.56,4);
 }
 // Nested sandstone profiles arch over the upper panel; the side cornice
 // terminates at the springing rather than crossing in front of this panel.
 const crown=[],crownRims=[[2.15,1.52,-.126],[2.12,1.49,-.267],[2.047,1.412,-.362],[1.975,1.344,-.417],[1.907,1.276,-.368],[1.841,1.221,-.252]];
 const crownAt=(a,[w,h,d])=>[-1.1+w*Math.cos(a),12.49+h*Math.sin(a),faceZ+d];
 for(let i=0;i<42;i++)for(let j=1;j<crownRims.length;j++){
  const a=i*PI/42,c=(i+1)*PI/42,L=crownRims[j-1],R=crownRims[j];
  quad(crown,crownAt(a,L),crownAt(c,L),crownAt(c,R),crownAt(a,R));
 }
 b.raw(west,crown,.92);
 b.box(west,-1.1,14.040,faceZ,.405,.159,.49);
 b.cylinder(west,-1.1,14.25,faceZ,.085,.208,.28,10);
 ornament(-1.1,14.53,faceZ,.254,.241,.25);
 for(let i=0;i<10;i++){
  const a=i*TAU/10;
  ornament(-1.1+.154*Math.cos(a),14.53,faceZ+.154*Math.sin(a),.091,.222,.091,.87,-.20*Math.cos(a));
 }
 b.cylinder(west,-1.1,14.81,faceZ,0,.12,.14,9);
 finialBlank.dispose();
 // Western stone cartouche: on the photograph the plaque is recessed behind
 // a thick carved border; it is not a plain oval tubular moulding. Motifs
 // below are an approximate foliate reading, not a tracing or new lettering.
 const sealX=-1.1,sealY=6.44,seal=K('portada-principal','modern','cartouche'),countSeal=80;
 const outlinePoint=(a,w,h,z,n=1)=>{
  const cos=Math.cos(a),sin=Math.sin(a);
  return[sealX+w*Math.sign(cos)*Math.abs(cos)**n,sealY+h*Math.sign(sin)*Math.abs(sin)**n,z];
 };
 const outlineSeal=(a,stage)=>{
  const t=(Math.cos(6*a)*.045+Math.sin(10*a)*.026),c=Math.sin(a),s=Math.max(0,c),top=s**8*.058,lower=Math.max(0,-c)**10*.088;
  if(stage===0)return outlinePoint(a,(.786+t)*.97,.585+top+lower,faceZ-.183,.84);
  if(stage===1)return outlinePoint(a,.787+t,.585+top+lower,faceZ-.286,.88);
  if(stage===2)return outlinePoint(a,.695+t*.57,.515+top*.77+lower*.65,faceZ-.405,.91);
  if(stage===3)return outlinePoint(a,.555+t*.22,.374+top*.58,faceZ-.369,.73);
  return outlinePoint(a,.500,.332,faceZ-.249,.69);
 };
 const crownRim=[],field=[];
 for(let i=0;i<countSeal;i++){
  const a=i*TAU/countSeal,c=(i+1)*TAU/countSeal;
  for(let j=0;j<4;j++)quad(crownRim,outlineSeal(a,j),outlineSeal(c,j),outlineSeal(c,j+1),outlineSeal(a,j+1));
  field.push(sealX,sealY,faceZ-.249,...outlineSeal(a,4),...outlineSeal(c,4));
 }
 b.raw(west,crownRim,.82);
 b.raw(seal,field,1.0);
 // Low rounded lobes worked into the band, with tighter foliate clusters
 // at the foot and shoulders. No separate projections outside the stone.
 const leafBlank=new THREE.SphereGeometry(1,12,8),leafMatrix=new THREE.Matrix4(),leafQuat=new THREE.Quaternion(),leafAxis=new THREE.Vector3(0,0,1);
 for(const [a,spread]of[[.15,.85],[.46,1],[.80,1],[1.13,.91],[1.58,1.12],[1.99,.96],[2.43,.97],[2.84,.85],[3.22,.84],[3.58,.89],[3.99,.94],[4.30,1.02],[4.71,1.2],[5.06,1.04],[5.43,.94],[5.9,.86]]){
  const q=outlineSeal(a,2),angle=a+PI/2;
  for(const d of[-1,1]){
   const u=angle+d*.66,dx=Math.cos(angle)*d*.046,dy=Math.sin(angle)*d*.046;
   leafQuat.setFromAxisAngle(leafAxis,u);
   leafMatrix.compose(new THREE.Vector3(q[0]+dx,q[1]+dy,faceZ-.399),leafQuat,new THREE.Vector3(.119*spread,.051*spread,.043));
   b.geom(west,leafBlank,leafMatrix,d>0?.83:.79);
  }
  leafQuat.setFromAxisAngle(leafAxis,angle);
  leafMatrix.compose(new THREE.Vector3(q[0],q[1],faceZ-.408),leafQuat,new THREE.Vector3(.072*spread,.049*spread,.043));
  b.geom(west,leafBlank,leafMatrix,.86);
 }
 leafBlank.dispose();
 // Upper blind window and the horizontal parapet shown in every supplied view.
 const upper=K('muro-occidental','modern','trim');b.box(K('muro-occidental','mixed','plaster'),-1.1,23.0,-28.14,2.65,3.50,.08);
 for(const side of[-1,1])b.box(upper,-1.1+side*1.49,23.0,-28.24,.24,3.88,.31);
 for(const y of[21.10,24.90])b.box(upper,-1.1,y,-28.24,3.21,.24,.34);
 b.box(upper,-1.1,25.12,-28.30,3.65,.23,.47);
 // Tarongers, south of the ornamental portal: Joanbanjo (2011) and the
 // April 2024 oblique show a narrow projecting stone course beside the
 // shafts of the upper order. Keep it separate from the portal cornice
 // and the wing roof; the unreconciled north arm and returns stay out.
 // The simple profile is visually registered, not a measured section.
 b.box(upper,-13.68,11.58,-28.19,15.46,.21,.23,0,.81);
 const tops=[[-21.55,-16.5,13.85],[-16.5,-8.55,20.4],[-8.55,6.15,28.1],[6.15,14.4,17.35],[14.4,19.42,13.85]];
 for(const[x0,x1,y]of tops){b.box(upper,(x0+x1)/2,y+.08,-27.88,x1-x0+.14,.26,1.02);b.box(K('muro-occidental','modern','stone'),(x0+x1)/2,y+.43,-27.67,x1-x0,.46,.72);}
 // The horizontal screens conceal most of the roofs, but the steeper inner
 // parts still need a recessed gable end. Close only the exposed triangles;
 // the shared roof edge has no second coplanar roof cap or invented new pitch.
 const gableEnds=[];for(const[x0,x1,y0,y1,screen]of[[-16.5,-8.55,16.9,22.5,20.4],[6.15,14.4,22.5,16.9,17.35],[-21.9,-16.5,13.7,16.0,13.85],[14.4,19.8,16.0,13.7,13.85]]){
  const bottom=screen+.40,cross=x0+(bottom-y0)*(x1-x0)/(y1-y0),p=y1>y0?[[cross,bottom,-27.25],[x1,bottom,-27.25],[x1,y1,-27.25]]:[[x0,bottom,-27.25],[cross,bottom,-27.25],[x0,y0,-27.25]];
  gableEnds.push(...p.flat());
 }
 b.raw(K('cierres-cubierta','interpretation','stone'),gableEnds,.93);
 for(const x of[-8.55,-4.88,-1.2,2.48,6.15]){b.box(upper,x,28.83,-27.67,.47,.30,.50);b.cylinder(upper,x,29.22,-27.67,.15,.28,.48,8);}
 for(const[x,y]of[[-21.55,13.85],[-16.5,20.4],[14.4,17.35],[19.42,13.85]])b.cylinder(upper,x,y+.99,-27.67,0,.26,.72,4);
 const westDoorLeaves=doorLeaves(b,K,{id:'portada-principal',x:-1.1,z:-27.66,y:.12,yaw:PI,w:3.71,h:5.16,finish:'brass'});
 recordOpening('portada-principal',-1.1,2.4,-29.0,PI,3.6,4.8,2.5,'door');plan('portada-principal',[[-6,-28.3],[4,-28.3],[4,-27.4],[-6,-27.4]],'portal','modern');
 qa.westFacade={doorLeaves:westDoorLeaves,silhouette:westSilhouette,centralParapetY:28.1,doorAnchor:frame.westThreshold,niche:{centerX:-1.1,baseY:nicheY,width:nicheW,height:nicheH,depth,empty:true},stairsOwnedBy:'santa-maria-context',sourceKeys:['sm-cabrera-1987','sm-west-photo'],metricStatus:'Silhouette and composition from photographs; secondary dimensions approximate.'};

 // The tower rises from the lower plaza, independently of the church floor.
 const tw=project(...record.towerCoordinate),tp=toLocal(tw.x,tw.z),tx=tp.x,tz=tp.z,towerStreet=heightAt(tw.x,tw.z),towerBottom=towerStreet-base,towerTop=towerBottom+58;
 const towerPoly=record.towerFootprint.slice(0,-1).map(p=>{const q=project(...p);return toLocal(q.x,q.z);}),tminX=Math.min(...towerPoly.map(p=>p.x)),tmaxX=Math.max(...towerPoly.map(p=>p.x)),tminZ=Math.min(...towerPoly.map(p=>p.z)),tmaxZ=Math.max(...towerPoly.map(p=>p.z)),twid=tmaxX-tminX,tdepth=tmaxZ-tminZ;
 // Hollow masonry base, with the medieval chapel window still within it.
 wall(b,K('campanario-base','modern','stone'),{x:tmaxX,z:tz,w:tdepth,h:17.25-towerBottom,y:towerBottom,yaw:PI/2,holes:[{u:0,w:.88,h:7.2,y:5.0-towerBottom}]});
 for(const[x,z,w,yaw]of[[tminX,tz,tdepth,-PI/2],[tx,tminZ,twid,PI],[tx,tmaxZ,twid,0]])wall(b,K('campanario-base','modern','stone'),{x,z,w,h:17.25-towerBottom,y:towerBottom,yaw});
 campanarBaseLancet(b,K,{x:tmaxX+.47,y:5,z:tz,w:.88,h:7.2,yaw:PI/2});recordOpening('ventana-base-torre',tmaxX+1.15,8,tz,PI/2,.6,4,2.6);
 const shaftTop=31.15,belfryTop=40.7,shaftBase=17.25;
 // Shift the documented 58 m silhouette down by the street/floor difference.
 const ty=y=>y+towerBottom;
 // Upper stages reference the tower's own ground; first stage begins at the
 // church roofline through a slightly taller conserved ashlar lower body.
 const brickStart=ty(20.2),clockY=ty(29),belfryBase=ty(32.1),roofY=ty(41.3);
 for(const[y0,y1]of[[brickStart,belfryBase]]){
  wall(b,K('campanario','contemporary','brick'),{x:tx,z:tz+tdepth/2,w:twid,h:y1-y0,y:y0,d:.65});
  wall(b,K('campanario','contemporary','brick'),{x:tx,z:tz-tdepth/2,w:twid,h:y1-y0,y:y0,d:.65,yaw:PI});
  // Two dated Plaça photographs show the red clock panel flanked by
  // broad pale ashlar. Apply only that outer face above its lower cornice;
  // the lower toothed stage and the walls on the unseen sides stay intact.
  for(const side of[-1,1])wall(b,K('campanario','contemporary','brick'),{x:tx+side*twid/2,z:tz,w:tdepth,h:y1-y0,y:y0,d:.65,yaw:side*PI/2,
   frontStone:side===1?{start:ty(25.8)-y0,clearHalf:tdepth*.352}:null});
 }
 for(const x of[tx-twid/2,tx+twid/2])for(const z of[tz-tdepth/2,tz+tdepth/2]){b.box(K('campanario','contemporary','trim'),x,(brickStart+roofY)/2,z,.58,roofY-brickStart,.58);for(let y=brickStart+.3;y<belfryBase-5;y+=.55){b.box(K('campanario','contemporary','trim'),x,y,z,.92,.24,.82,0,.92);}}
 for(const y of[brickStart,ty(25.8),belfryBase,roofY])cornice(b,K('campanario','contemporary','trim'),tx,tz,twid+.12,tdepth+.12,y);
 // Joanbanjo and reidrac show the dial on the north-east face only;
 // no second dial on the adjacent head-side brick facade.
 qa.clockFace=clock(b,K,tx+twid/2+.36,clockY,tz,PI/2,1.02);
 for(let side=0;side<4;side++){
  const a=side*PI/2,x=tx+Math.sin(a)*twid/2,z=tz+Math.cos(a)*tdepth/2,w=side%2?tdepth:twid,openW=2.6;
  const sillY=side===1?.94:.65,archH=7.15-(sillY-.65);
  wall(b,K('campanario','contemporary','brick'),{x,z,w,h:roofY-belfryBase-.1,y:belfryBase,d:.58,yaw:a,holes:[{w:openW,h:archH,y:sillY}],frontStone:side===1?{start:0,clearHalf:tdepth*.352}:null});ring(b,K('campanario','contemporary','trim'),{x:x+Math.sin(a)*.32,y:belfryBase+sillY,z:z+Math.cos(a)*.32,w:openW,h:archH,t:.23,d:.20,yaw:a});
  if(side===1){
   // Two dated views show a blind ashlar panel from the lower cornice to
   // the opening above the dial. Keep its local head and bronze unchanged;
   // the sill band remains a conservative visual approximation.
   const xf=x+.306,ym=belfryBase+.29,yt=belfryBase+sillY-.035,u=openW*.5;
   quadTo(b,K('campanario','contemporary','stone'),[xf,ym,z+u],[xf,ym,z-u],[xf,yt,z-u],[xf,yt,z+u]);
  }
  const bx=tx+Math.sin(a)*1.65,bz=tz+Math.cos(a)*2.15;
  if(side===1){
   // The opening over the clock contains the red two-tier yoke, confirmed
   // in photos from 2008 and 2011. The bell is not assigned a name here.
   const anchoredX=tx+twid/2-.49,lip=belfryBase+1.06;
   const visible=documentedBelfryBell(b,K,{x:anchoredX,y:lip,z:bz,yaw:a,r:.60,bronzeHeight:1.04,kind:'broncePlaça'});
   const yoke=plazaBellYoke(b,K,{x:anchoredX,y:lip+1.02,z:bz,yaw:a});
   (qa.knownTowerBells??=[]).push({face:'plaça',id:null,source:'photos of the dial face; diameter and vertical mounting are visual estimates',...visible,...yoke});
  }else if(side===3){
   // Inventory no. 1788 gives measured body width/height. Campaners points
   // to the Calvari face (local -x). Leave the mounting height approximate.
   const visible=documentedBelfryBell(b,K,{x:bx,y:belfryBase+1.40,z:bz,yaw:a,r:.43,bronzeHeight:.65,kind:'bronceCrist'});
   b.box(K('campanas','contemporary','wood'),bx,belfryBase+2.17,bz,.94,.28,.36,a);
   (qa.knownTowerBells??=[]).push({face:'calvari',id:'crist-rei',source:'Campaners no. 1788; bronze diameter and height only',...visible});
  }else{
   bell(b,K('campanas','contemporary','bronze'),bx,belfryBase+3.35,bz,1.25);b.box(K('campanas','contemporary','wood'),bx,belfryBase+4.35,bz,1.30,.28,.40,a);
  }
  recordOpening('vano-campanario-'+side,x+Math.sin(a)*1.2,belfryBase+6.0,z+Math.cos(a)*1.2,a,2.2,2.4,2.0,'belfry');
 }
 b.box(K('campanario','contemporary','stone'),tx,roofY+.42,tz,twid+.48,.25,tdepth+.48);
 for(const x of[tx-twid/2,tx+twid/2])for(const z of[tz-tdepth/2,tz+tdepth/2]){b.box(K('campanario','contemporary','trim'),x,roofY+1.05,z,.53,1.5,.53);b.cylinder(K('campanario','contemporary','trim'),x,roofY+2.2,z,0,.32,.95,4);}
 // Iron finial as seen in the 2018 Joanbanjo photo: corner lattice braces,
 // an open railed landing, pointed openings and a closed sheet-metal cap.
 // Keep the 58 m documented envelope; internal levels and detailing are interpretive.
 {
  const iron=K('corona-hierro','contemporary','metal'),landing=47.45,lowerPost=43.0,deckR=1.13;
  const P=(r,a,y)=>[tx+r*Math.cos(a),ty(y),tz+r*Math.sin(a)];
  const bar=(a,d,r=.038,tint=.88)=>b.beam(iron,a,d,r,tint,6);
  const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let i=0;i<corners.length;i++){
   const [sx,sz]=corners[i],x=sx*(twid/2-.17),z=sz*(tdepth/2-.17),a=Math.atan2(z,x),anchor=Math.hypot(x,z);
   const chord=(t,off)=>P(.68+(anchor-.68)*(1-t)**1.43,a,roofY-towerBottom+.64+(landing-.37-(roofY-towerBottom+.64))*t**1.74+off);
   for(let j=0;j<12;j++){
    const t=j/12,next=(j+1)/12,l=chord(t,0),h=chord(t,.66),ln=chord(next,0),hn=chord(next,.66);
    bar(l,ln,.065);bar(h,hn,.055);bar(l,hn,.026);bar(h,ln,.026);
   }
   const d=a+PI/2;
   bar(P(.65,a,roofY-towerBottom+.48),P(.65,a,landing),.095);
   bar(P(.65,a,roofY-towerBottom+.5),P(.65,d,roofY-towerBottom+.5),.05);
   for(let j=0;j<6;j++){
    const y=roofY-towerBottom+.50+j*.9;
    bar(P(.65,a,y),P(.65,d,y+.9),.026);
    bar(P(.65,d,y),P(.65,a,y+.9),.026);
   }
   const [nx,nz]=corners[(i+1)%corners.length];
   for(const y of[lowerPost,roofY-towerBottom+.7])bar([tx+x,ty(y),tz+z],[tx+nx*(twid/2-.17),ty(y),tz+nz*(tdepth/2-.17)],.047);
  }
  b.cylinder(iron,tx,ty(landing-.10),tz,deckR,deckR-.11,.28,24,.87);
  const bays=8,step=TAU/bays,off=PI/8, railTop=landing+.81,spring=49.72,archTop=50.64,eave=50.93;
  const cap=[];
  for(let i=0;i<bays;i++){
   const a=off+step*i,d=a+step;
   for(const y of[landing+.08,railTop])bar(P(deckR,a,y),P(deckR,d,y),.044);
   bar(P(deckR,a,landing-.04),P(deckR,a,railTop),.046);
   for(const f of[.19,.39,.61,.81])bar(P(deckR,a+f*step,landing+.08),P(deckR,a+(1-f)*step,railTop),.019);
   bar(P(.99,a,landing),P(.99,a,eave+.28),.066);
   // Two arc segments meet at an ogive; the opening stays clear beneath.
   const arch=t=>P(.99,a+step*t,spring+(archTop-spring)*(2*Math.min(t,1-t))**.61);
   for(let j=0;j<12;j++)bar(arch(j/12),arch((j+1)/12),.048);
   const [px,py,pz]=P(.99,a,eave+.27);b.cylinder(iron,px,py,pz,0,.11,.63,7,.89);
   // Closed faceted canopy. Recess each facet toward the middle to read as folded sheet.
   const profile=[[.99,eave],[.78,51.57],[.45,52.35],[.19,52.93],[.08,53.18]];
   for(let j=0;j<profile.length-1;j++){
    const [r,y]=profile[j],[r1,y1]=profile[j+1],m=(a+d)*.5;
    const A=P(r,a,y),B=P(r*.918,m,y-.08),D=P(r,d,y),U=P(r1,a,y1),V=P(r1*.918,m,y1-.05),W=P(r1,d,y1);
    quad(cap,A,U,V,B);quad(cap,B,V,W,D);bar(A,U,.021,.87);
   }
  }
  b.raw(iron,cap,.99);
  // Ball, arrow and cross are visible in the close photograph; the tail is
  // a simplified open outline, not an attribution of an unreadable crest.
  const sphere=new THREE.SphereGeometry(.265,14,9);
  sphere.translate(tx,ty(53.42),tz);b.geom(iron,sphere,ID,1.52);sphere.dispose();
  const az=.35,along=(u,y,v=0)=>[tx+Math.cos(az)*u-Math.sin(az)*v,ty(y),tz+Math.sin(az)*u+Math.cos(az)*v];
  bar(along(0,53.16),along(0,58),.027,1.12);
  bar(along(-.93,54.64),along(.79,54.64),.034);
  const vane=[];vane.push(...along(-.98,54.64),...along(-.65,54.78),...along(-.70,54.64),...along(-.98,54.64),...along(-.70,54.64),...along(-.65,54.50));
  b.raw(iron,vane,.94);
  for(const sgn of[-1,1]){
   bar(along(.46,54.64),along(.70,54.64+sgn*.28),.026);
   bar(along(.70,54.64+sgn*.28),along(.94,54.64+sgn*.20),.026);
   bar(along(.94,54.64+sgn*.20),along(.79,54.64),.027);
  }
  bar(along(0,55.78,-.32),along(0,55.78,.32),.036);
  for(const dir of[-1,1])bar(along(-.08,55.78,dir*.31),along(.08,55.78,dir*.31),.033);
  // 29 cm mouth (Campaners no. 1784). The photo places it under the canopy;
  // the exact height, lateral offset and visible yoke details are not measured.
  bell(b,K('campanas','contemporary','bronze'),tx,ty(49.78),tz,.29/.96);
 }
 qa.tower={base:towerStreet,top:base+towerTop,overallHeight:58,masonryTop:41.3,groundSource:'IGN MDT at mapped tower coordinate',thinCrownNote:'The documented total includes the thin iron crown; LiDAR surfaces near 40 m do not measure its summit.'};
 plan('campanario',towerPoly.map(p=>[p.x,p.z]),'tower','contemporary');

 const resources=b.finish(group);group.updateMatrixWorld(true);const meshes=group.children.filter(o=>o.isMesh),bounds=new THREE.Box3().setFromObject(group,true),focuses={},sourceStops=new Map((visitData?.stops||[]).map(s=>[s.id,s]));
 const rotate=v=>[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c];
 for(const[id,label,regionId,x,z,yy,r,localOffset]of STOPS){
  let y=yy;if(id==='santa-maria-campanario')y=towerBottom+29;if(id==='santa-maria-reloj')y=clockY;
  const target=localWorld(x,y,z),box=id==='santa-maria-conjunto'?bounds.clone():new THREE.Box3(new THREE.Vector3(x-r,Math.max(-5.5,y-r*.6),z-r*.62),new THREE.Vector3(x+r,y+r*.7,z+r*.62)).applyMatrix4(group.matrixWorld);
  if(['santa-maria-campanario','santa-maria-portada-principal','santa-maria-abside'].includes(id)){
   box.makeEmpty();const selectedComponents=id==='santa-maria-portada-principal'?['portada-principal','muro-occidental']:COMPONENTS[id];
   for(const mesh of meshes)if(selectedComponents.includes(mesh.userData.component))box.union(mesh.geometry.boundingBox.clone().applyMatrix4(group.matrixWorld));
  }
  const offset=rotate(localOffset),closeOffset=rotate(localOffset.map((v,i)=>v*(i===1?.88:.82)));for(const off of[offset,closeOffset])off[1]=Math.max(off[1],heightAt(target.x+off[0],target.z+off[2])+3.5-target.y);
  if(id==='santa-maria-conjunto')box.getCenter(target);
  focuses[id]={id,label:sourceStops.get(id)?.title||label,regionId,coordinates:geographical(x,z),target,offset,closeOffset,bounds:box,components:COMPONENTS[id],kind:id==='santa-maria-conjunto'?'overview':'feature',requiresSection:false,sourceConfidence:'Architectural sector documented; metric placement approximate',modelLocal:{x,z}};
 }
 // Human-scale viewpoints remain inside the nave/aisle free space. Roof
 // opening is optional; responsive framing must never push an eye through a wall.
 const interiorViews={
  'santa-maria-naves':{target:[-1.1,7.2,-3.4],eye:[-1.1,1.95,-24.7],nearEye:[-1.1,1.95,-17.8],fov:70},
  'santa-maria-bovedas':{target:[-1.1,22.2,2.6],eye:[-1.1,2.1,-7.5],nearEye:[-1.1,2.1,-3.0],fov:72},
  'santa-maria-capillas':{target:[16.1,7.6,5.7],eye:[10.15,1.95,3.8],nearEye:[12.1,1.95,4.4],fov:79}
 };
 for(const[id,view]of Object.entries(interiorViews)){const focus=focuses[id],target=localWorld(...view.target),offset=rotate(view.eye.map((v,i)=>v-view.target[i])),closeOffset=rotate(view.nearEye.map((v,i)=>v-view.target[i]));Object.assign(focus,{target,offset,closeOffset,interiorView:true,fitBounds:false,closeScale:false,minDistance:.5,fov:view.fov,requiresSection:false,eyeLocal:view.eye,nearEyeLocal:view.nearEye,localTarget:view.target});}
 const westFocus=focuses['santa-maria-portada-principal'];
 // Normal framing includes the stepped forecourt; the close view reads the portal.
 for(const x of[-24,20])for(const z of[-44,-28])westFocus.bounds.expandByPoint(localWorld(x,-2,z));
 westFocus.offset=rotate([3,15,-42]);westFocus.closeOffset=rotate([2,-4.5,-25]);westFocus.fov=48;
 focuses['santa-maria-portada-sur'].closeOffset=rotate([-16,1.8,-6]);
 qa.interiorCameras=Object.entries(interiorViews).map(([id,view])=>({id,...view,sectionRequired:false,metricStatus:'Authored within modelled free space; not a surveyed visitor route.'}));
 let selected=null,readingMode='materials',sectionOpen=false,ground=heightAt;
 const markerGeo=new THREE.BufferGeometry(),markerMat=new THREE.LineBasicMaterial({color:'#85d5c8',transparent:true,opacity:.9}),marker=new THREE.Line(markerGeo,markerMat);marker.name='Parada seleccionada de Santa María';marker.visible=false;marker.userData.selectionHelper=true;group.add(marker);resources.materials.push(markerMat);resources.geometries.push(markerGeo);
 const sectionRemoved=new Set(['cubiertas','remates-cubierta','cierres-cubierta','bovedas','bovedas-laterales','bovedas-capillas','ovales-pies-evangelio','ovales-pies-epistola','boveda-abside','revestimiento-bovedas','revestimiento-abside','muro-norte','muro-occidental','portada-norte','portada-principal','cupula','linterna-epistola','gargola-cavallers-baja']);
 function applyMaterials(){
  const focus=selected?focuses[selected]:null;
  for(const mesh of meshes){
   const d=mesh.userData,m=mesh.material,periodView=readingMode==='periods',nextMap=periodView?null:d.baseMap;
   if(m.map!==nextMap){m.map=nextMap;m.needsUpdate=true;}
   m.color.copy(d.baseColor);if(periodView)m.color.set(PERIOD_COLORS[d.period]);
   if(d.materialKind==='vidrioInterior'){
    const em=periodView?null:d.baseEmissiveMap;
    if(m.emissiveMap!==em){m.emissiveMap=em;m.needsUpdate=true;}
    m.emissive.set(periodView?'#000000':'#f3d9b1');m.emissiveIntensity=periodView?0:.52;
    continue;
   }
   const match=focus&&(focus.kind==='overview'||focus.components.includes(d.component));
   // In materials mode an interior guide keeps the stone neutral; the
   // selected marker and period mode remain unchanged.
   const natural=focus?.interiorView&&!periodView;
   m.emissive.set(match?(natural?'#766d60':'#397b6f'):'#000000');
   m.emissiveIntensity=match?(natural?.065:.18):0;
  }
 }
 function selectFocus(id){selected=id&&focuses[id]?id:null;applyMaterials();marker.visible=!!selected&&selected!=='santa-maria-conjunto'&&!focuses[selected]?.interiorView;if(marker.visible){const p=group.worldToLocal(focuses[selected].target.clone()),pos=[];for(let i=0;i<=64;i++){const a=i*TAU/64;pos.push(p.x+Math.cos(a)*1.9,p.y+.16,p.z+Math.sin(a)*1.9);}markerGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));markerGeo.computeBoundingSphere();}return selected?focuses[selected]:null;}
 function setReadingMode(mode){readingMode=mode==='periods'?'periods':'materials';applyMaterials();return readingMode;}
 function setSection(open){sectionOpen=!!open;for(const mesh of meshes)mesh.visible=!(sectionOpen&&sectionRemoved.has(mesh.userData.component));return sectionOpen;}
 function bindGround(finalHeightAt){ground=finalHeightAt||heightAt;for(const focus of Object.values(focuses)){if(focus.interiorView)continue;for(const off of[focus.offset,focus.closeOffset])off[1]=Math.max(off[1],ground(focus.target.x+off[0],focus.target.z+off[2])+3.5-focus.target.y);}return group;}
 const stats={stops:Object.keys(focuses).length,components:new Set(meshes.map(m=>m.userData.component)).size,meshes:meshes.length,triangles:meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),trueApertures:qa.openings.length,interiorViews:Object.keys(interiorViews).length,naves:3,mainVaultBays:4,gothicMainVaultBays:2,apseWindows:3,apseButtresses:4,towerHeightM:58,cartographicOutline:true,sourceKeys:['sm-cabrera-1987','sm-zaragoza-2000','sm-perales-2023','sm-turismo','sm-campaners','sm-osm','sm-west-photo','sm-interior-photo-east','sm-interior-photo-west','sm-interior-photo-vaults'],periods:santaMariaPeriods.map(p=>p.id)};
 const planData={outline:record.footprint,components:planComponents,center:record.coordinate,yaw:YAW,registration:'OSM perimeter with schematic published-plan alignment; not a measured new survey',floorHeight:base};
 const visit={focuses,bounds,stats,periods:santaMariaPeriods,plan:planData,selectFocus,setReadingMode,setSection,bindGround,getState:()=>({selected,readingMode,sectionOpen}),qa,metadata:{state:'Conserved church with medieval, early-modern and contemporary fabric',section:'Didactic removal of roofs, vault webs and north/west enclosure; octagonal supports, arcade and vault ribs remain. Not a reconstruction of the blocked crypt.',decoration:'Lost portal sculpture and the lost historical altarpiece are not reinstated. Seating and small altar are abstract scale aids, not an inventory of current furnishings. Vault finishes follow dated interior photographs without copying their figurative iconography.',metricStatus:'Main vault 24 m and tower 58 m documented; most remaining elevations and mouldings are visual estimates registered to cartography.'}};
 group.userData={id:'santa-maria',label:'Iglesia de Santa María',interpretation:true,cartographicOutline:true,ownedResources:resources,layout:frame,groundY:base,visit,towerHeightM:58,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}};
 // The masonry foundation already carries the raised church floor. Cap only
 // terrain that intrudes into it: raising surrounding street ground to this
 // datum would invent an earth bank along Cavallers and its two corners.
 const patch={id:'santa-maria-foundation',polygon:worldOutline,height:base-.13,margin:1.25,mode:'lower-only',priority:10},thresholdPatches=[];
 return{group,point:localWorld(-1.2,18,-3),patch,patches:[patch,...thresholdPatches],exclusion:worldOutline,ctx:frame,frame,views:{offset:rotate([80,62,75]),closeOffset:rotate([49,39,49])},stats,thresholdPatches};
}

export const santaMariaRegistration={yaw:YAW,coordinate:[-.27910948,39.67903398]};
