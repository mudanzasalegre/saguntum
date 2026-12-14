import * as T from '../../../vendor/three.module.js';
import {project} from '../../../../js/territory-coordinates.js';
import {createPreReformTheatreStage,createPreReformTheatreForecourt,PRE_REFORM_STAGE} from '../../../../js/theatre-pre-reform.js';
import {createPreReformTheatreCavea,preReformCaveaProfile} from '../../../../js/theatre-pre-reform-cavea.js';
import {createPreReformTheatreCrown} from '../../../../js/theatre-pre-reform-crown.js';
import {createPreReformTheatrePortals} from '../../../../js/theatre-pre-reform-portals.js';
import {PRE_REFORM_MUSEUM,createPreReformTheatreMuseum} from '../../../../js/theatre-pre-reform-museum.js';
import {registerPreReformTheatre} from '../../../../js/theatre-pre-reform-registration.js';

// Documentary view of the existing historical geometry. Nothing is traced
// from the aerial image, and its camera and projection are not reproduced.
export const FRAME_1988=Object.freeze({id:'6-8707',year:1988,month:9,day:null,flight:'0201_1988SAGU1500',groundSample:.32});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback'),markers=document.querySelector('#markers');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try{
 const geoms=new T.Group();
 geoms.add(createPreReformTheatreStage(),createPreReformTheatreForecourt(),createPreReformTheatreCavea(),
  createPreReformTheatreCrown({grade:preReformCaveaProfile}),createPreReformTheatrePortals(),createPreReformTheatreMuseum());
 const root=registerPreReformTheatre(geoms,project,0),scene=new T.Scene();scene.add(root);root.updateMatrixWorld(true);
 scene.background=new T.Color('#243a3e');
 const sun=new T.DirectionalLight('#fff0d6',2.20);sun.position.copy(root.position).add(new T.Vector3(-45,65,21));sun.target.position.copy(root.position);scene.add(sun,sun.target,new T.HemisphereLight('#fff4e1','#899194',2.05));
 const court=PRE_REFORM_MUSEUM.court.reduce((p,[x,z])=>[p[0]+x/4,p[1]+z/4],[0,0]);
 const entries={
  museo:{p:[court[0],PRE_REFORM_MUSEUM.approximateRoof+.24,court[1]],zoom:[43,36],line:'1 · Antiguo museo. El patio aparece como una abertura oscura dentro de la cubierta del edificio situado a un extremo de la tarima.'},
  tarima:{p:[1.1,PRE_REFORM_STAGE.deckY+.26,-13.7],zoom:[48,31],line:'2 · Tarima de 1970. El rectángulo claro junto a la orchestra es el escenario bajo anterior al edificio escénico actual.'},
  cavea:{p:[0,preReformCaveaProfile(23)+.4,23],zoom:[91,49],line:'3 · Cávea. El abanico de gradas conserva zonas irregulares; la foto no permite medir escalones ni identificar todos los materiales.'}
 };
 const nodes=Object.entries(entries).map(([id,e],index)=>{
  const el=document.createElement('span');el.dataset.point=id;el.textContent=String(index+1);markers.append(el);
  return {id,el,p:geoms.localToWorld(new T.Vector3(...e.p))};
 });
 const c=new T.OrthographicCamera(-1,1,1,-1,.1,350),groupPoint=geoms.localToWorld(new T.Vector3(-1,0,-1));
 const rend=new T.WebGLRenderer({antialias:true});rend.setPixelRatio(Math.min(devicePixelRatio||1,2));panel.prepend(rend.domElement);
 let mode='conjunto',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const ratio=w/h,which=entries[mode],range=which?.zoom??[114,109],height=Math.max(range[1],range[0]/ratio);
  const target=nodes.find(x=>x.id===mode)?.p??groupPoint;
  rend.setSize(w,h,false);
  Object.assign(c,{left:-height*ratio/2,right:height*ratio/2,top:height/2,bottom:-height/2});
  c.position.copy(target).add(new T.Vector3(0,128,.002));c.lookAt(target);c.updateProjectionMatrix();c.updateMatrixWorld(true);rend.render(scene,c);
  for(const item of nodes){
   const q=item.p.clone().project(c);item.el.hidden=!!which&&item.id!==mode;
   item.el.style.left=((q.x+1)*w/2)+'px';item.el.style.top=((1-q.y)*h/2)+'px';
  }
  panel.dataset.mode=mode;const description=which?.line??'Vista de orientación: 1 antiguo museo, 2 tarima de 1970, 3 cávea. Los números corresponden al modelo, no a mediciones del fotograma.';
  panel.setAttribute('aria-label',description);note.textContent=description;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 rend.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 rend.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 new ResizeObserver(render).observe(panel);show(true);render();
}catch{show(false);}
