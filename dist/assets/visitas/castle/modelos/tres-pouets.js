import * as T from '../../../vendor/three.module.js';

// Arse 41, pp. 178 and 183. The field section supports 3.50 m at the crown;
// the inventory table (p. 172) says 3.00 m. This section follows the drawing.
// Only the interior box and arc are modeled; no siting on the terrain.
export const STUDY=Object.freeze({
 width:3,length:4,crown:3.5,spring:2,
 openings:Object.freeze([Object.freeze({x:.03,z:0,round:false}),Object.freeze({x:-.43,z:1.55,round:true})]),
 settling:Object.freeze({x:.7,z:-3.1})
});
function material(color){return new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide});}
const plain=(color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide,depthWrite:false,transparent:true,opacity:.77});
function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d);}
function from(out,mat,name){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));g.computeVertexNormals();
 const m=new T.Mesh(g,mat);m.name=name;return m;
}
function line(points,name,group){
 const v=points.map(([x,y,z])=>new T.Vector3(x,y,z)),g=new T.BufferGeometry().setFromPoints(v);
 const l=new T.Line(g,new T.LineDashedMaterial({color:'#e4c487',dashSize:.07,gapSize:.042}));
 l.computeLineDistances();l.name=name;group.add(l);return l;
}
function pictureSymbols(height){
 const G=new T.Group();G.name='Símbolos de campo; posición relativa aproximada';
 const y=height;
 for(const {x,z,round} of STUDY.openings){
  const n=round?32:4,r=round?.33:.38;
  const points=Array.from({length:n+1},(_,i)=>{const a=i*2*Math.PI/n+(round?0:Math.PI/4);return [x+r*Math.cos(a),y,z+r*Math.sin(a)];});
  line(points,round?'Boca circular indicativa':'Boca cuadrangular indicativa',G);
  const mark=new T.Mesh(round?new T.CircleGeometry(.27,24):new T.PlaneGeometry(.42,.42),plain('#b68d59'));
  mark.rotation.x=-Math.PI/2;mark.position.set(x,y-.004,z);G.add(mark);
 }
 {
  const {x,z}=STUDY.settling,a=.37;
  line([[x-a,y,z-a],[x+a,y,z-a],[x+a,y,z+a],[x-a,y,z+a],[x-a,y,z-a]],'Balsa de decantación: símbolo',G);
  line([[x,y,z+a],[x-.35,y,z+.59],[x-.69,y,-2.03]],'Relación en el croquis, no canal medido',G);
 }
 return G;
}
export function buildTresPouets(){
 const {width:w,length:l,crown,spring}=STUDY,x=w/2,z=l/2,r=crown-spring;
 const g=new T.Group(),lining=material('#b88a75'),cut=material('#927764'),floor=material('#a57765'),vault=material('#bca68d');
 g.name='Cisterna de Tres Pouets · interpretación de la ficha 24';
 let v=[];
 quad(v,[-x,0,-z],[-x,0,z],[x,0,z],[x,0,-z]);g.add(from(v,floor,'Fondo esquemático 4 × 3 m'));
 v=[];
 quad(v,[-x,0,-z],[-x,spring,-z],[-x,spring,z],[-x,0,z]);
 quad(v,[x,0,z],[x,spring,z],[x,spring,-z],[x,0,-z]);
 quad(v,[x,0,-z],[x,spring,-z],[-x,spring,-z],[-x,0,-z]);
 g.add(from(v,lining,'Caja revestida; testero frontal cortado'));
 v=[];
 const R=.15; // Visual radius; Civera does not give its dimension.
 for(const side of [-1,1])for(let i=0;i<8;i++){
  const p=t=>[side*(x-R+R*Math.sin(t)),R*(1-Math.cos(t))];
  const a=p(i*Math.PI/16),b=p((i+1)*Math.PI/16);
  quad(v,[a[0],a[1],-z],[a[0],a[1],z],[b[0],b[1],z],[b[0],b[1],-z]);
 }
 g.add(from(v,cut,'Medias cañas esquemáticas en los dos encuentros'));
 const roof=new T.Group();roof.name='Bóveda de cañón seccionada';g.add(roof);
 const stop=.27;v=[];
 for(let i=0;i<48;i++){
  const A=i*Math.PI/48,B=(i+1)*Math.PI/48;
  const a=[r*Math.cos(A),spring+r*Math.sin(A)],b=[r*Math.cos(B),spring+r*Math.sin(B)];
  quad(v,[a[0],a[1],-z],[a[0],a[1],stop],[b[0],b[1],stop],[b[0],b[1],-z]);
 }
 roof.add(from(v,vault,'Intradós; no se recrea el espesor'));
 const PL=pictureSymbols(.033);g.add(PL);
 return {group:g,roof,planMarks:PL};
}
function start(){
 const area=document.querySelector('#scene'),caption=document.querySelector('#caption');
 const render=new T.WebGLRenderer({antialias:true});render.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));area.append(render.domElement);
 const s=new T.Scene();s.background=new T.Color('#253639');const m=buildTresPouets();s.add(m.group);
 s.add(new T.HemisphereLight('#fff4e0','#776058',2.30));
 const direct=new T.DirectionalLight('#fff5ec',2.15);direct.position.set(-5,8,7);s.add(direct);
 const views={cut:'Corte: caja de 4 × 3 m y 3,50 m de altura en la clave según el croquis. La bóveda está seccionada; su espesor se desconoce.',
  plan:'Planta: dos bocas de forma distinta y una balsa más pequeña, como símbolos del croquis, no perforaciones ni un acceso.'};
 let view='cut';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  render.setSize(w,h,false);const aspect=w/h,span=Math.max(3.24,2.4/aspect);
  const camera=view==='plan'?new T.OrthographicCamera(-span*aspect,span*aspect,span,-span,.05,110):new T.PerspectiveCamera(aspect<1?62:42,aspect,.05,110);
  m.roof.visible=view==='cut';m.planMarks.visible=view==='plan';
  if(view==='plan'){camera.position.set(0,11,-.55);camera.up.set(0,0,-1);camera.lookAt(0,0,-.55);}
  else {camera.position.set(5.15,4.35,6.45);camera.lookAt(0,1.48,-.38);}
  render.render(s,camera);
  area.dataset.view=view;area.setAttribute('aria-label',views[view]);
 }
 for(const button of document.querySelectorAll('[data-view]')){
  button.disabled=false;button.onclick=()=>{
   view=button.dataset.view;
   for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b===button));
   caption.textContent=views[view];draw();
  };
 }
 new ResizeObserver(draw).observe(area);draw();
}
if(typeof document!=='undefined')try{start();}catch(e){document.documentElement.classList.add('missing');document.querySelector('#fallback').open=true;document.querySelector('#caption').textContent='El 3D no está disponible. Debajo quedan la planta y el corte.';}
