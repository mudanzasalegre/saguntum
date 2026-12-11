import * as T from '../assets/vendor/three.core.js';

// Read openings in Almagro's AA-013_09, section C, calibrated on its
// graphical scale. x = theatre transverse axis. y = historical orchestra.
// z, continuous back face, material tint and small notches are provisional.
export const PRE_REFORM_PORTAL_FRONTS=Object.freeze([
  {id:'lado de x negativo · exterior',x:-37.88,sill:.36,clearWidth:2.59,spring:5.33,head:6.60,crown:11.20,depth:1.55,extent:[-41.70,-34.52],z:-4.8},
  {id:'lado de x negativo · interior',x:-28.90,sill:-.05,clearWidth:2.72,spring:4.68,head:5.77,crown:13.73,depth:1.70,extent:[-34.52,-23.28],z:-4.8},
  {id:'lado de x positivo · interior',x:29.75,sill:.36,clearWidth:2.65,spring:5.00,head:6.12,crown:13.07,depth:1.85,extent:[24.72,34.33],z:-4.8}
].map(s=>Object.freeze({...s,extent:Object.freeze(s.extent)})));

function mortarTexture(){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
 const c=canvas.getContext('2d');c.fillStyle='#726958';c.fillRect(0,0,256,256);
 let s=3743232;const random=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 for(let j=0;j<20;j++){
  const row=12.8,y=row*j+.4;let x=-34+random()*15;
  while(x<260){
   const len=12+random()*35,v=147+Math.floor(random()*49);
   const rgb=(p)=>[p,p-8,p-23].map(n=>Math.max(0,n)).join(',');
   c.fillStyle='rgb('+rgb(v)+')';c.beginPath();c.moveTo(x+2,y+2.7*random());c.lineTo(x+len*.6,y+random());
   c.lineTo(x+len-1,y+2.4);c.lineTo(x+len-1,y+row-1.6);c.lineTo(x+len*.4,y+row-1.9);c.lineTo(x+1.4,y+row-3);c.closePath();c.fill();
   c.fillStyle='rgba(232,222,193,.115)';c.fillRect(x+len*.20,y+2,len*.46,1);x+=len;
  }
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;return tex;
}

export function createPreReformTheatrePortals(){
 const g=new T.Group();g.name='Teatro anterior a 1990 · alzado preliminar de los aditus';
 const map=mortarTexture();
 const stone=new T.MeshStandardMaterial({color:map?'#e1d8c1':'#aaa18c',map,bumpMap:map,bumpScale:.035,roughness:1,vertexColors:true});
 if(map)stone.addEventListener('dispose',()=>map.dispose());
 for(const p of PRE_REFORM_PORTAL_FRONTS){
  const [l,r]=p.extent,w=p.clearWidth*.5;
  const path=new T.Shape();path.moveTo(l,p.sill);
  path.lineTo(p.x-w,p.sill);path.lineTo(p.x-w,p.spring);
  for(let i=1;i<=16;i++){
   const k=Math.PI-i*Math.PI/16;
   path.lineTo(p.x+w*Math.cos(k),p.spring+(p.head-p.spring)*Math.sin(k));
  }
  path.lineTo(p.x+w,p.sill);path.lineTo(r,p.sill);path.lineTo(r,p.crown-.92);
  path.lineTo(r-.92,p.crown-.92);path.lineTo(r-1.42,p.crown);path.lineTo(l+1.15,p.crown-.22);
  path.lineTo(l+.55,p.crown-.78);path.lineTo(l,p.crown-1.38);path.closePath();
  const geo=new T.ExtrudeGeometry(path,{depth:p.depth,bevelEnabled:false,steps:1});
  geo.translate(0,0,p.z-p.depth/2);
  const a=geo.attributes.position,arr=new Float32Array(a.count*3);
  const norms=geo.attributes.normal,uv=geo.attributes.uv;
  for(let i=0;i<a.count;i++){const f=.965+.026*Math.sin(a.getX(i)*1.32+a.getY(i)*3.11);arr.set([f,f,f],i*3);
   const drift=Math.abs(norms.getX(i))>Math.abs(norms.getZ(i));
   uv.setXY(i,(drift?a.getZ(i):a.getX(i))/4.5,a.getY(i)/4.5);}
  geo.setAttribute('color',new T.BufferAttribute(arr,3));
  const m=new T.Mesh(geo,stone);m.name='Teatro anterior a 1990 · '+p.id;m.castShadow=true;m.receiveShadow=true;
  m.userData={historicalEra:'before-1990',scope:'portal-elevation-prototype',physicalAccess:false};
  g.add(m);
 }
 return g;
}
