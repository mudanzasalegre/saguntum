import {buildLleoneresDoor} from './foro-lleoneres-door.js';
import * as T from '../../../vendor/three.module.js';
import {buildLleoneresGate} from './foro-lleoneres-gate.js';
import {buildLleoneresInterior} from './foro-lleoneres-interior.js';

// Arse 44 (2010), pp. 142–143. X increases from west to east.
// Longitudinal spacing is diagrammatic, not a registered survey. Plan
// shares one indicative floor zero; the exceptional raised room is unknown.
const lengths=Object.freeze([4.50,3.65,4.50,3.65]);
export const DIM=Object.freeze({lengths,width:2.5,height:3,wall:.50,door:.80,gap:2.15,tank:Object.freeze([1.15,.89])});
export const rooms=Object.freeze(lengths.map((length,i)=>Object.freeze({
 start:lengths.slice(0,i).reduce((sum,n)=>sum+n,0)+Math.min(i,2)*DIM.wall+(i===3?DIM.gap:0)-9.7,
 length
})));
const V=(x,y,z)=>new T.Vector3(x,y,z);
const color=(value)=>new T.MeshStandardMaterial({color:value,roughness:.99,side:T.DoubleSide});
const tint=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
function mesh(positions,shades,name){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(shades)g.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#fff',vertexColors:!!shades,roughness:1,side:T.DoubleSide}));
 m.name=name;return m;
}
function face(p,c,a,b,d,e,color){
 p.push(...a,...b,...d,...a,...d,...e);
 for(let i=0;i<6;i++)c.push(color.r,color.g,color.b);
}
function box(g,name,x,y,z,w,h,d,m){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.name=name;o.position.set(x,y,z);g.add(o);return o;
}
function line(g,vertices,name,paint='#e8ba72',dashed=true){
 const o=new T.Line(new T.BufferGeometry().setFromPoints(vertices.map(p=>V(...p))),
 dashed?new T.LineDashedMaterial({color:paint,dashSize:.14,gapSize:.085}):new T.LineBasicMaterial({color:paint}));
 o.computeLineDistances();o.name=name;g.add(o);return o;
}
const frac=n=>{const a=Math.sin(n*72.17+2.42)*82724.721;return a-Math.floor(a);};
const WALL='#b4a38c',MORTAR='#786b60';
const roomHeight=DIM.height-DIM.width/2;
// Stones on a schematic panel, not digitized from a photograph.
function revetWall(x,L,z,h,seed,direction=1){
 const p=[],c=[],rows=9,n=Math.ceil(L/.36);
 const pts=[];
 for(let j=0;j<=rows;j++){
  pts.push([]);
  for(let i=0;i<=n;i++)pts[j].push([
    x+L*(i+(i===0||i===n?0:(frac(seed+j*41+i*31)-.5)*.49))/n,
    h*(j+(j===0||j===rows?0:(frac(seed+j*43+i*37)-.5)*.34))/rows,z
  ]);
 }
 for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
  const a=pts[j][i],b=pts[j][i+1],d=pts[j+1][i+1],e=pts[j+1][i];
  const center=a.map((v,k)=>(v+b[k]+d[k]+e[k])/4);
  const shrink=q=>q.map((v,k)=>center[k]+(v-center[k])*.90+(k===2?.007*direction:0));
  face(p,c,a,b,d,e,new T.Color(MORTAR));
  face(p,c,shrink(a),shrink(b),shrink(d),shrink(e),tint('#756551','#bbac9a',frac(seed+j*83+i*67)));
 }
 return mesh(p,c,'Mampostería esquemática de piedra pequeña');
}
function endWall(g,x,showDoor,material,id){
 const y=roomHeight/2,z=DIM.width/2,doorH=1.64; // not a measured opening height
 const cap=new T.Shape();cap.moveTo(-z,roomHeight);
 for(let j=1;j<=48;j++){const a=j*Math.PI/48;cap.lineTo(-z*Math.cos(a),roomHeight+z*Math.sin(a));}
 cap.closePath();
 const d=showDoor?DIM.wall:.14,solid=new T.ExtrudeGeometry(cap,{depth:d,bevelEnabled:false});
 solid.translate(0,0,-d/2);solid.rotateY(Math.PI/2);
 const upper=new T.Mesh(solid,material);upper.position.x=x;upper.name='Testero esquemático hasta la clave';g.add(upper);
 if(!showDoor){box(g,id,x,y,0,d,roomHeight,DIM.width,material);return;}
 const s=(DIM.width-DIM.door)*.5;
 for(const sign of [-1,1])box(g,id,x,y,sign*(z-s*.5),DIM.wall,roomHeight,s,material);
 box(g,'Dintel de lectura; altura y posición aproximadas',x,(roomHeight+doorH)/2,0,DIM.wall,roomHeight-doorH,DIM.door,material);
}
export function buildLleoneres(){
 const group=new T.Group(),section=new T.Group(),nearWalls=new T.Group(),symbols=new T.Group(),roof=new T.Group(),roofHalf=new T.Group();
 group.add(section,nearWalls,roof,roofHalf,symbols);
 const floor=color('#887765'),wall=color(WALL),edges=color('#534a40'),z=DIM.width/2;
 for(let i=0;i<rooms.length;i++){
  const {start:x,length:L}=rooms[i],end=x+L;
  box(section,'Suelo de lectura; nivel común no medido',x+L/2,-.08,0,L,.16,2*z,floor);
  section.add(revetWall(x,L,-z,roomHeight,71+i*109));
  nearWalls.add(revetWall(x,L,z,roomHeight,295+i*117,-1));
  if(i===0||i===3)endWall(section,x-.07,false,wall,'Límite esquemático de la sala');
  endWall(section,end+(i<2?.25:.07),i<2,wall,'Separación documentada, lectura de testero');
  const addVault=(limit,owner)=>{
   const p=[],c=[],n=48;
   for(let j=0;j<limit;j++)for(let k=0;k<Math.ceil(L/.27);k++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n,div=Math.ceil(L/.27),x0=x+L*k/div,x1=x+L*(k+1)/div;
    const P=(u,t)=>[u,roomHeight+z*Math.sin(t),-z*Math.cos(t)];
    face(p,c,P(x0,a),P(x1,a),P(x1,b),P(x0,b),tint('#877765','#b1a38f',.25+.63*frac(i*127+j*19+k*27)));
   }
   owner.add(mesh(p,c,'Intradós de medio punto; espesor no reconstruido'));
  };
  addVault(48,roof);addVault(30,roofHalf);
  // Symbol only, no implied opening diameter or alignment to the terrain.
  const mark=x+L*.76,pts=Array.from({length:41},(_,j)=>[mark+.22*Math.cos(j*Math.PI/20),.034,.22*Math.sin(j*Math.PI/20)]);
  line(symbols,pts,'Óculo oriental · símbolo, no perforación de la bóveda');
  if(i>=2)line(symbols,[[x+L*.50,.035,-1.03],[x+L*.50,.035,1.03]],'Tabique transversal · posición indicativa','#a7d6d3');
 }
 const start=rooms[2].start+rooms[2].length,tx=start+DIM.gap/2,tz=-.50,[tw,td]=DIM.tank;
 for(const t of [0,1.28])line(symbols,[[start,.028,-1.25+t],[start+DIM.gap,.028,-1.25+t]],'Intervalo en medidas exteriores');
 line(symbols,[[tx-tw/2,.045,tz-td/2],[tx+tw/2,.045,tz-td/2],[tx+tw/2,.045,tz+td/2],[tx-tw/2,.045,tz+td/2],[tx-tw/2,.045,tz-td/2]],'Depósito · dimensiones interiores; sin profundidad medida','#f8ca75',false);
 box(section,'Plano de referencia del intervalo, no pavimento',tx,-.12,tz,DIM.gap,.07,1.25,edges);
 return {group,section,nearWalls,roof,roofHalf,symbols};
}
const captions={
 door:'Dos fotos de 2013 muestran un hueco redondo sobre una puerta estrecha. La hoja de madera y sus pletinas se distinguen del muro. No se asigna a una de las salas ni se conoce la función del hueco.',
 low:'Paso bajo visto en una foto de 2013: curva rota a la izquierda, borde recto a la derecha y baldosas discontinuas. No se asigna a una de las cuatro salas.',
 gate:'Exterior fotografiado en 2013. Marco curvo, cinco barras altas y una que termina sobre el travesaño. El dintel se ve detrás; no se reconstruye el fondo.',
 cut:'Corte longitudinal. De oeste a este: 4,50 · 3,65 · 4,50 · 3,65 m interiores. El corte abre la vista, no abre la bóveda real.',
 plan:'Planta. Ancho de 2,50 m, pasos documentados de 0,80 m y un intervalo exterior de 2,15 m antes de la última sala. Los círculos son símbolos de los óculos.',
 inside:'Desde dentro: sección de medio punto, aproximadamente 3 m hasta la clave. Los colores y el aparejo interpretan las fotos, no identifican una sala fotografiada.'
};
export function start(){
 const area=document.querySelector('#scene'),caption=document.querySelector('#caption'),fallback=document.querySelector('#fallback');
 const buttons=Array.from(document.querySelectorAll('[data-view]'));
 const unavailable=()=>{
  document.documentElement.classList.add('missing');fallback.open=true;document.querySelector('#gate-fallback').open=true;document.querySelector('#low-fallback').open=true;document.querySelector('#door-fallback').open=true;
  caption.textContent='El 3D no está disponible. Debajo tienes la planta, el corte y las vistas de detalle.';
  for(const b of buttons)b.disabled=true;
 };
 if(new URLSearchParams(location.search).get('vista')==='plano'){unavailable();return;}
 let r;try{r=new T.WebGLRenderer({antialias:true});}catch{unavailable();return;}
 r.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));area.append(r.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#24373a');const m=buildLleoneres(),gate=buildLleoneresGate();const low=buildLleoneresInterior(),door=buildLleoneresDoor();scene.add(m.group,gate.group,low.group,door.group);
 scene.add(new T.HemisphereLight('#fff0d6','#64524e',1.80));
 const key=new T.DirectionalLight('#fce9cc',1.45);key.position.set(1,9,10);scene.add(key);
 const roomLight=new T.PointLight('#f0d7b6',3.3,9);roomLight.position.set(rooms[0].start+1.25,1.85,.18);scene.add(roomLight);
 const lowLight=new T.PointLight('#f8dfc0',6.1,7.1);lowLight.position.set(-.60,1.64,2.33);scene.add(lowLight);
 let view='cut',lost=false;
 function draw(){
  if(lost)return;
  const w=area.clientWidth,h=area.clientHeight;if(!w||!h)return;r.setSize(w,h,false);
  const zFit=DIM.width/2,aspect=w/h,span=Math.max(2.35,10.15/aspect),top=view==='plan',inside=view==='inside';
  const lowView=view==='low',doorView=view==='door';
  const c=inside||lowView?new T.PerspectiveCamera(70,aspect,.04,110):new T.OrthographicCamera(-aspect*span,aspect*span,span,-span,.01,110);
  m.nearWalls.visible=inside;m.roof.visible=inside;m.roofHalf.visible=view==='cut';m.symbols.visible=!inside;roomLight.visible=inside;
  const front=view==='gate';
  m.group.visible=!front&&!lowView&&!doorView;gate.group.visible=front;low.group.visible=lowView;door.group.visible=doorView;lowLight.visible=lowView||doorView;
  if(front){
   const f=Math.max(1.32,1.12/aspect);
   c.left=-aspect*f;c.right=aspect*f;c.top=f;c.bottom=-f;c.updateProjectionMatrix();
   c.position.set(-1.22,1.47,5.7);c.lookAt(0,1.16,0);
  }
  else if(doorView){
   const f=Math.max(1.43,1.33/aspect);
   c.left=-aspect*f;c.right=aspect*f;c.top=f;c.bottom=-f;c.updateProjectionMatrix();
   c.position.set(-.42,1.34,4.6);c.lookAt(.06,1.23,.02);
  }
  else if(lowView){
   c.fov=aspect<1?72:62;c.updateProjectionMatrix();
   c.position.set(-.12,1.43,2.94);c.lookAt(.10,1.04,.04);
  }
  else if(top){c.position.set(0,14,0);c.up.set(0,0,-1);c.lookAt(0,0,0);}
  else if(inside){const x=rooms[0].start;c.position.set(x+.38,1.29,.49);c.lookAt(x+3.38,1.60,-.20);}
  else {
   c.position.set(aspect<1?8:5.2,9.5,15.2);c.lookAt(0,1.30,0);c.updateMatrixWorld(true);
   let x=0,y=0;
   for(const a of [-9.71,9.30])for(const b of [0,3])for(const d of [-zFit,zFit]){
    const q=V(a,b,d).applyMatrix4(c.matrixWorldInverse);x=Math.max(x,Math.abs(q.x));y=Math.max(y,Math.abs(q.y));
   }
   const s=1.075*Math.max(x/aspect,y);c.left=-s*aspect;c.right=s*aspect;c.top=s;c.bottom=-s;c.updateProjectionMatrix();
  }
  r.render(scene,c);area.dataset.view=view;area.setAttribute('aria-label',captions[view]);
 }
 function active(){
  document.documentElement.classList.remove('missing');
  for(const b of buttons){b.disabled=false;b.setAttribute('aria-pressed',String(b.dataset.view===view));}
  caption.textContent=captions[view];draw();
 }
 for(const b of buttons)b.addEventListener('click',()=>{view=b.dataset.view;active();});
 r.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();lost=true;unavailable();});
 r.domElement.addEventListener('webglcontextrestored',()=>{lost=false;active();});
 new ResizeObserver(draw).observe(area);active();
}
if(typeof document!=='undefined')start();
