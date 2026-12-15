import * as T from '../../../vendor/three.module.js';

// Two witnessed appearances of the rehabilitated stage. All coordinates illustrative.
export function stageGateStudy(){
 const g=new T.Group();g.name='Eje escénico rehabilitado';g.userData={survey:false,physicalAccess:false};
 const fract=x=>x-Math.floor(x),rnd=(x,y,k)=>fract(Math.sin(x*127.1+y*311.7+k*89.1)*43758.5453);
 function field(u,v,k){
  const x=Math.floor(u),y=Math.floor(v),sx=u-x,sy=v-y;
  const a=sx*sx*(3-2*sx),b=sy*sy*(3-2*sy);
  const x0=T.MathUtils.lerp(rnd(x,y,k),rnd(x+1,y,k),a),x1=T.MathUtils.lerp(rnd(x,y+1,k),rnd(x+1,y+1,k),a);
  return T.MathUtils.lerp(x0,x1,b)-.5;
 }
 const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.98,side:T.DoubleSide,...p});
 function bricks(){
  const n=384,bytes=new Uint8Array(n*n*4),uCount=7,vCount=38;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4,v=y/n*vCount,row=Math.floor(v),u=x/n*uCount+(row%2)*.5;
   const cell=Math.floor(u)%uCount,ux=fract(u),vy=fract(v);
   const joint=Math.min(ux,1-ux)<.019||Math.min(vy,1-vy)<.083;
   const tone=joint?187:205+19*field(x/37,y/35,3)+9*field(x/5,y/6,38)+(rnd(cell,row,5)-.5)*16+(rnd(x,y,7)-.5)*13;
   bytes[k]=tone+13;bytes[k+1]=tone+4;bytes[k+2]=tone-19;bytes[k+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
 }
 const skin=bricks();
 const brick=mat('#d7cdb5',{map:skin,bumpMap:skin,bumpScale:.011});
 const stone=mat('#c5bba6'),slate=mat('#68696a'),metal=mat('#8b8981'),shadow=mat('#494543'),grey=mat('#777775'),pale=mat('#c0b9a2');
 function box(group,label,x0,x1,y0,y1,z0,z1,m){
   const b=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);b.name=label;
   b.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
   if(m===brick){const uv=b.geometry.attributes.uv,v=b.geometry.attributes.position,n=b.geometry.attributes.normal;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?v.getZ(i)+b.position.z:v.getX(i)+b.position.x)/1.53,(Math.abs(n.getY(i))>.5?v.getZ(i)+b.position.z:v.getY(i)+b.position.y)/1.86);}
   group.add(b);return b;
 }
 for(const side of [-1,1]){
  const a=side<0?-4.3:1.26,b=side<0?-1.26:4.3;
  box(g,'Paño de ladrillo',a,b,.25,4.36,-.29,.19,brick);
  box(g,'Imposta clara',a,b,4.36,4.47,-.28,.22,stone);
  for(let i=0;i<17;i++){const x=a+.12+i*(b-a-.24)/16;box(g,'Barrote indicado',x,x+.024,4.47,5.06,.16,.18,metal);}
  box(g,'Pasamanos',a,b,5.06,5.095,.16,.19,metal);
  box(g,'Muro alto de fondo',a,b,4.48,5.78,-1.34,-1.23,brick);
  const c=side<0?-1.43:1.19,d=side<0?-1.19:1.43;
  box(g,'Jamba del vano',c,d,.42,5.60,-1.34,-.16,brick);
 }
 box(g,'Umbral',-1.42,1.42,.27,.42,-1.49,.28,stone);
 box(g,'Plano del escenario',-4.3,4.3,.16,.27,-1.49,1.40,slate);
 box(g,'Banda superior fija del encuadre',-4.3,4.3,5.60,5.80,-1.36,-.19,brick);
 const closed=new T.Group();closed.name='Estado 2019';g.add(closed);
 const open=new T.Group();open.name='Estado 2026';g.add(open);open.visible=false;
 for(const [a,b] of [[-1.16,-.024],[.024,1.16]]){
  box(closed,'Hoja gris',a,b,.43,3.54,-1.16,-1.11,grey);
  for(const yy of [.47,1.45,2.48,3.49])box(closed,'Junta horizontal',a,b,yy,yy+.023,-1.11,-1.095,shadow);
 }
 box(closed,'Fondo oscuro detrás de las hojas',-1.21,1.21,.40,5.58,-1.30,-1.25,shadow);
 box(open,'Franja alta vista en 2026',-1.17,1.17,3.59,5.51,-1.22,-1.15,pale);
 box(open,'Borde inferior del paño alto',-1.17,1.17,3.54,3.60,-1.25,-1.14,metal);
 // Thin strokes below the bright field relate to the railing visible against
 // the city. Nothing here reconstructs the view beyond the aperture.
 box(open,'Línea del antepecho al fondo',-1.13,1.13,.91,.94,-1.65,-1.60,metal);
 for(let i=0;i<11;i++){const x=-1.05+i*.21;box(open,'Barrote del fondo indicado',x,x+.018,.46,.91,-1.65,-1.63,metal);}
 return g;
}
function start(){
 const area=document.querySelector('#scene'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true}),s=new T.Scene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 s.background=new T.Color('#abc7cd');const model=stageGateStudy();s.add(model,new T.HemisphereLight('#f0e2d0','#726250',2.4));
 const sun=new T.DirectionalLight('#fff0d6',2.2);sun.position.set(-2.2,3.8,4);s.add(sun);
 area.append(renderer.domElement);
 let view='front',valid=true,wasOpen=false;
 const show=active=>{area.hidden=!active;nav.hidden=!active;reading.hidden=!active;};
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const a=area.clientWidth/area.clientHeight,open=view==='end',f=Math.max(2.94,4.36/a);
  const c=new T.OrthographicCamera(-f*a,f*a,f,-f,.02,55);
  c.position.set(0,2.99,10);c.lookAt(0,2.94,0);
  model.getObjectByName('Estado 2019').visible=!open;model.getObjectByName('Estado 2026').visible=open;
  renderer.setSize(area.clientWidth,area.clientHeight,false);renderer.render(s,c);
  const text=open?'En junio de 2026 se veía la ciudad por el vano bajo. El paño superior seguía visible; el fondo claro señala la apertura, no reproduce las casas.':'En la foto de 2019 las dos hojas grises ocupan el vano bajo. La división central se distingue de las juntas entre paneles.';
  reading.textContent=text;area.dataset.view=view;area.setAttribute('aria-label',text);
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 }
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{view=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;wasOpen=fallback.open;show(false);fallback.open=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);fallback.open=wasOpen;draw();});
 show(true);fallback.open=false;draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){document.querySelector('#fallback').open=true;}
