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
 // Faces in Almagro's section C, calibrated on its 0–30 m scale.
 // The openings are shown as shallow readings; no gallery, back profile or
 // grille is inferred from this drawing.
 const notes = Object.freeze([
  null,{x:-32.55,w:.98,sill:9.12,spring:11.35,head:11.84},
  {x:33.43,w:.92,sill:9.44,spring:11.52,head:11.97}
 ]);
 const ashlar=new T.MeshStandardMaterial({color:'#b8ad96',roughness:1,vertexColors:true,side:T.DoubleSide});
 const shadow=new T.MeshStandardMaterial({color:'#625d50',roughness:1,side:T.DoubleSide});
 const makeWedges=(x,w,spring,head,thick,count,front,tag)=>{
  const pos=[],rgb=[];
  const point=(angle,outer,z)=>[x+Math.cos(angle)*(w*.5+(outer?thick:0)),spring+Math.sin(angle)*(head-spring+(outer?thick:0)),z];
  const quad=(a,b,c,d,shade)=>{pos.push(...a,...b,...c,...a,...c,...d);for(let i=0;i<6;i++)rgb.push(shade,shade,shade);};
  for(let i=0;i<count;i++){
   const off=i===0?0:.012,end=i===count-1?0:.012;
   const a=Math.PI*i/count+off,b=Math.PI*(i+1)/count-end;
   const z=front-.019-.012*(i%3),shade=.87+.112*((19*i+3)%count)/count;
   const rim=(a,b)=>{quad(point(a,false,z),point(b,false,z),point(b,true,z),point(a,true,z),shade);
    quad(point(a,false,front+.045),point(b,false,front+.045),point(b,false,z),point(a,false,z),shade*.95);};
   for(let j=0;j<3;j++)rim(a+(b-a)*j/3,a+(b-a)*(j+1)/3);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,ashlar);mesh.name='Dovelas documentadas · '+tag;
  mesh.userData={historicalEra:'before-1990',ashlarReading:true,approximateMoulding:true};
  mesh.castShadow=true;mesh.receiveShadow=true;g.add(mesh);
 };
 for(const [i,p] of PRE_REFORM_PORTAL_FRONTS.entries()){
  const n=notes[i],front=p.z-p.depth/2;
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
  if(n){
   const hole=new T.Path();hole.moveTo(n.x-n.w/2,n.sill);hole.lineTo(n.x-n.w/2,n.spring);
   for(let j=1;j<=16;j++){const a=Math.PI-j*Math.PI/16;hole.lineTo(n.x+Math.cos(a)*n.w/2,n.spring+Math.sin(a)*(n.head-n.spring));}
   hole.lineTo(n.x+n.w/2,n.sill);hole.closePath();path.holes.push(hole);
  }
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
  makeWedges(p.x,p.clearWidth,p.spring,p.head,.70,11,front,p.id);
  if(n){
   makeWedges(n.x,n.w,n.spring,n.head,.23,7,front,p.id+' · vano superior');
   const back=new T.Mesh(new T.PlaneGeometry(n.w+.12,n.head-n.sill+.12),shadow);
   back.position.set(n.x,(n.head+n.sill)/2,front+.39);
   back.name='Fondo neutro · vano superior · '+p.id;
   back.userData={historicalEra:'before-1990',depthNotEstablished:true,physicalAccess:false};
   g.add(back);
  }
 }
 g.userData.citation={section:'AA-013_09',photo:'Almagro 1979 · lámina V',upperRecesses:notes.filter(Boolean).length,physicalAccess:false};
 return g;
}
