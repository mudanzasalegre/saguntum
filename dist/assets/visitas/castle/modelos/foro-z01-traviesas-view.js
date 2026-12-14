import * as T from '../../../vendor/three.module.js';
import {modelZ01StairDetail,modelZ01StoneTimberJunction} from './foro-z01-traviesas-model.js';

const viewport=document.querySelector('#viewport');
let renderer;
if(new URLSearchParams(location.search).get('vista')!=='plano'){
 try{renderer=new T.WebGLRenderer({antialias:true,alpha:false});}catch{}
}
document.documentElement.dataset.study=renderer?'webgl':'fallback';
if(renderer){
 const scene=new T.Scene();scene.background=new T.Color('#293a3e');
 const detail=modelZ01StairDetail(T),join=modelZ01StoneTimberJunction(T);join.visible=false;scene.add(detail,join);
 scene.add(new T.HemisphereLight('#fff0d3','#877466',1.8));
 const sun=new T.DirectionalLight('#fff2d6',2.4);sun.position.set(1.9,5.1,3.8);scene.add(sun);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
 const camera=new T.PerspectiveCamera(42,1,.04,24);
 const frames={
  below:{eye:[-3.40,1.62,1.65],target:[2.0,.90,-.06],text:'La vista desde el arranque muestra el tramo inclinado, el descansillo y el cambio en la barandilla. El número de peldaños del fragmento es ilustrativo.'},
  rails:{eye:[1.56,3.01,-4.93],target:[1.99,1.25,-.65],text:'En el proyecto, la barandilla de los tramos inclinados lleva un segundo pasamanos. El tramo horizontal del descansillo distingue ese cambio de perfil.'},
  join:{eye:[3.35,4.32,-2.36],target:[.27,.33,-.03],text:'La foto de enero deja ver varias huellas irregulares de piedra entre la madera y el descansillo. El encuentro es orientativo, sin medidas ni posición en el terreno.'},
  cut:{eye:[1.77,2.05,5.62],target:[2.10,.85,0],text:'El corte muestra dos traviesas por peldaño y la mampostería de apoyo. No representa capas de cimentación levantadas sobre el terreno.'}
 };
 const views=document.querySelector('#views'),fallback=document.querySelector('#fallback');
 function draw(){
  renderer.setSize(viewport.clientWidth,viewport.clientHeight,false);
  camera.aspect=viewport.clientWidth/viewport.clientHeight;
  const [eye,target]=[new T.Vector3(...frames[current].eye),new T.Vector3(...frames[current].target)];
  camera.position.copy(eye.sub(target).multiplyScalar(Math.max(1,1.32/camera.aspect)).add(target));
  camera.lookAt(target);camera.updateProjectionMatrix();renderer.render(scene,camera);
 }
 let current='below';
 function select(id){
  const f=frames[id];if(!f)return;
  current=id;detail.visible=id!=='join';join.visible=id==='join';viewport.dataset.frame=id;document.querySelector('#description').textContent=f.text;
  views.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.frame===id)));draw();
 }
 renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();document.documentElement.dataset.study='fallback';
  viewport.replaceChildren(fallback);views.hidden=true;
  document.querySelector('#description').textContent=frames.below.text;
 });
 viewport.replaceChildren(renderer.domElement);
 select(current);new ResizeObserver(()=>{if(document.documentElement.dataset.study==='webgl')draw();}).observe(viewport);
 views.hidden=false;views.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>select(b.dataset.frame)));
}
