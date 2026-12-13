import * as T from '../../../vendor/three.module.js';

// A local photographic reading, not a reconstruction of today's closed/open
// points, route, deck structure, surveyed width, slope or retaining walls.
const rng=n=>{const x=Math.sin(n*57.17+1.4)*43758.55;return x-Math.floor(x);};
const mat=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.88,...rest});
function masonry(bottom){
 const c=document.createElement('canvas');c.width=640;c.height=384;const g=c.getContext('2d');
 g.fillStyle=bottom?'#6f695e':'#797063';g.fillRect(0,0,c.width,c.height);
 const h=bottom?53:22;
 for(let row=0;row<c.height/h+1;row++){
  let x=-50-rng(row+7)*30,j=0;
  while(x<c.width){
   const n=row*83+j++,w=(bottom?40:19)+rng(n+3)*(bottom?85:55),k=rng(n+12)*47-22,y=row*h+(rng(n+18)-.45)*h*.29;
   g.fillStyle=`rgb(${144+k},${133+k},${117+k})`;
   g.beginPath();g.moveTo(x+2,y+h*.27);g.lineTo(x+w*.16,y+2);g.lineTo(x+w*.83,y+h*.09);g.lineTo(x+w-3,y+h*.34);g.lineTo(x+w*.87,y+h*.84);g.lineTo(x+w*.17,y+h*.92);g.fill();
   g.strokeStyle='rgba(82,71,56,.48)';g.stroke();x+=w;
  }
 }
 for(let i=0;i<7200;i++){
  const a=rng(i*3),b=rng(i*3+1),n=rng(i*3+2);
  g.fillStyle=n<.5?'rgba(234,216,190,.18)':'rgba(42,33,26,.17)';g.fillRect(a*640,b*384,1+n*2.7,1+n*1.6);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2.4,1);return t;
}
export function buildEstudiantesWalkway(){
 const group=new T.Group(),grey=mat('#717d82',{metalness:.25,roughness:.42}),edge=mat('#646766',{metalness:.22}),rust=mat('#9a4f36',{metalness:.26,roughness:.55});
 const textureLow=masonry(true),textureUpper=masonry(false), low=mat('#fff',{map:textureLow,bumpMap:textureLow,bumpScale:.061}),up=mat('#fff',{map:textureUpper,bumpMap:textureUpper,bumpScale:.054});
 const ground=mat('#9e875f'),stone=['#837962','#b29b7a','#796b52','#988568'].map(c=>mat(c));
 const box=(label,w,h,d,x,y,z,material)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),material);o.name=label;o.position.set(x,y,z);group.add(o);return o;
 };
 const unit=new T.BoxGeometry(1,1,1),matrix=new T.Matrix4(),v=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);
 const strips=[[4.7,-.72],[ -.72,-6.0]],outer=[-1.11,1.11];
 const offset=z=>z<-.72?(-.72-z)*.34:0;
 const paint=(tag,data,material)=>{
  if(!data.length)return;
  const mesh=new T.InstancedMesh(unit,material,data.length);mesh.name=tag;
  for(let i=0;i<data.length;i++){
   const [ax,az,bx,bz,y,h,t]=data[i],dx=bx-ax,dz=bz-az;
   v.set((ax+bx)/2,y,(az+bz)/2);s.set(Math.hypot(dx,dz),h,t);q.setFromAxisAngle(Y,-Math.atan2(dz,dx));matrix.compose(v,q,s);mesh.setMatrixAt(i,matrix);
  }
  group.add(mesh);
 };
 const bars=[],structure=[],rail=[];
 for(const [a,b] of strips){
  const lane=(u,z)=>u+offset(z),qte=Math.ceil((a-b)/.098);
  for(let j=0;j<=qte;j++){
   const z=a-(a-b)*j/qte;
   bars.push([lane(outer[0],z),z,lane(outer[1],z),z,-.012,.025,.014]);
  }
  for(let u=-1.05;u<1.10;u+=.092)bars.push([lane(u,a),a,lane(u,b),b,-.018,.030,.016]);
  for(const u of outer)structure.push([lane(u,a),a,lane(u,b),b,-.042,.088,.054]);
  structure.push([lane(outer[0],a),a,lane(outer[1],a),a,-.034,.067,.042]);
  for(const [y,h,t] of [[.023,.074,.050],[.92,.057,.051]])
   rail.push([lane(outer[0],a),a,lane(outer[0],b),b,y,h,t]);
  const count=Math.ceil((a-b)/.17);
  for(let i=0;i<=count;i++){
   if(i===0&&a<0)continue;
   const z=a+(b-a)*i/count,post=i%9===0||i===count;
   box(post?'Poste de la baranda':'Barrote de la baranda',post?.051:.022,.911,post?.050:.022,lane(outer[0],z),.462,z,rust);
  }
  for(const [y,h,width,material] of [[.18,.92,.45,low],[1.69,2.26,.62,up]]){
   const dx=offset(b)-offset(a),dz=b-a,z=(a+b)/2,x=offset(z)+1.55;
   const wall=box(y<1?'Piedra grande al pie del muro':'Aparejo más menudo sobre el zócalo',Math.hypot(dx,dz),h,width,x,y,z,material);
   wall.rotation.y=-Math.atan2(dz,dx);
  }
 }
 paint('Barras transversales y longitudinales de la rejilla',bars,grey);
 paint('Perfil del perímetro y junta entre paños',structure,edge);
 paint('Laterales rojizos continuos',rail,rust);
 box('Fondo ilustrativo bajo el tablero',10,.15,18,0,-1.02,0,ground);
 for(let i=0;i<41;i++){
  const x=-1.7-rng(i+236)*2.8,z=-5+9.4*rng(i+400),h=.14+.31*rng(i+17);
  const o=new T.Mesh(new T.DodecahedronGeometry(h*.66,0),stone[i%stone.length]);o.name='Piedra fuera del tablero (contexto esquemático)';o.scale.set(1.65,.83,1.08);o.position.set(x,-.95+h*.28,z);o.rotation.y=i*1.21;group.add(o);
 }
 const fill=new T.HemisphereLight('#eef2ec','#8b795f',2.03);
 const sun=new T.DirectionalLight('#fff0d6',2.61);sun.position.set(-5,9,3);group.add(fill,sun);
 group.userData={year:2025,measured:false,georeferenced:false,navigable:false,walkwayHoles:true};
 return group;
}
const el=s=>document.querySelector(s),views={
 along:{eye:[.10,1.36,4.32],to:[.40,.33,-2.16],label:'La malla deja ver el fondo entre las barras; la baranda queda en el borde exterior y el muro al lado contrario.'},
 above:{eye:[-4.90,6.12,2.46],to:[.31,.11,-.94],label:'Desde arriba se ve que la baranda sigue el giro del tablero sin convertir su altura o pendiente en cotas medidas.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están los dos encuadres fijos del mismo modelo.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#9caaa8');sc.add(buildEstudiantesWalkway());
 let mode='along';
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
