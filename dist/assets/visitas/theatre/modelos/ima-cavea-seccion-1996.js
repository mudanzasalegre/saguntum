import * as T from '../../../vendor/three.module.js';
export const PROFILE=Object.freeze({
 P200:Object.freeze({rise:.67}),P100:Object.freeze({rise:.70}),
 finish:Object.freeze({slab:.05,support:.07}),
 mount:'didactic sections; width and base depth are illustrative; no geographic registration'
});
const v=document.querySelector('#visor'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
const show=ok=>{v.hidden=!ok;nav.hidden=!ok;reading.hidden=!ok;fallback.hidden=ok;};
try{
 const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const scene=new T.Scene();scene.background=new T.Color('#274146');
 const sky=new T.HemisphereLight('#fff2d6','#5b686b',2.4),sun=new T.DirectionalLight('#fff2d6',2.35);
 sun.position.set(-4,8,7);scene.add(sky,sun);
 const palette=['#d8cab7','#b19777','#9f7d58','#655f57'].map(color=>new T.MeshStandardMaterial({color,roughness:.97}));
 function box(group,m,x,y,z,w,h,d){
  const ob=new T.Mesh(new T.BoxGeometry(w,h,d),palette[m]);ob.position.set(x,y,z);group.add(ob);
 }
 const sections=new T.Group(),finish=new T.Group();
 for(const [x,key] of [[-.85,'P200'],[.85,'P100']]){
  const h=PROFILE[key].rise;
  box(sections,3,x,-.095,0,1.26,.19,.68);
  box(sections,2,x,h*.50,0,1.19,h,.65);
  box(sections,0,x,h+.025,0,1.28,.05,.68);
  const rockGeometry=new T.DodecahedronGeometry(1,0);
  const localHeight=h/5;
  for(let row=0;row<5;row++)for(let col=0;col<6;col++){
   const k=(col+1)*15+row*23+Math.abs(x*10),w=.092+.010*Math.sin(k*1.83),dx=(col-2.5)*.177+.014*Math.sin(k*.77);
   const tone=new T.Color('#9f7d58').multiplyScalar(.69+.43*(.5+.5*Math.sin(k*8.373)));
   const stone=new T.Mesh(rockGeometry,new T.MeshStandardMaterial({color:tone,roughness:1}));
   stone.position.set(x+dx,localHeight*(row+.5)+localHeight*.092*Math.sin(k*.44),.332);
   stone.scale.set(w,localHeight*(.42+.05*Math.sin(k*.91)),.028+.013*Math.sin(k*.63));
   stone.rotation.z=.14*Math.sin(k*.23);
   sections.add(stone);
  }
  for(let col=0;col<5;col++)box(sections,3,x+(col-2)*.22,-.09,.344,.19,.145,.016);
 }
 box(finish,1,0,0,0,1.57,PROFILE.finish.support,.78);
 box(finish,0,0,.148,0,1.57,PROFILE.finish.slab,.78);
 scene.add(sections,finish);
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  cortes:{line:'A la izquierda, P200: 67 cm. A la derecha, P100: 70 cm. La base anterior se representa sin medir su espesor.',at:[1.5,1.02,4],focus:[0,.24,0],width:4.20,height:1.75},
  acabado:{line:'La losa de caliza de 5 cm queda arriba y el apoyo de piedra cementada de 7 cm abajo. La separación visual es intencionada y no forma parte del espesor.',at:[1.4,1.06,3.8],focus:[0,.07,0],width:2.48,height:1.13}
 };
 let mode='cortes',valid=true;
 function render(){if(!valid)return;
  const {clientWidth:w,clientHeight:h}=v;if(!(w&&h))return;
  const m=content[mode],ratio=w/h,range=Math.max(m.height,m.width/ratio);
  sections.visible=mode==='cortes';finish.visible=!sections.visible;renderer.setSize(w,h,false);
  Object.assign(camera,{left:-range*ratio/2,right:range*ratio/2,top:range/2,bottom:-range/2});
  camera.position.set(...m.at);camera.lookAt(...m.focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  v.dataset.mode=mode; v.setAttribute('aria-label',m.line);reading.textContent=m.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 v.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 const ro=new ResizeObserver(render); ro.observe(v);show(true);render();
}catch{show(false);}
