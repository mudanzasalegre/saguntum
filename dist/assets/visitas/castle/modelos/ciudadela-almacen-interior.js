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
export function ciudadelaRoom(){
 const group=new T.Group(),r=1.86,spring=1.94,z0=1.15,z1=-5.85;
 const textured=kind=>{const map=fabric(kind);return mat('#fff',{map,bumpMap:map,bumpScale:kind==='floor'?.012:.037,side:T.DoubleSide});};
 const vault=textured('vault'),wall=textured('wall'),end=textured('end'),floor=textured('floor');
 const add=(name,g,m,x=0,y=0,z=0)=>{const a=new T.Mesh(g,m);a.name=name;a.position.set(x,y,z);group.add(a);return a;};
 const q=(p,uv,a,b,c,d,ua,ub,uc,ud)=>{p.push(...a,...b,...c,...a,...c,...d);uv.push(...ua,...ub,...uc,...ua,...uc,...ud);};
 const mesh=(name,p,uv,m)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return add(name,g,m);};
 const box=(label,w,h,d,x,y,z,m)=>add(label,new T.BoxGeometry(w,h,d),m,x,y,z);
 box('Suelo de lectura; no georreferenciado',r*2,.09,z0-z1,0,-.045,(z0+z1)/2,floor);
 for(const side of [-1,1])box('Paño lateral de la cámara',.14,spring,z0-z1,side*(r+.069),spring/2,(z0+z1)/2,wall);
 const point=(a,z)=>[r*Math.cos(a),spring+r*Math.sin(a),z],pos=[],uv=[];
 for(let i=0;i<40;i++){
  const a=i/40,b=(i+1)/40;
  q(pos,uv,point(a*Math.PI,z0),point(b*Math.PI,z0),point(b*Math.PI,z1),point(a*Math.PI,z1),[a,0],[b,0],[b,1],[a,1]);
 }
 mesh('Intradós continuo de la bóveda',pos,uv,vault);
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
 entrada:{eye:[-.24,1.54,3.04],to:[.12,1.23,-4.26],label:'El revoco claro de la bóveda y el testero más irregular se ven desde la entrada del estudio. La pieza clara que aparece delante queda separada del suelo.'},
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
