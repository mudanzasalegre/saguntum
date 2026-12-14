import * as T from '../../../vendor/three.module.js';
import {buildForumVentExterior} from './cisterna-sur-vent.js';

// Modelo independiente del levantamiento Civera 2007, Arse 41, pp. 171,
// 175 y 179. La revisión de 2010 da otra longitud; no se mezclan datums.
// No se fija cota exterior, agua, boca ni acceso real.
export const STUDY=Object.freeze({
 length:65.60,width:4.14,crown:3.45,centralArchHeight:2.18,gallery:1.75,
 centralThickness:.64,openingWidth:2.26,pierWidth:.64,arches:22
});
function addQuad(p,a,b,c,d){p.push(...a,...b,...c,...a,...c,...d);}
function mesh(p,t,c,g,name){
 const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(p,3));b.computeVertexNormals();
 const m=new T.Mesh(b,t);m.name=name;g.add(m);if(c)m.userData=c;return m;
}
function material(color,finish=null){return new T.MeshStandardMaterial({color,roughness:.98,side:T.DoubleSide,map:finish,bumpMap:finish,bumpScale:finish?.018:0});}
function grain(){
 const n=128,pixels=new Uint8Array(n*n*4);
 const salt=(x,y,k)=>{const a=Math.sin(x*147.03+y*179.13+k*63.21)*43758.546;return a-Math.floor(a);};
 const field=(i,j,c,seed)=>{
  const x=i*c/n,y=j*c/n,a=Math.floor(x),b=Math.floor(y),t=x-a,u=y-b;
  const s=v=>v*v*(3-2*v),v=(a,b)=>salt(a%c,b%c,seed);
  return T.MathUtils.lerp(T.MathUtils.lerp(v(a,b),v(a+1,b),s(t)),T.MathUtils.lerp(v(a,b+1),v(a+1,b+1),s(t)),s(u));
 };
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),v=Math.floor(212+29*field(x,y,5,77)+18*field(x,y,23,21)+12*(salt(x,y,19)-.5));
  pixels.set([v,v,v,255],i);
 }
 const t=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
function applyUv(o,f){
 const g=o.geometry,xyz=g.attributes.position,uv=[];
 for(let i=0;i<xyz.count;i++)uv.push(...f(xyz.getX(i),xyz.getY(i),xyz.getZ(i)));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return o;
}
export function buildForumSouthCistern(){
 const d=STUDY,half=d.length/2,side=d.width/2,mid=d.centralThickness/2,center=(mid+side)/2,rad=d.gallery/2;
 const vaultSpring=d.crown-rad,r=d.openingWidth/2,spring=d.centralArchHeight-r;
 const pitch=d.openingWidth+d.pierWidth,group=new T.Group(),section=new T.Group(),body=new T.Group();
 group.add(section,body);
 const finish=grain();
 const mat={floor:material('#746b5c'),wall:material('#9a9080',finish),stone:material('#a99d88',finish),
  joint:material('#776d61'),finish:material('#96897a',finish),vault:material('#958b7a',finish),impost:material('#b5a48b',finish)};
 const box=(g,name,w,h,depth,x,y,z,m)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,depth),m);o.name=name;o.position.set(x,y,z);
  if(m.map)applyUv(o,(u,v)=>[(u+x)*.43,(v+y)*.49]);g.add(o);return o;
 };
 box(group,'Base de corte (no pavimento levantado)',d.length,.09,d.width,0,-.045,0,mat.floor);
 for(const sign of [-1,1]){
  const y=vaultSpring,sg=center*sign,p=[];
  // Section gives two round-headed barrels. The end openings are cuts of
  // the explanatory model, not doors; no cut geometry touches Atlas terrain.
  for(let i=0;i<32;i++){
   const a=Math.PI*i/32,b=Math.PI*(i+1)/32;
   const point=(x,q)=>[x,y+rad*Math.sin(q),sg+rad*Math.cos(q)];
   addQuad(p,point(-half,a),point(half,a),point(half,b),point(-half,b));
  }
  applyUv(mesh(p,mat.vault,{interpretiveCut:true},body,'Bóveda de cañón'),(x,y,z)=>[x*.42,Math.atan2(y-vaultSpring,z-sg)*rad*.52]);
  box(body,'Paramento exterior de la nave',d.length,vaultSpring,.16,0,vaultSpring/2,sign*(side+.08),mat.wall);
  box(section,'Rastro bajo de paramento visible en planta',d.length,.23,.16,0,.115,sign*(side+.08),mat.wall);
 }
 const openingCenters=Array.from({length:d.arches},(_,i)=>(i-(d.arches-1)/2)*pitch);
 const reach=openingCenters.at(-1)+r;
 for(const sign of [-1,1])
  box(group,'Extremo de la medianera en corte',half-reach,vaultSpring,d.centralThickness,sign*(half+reach)/2,vaultSpring/2,0,mat.stone);
 const heads=[],intrados=[],pierTops=[];
 for(const x of openingCenters){
  // The repeated arc opening honours the published width and top height;
  // exact joint placement and spacing of individual bays are not measured.
  for(let j=0;j<20;j++){
   const t=Math.PI*j/20,u=Math.PI*(j+1)/20;
   const p=[x+r*Math.cos(t),spring+r*Math.sin(t)];
   const q=[x+r*Math.cos(u),spring+r*Math.sin(u)];
   for(const z of [-mid,mid])addQuad(heads,[p[0],p[1],z],[q[0],q[1],z],[q[0],vaultSpring,z],[p[0],vaultSpring,z]);
   addQuad(intrados,[p[0],p[1],-mid],[q[0],q[1],-mid],[q[0],q[1],mid],[p[0],p[1],mid]);
  }
 }
 for(let i=0;i<openingCenters.length-1;i++){
  const x=(openingCenters[i]+openingCenters[i+1])/2;
  box(group,'Pilar de la medianera',d.pierWidth,vaultSpring,d.centralThickness,x,vaultSpring/2,0,mat.stone);
  // Projecting impost revealed by photo; seam thickness is interpretive.
  box(group,'Imposta',d.pierWidth+.018,.075,d.centralThickness+.08,x,spring-.015,0,mat.impost);
  for(const z of [-mid-.001,mid+.001])
   for(const y of [.34,.68])addQuad(pierTops,[x-d.pierWidth/2,y,z],[x+d.pierWidth/2,y,z],[x+d.pierWidth/2,y+.012,z],[x-d.pierWidth/2,y+.012,z]);
 }
 applyUv(mesh(heads,mat.finish,{openings:openingCenters.length},group,'Paños sobre las 22 arcadas'),(x,y)=>[x*.43,y*.49]);
 applyUv(mesh(intrados,mat.stone,null,group,'Intradós de las arcadas'),(x,y,z)=>[(x+y)*.38,z*.49]);
 mesh(pierTops,mat.joint,null,group,'Juntas de los apoyos');
 group.userData={count:openingCenters.length,openingCenters,section,body,access:false,water:false};
 return group;
}
const $=q=>document.querySelector(q);
function fallback(){
 document.documentElement.classList.add('missing');$('#fallback').open=true;
 $('#caption').textContent='Debajo están la planta, el corte y la vista fija del respiradero.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=$('#scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));area.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});
 const scene=new T.Scene();scene.background=new T.Color('#243839');
 const structure=buildForumSouthCistern(),vent=buildForumVentExterior();scene.add(structure,vent);vent.visible=false;
 const fill=new T.HemisphereLight('#fff0d5','#625850',2.45);scene.add(fill);
 const key=new T.DirectionalLight('#fff1dd',1.8);key.position.set(-6,8,7);scene.add(key);
 const localLight=new T.PointLight('#f5e4ce',8,14,1.35);localLight.position.set(-25,1.94,.97);scene.add(localLight);
 const a={axon:{eye:[1,36,26],target:[0,.48,0],label:'Las dos galerías y su hilera de 22 arcos. La cubierta se oculta en este encuadre.'},
   near:{eye:[-28.7,1.56,1.29],target:[-16.2,1.42,.51],label:'La bóveda de cañón y las impostas desde dentro de una galería. El suelo no indica si hoy hay agua.'},
   cross:{eye:[-51,3.8,5.3],target:[-32.72,1.75,0],label:'Corte transversal de las dos bóvedas: los extremos abiertos pertenecen al modelo, no son accesos.'},
   vent:{eye:[.36,1.12,3.54],target:[0,.67,0],label:'En superficie: el respiradero fotografiado tiene piedras desiguales, fragmentos de ladrillo y una franja lisa de revoco. Se muestra solo su exterior.'}};
 let mode='axon';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  renderer.setSize(w,h,false);const aspect=w/h,p=mode==='axon'?Math.max(3.2,35.6/aspect):mode==='vent'?Math.max(.91,.70/aspect):Math.max(2.40,3.72/aspect);
  const c=mode==='near'?new T.PerspectiveCamera(aspect<1?79:62,aspect,.04,110):new T.OrthographicCamera(-p*aspect,p*aspect,p,-p,.04,130);
  c.position.fromArray(a[mode].eye);c.lookAt(...a[mode].target);
  structure.visible=mode!=='vent';vent.visible=mode==='vent';
  structure.userData.body.visible=mode!=='axon';structure.userData.section.visible=mode==='axon';
  localLight.visible=mode==='near';fill.intensity=mode==='near'?1.25:2.45;
  renderer.render(scene,c);area.setAttribute('aria-label',a[mode].label);
 }
 for(const button of document.querySelectorAll('[data-view]')){
  button.disabled=false;button.addEventListener('click',()=>{
   mode=button.dataset.view;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b===button));$('#caption').textContent=a[mode].label;draw();
  });
 }
 new ResizeObserver(draw).observe(area);draw();
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
