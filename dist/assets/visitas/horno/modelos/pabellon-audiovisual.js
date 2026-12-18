import * as T from '../../../vendor/three.module.js';

// Frontal image: restoration presentation (2012), reproduced by Fundació in its 2023 leaflet.
// Side view: Ajuntament, 6-Nov-2025 (along benches).
// Coordinates are image-informed local proportions, not dimensions or map points.
const material=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.8,...rest});
export const VISUAL_READING=Object.freeze({rowsIllustrative:8,frontBays:4,sideOpenings:2,georeferenced:false,measured:false,navigable:false});

export function buildAuditoriumStudy(){
 const group=new T.Group(),cuttable=new T.Group();cuttable.name='Paño lateral y techo que se retiran en el corte';group.add(cuttable);
 const floor=material('#898b84'),wall=material('#d5d5ca'),riser=material('#bdc1bb'),cap=material('#9a7148'),wood=material('#b79164'),iron=material('#555753',{metalness:.3}),dark=material('#262a2b'),grey=material('#777167');
 const light=material('#bbd2d7',{emissive:'#dce4da',emissiveIntensity:.67});
 const daylight=material('#bca779',{emissive:'#f1db9f',emissiveIntensity:.62});
 const box=(label,w,h,d,x,y,z,mat,parent=group)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.name=label;o.position.set(x,y,z);parent.add(o);return o;
 };
 const beam=(label,a,b,w,mat,parent=group)=>{
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),n=v.length();
  const o=box(label,w,w,n,...A.clone().lerp(B,.5).toArray(),mat,parent);o.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),v.normalize());return o;
 };
 const top=(z)=>4.33+(z+6.40)*.038;
 const slab=(label,q,mat,parent=group)=>{
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,2,1,0,3,2].flatMap(i=>q[i]),3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=label;parent.add(o);return o;
 };
 box('Pavimento gris del espacio bajo',7.68,.22,6.37,0,-.116,-3.23,floor);
 for(const x of [-2.57,0,2.57])box('Junta aparente del pavimento',.012,.003,6.02,x,-.003,-3.10,grey);
 for(const z of [-4.47,-2.16])box('Junta aparente del pavimento',7.45,.003,.012,0,-.004,z,grey);
 const stepR=.29,stepD=.83;
 for(let i=0;i<VISUAL_READING.rowsIllustrative;i++){
  const h=(i+1)*stepR,z=i*stepD+stepD/2;
  box('Grada ancha de hormigón acabado',7.60,h,stepD,0,h/2,z,riser);
  box('Listón frontal continuo de un banco',6.30,.068,.084,-.17,h+.033,z-stepD/2+.065,cap);
  for(let k=0;k<4;k++)box('Listón longitudinal del banco',6.30,.043,.082,-.17,h+.022,z-stepD/2+.159+k*.106,k%2?cap:wood);
  box('Medio peldaño lateral indicado en la foto',.47,.5*stepR,.33,3.54,h-.75*stepR,z-stepD/2-.155,riser);
 }
 // The two visible side openings are kept as holes in the study, not portals
 // to spaces whose plan or current access is not documented.
 for(const side of [-1,1]){
  const parent=side===1?cuttable:group,x=side*3.86,a=side===1?-4.63:-4.52,b=side===1?-1.35:-1.55,h=2.18;
  const white=material('#d5d5ca',{side:T.DoubleSide});
  const sidePanel=(label,from,to,bottom)=>slab(label,[[x,bottom,from],[x,bottom,to],[x,top(to),to],[x,top(from),from]],white,parent);
  sidePanel('Paño blanco lateral junto al testero',-6.40,a,0);
  sidePanel('Dintel blanco sobre el vano lateral',a,b,h);
  sidePanel('Paño alto junto a las gradas',b,6.69,0);
  for(const z of [a,b])box('Jamba metálica del vano lateral',.23,h,.071,x,h/2,z,iron,parent);
  box('Cerco superior del vano lateral',.22,.07,b-a,x,h,(a+b)/2,iron,parent);
  box('Final de la lectura al otro lado del vano',.034,h-.065,b-a-.14,x+side*.31,(h-.065)/2,(a+b)/2,side>0?grey:light,parent);
  if(side>0)for(let i=0;i<5;i++)box('Reflejo de las ranuras iluminadas',.02,.022,b-a-.32,x+.279,.34+i*.31,(a+b)/2,daylight,parent);
 }
 for(const x of [-3.65,3.65])box('Paño blanco perimetral del testero',.43,4.29,.17,x,2.14,-6.4,wall);
 box('Antepecho bajo la celosía',6.91,1.22,.17,0,.61,-6.4,wall);
 box('Remate blanco por encima de la celosía',6.91,.56,.17,0,4.01,-6.4,wall);
 const z=-6.32;
 for(let i=0;i<VISUAL_READING.frontBays;i++){
  const x=-2.56+i*1.71;
  box('Fondo esquemático tras un paño de celosía',1.64,2.53,.042,x,2.48,z-.17,dark);
  for(let k=0;k<6;k++){
   const y=1.28+k*.46, slat=box('Lama del testero',1.62,.08,.15,x,y,z,iron);
   slat.rotation.x=-.19;
   if(k<5)box('Pequeña junta de luz entre lamas',1.56,.014,.025,x,y+.09,z-.093,daylight);
  }
  for(const [a,b] of [ [1.73,2.05],[2.46,2.81],[3.17,3.55] ]){
   const sign=i%2?-1:1;
   beam('Diagonal de un paño de celosía',[x-.8*sign,a,z+.015],[x+.8*sign,b,z+.015],.027,iron);
  }
 }
 for(let k=0;k<=4;k++)box('Montante de la celosía',.073,2.65,.18,-3.41+k*1.71,2.52,z,iron);
 for(const y of [1.21,3.84])box('Bastidor de la celosía',6.89,.089,.22,0,y,z,iron);
 const ceiling=material('#716961',{side:T.DoubleSide});
 slab('Falso techo mate',[[ -3.84,top(-6.40),-6.40],[3.84,top(-6.40),-6.40],[3.84,top(6.69),6.69],[-3.84,top(6.69),6.69]],ceiling,cuttable);
 const boundary=material('#6d7773',{side:T.DoubleSide,transparent:true,opacity:.30,depthWrite:false});
 slab('Límite recortado sin muro reconstruido',[[-3.85,2.31,6.69],[3.85,2.31,6.69],[3.85,top(6.69),6.69],[-3.85,top(6.69),6.69]],boundary,cuttable);
 for(const x of [-2.99,2.99]){
  box('Altavoz alto junto al testero',.51,.91,.46,x,3.57,-5.75,dark);
  box('Sujeción del altavoz',.041,.28,.044,x,4.15,-5.75,iron);
 }
 box('Proyector centrado suspendido',.62,.20,.43,0,3.93,-1.69,dark);
 box('Descuelgue del proyector',.036,.36,.038,0,4.20,-1.69,iron);
 const audioLens=material('#6d7773',{metalness:.2});
 box('Lente esquemática del proyector',.135,.098,.019,-.16,3.96,-1.907,audioLens);
 const daylightLeft=new T.PointLight('#d8e6e5',19,12,1.45);daylightLeft.position.set(-3.72,1.08,-3.1);group.add(daylightLeft);
 const daylightRight=new T.PointLight('#ffe3a2',15,12,1.45);daylightRight.position.set(3.62,1.13,-2.8);group.add(daylightRight);
 group.add(new T.HemisphereLight('#edede9','#52493b',1.8));
 const fill=new T.DirectionalLight('#f6f7fa',.66);fill.position.set(1,8,2);group.add(fill);
 group.userData=VISUAL_READING;
 return {group,showCut:on=>{cuttable.visible=!on;}};
}
const el=s=>document.querySelector(s);
const views={
 front:{eye:[.00,3.34,6.40],to:[0,1.82,-3.90],label:'El testero tiene una celosía de cuatro paños. Las dos puertas bajas flanquean el espacio frente a las gradas.'},
 benches:{eye:[2.74,1.65,-4.40],to:[-.45,1.65,2.60],label:'Los bancos corridos de madera se apoyan sobre las gradas de hormigón. Se muestra un tramo, no un conteo de las plazas. El remate tras las filas se deja como límite de lectura.'},
 cut:{eye:[11.7,8.35,10.6],to:[-.55,1.62,-.70],label:'El corte virtual retira un paño y el techo para leer la relación entre el graderío y el frente audiovisual. No abre un acceso.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Puedes consultar el esquema sin 3D y las fuentes de la visita.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const target=el('#scene'),renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'}),scene=new T.Scene();
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.45));
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();fallback();});
 target.appendChild(renderer.domElement);scene.background=new T.Color('#253738');
 const study=buildAuditoriumStudy();scene.add(study.group);
 let selected='front';
 function redraw(){
  const {clientWidth:w,clientHeight:h}=target;if(!w||!h)return;
  const v=views[selected],ratio=w/h,camera=new T.PerspectiveCamera(ratio<1.17?(selected==='cut'?68:65):49,ratio,.035,65);
  camera.position.fromArray(v.eye);camera.lookAt(...v.to);
  study.showCut(selected==='cut');renderer.setSize(w,h,false);renderer.render(scene,camera);
  target.setAttribute('aria-label',v.label);
 }
 for(const button of document.querySelectorAll('[data-view]')){
  button.disabled=false;
  button.addEventListener('click',()=>{
   selected=button.dataset.view;
   for(const node of document.querySelectorAll('[data-view]'))node.setAttribute('aria-pressed',String(node===button));
   el('#caption').textContent=views[selected].label;redraw();
  });
 }
 redraw();new ResizeObserver(redraw).observe(target);el('#fallback').open=false;
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
