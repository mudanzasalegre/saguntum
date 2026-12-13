import * as T from '../../../vendor/three.module.js';

// Only Civera's extents and its lower depth bound carry metric meaning.
// The box of rock is a cropped exhibit, not a reconstruction of a specific rock face.
export const KNOWN=Object.freeze({length:2.85,width:1.40,depthExceeds:1.50});
const random=n=>{const z=Math.sin(n*127.13+43.61)*43758.5453;return z-Math.floor(z);};
const mat=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.96,...rest});
const lime=mat('#cec1a8',{side:T.DoubleSide,vertexColors:true});
const rock=mat('#9a866c',{side:T.DoubleSide,vertexColors:true});
const lineMaterial=new T.LineBasicMaterial({color:'#ffd58b',depthTest:false});
const darkLine=new T.LineBasicMaterial({color:'#472f26',depthTest:false});
const mesh=(name,v,c,material)=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.computeVertexNormals();
 const a=new T.Mesh(g,material);a.name=name;return a;
};
const dim=(label,points,m=lineMaterial)=>{
 const a=new T.Line(new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p))),m);
 a.name=label;a.renderOrder=5;return a;
};
function lineArrow(a,b,normal,group,label,tail=false){
 group.add(dim(label,[a,b]));const v=new T.Vector3(...a),w=new T.Vector3(...b),unit=w.clone().sub(v).normalize(),side=new T.Vector3(...normal);
 const add=(p,k)=>{const mid=p.clone().addScaledVector(unit,k*.09);
  group.add(dim(label,[mid.clone().addScaledVector(side,.046).toArray(),p.toArray(),mid.clone().addScaledVector(side,-.046).toArray()]));
 };
 if(!tail)add(v,1);
 add(w,-1);
}
function surface(label,n,m,P,toneSeed,material){
 const v=[],colors=[];
 function push(p,a,b){
  v.push(...p);
  const k=.89+.12*random(a*27+b*169+toneSeed)+.048*Math.sin(p[1]*9+p[0]*2.1);
  colors.push(k,k,k*(.969+.023*random(a*13+b*8+toneSeed)));
 }
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
  const a=i/n,b=j/m,u=(i+1)/n,w=(j+1)/m;
  for(const [x,y] of [[a,b],[u,b],[u,w],[a,b],[u,w],[a,w]])push(P(x,y),x*n,y*m);
 }
 return mesh(label,v,colors,material);
}
export function buildCisternaRoca(){
 const plan=new T.Group(),cut=new T.Group();
 const a=KNOWN.length/2,b=KNOWN.width/2,outerX=a+.53,outerZ=b+.53,depth=-1.73;
 const step=(t,seed,amp)=>amp*Math.sin(t*7.2+seed)*Math.sin(t*16.91+seed*.8)*Math.sin(t*Math.PI);
 const L=(a,b,t)=>a+(b-a)*t;
 for(const [which,root] of [['plan',plan],['cut',cut]]){
  const front=which==='plan';
  for(const side of ['left','right','back','front']){
   if(!front&&side==='front') continue;
   const alongX=side==='back'||side==='front',direction=side==='back'||side==='left'?-1:1;
   const innerOut=alongX?b:a,outerOut=alongX?outerZ:outerX,innerAlong=alongX?a:b;
   const n=alongX?44:23,i=side.charCodeAt(1);
   const p=(u,v)=>{
    const x=L(-innerAlong,innerAlong,u),y=L(0,depth,v)+step(u,i,.058)*v;
    const z=direction*(innerOut+step(u,i,.038)*Math.sin(v*Math.PI/2));
    return alongX?[x,y,z]:[z,y,x];
   };
   root.add(surface('Revestimiento fino, sin espesor medido',n,14,p,i,lime));
   const top=(u,v)=>{
    const along=L(-innerAlong,innerAlong,u),outer=L(innerOut,outerOut,v),y=v*(.025+step(u,i,.09));
    return alongX?[along,y,direction*outer]:[direction*outer,y,along];
   };
   root.add(surface('Roca del corte didáctico',n,7,top,i+12,rock));
   const outside=(u,v)=>{
    // A cut edge only: it is not the alleged natural contact or floor.
    const s=L(-innerAlong,innerAlong,u),y=L(0,depth,v)+step(u,i,.08);
    return alongX?[s,y,direction*outerOut]:[direction*outerOut,y,s];
   };
   if(!front) root.add(surface('Límite lateral del corte',n,14,outside,i+51,rock));
  }
  // The cut remains genuinely open. No geometry at the bottom, or at a guessed roof.
  if(front){
   for(const xSide of [-1,1])for(const zSide of [-1,1]){
    root.add(surface('Esquina del recorte de exposición',6,6,(u,v)=>[
     xSide*L(a,outerX,u),.025*Math.max(u,v),zSide*L(b,outerZ,v)
    ],149+xSide*7+zSide,rock));
   }
   lineArrow([-a,.11,-outerZ-.16],[a,.11,-outerZ-.16],[0,0,1],root,'Longitud de referencia: 2,85 m');
   lineArrow([outerX+.17,.11,-b],[outerX+.17,.11,b],[1,0,0],root,'Ancho de referencia: 1,40 m');
   for(const x of [-a,a]) root.add(dim('Límite superior de la medida',[[x,.11,-outerZ-.22],[x,.11,-outerZ+.03]]));
   for(const z of [-b,b]) root.add(dim('Límite transversal de la medida',[[outerX-.04,.11,z],[outerX+.23,.11,z]]));
  } else {
   const x=-a+.10,z=b+.28,min=-KNOWN.depthExceeds;
   lineArrow([x,.03,z],[x,min,z],[1,0,0],root,'Supera 1,50 metros',true);
   root.add(dim('Cota de 1,50 m, no fondo',[[x-.11,min,z],[x+.11,min,z]]));
   root.add(dim('La cavidad continúa bajo la cota',[[x,min-.03,z],[x,min-.18,z]],darkLine));
  }
 }
 return {plan,cut};
}
const copy={
 plan:'La guía amarilla de arriba marca el largo (2,85 m) y la de la derecha el ancho (1,40 m). El rectángulo guía las medidas, no certifica el contorno real.',
 cut:'La marca inferior indica 1,50 m. Civera documentó una profundidad mayor, pero no una cota exacta. La cavidad queda abierta en el dibujo; no se ha modelado ningún fondo.'
};
const viewport=document.querySelector('#viewport'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
function mount(){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio||1));renderer.setClearColor(0x1a3033);
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,30);
 const modes=buildCisternaRoca();scene.add(modes.plan,modes.cut);
 scene.add(new T.HemisphereLight('#fff0d9','#81899b',1.72));
 const sun=new T.DirectionalLight('#fff0db',2.4);sun.position.set(-4,7,6);scene.add(sun);
 const labels=[
  {mode:'plan',node:document.querySelector('#metric-length'),at:new T.Vector3(0,.11,-1.67)},
  {mode:'plan',node:document.querySelector('#metric-width'),at:new T.Vector3(2.40,.11,0)},
  {mode:'cut',node:document.querySelector('#metric-depth'),at:new T.Vector3(-1.88,-.75,1.02)}
 ];
 let active='plan';
 const project=new T.Vector3();
 const paint=()=>{const {width,height}=viewport.getBoundingClientRect();if(!(width&&height))return;
  renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera);
  for(const label of labels){
   label.node.hidden=label.mode!==active;
   if(label.node.hidden)continue;
   project.copy(label.at).project(camera);
   label.node.style.left=(50+50*project.x)+'%';label.node.style.top=(50-50*project.y)+'%';
  }
 };
 function setFrame(value){
  if(!Object.hasOwn(copy,value))return;
  active=value;modes.plan.visible=value==='plan';modes.cut.visible=value==='cut';
  if(value==='plan'){camera.up.set(0,0,-1);camera.position.set(.13,5.52,-.13);camera.lookAt(.13,0,-.13);}
  else{camera.up.set(0,1,0);camera.position.set(3.55,2.52,5.25);camera.lookAt(0,-.64,0);}
  nav.querySelectorAll('button[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===value)));
  reading.textContent=copy[value];paint();
 }
 renderer.domElement.setAttribute('aria-hidden','true');
 viewport.append(renderer.domElement);
 setFrame('plan');fallback.hidden=true;nav.hidden=false;
 const observer=new ResizeObserver(paint);observer.observe(viewport);
 nav.addEventListener('click',e=>{const b=e.target.closest('button[data-view]');if(b)setFrame(b.dataset.view);});
 renderer.domElement.addEventListener('webglcontextlost',e=>{
  e.preventDefault();observer.disconnect();renderer.domElement.remove();fallback.hidden=false;nav.hidden=true;
  labels.forEach(label=>label.node.hidden=true);reading.textContent=copy.plan;
 },{once:true});
}
if(new URLSearchParams(location.search).get('renderer')!=='imagen'){
 try{mount();}catch{viewport.querySelector('canvas')?.remove();fallback.hidden=false;nav.hidden=true;viewport.querySelectorAll('.metric').forEach(e=>e.hidden=true);}
}
