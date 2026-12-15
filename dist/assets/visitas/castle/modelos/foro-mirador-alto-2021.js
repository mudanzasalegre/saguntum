import * as T from '../../../vendor/three.module.js';

// Pañego Lozano (ARSE 55 p.120): only the 1.00 m cantilever is dimensioned here.
// The model interprets the shape, all other dimensions, and the framing.
export const LANDING=Object.freeze({cantilever:1,wallFace:.72,edge:1.72,stepsIllustrative:7});
export const LANDING_READER=Object.freeze({
 reference:'Ayuntamiento de Sagunto · 91c_m2, publicada en mayo de 2021',
 center:Object.freeze([-1.01,1.08,1.30]),width:.80,depth:.51,incline:-.39,
 measured:false,physicalAccess:false
});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const scene=new T.Scene();scene.background=new T.Color('#253d41');
 const sun=new T.DirectionalLight('#fff1dd',2.55);sun.position.set(6,11,8);
 scene.add(sun,new T.HemisphereLight('#fff3db','#78817b',2.05));
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.98});
 const metal=material('#834c36'),dark=material('#694332'),slab=material('#b5a68d'),road=material('#988b73'),mortar=material('#9a8974');
 const pale=material('#d4c3a6'),earth=material('#81775d'),cage=material('#625d50');
 const masonry=['#988a73','#ac9b80','#aa9e8a','#c1af92','#a59179','#998b7c'].map(material);
 const rodeno=['#988068','#a28a70','#88725b','#ae977c','#997957'].map(material);
 // Own washed aggregate texture: the publication describes the finish
 // but supplies neither a colour measurement nor a reusable material map.
 const speck=document.createElement('canvas'),s2=256;
 speck.width=s2;speck.height=s2;const ctx=speck.getContext('2d');
 ctx.fillStyle='#eeeeeb';ctx.fillRect(0,0,s2,s2);
 let seed=41431;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<11500;i++){
  const p=rand(),gray=Math.round(168+77*rand());
  ctx.fillStyle='rgba('+gray+','+gray+','+(gray-3)+','+(.32+.26*rand())+')';
  ctx.fillRect(rand()*s2,rand()*s2,.48+1.5*p,.43+1.31*rand());
 }
 const washed=new T.CanvasTexture(speck);washed.colorSpace=T.SRGBColorSpace;
 washed.wrapS=washed.wrapT=T.RepeatWrapping;washed.repeat.set(2,2);
 slab.map=washed;road.map=washed;
 const markMat=new T.MeshBasicMaterial({color:'#ffdc8c'});
 const body=new T.Group(),measure=new T.Group();scene.add(body,measure);
 const box=(g,m,x,y,z,w,h,d)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;
 };
 const bar=(g,m,a,b,r=.028)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
  const o=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),6),m);
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
  o.position.addVectors(p,q).multiplyScalar(.5);g.add(o);
 };
 const {wallFace,edge}=LANDING;
 box(body,earth,.65,-2.36,-.63,6.8,.22,4.05);
 box(body,mortar,.74,-1.23,.05,4.86,2.38,1.34);
 for(let row=0;row<8;row++){
  let x=-1.67;
  for(let n=0;x<3.12;n++){
   const w=Math.min(3.12-x,.34+.21*(.5+.5*Math.sin(n*2.7+row*1.65))),h=.272;
   if(w>.025)box(body,masonry[(row*3+n)%6],x+w/2,-.223-row*.293,(wallFace-.041)+.027*Math.sin(n*1.13+row),w-.018,h,.105);
   x+=w;
  }
 }
 // The top deck reads as washed concrete over folded steel, not stone steps.
 box(body,road,.76,.038,-1.17,4.87,.13,1.05);
 box(body,metal,.76,-.063,(edge-.68)/2,4.82,.18,edge+.68);
 box(body,slab,.76,.039,(edge-.68-.02)/2,4.77,.075,edge+.68-.04);
 box(body,dark,.76,-.136,edge-.025,4.82,.048,.045);
 const zRail=edge-.046;
 bar(body,metal,[-1.60,.91,zRail],[3.16,.91,zRail],.036);
 bar(body,metal,[3.16,.91,zRail],[3.16,.91,.06],.036);
 for(let i=0;i<18;i++){
  const x=-1.60+i*(4.76/17);
  bar(body,metal,[x,.07,zRail],[x,.91,zRail],i%4===0?.025:.014);
 }
 for(let i=1;i<=5;i++){
  const z=zRail-(zRail-.06)*i/5;
  bar(body,metal,[3.16,.07,z],[3.16,.91,z],i===5?.026:.014);
 }
 // Illustrated first flight only; no surveyed stair count, direction, or run.
 const stairsZ=.86,stairsW=1.47,run=.29,rise=.16;
 for(let i=0;i<LANDING.stepsIllustrative;i++){
  const x=-1.65-(i+.5)*run,y=.068-rise*(i+1);
  box(body,metal,x,y-.06,stairsZ,run+.008,.12,stairsW);
  box(body,slab,x,y-.026,stairsZ,run-.025,.052,stairsW-.053);
  box(body,dark,x-run*.47,y-.075,stairsZ,.034,.100,stairsW);
  for(const z of [stairsZ-stairsW/2+.065,stairsZ+stairsW/2-.055]){
   bar(body,metal,[x,y-.025,z],[x,y+.83,z],i%3===0?.023:.014);
  }
 }
 for(const z of [stairsZ-stairsW/2+.065,stairsZ+stairsW/2-.055])
  bar(body,metal,[-1.64,.88,z],[-1.65-LANDING.stepsIllustrative*run,.88-LANDING.stepsIllustrative*rise,z],.032);
 // Low modern berm blocks. Blocks in the model are samples of the material
 // sequence, not a historically or topographically fixed count of merlons.
 for(const [b,x] of [.15,1.30,2.58].entries()){
  const z=-.63;
  box(body,cage,x,.275,z,.63,.36,.33);
  for(let r=0;r<3;r++)for(let c=0;c<5;c++){
   const q=r*5+c,k=(r*3+c)%5,rx=x+(c-2)*.116+.02*Math.sin(q*7+b);
   box(body,rodeno[k],rx,.19+r*.102,z+.174,.105,.086,.038);
  }
  for(let i=0;i<=5;i++)bar(body,cage,[x+(i-2.5)*.123,.091,z+.197],[x+(i-2.5)*.123,.457,z+.197],.005);
  for(let i=0;i<4;i++)bar(body,cage,[x-.31,.10+i*.106,z+.197],[x+.31,.10+i*.106,z+.197],.005);
  box(body,pale,x,.474,z,.65,.055,.37);
 }
 // 91c_m2 shows an inclined green panel beside the rail before the
 // descent. The attachment is partly hidden: this dark support is only
 // a reading aid. No text, graphics, fixing details, or route is inferred.
 const reader=LANDING_READER,display=new T.Group();
 display.name='Panel inclinado verde del mirador alto · estado documentado en 2021';
 display.position.set(...reader.center);display.rotation.x=reader.incline;body.add(display);
 const surround=material('#555348'),title=material('#61777a'),bodyGreen=material('#91a27a');
 const guidelines=material('#a3b18d'),sampleA=material('#b09872'),sampleB=material('#6c876f');
 box(display,surround,0,0,0,reader.width,.040,reader.depth);
 box(display,bodyGreen,0,.022,-.052,.765,.006,.374);
 box(display,title,0,.023,.174,.765,.007,.123);
 for(let i=0;i<5;i++){
  const w=[.279,.246,.269,.210,.251][i];
  box(display,guidelines,-.313+w*.5,.027,.07-i*.030,w,.0018,.004);
 }
 for(const [x,z,c,a,b] of [[.06,-.112,sampleA,.135,.115],[.224,-.120,sampleB,.113,.132]]){
  box(display,c,x,.027,z,a,.0018,b);
 }
 const [rx,ry,rz]=reader.center;
 const readerFoot=.078,readerHead=ry+.135*Math.tan(-reader.incline)-.018;
 box(body,dark,rx-.13,(readerFoot+readerHead)/2,rz+.135,.14,readerHead-readerFoot,.055);
 const ruleX=3.34,ruleY=-.235;
 bar(measure,markMat,[ruleX,ruleY,wallFace],[ruleX,ruleY,edge],.016);
 for(const z of [wallFace,edge])
  bar(measure,markMat,[ruleX,ruleY-.08,z],[ruleX,ruleY+.08,z],.015);

 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  alta:{at:[4.9,6.2,8.2],focus:[-.1,-.38,.19],width:8.7,height:5.25,line:'Desde arriba: hormigón lavado en la meseta y en el primer tramo. Los bloques bajos junto al vial son de la intervención contemporánea.'},
  canto:{at:[8.4,1.9,5],focus:[.64,-.42,.84],width:7.55,height:4.20,line:'Desde el lado: el canto de acero corten sobresale sobre la pared de apoyo. La regla amarilla indica el metro descrito por el arquitecto.'},
  panel:{at:[-3.1,3.8,-1.7],focus:[-1.05,.72,1.20],width:3.2,height:2.16,line:'Panel inclinado junto a la barandilla, visible antes de bajar en la foto municipal de 2021. Se reproduce el contraste de color sin copiar su contenido.'}
 };
 let mode='alta',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const c=content[mode],ratio=w/h,range=Math.max(c.height,c.width/ratio);
  measure.visible=mode==='canto';renderer.setSize(w,h,false);
  Object.assign(camera,{left:-range*ratio/2,right:range*ratio/2,top:range/2,bottom:-range/2});
  camera.position.set(...c.at);camera.lookAt(...c.focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  panel.dataset.mode=mode;panel.setAttribute('aria-label',c.line);note.textContent=c.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 panel.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 new ResizeObserver(render).observe(panel);show(true);render();
}catch{show(false);}
