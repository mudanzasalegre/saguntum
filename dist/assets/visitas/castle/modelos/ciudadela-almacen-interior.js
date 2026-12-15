import * as T from '../../../vendor/three.module.js';

// Close visual study, not a reconstruction of a specific surveyed bay.
const rnd=(n)=>{const a=Math.sin(n*17.784+3.26)*49167.983;return a-Math.floor(a);};
const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.99,...p});
function fabric(kind){
 const W=640,H=480,canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const g=canvas.getContext('2d',{alpha:false});
 const floor=kind==='floor',wall=kind==='wall',end=kind==='end';
 const base=floor?'#938a7e':end?'#8f8577':'#9e9384';
 g.fillStyle=base;g.fillRect(0,0,W,H);
 const n=kind==='vault'?2:kind==='wall'?3:kind==='end'?5:7;
 if(!floor)for(let row=0;row<22;row++){
  let x=-30*rnd(row*41),i=0;
  while(x<W){
   const k=i++ +row*97+n*234,w=19+49*rnd(k),y=row*23+(rnd(k+71)-.5)*9,h=15+11*rnd(k+24);
   const v=135+rnd(k+12)*42,t=wall?8:4;
   g.fillStyle='rgb('+Math.round(v)+','+Math.round(v-t)+','+Math.round(v-13)+')';
   g.beginPath();g.moveTo(x+2,y+h*.55);g.lineTo(x+w*.16,y+2);
   g.lineTo(x+w*.73,y+1);g.lineTo(x+w-1,y+h*.39);
   g.lineTo(x+w*.79,y+h-1);g.lineTo(x+w*.20,y+h);g.closePath();g.fill();x+=w;
  }
 }
 if(!floor)for(let i=0;i<890;i++){
  const k=i*7+n,x=rnd(k+1)*W,y=rnd(k+2)*H,v=rnd(k+3);
  const a=kind==='vault'?.19+v*.19:y<(end?248:205)+20*Math.sin(x*.021)?.14+v*.10:.045+v*.08;
  g.fillStyle='rgba(204,194,179,'+a+')';g.beginPath();g.ellipse(x,y,9+v*62,4+v*19,rnd(k+6)*3,0,Math.PI*2);g.fill();
 }
 for(let i=0;i<16700;i++){
  const k=i*4+n*165,x=rnd(k)*W,y=rnd(k+1)*H,v=rnd(k+2);
  g.fillStyle=v<.47?'rgba(75,63,51,.18)':'rgba(224,211,182,.18)';
  g.fillRect(x,y,.8+v*2.7,.7+v*1.6);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function plasteredShell(){
 const W=1024,H=640,c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d',{alpha:false});
 g.fillStyle='#b7ad9f';g.fillRect(0,0,W,H);
 const gradient=g.createLinearGradient(0,0,W,0);
 gradient.addColorStop(0,'#a3988a');gradient.addColorStop(.24,'#c2b9ac');
 gradient.addColorStop(.52,'#bdb4a7');gradient.addColorStop(.76,'#c6bdb0');
 gradient.addColorStop(1,'#a29789');
 g.fillStyle=gradient;g.fillRect(0,0,W,H);
 for(let i=0;i<520;i++){
  const k=13+i*11,u=rnd(k),v=rnd(k+2),w=rnd(k+4);
  const loss=Math.pow(Math.abs(u-.5)*2,2);
  g.fillStyle=w<.58?'rgba(105,86,67,'+(.03+loss*.10)+')':'rgba(224,217,203,.13)';
  g.beginPath();g.ellipse(u*W,v*H,3+rnd(k+8)*24,5+rnd(k+9)*36,0,0,Math.PI*2);g.fill();
 }
 for(let i=0;i<24500;i++){
  const k=i*7+317,u=rnd(k),v=rnd(k+1),w=rnd(k+3);
  g.fillStyle=w<.55?'rgba(94,77,64,.18)':'rgba(242,232,212,.23)';
  g.fillRect(u*W,v*H,.7+w*1.1,.7+w*2.35);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
export function ciudadelaRoom(){
 const group=new T.Group(),r=1.86,spring=1.94,z0=1.15,z1=-5.85;
 const textured=kind=>{const map=fabric(kind);return mat('#fff',{map,bumpMap:map,bumpScale:kind==='floor'?.012:.037,side:T.DoubleSide});};
 const wallAndVault=mat('#fff',{map:plasteredShell(),side:T.DoubleSide});
 const end=textured('end'),floor=textured('floor');
 const add=(name,g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.name=name;a.position.set(x,y,z);group.add(a);return a;};
 const q=(p,uv,a,b,c,d,ua,ub,uc,ud)=>{p.push(...a,...b,...c,...a,...c,...d);uv.push(...ua,...ub,...uc,...ua,...uc,...ud);};
 const box=(label,w,h,d,x,y,z,m)=>add(label,new T.BoxGeometry(w,h,d),m,x,y,z);
 box('Suelo de lectura; no georreferenciado',r*2,.09,z0-z1,0,-.045,(z0+z1)/2,floor);
 // Keep the same inner profile, but share UV and normal across the spring.
 // Patches in the lining cross the join without implying a construction seam.
 const span=2*spring+Math.PI*r, profile=[{x:r,y:0,nx:-1,ny:0,u:0}];
 for(let i=0;i<=40;i++){
  const a=i/40*Math.PI,x=Math.cos(a),y=Math.sin(a);
  profile.push({x:r*x,y:spring+r*y,nx:-x,ny:-y,u:(spring+r*a)/span});
 }
 profile.push({x:-r,y:0,nx:1,ny:0,u:1});
 const verts=[],uv=[],norm=[];
 for(let i=0;i<profile.length-1;i++){
  for(const [j,z,v] of [[i,z0,0],[i+1,z0,0],[i+1,z1,1],[i,z0,0],[i+1,z1,1],[i,z1,1]]){
   const {x,y,nx,ny,u}=profile[j];verts.push(x,y,z);uv.push(u,v);norm.push(nx,ny,0);
  }
 }
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 shell.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 shell.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 add('Revoco continuo en paredes e intradós',shell,wallAndVault);
 const outline=new T.Shape();outline.moveTo(-r,0);outline.lineTo(r,0);outline.lineTo(r,spring);
 for(let i=1;i<=40;i++)outline.lineTo(r*Math.cos(i/40*Math.PI),spring+r*Math.sin(i/40*Math.PI));
 outline.closePath();const endGeo=new T.ShapeGeometry(outline);
 const pt=endGeo.attributes.position,vt=endGeo.attributes.uv;
 for(let i=0;i<pt.count;i++)vt.setXY(i,(pt.getX(i)+r)/(2*r),pt.getY(i)/(spring+r));
 add('Testero de piedra y paño claro',endGeo,end,0,0,z1+.015);
 // Both photographs show a small pale object on the ground near the
 // viewpoint. No sill spanning the bay or permanent fitting is inferred.
 const stone=new T.BufferGeometry();
 const bottom=[[-.28,-.22],[.26,-.22],[.29,.19],[-.26,.24]];
 const top=[[-.25,-.21],[.23,-.22],[.27,.20],[-.25,.20]];
 const corners=[...bottom.map(([x,z])=>[x,0,z]),...top.map(([x,z],i)=>[x,[.24,.22,.20,.23][i],z])];
 const fields=[],st=[];
 for(let i=0;i<4;i++){const j=(i+1)%4;q(fields,st,corners[i],corners[j],corners[j+4],corners[i+4],[0,0],[1,0],[1,1],[0,1]);}
 q(fields,st,corners[7],corners[6],corners[5],corners[4],[0,0],[1,0],[1,1],[0,1]);
 stone.setAttribute('position',new T.Float32BufferAttribute(fields,3));stone.setAttribute('uv',new T.Float32BufferAttribute(st,2));stone.computeVertexNormals();
 add('Pieza clara aislada, tamaño interpretativo',stone,mat('#c5bbac',{side:T.DoubleSide}),.74,0,.03);
 group.userData={survey:false,physicalAccess:false,doorwayAssigned:false};
 return group;
}
const el=s=>document.querySelector(s),views={
 entrada:{eye:[-.24,1.54,3.04],to:[.12,1.23,-4.26],label:'El revoco pasa de la pared a la bóveda sin una línea continua; el testero queda más irregular. La pieza clara que aparece delante queda separada del suelo.'},
 interior:{eye:[.35,1.37,-1.43],to:[-.18,1.85,-5.7],label:'Al acercarse se distingue la parte baja del testero. El fondo es el límite del estudio, no el inicio de una circulación.'}
};
function start(){
 const area=el('#scene'),fallback=el('#fallback'), caption=el('#reading'),nav=el('#views');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 const sc=new T.Scene();sc.background=new T.Color('#5b544b');
 sc.add(ciudadelaRoom(),new T.HemisphereLight('#f0e5d1','#79716b',2.08));
 const point=new T.PointLight('#f7ecd5',13,17,1.66);point.position.set(-.42,2.40,1.8);sc.add(point);
 const dim=new T.PointLight('#dfedef',2,14,1.74);dim.position.set(.9,2.40,-4.55);sc.add(dim);
 let mode='entrada',valid=true;
 function show(active){area.hidden=!active;nav.hidden=!active;caption.hidden=!active;fallback.open=!active;}
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const {eye,to,label}=views[mode],a=area.clientWidth/area.clientHeight;
  const c=new T.PerspectiveCamera(a<1.17?64:53,a,.045,65);
  renderer.setSize(area.clientWidth,area.clientHeight,false);c.position.set(...eye);c.lookAt(...to);renderer.render(sc,c);
  area.dataset.view=mode;area.setAttribute('aria-label',label);caption.textContent=label;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 area.append(renderer.domElement);
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);draw();});
 show(true);draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){el('#scene').hidden=true;el('#views').hidden=true;el('#reading').hidden=true;el('#fallback').open=true;}
