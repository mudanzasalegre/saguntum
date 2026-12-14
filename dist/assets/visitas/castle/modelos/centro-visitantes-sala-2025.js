import * as T from '../../../vendor/three.module.js';

// CASVA 7 (2025), p. 15. Two local photographic readings, not a survey of
// the 2026 reopening. Positions, dimensions and furniture counts are schematic.
const rng=n=>{const f=Math.sin(n*79.17+2.6)*43758.55;return f-Math.floor(f);};
const mat=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.82,...rest});
function stoneMap(cool=false){
 const c=document.createElement('canvas');c.width=640;c.height=512;
 const g=c.getContext('2d');g.fillStyle=cool?'#8a8b86':'#7d6a53';g.fillRect(0,0,640,512);
 for(let row=0;row<25;row++){
  let x=-25-rng(row)*22,i=0;
  while(x<640){
   const n=row*83+i++,w=19+rng(n+19)*40,y=row*21+(rng(n+3)-.5)*7,k=22*rng(n+27)-9;
   g.fillStyle=cool?`rgb(${155+k},${148+k},${130+k})`:`rgb(${154+k},${130+k},${102+k})`;
   g.beginPath();g.moveTo(x+2,y+5);g.lineTo(x+w*.16,y+1);g.lineTo(x+w-4,y+2+rng(n)*4);g.lineTo(x+w-1,y+14);g.lineTo(x+w*.65,y+21);g.lineTo(x+w*.13,y+19);g.lineTo(x,y+12);g.fill();
   g.strokeStyle=cool?'rgba(75,73,62,.21)':'rgba(70,50,31,.27)';g.stroke();x+=w;
  }
 }
 for(let i=0;i<7400;i++){
  const a=rng(i*3),b=rng(i*3+1),n=rng(i*3+2);
  g.fillStyle=n<.5?'rgba(241,222,194,.13)':'rgba(39,30,26,.14)';
  g.fillRect(a*640,b*512,1+n*2.7,1+n*1.6);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(3.2,1.18);return t;
}
export function buildLaterVisitorStudy(){
 const group=new T.Group();
 const mortar=mat('#a19178'),roof=mat('#222b33'),floor=mat('#80766c'),boxWhite=mat('#d8d1c5');
 const duct=mat('#a6a197',{metalness:.40,roughness:.42}),bands=mat('#837e77',{metalness:.35,roughness:.43});
 const ochre=mat('#b98230'),ochreIn=mat('#86581f'),dark=mat('#3f3d35');
 const windowInk=mat('#c4dbe2',{emissive:'#adc9d5',emissiveIntensity:1.04});
 const glass=mat('#afd5d2',{transparent:true,opacity:.14,roughness:.14,depthWrite:false,side:T.DoubleSide});
 const glassEdge=mat('#6a7a78',{metalness:.28}),spot=mat('#ede4ca',{emissive:'#f1e0bb',emissiveIntensity:.68});
 const wall=(cool)=>{const map=stoneMap(cool);return mat('#ffffff',{map,bumpMap:map,bumpScale:.044});};
 const ws=wall(false),wn=wall(true);
 const put=(name,w,h,d,x,y,z,material)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.name=name;o.position.set(x,y,z);group.add(o);return o;
 };
 const tube=(name,r,l,x,y,z,m)=>{
  const o=new T.Mesh(new T.CylinderGeometry(r,r,l,32,1),m);o.name=name;o.rotation.x=Math.PI/2;o.position.set(x,y,z);group.add(o);return o;
 };
 put('Pavimento de la sala',7.0,.13,18.1,0,-.077,0,floor);
 const tiles=['#7b7268','#8a8177','#857a70','#82776b','#82796f'].map(c=>mat(c));
 for(let row=0;row<19;row++)for(let col=0;col<7;col++)
  put('Juntas del pavimento',.993,.012,.942,col-3,0,-8.55+row*.95,tiles[Math.floor(rng(row*16+col+41)*tiles.length)]);
 put('Techo oscuro continuo',6.96,.14,18.02,0,3.54,0,roof);
 put('Lado largo de piedra',.16,2.71,18,-3.45,1.355,0,ws);
 put('Banda alta de luz',.012,.29,14.4,-3.40,2.94,-.65,windowInk);
 put('Lado largo de piedra, zócalo',.16,1.29,18,3.45,.645,0,wn);
 put('Banda superior de piedra',.16,.60,18,3.45,2.92,0,wn);
 let from=-9;
 for(const z of [-5.0,-.49,4.27]){
  const half=.56;
  put('Paño entre huecos altos',.18,1.41,z-half-from,3.45,1.985,(z-half+from)/2,wn);
  put('Luz del hueco vertical',.015,1.41,half*2,3.52,1.985,z,windowInk);
  put('Alféizar claro',.30,.055,half*2,3.39,1.30,z,mortar);
  from=z+half;
 }
 put('Paño final del muro',.16,1.41,9-from,3.45,1.985,(9+from)/2,wn);
 put('Luz alta junto al techo',.015,.19,11.4,3.416,3.31,-.85,windowInk);
 for(const side of [-1,1])for(let i=0;i<9;i++)
  put('Montante representativo',.052,.24,.055,side*3.398,side===-1?2.91:3.31,-7+.92*i,dark);
 put('Fondo de mampostería',6.91,2.36,.16,0,1.18,-8.98,ws);
 put('Fondo izquierdo alrededor del vano',3.65,1.16,.16,-1.62,2.94,-8.98,ws);
 put('Fondo derecho alrededor del vano',2.52,1.16,.16,2.19,2.94,-8.98,ws);
 put('Luz vertical en el fondo',.53,.81,.018,.58,2.79,-9.018,windowInk);
 put('Dintel del vano del fondo',.69,.23,.17,.58,3.355,-8.98,ws);
 tube('Conducto metálico longitudinal',.215,15.1,-2.62,3.035,.13,duct);
 // Four slots readable in Aparici's long view. The shape and spacing
 // are relative. These are surface details, not a reconstruction of HVAC.
 const grilleMetal=mat('#585750',{metalness:.22,roughness:.62}),grilleDark=mat('#252627');
 const surface=(name,z0,z1,t0,t1,r,m)=>{
  const at=(z,t)=>[-2.62+r*Math.cos(t),3.035+r*Math.sin(t),z],v=[];
  for(let i=0;i<5;i++){
   const a=t0+(t1-t0)*i/5,b=t0+(t1-t0)*(i+1)/5;
   v.push(...at(z0,a),...at(z0,b),...at(z1,b),...at(z0,a),...at(z1,b),...at(z1,a));
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);o.name=name;group.add(o);
 };
 for(const [z,len] of [[4.41,.43],[2.24,.39],[-.50,.40],[-3.61,.39]]){
  const a=z-len/2,b=z+len/2;
  surface('Cerco de rejilla del conducto',a,b,-.29,.115,.218,grilleMetal);
  surface('Fondo oscuro de rejilla',a+.014,b-.014,-.248,.074,.219,grilleDark);
  for(let i=1;i<=13;i++){
   const t=a+.014+(b-a-.028)*i/14;
   surface('Lama vertical de rejilla',t-.0019,t+.0019,-.249,.075,.221,grilleMetal);
  }
 }

 for(let i=0;i<10;i++){
  const z=-6.93+i*1.48;
  tube('Arillo de unión del conducto',.222,.052,-2.62,3.035,z,bands);
  put('Varilla de suspensión',.020,.29,.020,-2.62,3.38,z,bands);
 }
 for(const x of [-1.34,1.81]){
  put('Carril suspendido de focos',.052,.05,15.6,x,3.14,-.27,duct);
  for(let i=0;i<11;i++){
   const z=-7.45+1.4*i;
   put('Varilla del carril',.013,.29,.013,x,3.31,z,duct);
   const o=new T.Mesh(new T.CylinderGeometry(.047,.054,.084,12),spot);o.name='Foco orientado hacia la exposición';o.position.set(x,3.04,z);o.rotation.z=(i%2?.28:-.24);group.add(o);
  }
 }
 // The ochre module has an open, dark reveal; no room behind it is inferred.
 put('Módulo ocre izquierdo',.61,2.20,1.28,-2.82,1.1,2.8,ochre);
 put('Módulo ocre derecho',.66,2.20,1.28,-1.50,1.1,2.8,ochre);
 put('Dintel del módulo ocre',.72,.24,1.28,-2.17,2.08,2.8,ochre);
 put('Fondo visible del módulo',.71,1.98,.11,-2.17,.98,2.21,ochreIn);
 put('Gráfico sin reproducir su contenido',2.34,1.95,.095,-2.85,1.03,4.87,mat('#99928b')).rotation.y=.18;
 const cabinet=(x,z,w,d)=>{
  put('Pedestal claro de vitrina',w,.87,d,x,.435,z,boxWhite);
  put('Tapa de vidrio de la vitrina',w,.016,d,x,1.38,z,glass);
  for(const s of [-1,1]){
    put('Costado de vidrio',.012,.512,d,x+s*w/2,1.124,z,glass);
    put('Frente de vidrio',w,.512,.013,x,1.124,z+s*d/2,glass);
    for(const t of [-1,1])put('Arista visible de la vitrina',.018,.523,.018,x+s*w/2,1.124,z+t*d/2,glassEdge);
  }
  put('Soporte neutro de las piezas',w*.70,.042,d*.71,x,.902,z,mat('#bcb7a9'));
 };
 cabinet(2.40,-1.23,1.12,1.44);cabinet(2.46,-4.58,1.03,1.24);cabinet(.08,-3.18,1.30,1.33);
 put('Isla expositiva blanca',1.71,.91,1.49,-.40,-.01+.455,-.36,boxWhite);
 put('Pedestal del extremo',.74,.90,.70,-.82,.45,-6.57,boxWhite);
 const bg=['#4b6264','#6c6862','#536361','#b09b7f','#52635a'].map(c=>mat(c));
 for(let i=0;i<3;i++){
  const x=-2.18+2.22*i,z=-7.55+(i%2)*.17;
  put('Panel expositivo sin texto',1.72,1.92,.080,x,1.04,z,bg[i]);
  put('Cabecera del panel sin texto',1.61,.21,.023,x,1.851,z+.051,bg[4]);
  put('Zona de ilustración no reproducida',.96,1.06,.023,x-.21,.95,z+.051,bg[(i+2)%bg.length]);
 }
 put('Banco esquemático',1.15,.095,.47,-2.39,.45,-3.67,dark);
 for(const z of [-3.83,-3.50])put('Soporte de banco',1.08,.42,.045,-2.39,.235,z,duct);
 const amb=new T.HemisphereLight('#fcf1d9','#68563d',2.52);group.add(amb);
 const sun=new T.DirectionalLight('#e1eeff',2.1);sun.position.set(6,5,-2);group.add(sun);
 const f=new T.PointLight('#ffd29e',17,12,1.32);f.position.set(-2.01,2.73,-3.35);group.add(f);
 group.userData={year:2025,measured:false,georeferenced:false,navigable:false};
 return group;
}
const el=s=>document.querySelector(s),views={
 ochre:{eye:[.65,1.69,7.49],to:[-.65,1.57,-1.0],label:'El conducto metálico acompaña al muro de piedra a la izquierda; el módulo ocre queda cerca y la exposición se prolonga al fondo.'},
 cases:{eye:[.98,1.68,3.25],to:[.62,1.48,-4.6],label:'Desde el pasillo destacan dos vitrinas junto al muro, los paneles al fondo y los carriles de luz bajo el techo oscuro.'},
 duct:{eye:[.25,2.43,6.12],to:[-2.52,3.07,.6],label:'El conducto tiene rejillas rectangulares con lamas finas; no se confunden con los anillos que unen sus tramos.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están las vistas fijas del estudio y el detalle del conducto.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#243638');sc.add(buildLaterVisitorStudy());
 let mode='ochre';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  const {eye,to,label}=views[mode],a=w/h;
  const c=new T.PerspectiveCamera(a<1.17?74:58,a,.04,85);
  renderer.setSize(w,h,false);c.position.fromArray(eye);c.lookAt(...to);renderer.render(sc,c);
  area.setAttribute('aria-label',label);
 }
 for(const b of document.querySelectorAll('[data-view]')){
  b.disabled=false;
  b.addEventListener('click',()=>{mode=b.dataset.view;for(const x of document.querySelectorAll('[data-view]'))x.setAttribute('aria-pressed',String(x===b));el('#caption').textContent=views[mode].label;draw();});
 }
 draw();new ResizeObserver(draw).observe(area);el('#fallback').open=false;
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
