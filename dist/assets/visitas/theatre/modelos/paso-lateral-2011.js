import * as T from '../../../vendor/three.module.js';

// A photographic study of the visible fragment. No survey or association
// with an east/west access, exterior cadastral geometry or travel surface.
const rand=n=>{const x=Math.sin(n*61.37+3.4)*43758.55;return x-Math.floor(x);};
const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.89,...p});
function fabric(mode){
 const c=document.createElement('canvas');c.width=768;c.height=640;const g=c.getContext('2d');
 const tones={
  fine:[139,139,139,13,38,'#78787a'],coolBlocks:[122,124,122,34,73,'#635f58'],block:[147,114,83,43,82,'#64513e'],
  vault:[100,80,61,31,66,'#4c4137'],rubble:[153,122,91,65,112,'#6d5641']
 };
 const [R,G,B,h,w0,bg]=tones[mode];
 g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);
 for(let row=0;row<c.height/h+1;row++){
  let x=-30-(row%2)*w0/2,n=0;
  while(x<c.width){
   const k=n+++row*115,w=w0*(.59+rand(k+33)*.79),y=row*h+(rand(k+26)-.51)*h*(mode==='rubble'?.62:.17);
   const v=rand(k+1)*45-22;
   g.fillStyle=`rgb(${R+v},${G+v*.93},${B+v*.78})`;
   if(mode==='rubble'){
    g.beginPath();g.moveTo(x,y+.30*h);g.lineTo(x+.18*w,y+.07*h);g.lineTo(x+w*.78,y+.04*h);g.lineTo(x+w*.97,y+.42*h);g.lineTo(x+w*.72,y+.91*h);g.lineTo(x+w*.19,y+.89*h);g.fill();
   }else{g.fillRect(x+1.35,y+1.8,w-2.6,h-3.1);}
   g.fillStyle='rgba(236,218,191,.16)';g.fillRect(x+2,y+2,w-5,1.8);
   x+=w;
  }
 }
 for(let i=0;i<19000;i++){
  const a=rand(i*3),b=rand(i*3+1),n=rand(i*3+2);
  g.fillStyle=n<.5?'rgba(234,216,190,.19)':'rgba(42,33,26,.17)';g.fillRect(a*768,b*640,1+n*2.7,1+n*1.6);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(mode==='fine'?1.68:1.28,1.0);return t;
}
// Continuous aggregate and a pale, flush mark seen on the left in the 2011
// photograph. This is a local material reading. The object's function,
// outline and dimensions are not established; it is not an opening.
function grit(){
 const w=512,h=1024,c=document.createElement('canvas'),b=document.createElement('canvas');
 c.width=b.width=w;c.height=b.height=h;
 const g=c.getContext('2d',{alpha:false}),z=b.getContext('2d',{alpha:false}),im=g.createImageData(w,h),bump=z.createImageData(w,h);
 const smooth=(x,a,b)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
 const hash=(i,j,s)=>rand(i*73.481+j*162.71+s*3.873);
 const noise=(x,y,n,s)=>{
  const X=x*n,Y=y*n*2,i=Math.floor(X),j=Math.floor(Y),u=smooth(X-i,0,1),v=smooth(Y-j,0,1);
  return ((1-u)*hash(i,j,s)+u*hash(i+1,j,s))*(1-v)+((1-u)*hash(i,j+1,s)+u*hash(i+1,j+1,s))*v-.5;
 };
 for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
  const u=(i+.5)/w,v=(j+.5)/h,c0=hash(i,j,5),c1=noise(u,v,88,17);
  const scatter=37*(c0-.5)+33*c1;
  const coarse=23*noise(u,v,6,2)+14*noise(u,v,21,6),n=116+coarse+scatter;
  // Rectangle belongs only to albedo. Keep the floor plane and the
  // grain map continuous rather than cutting a slot for a guessed cover.
  const dx=Math.abs(u-.218+(v-.392)*.19),dy=Math.abs(v-.392);
  const patch=(1-smooth(dx,.058,.068))*(1-smooth(dy,.010,.017));
  const intensity=n+(50+14*c1)*patch;
  im.data[k]=intensity+1;im.data[k+1]=intensity+1;im.data[k+2]=intensity+3;im.data[k+3]=255;
  bump.data[k]=bump.data[k+1]=bump.data[k+2]=Math.round(128+scatter*.86);
  bump.data[k+3]=255;
 }
 g.putImageData(im,0,0);z.putImageData(bump,0,0);
 const map=new T.CanvasTexture(c), relief=new T.CanvasTexture(b);
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=relief.anisotropy=4;
 map.name='Árido del paso lateral y mancha clara a ras';relief.name='Grano continuo sin marca en relieve';
 return {map,relief};
}
// The 2011 image shows a coarse foot below a more even upper field on
// the small wall seen beyond the opening. The material break is a local
// interpretation, not a phase line, survey, or a wall inside the vault.
function endWallFinish(){
 const W=896,H=384,canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{alpha:false});
 const upper=ctx.createLinearGradient(0,0,W,H);
 upper.addColorStop(0,'#a28b72');upper.addColorStop(.57,'#ad9173');upper.addColorStop(1,'#b09a81');
 ctx.fillStyle=upper;ctx.fillRect(0,0,W,H);
 const edge=x=>H*(.679+.036*Math.sin(x*.019)+.025*Math.cos(x*.037))+(rand(Math.floor(x/21)+339)-.5)*12;
 for(let i=0;i<19000;i++){
  const x=rand(i*3+12)*W,y=rand(i*3+51)*H;
  const n=rand(i*3+25),dots=.6+1.5*n;
  if(y>edge(x))continue;
  ctx.fillStyle=n<.49?'rgba(75,58,43,.23)':'rgba(224,195,160,.27)';
  ctx.fillRect(x,y,dots,dots*.71);
 }
 for(let i=0;i<560;i++){
  const x=rand(i*3+550)*W,y=rand(i*3+675)*H,n=rand(i*3+861);
  if(y>edge(x)-1)continue;
  ctx.fillStyle=n<.28?'rgba(92,70,53,.28)':'rgba(214,190,160,.35)';
  ctx.beginPath();ctx.ellipse(x,y,.76+n*3.1,.61+n*1.7,-.2,0,Math.PI*2);ctx.fill();
 }
 ctx.save();ctx.beginPath();ctx.moveTo(0,edge(0));
 for(let x=0;x<=W;x+=4)ctx.lineTo(x,edge(x));
 ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.clip();
 ctx.fillStyle='#726251';ctx.fillRect(0,225,W,H-225);
 for(let row=0;row<8;row++){
  let x=-43*rand(row*12+63),i=0;
  while(x<W){
   const k=i++ + row*91,w=16+42*rand(k+25),y=220+row*24+12*(rand(k+36)-.5),h=14+12*rand(k+42);
   const v=rand(k+55);ctx.fillStyle='rgb('+Math.round(143+64*v)+','+Math.round(121+66*v)+','+Math.round(101+64*v)+')';
   ctx.beginPath();ctx.moveTo(x+2,y+h*.54);ctx.lineTo(x+w*.16,y+h*.13);ctx.lineTo(x+w*.70,y+h*.07);
   ctx.lineTo(x+w-2,y+h*.25);ctx.lineTo(x+w*.92,y+h*.76);ctx.lineTo(x+w*.63,y+h*.96);ctx.lineTo(x+w*.20,y+h*.90);ctx.closePath();ctx.fill();
   ctx.strokeStyle='rgba(233,214,178,.32)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(x+w*.16,y+h*.13);ctx.lineTo(x+w*.70,y+h*.07);ctx.stroke();
   x+=w;
  }
 }
 for(let i=0;i<3100;i++){
  const x=rand(i*3+22)*W,y=240+rand(i*3+9)*(H-240),v=rand(i*3+84);
  ctx.fillStyle=v<.5?'rgba(63,47,37,.21)':'rgba(230,216,195,.25)';ctx.fillRect(x,y,1+v*1.8,1+v);
 }
 ctx.restore();
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 map.name='Paño alto relativamente continuo y piedra irregular al pie';
 return mat('#fff',{map,bumpMap:map,bumpScale:.011,side:T.DoubleSide});
}
export function buildLateralPassageStudy() {
 const group=new T.Group(),bound=1.48,spring=2.40,R=1.48;
 const tex=mode=>{const map=fabric(mode);return mat('#ffffff',{side:T.DoubleSide,map,bumpMap:map,bumpScale:mode==='fine'?.025:.043});};
 const fine=tex('fine'),coolBlock=tex('coolBlocks'),block=tex('block'),rub=tex('rubble'),vault=tex('vault');
 const sill=mat('#a39782'),bright=mat('#998e7c'),f=grit(),floor=mat('#fff',{map:f.map,bumpMap:f.relief,bumpScale:.009});
 const box=(label,w,h,d,x,y,z,material)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.name=label;o.position.set(x,y,z);group.add(o);return o;
 };
 box('Firme continuo con árido',3.04,.10,10.48,0,-.055,-.85,floor);
 const left=box('Muro izquierdo: envolvente del estudio',.18,4.78,10.10,-1.58,2.39,-1.27,fine);
 // Split only the original inside face. The 2011 image shows a wedge of
 // cooler, coarser courses beside the fine brick; its extent is not surveyed.
 const originalFaces=left.geometry.groups.slice(1);
 left.geometry.clearGroups();
 for(const x of originalFaces)left.geometry.addGroup(x.start,x.count,0);
 left.material=[fine];
 const courseCuts=[0,.34,.68,1.02,1.36,1.70,2.04,2.38,2.72,3.06,3.40,3.74,4.08,4.42,4.78];
 const seam=[2.19,2.09,1.96,1.68,1.52,1.31,1.11,.86,.54,.30,-.02,-.31,-.68,-1.04];
 const skins=[{p:[],uv:[]},{p:[],uv:[]}],xLeft=-1.49,zFar=-6.32,zNear=3.78;
 function facing(k,z0,z1,y0,y1){
  const skin=skins[k];
  for(const [z,y] of [[z1,y0],[z0,y0],[z0,y1],[z1,y0],[z0,y1],[z1,y1]]){
   skin.p.push(xLeft,y,z);
   skin.uv.push((z-zFar)/(zNear-zFar),y/4.78);
  }
 }
 for(let i=0;i<seam.length;i++){
  const y0=courseCuts[i],y1=courseCuts[i+1];
  facing(0,seam[i],zNear,y0,y1);
  facing(1,zFar,seam[i],y0,y1);
 }
 for(let i=0;i<skins.length;i++){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(skins[i].p,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(skins[i].uv,2));
  geo.computeVertexNormals();
  const face=new T.Mesh(geo,i===0?fine:coolBlock);
  face.name=i===0?'Cara izquierda de ladrillo fino':'Paño escalonado de hiladas gruesas';
  group.add(face);
 }
 box('Muro derecho: bloques cálidos más anchos',.17,2.57,10.10,1.57,1.285,-1.27,block);
 box('Piedra irregular sobre el muro derecho',.17,1.97,10.10,1.60,3.55,-1.27,rub);
 // Broken transition on the upper part of the near right wall, photographed.
 const browns=['#756146','#a18865','#846c53','#938067','#b19674'].map(c=>mat(c));
 for(let row=0;row<5;row++)for(let i=0;i<18;i++){
  if(rand(i+row*18+15)<.21)continue;
  const n=i+row*18,shape=new T.DodecahedronGeometry(.088+rand(n+8)*.098,0),o=new T.Mesh(shape,browns[n%5]);
  o.name='Piedra rugosa junto al arranque';o.scale.set(.55+rand(n)*.37,1.18,.92);
  o.position.set(1.471+rand(n+9)*.026,2.61+row*.239+(rand(n+34)-.5)*.11,.25-i*.29);
  o.rotation.set(rand(n+13)*1.6,rand(n+17)*1.28,rand(n+25)*1.9);group.add(o);
 }
 const zA=.89,zB=-5.79;
 const shell=(outer,r0,r1,fore,aft,m,name)=>{
  const verts=[],uv=[],place=(a,z,r)=>[Math.cos(a)*r,spring+Math.sin(a)*r,z];
  for(let i=0;i<38;i++){
   const a=i/38*Math.PI,b=(i+1)/38*Math.PI;
   if(outer)verts.push(...place(a,fore,r0),...place(b,fore,r0),...place(b,fore,r1),...place(a,fore,r0),...place(b,fore,r1),...place(a,fore,r1));
   else verts.push(...place(a,fore,r0),...place(a,aft,r0),...place(b,aft,r0),...place(a,fore,r0),...place(b,aft,r0),...place(b,fore,r0));
   if(outer)uv.push(i/38,0,(i+1)/38,0,(i+1)/38,1,i/38,0,(i+1)/38,1,i/38,1);
   else uv.push(i/38,0,i/38,1,(i+1)/38,1,i/38,0,(i+1)/38,1,(i+1)/38,0);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);o.name=name;group.add(o);
 };
 shell(false,R,0,zA,zB,vault,'Intradós abierto de la bóveda');
 shell(true,R,R+.21,zA,zA,block,'Boca superior de la bóveda');
 for(const side of [-1,1]){
  const m=side===-1?sill:block;
  box('Jamba clara en el tramo del arco',.105,2.40,.23,side*(bound-.03),1.2,-4.85,m);
  box('Pequeño resalte que marca el arranque',.17,.085,.24,side*(bound-.05),2.39,-4.85,m);
 }
 const end=box('Muro visible más allá del arco: paño alto y piedra al pie',4.04,1.62,.24,.1,.79,-7.21,endWallFinish());
 end.userData={year:2011,measured:false,georeferenced:false,navigable:false};
 box('Umbral de luz no navegable',3.5,.10,2.15,0,-.053,-6.43,bright);
 // A small procedural backdrop for the glimpse outside, not mapped
 // species, tree positions or a photograph-derived texture.
 const canvas=document.createElement('canvas');canvas.width=400;canvas.height=380;
 const paint=canvas.getContext('2d'),wash=paint.createLinearGradient(0,0,0,380);
 wash.addColorStop(0,'#556763');wash.addColorStop(.9,'#7f8a73');paint.fillStyle=wash;paint.fillRect(0,0,400,380);
 for(let i=0;i<4;i++){const x=44+i*108;paint.strokeStyle=i%2?'#47534a':'#5f6557';paint.lineWidth=7+i;paint.beginPath();paint.moveTo(x,380);paint.lineTo(x-25+(i%2)*18,140);paint.lineTo(x-31,0);paint.stroke();
  paint.lineWidth=3.0;for(let j=0;j<4;j++){const y=250-j*49;paint.beginPath();paint.moveTo(x-15,y);paint.lineTo(x+36*(j%2?1:-1),y-37);paint.stroke();}
 }
 for(let i=0;i<1580;i++){const x=rand(i*3+33)*400,y=rand(i*3+91)*300,n=rand(i*3+22);if(y>146+43*Math.sin(x*.027)+91*n)continue;
  paint.fillStyle=['#313e33','#3e4c3b','#49583f','#59664e','#44584a'][i%5];
  paint.beginPath();paint.ellipse(x,y,1.8+n*7,1+n*3.2,n*3,0,Math.PI*2);paint.fill();
 }
 const leaves=new T.CanvasTexture(canvas);leaves.colorSpace=T.SRGBColorSpace;
 const background=new T.Mesh(new T.PlaneGeometry(5,4.4),new T.MeshBasicMaterial({map:leaves}));background.name='Vegetación esquemática detrás de la abertura';background.position.set(0,2.52,-8.73);group.add(background);
 const amb=new T.HemisphereLight('#e4e6ed','#92775c',1.72),sun=new T.DirectionalLight('#f7e6bf',1.50);sun.position.set(-5,9,-7);group.add(amb,sun);
 const near=new T.PointLight('#d5e0ff',4.4,10,1.30);near.position.set(-.98,3.23,2.9);group.add(near);
 const far=new T.PointLight('#fff0c8',9.5,9,1.42);far.position.set(.13,2.12,-6.63);group.add(far);
 group.userData={year:2011,measured:false,georeferenced:false,navigable:false};
 return group;
}
const el=s=>document.querySelector(s),views={
 along:{eye:[.02,1.45,3.23],to:[-.08,1.75,-4.79],label:'A la izquierda, hiladas más gruesas y frías se encuentran en escalones con el ladrillo fino. A la derecha, los bloques son más cálidos.'},
 vault:{eye:[-.25,1.57,1.66],to:[.12,3.28,-2.14],label:'La mirada sube al intradós y a su encuentro con las dos fábricas, sin reconstruir el espesor de la bóveda.'},
 end:{eye:[-.14,1.32,-3.45],to:[.03,1.27,-7.06],label:'Más allá de la abertura, la piedra irregular del pie se distingue del paño alto, más continuo. No es el cierre de la bóveda ni una parada transitable.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están los dos encuadres fijos del mismo modelo.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 let valid=true;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#a7b3b0');sc.add(buildLateralPassageStudy());
 let mode='along';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!valid||!w||!h)return;
  const {eye,to,label}=views[mode],a=w/h;
  const c=new T.PerspectiveCamera(a<1.17?68:56,a,.04,66);
  renderer.setSize(w,h,false);c.position.fromArray(eye);c.lookAt(...to);renderer.render(sc,c);
  area.setAttribute('aria-label',label);area.dataset.view=mode;
 }
 for(const b of document.querySelectorAll('[data-view]')){
  b.disabled=false;
  b.addEventListener('click',()=>{mode=b.dataset.view;for(const x of document.querySelectorAll('[data-view]'))x.setAttribute('aria-pressed',String(x===b));el('#caption').textContent=views[mode].label;draw();});
 }
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  valid=true;document.documentElement.classList.remove('missing');el('#fallback').open=false;el('#caption').textContent=views[mode].label;draw();
 });
 draw();new ResizeObserver(draw).observe(area);el('#fallback').open=false;
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
