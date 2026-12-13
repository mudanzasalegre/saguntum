import * as T from '../../../vendor/three.module.js';

// Manuel Civera, Arse 41, pp. 173, 174 y 177. El suelo es una base
// esquemática; no se conoce su cota georreferenciada ni se corta el terreno.
export const STUDY=Object.freeze({
 width:14.52,northLength:18.56,southLength:18.72,archRise:3.27,galleryHeight:4.45,
 axesX:Object.freeze([-4.48,0,4.45]),axesZ:Object.freeze([-4.08,.12,4.30]),pierWidth:.82
});
const $=q=>document.querySelector(q);
const block=(a,key)=>new T.Mesh(a,key);
export function buildNouPilars(){
 const {width,northLength,southLength,archRise,axesX,axesZ,pierWidth}=STUDY;
 const group=new T.Group();
 const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.96});
 const masonry=mat('#a99b84'), joint=mat('#776e63'), floor=mat('#8d8777');
 const bricks=['#b08c76','#b08f7e','#a4816c','#bb9e86','#977968'].map(mat);
 const box=(x,y,z,w,h,d,m)=>{const a=block(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);group.add(a);return a;};
 const h=width/2,mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute([-northLength/2,0,-h,-southLength/2,0,h,southLength/2,0,h,-northLength/2,0,-h,southLength/2,0,h,northLength/2,0,-h],3));
 mesh.computeVertexNormals();group.add(block(mesh,floor));
 const spans=[axesZ[1]-axesZ[0],axesZ[2]-axesZ[1]];
 const spring=archRise-(spans[0]-pierWidth)/2;
 for(const x of axesX)for(const z of axesZ){
  const pier=box(x,spring/2,z,pierWidth,spring,pierWidth,masonry);
  pier.name='Pilar';
  box(x,spring*.73,z,pierWidth+.009,.012,pierWidth+.009,joint);
 }
 // Arcadas transversales visibles; los ladrillos estrechos son una lectura
 // del intradós fotografiado. No se añaden bóvedas completas ni escaleras.
 for(const x of axesX)for(let k=0;k<2;k++){
  const center=(axesZ[k]+axesZ[k+1])/2,r=(spans[k]-pierWidth)/2,outer=r+.27;
  const n=27, d=Math.PI/n;
  for(let i=0;i<n;i++){
   const a=d*i+.005,b=d*(i+1)-.005,s=new T.Shape();
   s.moveTo(r*Math.cos(a),r*Math.sin(a));s.absarc(0,0,r,a,b,false);
   s.lineTo(outer*Math.cos(b),outer*Math.sin(b));s.absarc(0,0,outer,b,a,true);s.closePath();
   const g=new T.ExtrudeGeometry(s,{curveSegments:2,steps:1,depth:pierWidth,bevelEnabled:false});
   const brick=block(g,bricks[(i*3+k)%bricks.length]);brick.rotation.y=Math.PI/2;
   brick.position.set(x-pierWidth/2,spring,center);brick.name='Dovela interpretativa';group.add(brick);
  }
  // Seam of compact darker lime in the backing; the bricks remain legible.
  const s=new T.Shape();
  s.moveTo(r+.009,0);s.absarc(0,0,r+.009,0,Math.PI,false);
  s.lineTo(-outer+.018,0);s.absarc(0,0,outer-.018,Math.PI,0,true);s.closePath();
  const g=new T.ExtrudeGeometry(s,{curveSegments:40,steps:1,depth:pierWidth-.012,bevelEnabled:false});
  const m=block(g,joint);m.rotation.y=Math.PI/2;m.position.set(x-(pierWidth-.012)/2,spring,center);group.add(m);
 }
 return group;
}
function start(){
 const area=$('#scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
 area.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#253738');scene.add(buildNouPilars());
 scene.add(new T.HemisphereLight('#fff1dc','#7c736b',2.45));
 const key=new T.DirectionalLight('#f7e4c9',2.85);key.position.set(-5,7,9);scene.add(key);
 const a={axon:{eye:[16,17,17],target:[0,1.22,0],label:'Nueve pilares en tres filas. Se omite la cubierta para ver la planta y los apoyos.'},
 near:{eye:[-2.95,1.54,5.95],target:[.32,2.48,.65],label:'Encuadre bajo de una arcada. La fábrica de ladrillo se distingue en la unión con el pilar; el despiece no está medido.'}};
 let mode='axon';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  renderer.setSize(w,h,false);const aspect=w/h,s=aspect<1?13/aspect:10;
  const camera=mode==='axon'?new T.OrthographicCamera(-s*aspect,s*aspect,s,-s,.05,110):new T.PerspectiveCamera(aspect<1?63:51,aspect,.045,110);
  camera.position.fromArray(a[mode].eye);camera.lookAt(...a[mode].target);renderer.render(scene,camera);
  area.setAttribute('aria-label',a[mode].label);
 }
 for(const button of document.querySelectorAll('[data-view]')){
  button.disabled=false;button.addEventListener('click',()=>{
   mode=button.dataset.view;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b===button));$('#caption').textContent=a[mode].label;draw();
  });
 }
 new ResizeObserver(draw).observe(area);draw();
}
if(typeof document!=='undefined')try{start();}catch(e){document.documentElement.classList.add('missing');$('#fallback').open=true;$('#caption').textContent='El visor no está disponible en este dispositivo. Abre la planta y el esquema debajo.';}
