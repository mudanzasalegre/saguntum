import * as T from '../../../vendor/three.module.js';

// Expository cutaways. The scale of each inner plan follows Civera (2007).
// Presentation placement and depths of the cuts are not survey data.
export const SIZE=Object.freeze({rock:Object.freeze([6,1.70]),box:Object.freeze([3.90,2.30])});
const rand=n=>{const x=Math.sin(7.43+n*14.75)*43758.54;return x-Math.floor(x);};
const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.96,...p});
function material(kind,seed){
 const c=document.createElement('canvas');c.width=768;c.height=512;const p=c.getContext('2d');
 const tones={rock:[139,126,107,'#918370'],concrete:[150,138,121,'#9b8b78'],plaster:[188,170,150,'#bfac94'],earth:[90,80,67,'#574d40']};
 const [r,g,b,bg]=tones[kind];
 p.fillStyle=bg;p.fillRect(0,0,768,512);
 for(let i=0;i<1950;i++){
  const n=seed+i*7,y=rand(n+2)*512,x=rand(n+1)*768,v=rand(n+3)*47-22,a=rand(n+6);
  p.fillStyle='rgba('+[r+v,g+v*.9,b+v*.8].map(Math.round).join(',')+','+(kind==='plaster'?.10:.27)+')';
  p.beginPath();
  const sz=(kind==='rock'?10:kind==='concrete'?5:kind==='plaster'?6:3)+rand(n+5)*(kind==='rock'?32:15);
  for(let j=0;j<7;j++){
   const ar=j/7*Math.PI*2,k=(.59+rand(n+11*j)*.42)*sz,xx=x+Math.sin(ar)*k,yy=y+Math.cos(ar)*k*(.44+a*.50);
   if(j===0)p.moveTo(xx,yy);else p.lineTo(xx,yy);
  }
  p.closePath();p.fill();
 }
 for(let i=0;i<24500;i++){
  const n=seed+i*4,k=rand(n+1),x=rand(n+2)*768,y=rand(n+3)*512;
  p.fillStyle=k<.5?'rgba(58,50,39,.2)':'rgba(220,204,177,.29)';
  p.fillRect(x,y,.5+k*1.7,.45+k*1.3);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;
 return mat('#ffffff',{side:T.DoubleSide,map:t,bumpMap:t,bumpScale:kind==='rock'?.14:kind==='plaster'?.045:.11});
}
const sq=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]];
function capsule(w,d){
 const out=[],d2=d/2;
 for(let j=0;j<=32;j++){const a=-Math.PI*.5+j*Math.PI/32;out.push([w/2-d2+d2*Math.cos(a),d2*Math.sin(a)]);}
 for(let j=0;j<=32;j++){const a=Math.PI*.5+j*Math.PI/32;out.push([-w/2+d2+d2*Math.cos(a),d2*Math.sin(a)]);}
 return out;
}
function geom(group,name,mat,faces){
 const pos=[],uv=[];
 for(const a of faces)for(const e of [a[0],a[1],a[2],a[0],a[2],a[3]]){
  pos.push(e[0],e[1],e[2]);uv.push(.23*e[0]+.31*e[2]+3,.33*e[1]+.105*e[2]+.06*e[0]+2);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const m=new T.Mesh(g,mat);m.name=name;m.receiveShadow=true;m.castShadow=true;group.add(m);return m;
}
function ring(group,name,upper,lower,showTop,bh,mt){
 const point=(list,k,he)=>[list[k][0],typeof he==='function'?he(k):he,list[k][1]],faces=[];
 for(let i=0;i<upper.length;i++){const j=(i+1)%upper.length;faces.push([point(upper,i,showTop),point(upper,j,showTop),point(lower,j,bh),point(lower,i,bh)]);}
 return geom(group,name,mt,faces);
}
function bottom(group,p,y,m){
 const geom=new T.PlaneGeometry(p[0],p[1]);geom.rotateX(-Math.PI/2);
 const b=new T.Mesh(geom,m);b.name='Superficie oscura visible, no fondo original medido';b.position.y=y;b.receiveShadow=true;group.add(b);
}
export function buildAlmenaraSamples(){
 const root=new T.Group(),r=new T.Group(),box=new T.Group();
 r.name='Vaso en la roca · planta 6 × 1,70 m';r.position.x=-3.48;
 box.name='Caja rectangular · planta 3,90 × 2,30 m';box.position.x=3.35;
 root.add(r,box);
 const granite=material('rock',19),concrete=material('concrete',445),plaster=material('plaster',823),earth=material('earth',51);
 const cutRock=mat('#3d382f',{side:T.DoubleSide}),cutBox=mat('#504841',{side:T.DoubleSide});
 // Pale rock crest and irregular outer cut. Leave the low shaft open:
 // the known depth is a lower bound, not a reconstructed floor.
 const inRock=capsule(...SIZE.rock),outerRock=capsule(6.78,2.63),limiter=capsule(5.96,1.64);
 const top=i=>.055+rand(i+9)*.059;
 ring(r,'Borde de roca · forma aproximada',outerRock,inRock,i=>top(i)+.026,top,granite);
 ring(r,'Corte de exposición de la roca',outerRock,outerRock,i=>top(i)+.026,-1.34,cutRock);
 ring(r,'Encuentro del borde',inRock,inRock,top,-.19,granite);
 ring(r,'Revestimiento del vaso oblongo',inRock,limiter,-.19,-1.26,plaster);
 ring(r,'Fin de la muestra; no indica la cota del fondo',limiter,limiter,-1.26,-1.34,cutRock);
 const wall=sq(...SIZE.box),outerWall=sq(4.59,2.94),lower=sq(3.82,2.22);
 const st=i=>[.105,.075,.05,.083][i];
 ring(box,'Coronación de la caja de mortero',outerWall,wall,st,st,concrete);
 ring(box,'Corte exterior simplificado',outerWall,outerWall,st,-1.06,cutBox);
 ring(box,'Revestimiento conservado en la caja',wall,wall,st,-.83,plaster);
 ring(box,'Junta baja visible en la foto',wall,lower,-.83,-.93,concrete);
 bottom(box,[3.82,2.22],-.93,earth);
 // Rough upper edge in the excavation photograph. No tracing or
 // attribution of any concrete aggregate to its exact position.
 const grit=['#938777','#82745f','#a29480','#a59987','#b3a68e'].map(x=>mat(x));
 for(let k=0;k<96;k++){
  const j=k%4,M=new T.Mesh(new T.DodecahedronGeometry(.027+rand(k+5)*.073,0),grit[k%5]);
  const u=(rand(k+87)-.5),v=.125+rand(k+62)*.13;
  if(j<2)M.position.set(u*4.48,st(j)-.016+rand(k+11)*.031,(j===0?-1:1)*(1.15+v));
  else M.position.set((j===2?-1:1)*(1.95+v),st(j)-.014+rand(k+11)*.026,u*2.83);
  M.scale.set(1.3,.57,.97);M.rotation.set(rand(k)*2,rand(k+314)*3.14,rand(k+29)*2);
  M.castShadow=true;M.receiveShadow=true;box.add(M);
 }
 root.add(new T.HemisphereLight('#fff4e2','#877971',1.40));
 const sun=new T.DirectionalLight('#fff0d4',2.30);sun.position.set(-4.3,13,6.8);sun.castShadow=true;sun.shadow.mapSize.set(2048,1024);
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:30});
 sun.shadow.normalBias=.059;root.add(sun);
 root.userData={dimensions:SIZE,georeferenced:false,navigable:false,measuredDepth:false};
 return {root,r,box};
}
const el=s=>document.querySelector(s),views={
 ambos:{eye:[.30,11.8,5.9],to:[-.45,-.14,0],extent:7.15,text:'A la izquierda, 6 × 1,70 m; a la derecha, 3,90 × 2,30 m. Las dimensiones son las publicadas para las plantas.'},
 caja:{eye:[6.05,4.0,6.12],to:[3.36,-.44,-.13],extent:3.18,text:'El revestimiento de la caja se distingue del canto rugoso. En la foto se ve una junta baja; ni ésta ni la forma del fondo dan su profundidad original.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están los dos encuadres del estudio, sin 3D.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.97;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#253738');
 const {root,r}=buildAlmenaraSamples();sc.add(root);
 let mode='ambos';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  const {eye,to,extent,text}=views[mode],a=w/h,v=Math.max(extent/a,extent*.44);
  const c=new T.OrthographicCamera(-v*a,v*a,v,-v,.1,65);
  c.position.fromArray(eye);c.lookAt(...to);r.visible=mode==='ambos';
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
