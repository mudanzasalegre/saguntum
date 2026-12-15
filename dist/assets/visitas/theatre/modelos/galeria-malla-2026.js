import * as T from '../../../vendor/three.module.js';
import {createGalleryStudy} from './galeria-malla-2026-model.js';
import {septemberGallery} from './galeria-septiembre-2026.js';
const el=s=>document.querySelector(s),views={
 september:{eye:[-.03,1.18,-.43],to:[.02,.92,-7.55],label:'En la toma de septiembre se distingue una junta en el suelo antes de la claridad que entra por la izquierda. No se identifica como el mismo tramo de la foto de marzo.'},
 along:{eye:[.02,1.29,-.18],to:[.14,1.72,-5.70],label:'Dos luces cálidas bajo la bóveda y un aplique más frío en el lateral izquierdo.'},
 vault:{eye:[-.25,1.39,-1.34],to:[.12,2.83,-3.78],label:'La red sigue la curva de la bóveda. Puedes quitarla para ver las juntas de la piedra.'},
 opening:{eye:[-.57,1.28,-3.12],to:[1.03,1.53,-4.88],label:'La luz entra por el hueco de la pared derecha. Se interpreta el contorno visible, no lo que hay detrás.'}
};
const buttons=Array.from(document.querySelectorAll('[data-view]')),toggle=el('#toggle-net');
function fallback(){
 document.documentElement.classList.remove('ready');
 for(const b of [...buttons,toggle])b.disabled=true;
 el('#fallback').open=true;el('#caption').textContent='Puedes consultar la lámina fija y la fotografía original sin 3D.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true}),sc=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.04,66);
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.55));sc.background=new T.Color('#243638');sc.add(new T.HemisphereLight('#f0e2c9','#66533f',1.0));
 const model=createGalleryStudy(T,{opening:true}),net=model.getObjectByName('Red de protección');
 const sep=septemberGallery();sc.add(model,sep);area.append(renderer.domElement);
 let view='along',ready=true;
 function draw(){
  if(!ready)return;
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  model.visible=view!=='september';sep.visible=!model.visible;toggle.hidden=sep.visible;
  const {eye,to,label}=views[view];camera.aspect=w/h;camera.fov=w/h<1.17?64:53;
  camera.position.fromArray(eye);camera.lookAt(...to);camera.updateProjectionMatrix();renderer.setSize(w,h,false);renderer.render(sc,camera);
  area.setAttribute('aria-label',label);area.dataset.view=view;
 }
 function describe(){
  el('#caption').textContent=views[view].label+(view==='september'?'':(net.visible?' Red visible.':' Red oculta para inspeccionar el intradós.'));
 }
 for(const b of buttons){
  b.disabled=false;
  b.addEventListener('click',()=>{view=b.dataset.view;for(const x of buttons)x.setAttribute('aria-pressed',String(x===b));describe();draw();});
 }
 toggle.disabled=false;
 toggle.addEventListener('click',()=>{net.visible=!net.visible;toggle.setAttribute('aria-pressed',String(net.visible));describe();draw();});
 const resize=new ResizeObserver(draw);resize.observe(area);
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;fallback();});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  ready=true;document.documentElement.classList.add('ready');for(const b of [...buttons,toggle])b.disabled=false;describe();draw();
 });
 document.documentElement.classList.add('ready');draw();describe();el('#fallback').open=false;
}
try{start();}catch(e){fallback();}
