import * as T from '../../../vendor/three.module.js';

// Procedural material samples, not sampled photo pixels. The two
// photographed fragments are shown separately; no numbered doorway or
// measured depth can be assigned to either of them.
const rnd=n=>{const s=Math.sin(n*15.719+2.64)*42857.325;return s-Math.floor(s);};
const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.96,...p});
function fabric(kind,seed=0){
 const c=document.createElement('canvas');c.width=768;c.height=576;const p=c.getContext('2d');
 const tones={wall:[157,140,125,'#ab9b88'],end:[137,124,111,'#817568'],vault:[168,151,134,'#bbab98'],blue:[166,145,124,'#bea48a'],face:[149,122,99,'#a58a74'],floor:[125,113,102,'#908074']};
 const [R,G,B,bg]=tones[kind];p.fillStyle=bg;p.fillRect(0,0,c.width,c.height);
 for(let row=0;row<21;row++){
  let x=-29-(row%2)*18,n=0;
  while(x<768){
   const k=seed+row*103+n++,y=row*28,w=17+rnd(k+9)*55,h=17+rnd(k+31)*9;
   const shade=(rnd(k+15)-.5)*(kind==='floor'?22:46);
   const v=[R+shade,G+shade*.9,B+shade*.8].map(x=>Math.round(x));
   p.fillStyle='rgb('+v.join(',')+')';
   p.beginPath();p.moveTo(x+2,y+h*.32);p.lineTo(x+w*.16,y+1);
   p.lineTo(x+w*.68,y+rnd(k+100)*6);p.lineTo(x+w-3,y+h*.27);
   p.lineTo(x+w*.94,y+h*.82);p.lineTo(x+w*.67,y+h);
   p.lineTo(x+w*.12,y+h*.92);p.closePath();p.fill();
   p.fillStyle='rgba(232,215,192,.16)';p.fillRect(x+w*.14,y+3,w*.57,1.3);
   x+=w;
  }
 }
 if(kind==='floor'){
  p.fillStyle='rgba(145,134,126,.81)';p.fillRect(0,0,768,576);
  for(let i=0;i<1900;i++){
   const k=i*7+seed,a=rnd(k+8),x=rnd(k+2)*768,y=rnd(k+3)*576;
   p.fillStyle=a<.55?'rgba(75,63,53,.13)':'rgba(202,184,160,.16)';
   p.beginPath();p.ellipse(x,y,1+rnd(k+10)*8,1+rnd(k+13)*3,a*2,0,Math.PI*2);p.fill();
  }
 }
 const plaster=kind==='wall'||kind==='vault'||kind==='blue'||kind==='face';
 if(plaster){
  for(let i=0;i<1900;i++){
   const k=i*7+seed,x=rnd(k+1)*768,y=rnd(k+4)*576,n=rnd(k+7);
   if(kind==='wall'&&(y>195+94*Math.sin(x*.021))&&n>.18)continue;
   if(kind==='face'&&n>.29)continue;
   const col=kind==='blue'?[207,180,149]:kind==='vault'?[192,173,153]:[190,170,152];
   p.fillStyle='rgba('+col.join(',')+','+(.06+n*.18)+')';
   p.beginPath();p.ellipse(x,y,10+n*47,4+n*16,rnd(k+82)*2,0,Math.PI*2);p.fill();
  }
 }
 if(kind==='blue'){
  // Patch positions are illustrative. In the photo the exposed span high
  // on the curved sides is discontinuous; the crown stays mainly warm plaster.
  for(let i=0;i<7200;i++){
   const k=i*11+seed,x=rnd(k+1)*768,y=rnd(k+2)*576,n=rnd(k+6),u=x/768;
   const band=u<.29||u>.71,near=y>98&&y<548;
   const breaks=Math.cos(x*.054+y*.031)+Math.sin(y*.038-x*.049)+.60*Math.cos(y*.11+x*.095);
   if(!band||!near||breaks<.19+rnd(k+71)*.65+(u<.29?.24:0))continue;
   p.fillStyle=['rgba(82,101,149,.59)','rgba(108,124,165,.65)','rgba(99,109,153,.48)','rgba(127,136,168,.62)'][i%4];
   p.beginPath();
   for(let j=0;j<7;j++){
    const a=j/7*Math.PI*2,ir=.28+rnd(k*2+j*9)*.78;
    const px=x+Math.cos(a)*ir*(1.9+n*10),py=y+Math.sin(a)*ir*(1.8+n*13);
    if(j===0)p.moveTo(px,py);else p.lineTo(px,py);
   }
   p.closePath();p.fill();
  }
 }
 for(let i=0;i<24000;i++){
  const k=i*4+seed,n=rnd(k+3),x=rnd(k+1)*768,y=rnd(k+2)*576;
  p.fillStyle=n<.5?'rgba(75,61,46,.19)':'rgba(242,223,199,.22)';p.fillRect(x,y,1+n*2.7,.75+n*1.6);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
const tex=(type,seed)=>{const map=fabric(type,seed);return mat('#ffffff',{side:T.DoubleSide,map,bumpMap:map,bumpScale:type==='floor'?.075:.088});};
function box(group,label,w,h,d,x,y,z,material){
 const geo=new T.BoxGeometry(w,h,d);
 if(label==='Fábrica izquierda con restos de revoco'||label==='Fábrica derecha con restos de revoco'){
  const pos=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<pos.count;i++)uv.setXY(i,(pos.getZ(i)+d/2)*.58,(pos.getY(i)+h/2)/h);
 }
 const m=new T.Mesh(geo,material);m.name=label;m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;group.add(m);return m;
}
function vault(group,R,y,z0,z1,material){
 const points=[],uv=[],p=(a,z)=>[R*Math.cos(a),y+R*Math.sin(a),z];
 for(let i=0;i<64;i++){
  const u=i/64,v=(i+1)/64,a=Math.PI*u,b=Math.PI*v;
  points.push(...p(a,z0),...p(a,z1),...p(b,z1),...p(a,z0),...p(b,z1),...p(b,z0));
  uv.push(u,0,u,1,v,1,u,0,v,1,v,0);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 const m=new T.Mesh(geo,material);m.name='Curva de la bóveda visible';m.receiveShadow=true;group.add(m);
}
function endCap(group,R,y,z,material){
 const s=new T.Shape();s.moveTo(-R,0);s.lineTo(R,0);s.lineTo(R,y);
 for(let i=1;i<=50;i++){const a=i/50*Math.PI;s.lineTo(R*Math.cos(a),y+R*Math.sin(a));}
 s.closePath();
 const geo=new T.ShapeGeometry(s),v=geo.attributes.position,uv=geo.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(v.getX(i)/R+1)/2,v.getY(i)/(y+R));
 const m=new T.Mesh(geo,material);m.position.z=z;m.name='Muro de fondo visto en la foto';m.receiveShadow=true;group.add(m);
}
function frame(group,R,spring,z,material,jamb){
 const half=.56,sep0=1.69,sep1=1.87,top=2.69;
 for(const side of [-1,1]){
  box(group,'Paño de piedra junto al vano',R-half+.065,top+.08,.28,side*(R+half)/2,top/2,z,material);
  box(group,'Jamba con piedra y ladrillo',.070,top,.33,side*(half+.037),top*.50,z+.05,jamb);
 }
 box(group,'Travesaño entre los dos huecos',2*half,sep1-sep0,.32,0,(sep0+sep1)/2,z+.02,mat('#ada198'));
 box(group,'Zona superior del testero',2*half,spring+R-top+.02,.28,0,(spring+R+top)/2,z,material);
 // Curved edges of the upper wall. Closing this band does not fill the
 // lower and upper openings or imply a corridor outside the photograph.
 for(let i=0;i<40;i++){
  const x=-R+(i+.5)*R/20;
  if(Math.abs(x)<half)continue;
  const h=spring+Math.sqrt(Math.max(0,R*R-x*x));
  if(h>top)box(group,'Mampostería hasta la curva',R/20+.004,h-top,.28,x,(h+top)/2,z,material);
 }
 const backing=new T.MeshBasicMaterial({color:'#262325'});
 box(group,'Fondo oscuro neutro: no reconstruye un espacio posterior',2.45,3.0,.07,0,1.49,z+.57,backing);
 box(group,'Sombra de la abertura baja sin espacio posterior',2*half,.045,.58,0,-.015,z+.29,backing);
}
export function buildDosMayoStudy(){
 const root=new T.Group(),rooms={},R=1.57,spring=1.40;
 const wall=tex('wall',12),side=tex('wall',176),end=tex('end',32),stone=tex('face',167),pale=tex('vault',909),blue=tex('blue',674),floor=tex('floor',588),jamb=tex('face',481);
 for(const id of ['fondo','vanos']){
  const g=new T.Group();g.name=id;root.add(g);rooms[id]=g;
  const isEnd=id==='fondo',depth=isEnd?8.3:6.8,z0=.6,z1=-depth;
  box(g,'Suelo de tierra interpretado',R*2+.15,.08,z0-z1,0,-.045,(z0+z1)/2,floor);
  box(g,'Fábrica izquierda con restos de revoco',.13,spring+.025,z0-z1,-R-.056,spring*.5,(z0+z1)/2,wall);
  box(g,'Fábrica derecha con restos de revoco',.13,spring+.025,z0-z1,R+.056,spring*.5,(z0+z1)/2,side);
  vault(g,R,spring,z0,z1,isEnd?pale:blue);
  if(isEnd){
   endCap(g,R,spring,z1,end);
   box(g,'Banda baja oscura visible al pie del fondo',2.80,.18,.31,.05,.085,z1+.18,mat('#83786c',{map:end.map,bumpMap:end.map,bumpScale:.097}));
   const a=new T.PointLight('#ffe9ca',48,21,1.64);a.position.set(-.40,1.95,1.69);g.add(a);
   const b=new T.PointLight('#cec9be',2.2,12,1.40);b.position.set(.56,2.15,-3.38);g.add(b);
  }else{
   frame(g,R,spring,z0-.30,stone,jamb);
   const a=new T.PointLight('#ffe4bb',19,13,1.56);a.position.set(-.55,1.95,-3.42);g.add(a);
   const b=new T.PointLight('#d3d8e6',3.3,10,1.35);b.position.set(.07,2.66,-.94);g.add(b);
  }
  g.visible=isEnd;
 }
 root.add(new T.HemisphereLight('#fdf4e7','#877c70',.98));
 root.userData={samples:2,georeferenced:false,measured:false,navigable:false};
 return {root,rooms};
}
const el=s=>document.querySelector(s),views={
 fondo:{eye:[.02,1.48,1.21],to:[-.04,1.36,-6.7],text:'La curva de la bóveda se aclara cerca de la entrada; bajo el revoco asoma la piedra, especialmente en el lateral derecho.'},
 vanos:{eye:[-.10,1.52,-3.10],to:[.02,1.49,.33],text:'Los dos huecos se ven separados por un travesaño. Junto al arranque de la bóveda se distingue el azul discontinuo de una de las fotografías.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están los dos encuadres del estudio, sin 3D.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.85;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#253738');
 const {root,rooms}=buildDosMayoStudy();sc.add(root);
 let mode='fondo';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  const {eye,to,text}=views[mode],a=w/h;
  rooms.fondo.visible=mode==='fondo';rooms.vanos.visible=mode==='vanos';
  const c=new T.PerspectiveCamera(a<1.20?73:57,a,.037,49);c.position.fromArray(eye);c.lookAt(...to);
  renderer.setSize(w,h,false);renderer.render(sc,c);
  area.setAttribute('aria-label',text);
 }
 for(const b of document.querySelectorAll('[data-view]')){
  b.disabled=false;
  b.addEventListener('click',()=>{mode=b.dataset.view;for(const x of document.querySelectorAll('[data-view]'))x.setAttribute('aria-pressed',String(x===b));el('#caption').textContent=views[mode].text;draw();});
 }
 draw();new ResizeObserver(draw).observe(area);el('#fallback').open=false;
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
