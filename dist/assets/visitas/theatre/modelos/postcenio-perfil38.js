import * as T from '../../../vendor/three.module.js';

// Only the vertical survey length and its marks are measured in fig. 12.6.
// Width, relief, stone courses and the illustrative contacts are not surveyed.
export const PROFILE=Object.freeze({length:.80,marks:Object.freeze([0,.20,.40,.60,.80]),profile:38});
const v=document.querySelector('#visor'), fallback=document.querySelector('#fallback');
const nav=document.querySelector('#views'), reading=document.querySelector('#reading');
const show=ok=>{v.hidden=!ok;nav.hidden=!ok;reading.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const scene=new T.Scene();scene.background=new T.Color('#253d41');
 const sun=new T.DirectionalLight('#fff0d9',2.55);
 sun.position.set(-2.2,3,1.3);
 scene.add(sun,new T.HemisphereLight('#f0efdd','#566366',1.8));

 const wall=new T.Group(), scale=new T.Group();
 scene.add(wall,scale);
 const limits=[()=>-.40,x=>-.274+.018*Math.sin(x*9)+.013*Math.sin(x*24),x=>.035+.010*Math.cos(x*13)+.009*Math.sin(x*43),()=>.40];
 function salt(i){const n=Math.sin(i*12.9898+5.253)*43758.5453;return n-Math.floor(n);}
 const base=T.Color;
 function band(j,color){
  const pos=[],rgb=[],across=46,up=16;
  const point=(i,k)=>{
   const x=(i/across-.5)*.84,y=T.MathUtils.lerp(limits[j](x),limits[j+1](x),k/up);
   const wobble=j===2?.00034:.0029;
   const z=wobble*(.6*Math.sin(x*66+y*53)+.4*Math.cos(x*45-y*73));
   return [x,y,z];
  };
  function face(i,k,a,b,c){
   const shade=new base(color).multiplyScalar(.965+(j===2?.046:.072)*salt(3*i+223*k+157*j)+(j===2?.024*Math.sin(k*.41+i*.18):0));
   for(const p of [a,b,c]){pos.push(...p);rgb.push(shade.r,shade.g,shade.b);}
  }
  for(let i=0;i<across;i++)for(let k=0;k<up;k++){
   const a=point(i,k),b=point(i+1,k),c=point(i+1,k+1),d=point(i,k+1);
   face(i,k,a,b,c);face(i,k,a,c,d);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
  wall.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.98})));
 }
 band(0,'#80705b');band(1,'#72756d');band(2,'#979587');
 const palette=[['#867961','#8a7a5f','#7d705c','#8d8069'],['#737971','#6e7774','#7b8072','#7b8078']];
 // Suggest the surface, not the exact count or outline of the stones.
 for(const [tier,y,cols] of [[0,-.346,4],[1,-.222,5],[1,-.115,6],[1,-.017,4]]){
  for(let i=0;i<cols;i++){
   const row=Math.floor(100*(y+.45)),idx=i+31*row;
   const breaks=n=>n===0?-.418:n===cols?.418:-.418+.836*(n+.42*(salt(row*13+n)-.5))/cols;
   const l=breaks(i),r=breaks(i+1),x=(l+r)/2;
   const w=(r-l)*(.90+.08*salt(idx)),h=(tier?.105:.104)*(.87+.16*salt(idx+17));
   const yy=Math.min(limits[tier+1](x)-h/2-.006,Math.max(limits[tier](x)+h/2+.006,y+.016*(salt(idx+10)-.5)));
   const shape=new T.Shape();
   const coords=[[-.42,-.50],[.35,-.49],[.50,-.28],[.48,.29],[.29,.50],[-.32,.48],[-.49,.28],[-.50,-.24]];
   coords.forEach(([u,t],n)=>shape[n?'lineTo':'moveTo'](u*w*(.85+.22*salt(idx+n*19)),t*h*(.76+.28*salt(idx+n*13))));
   shape.closePath();
   const geometry=new T.ExtrudeGeometry(shape,{depth:.0036,bevelEnabled:true,bevelSize:.004,bevelThickness:.0018,bevelSegments:1,steps:1});
   const ob=new T.Mesh(geometry,new T.MeshStandardMaterial({color:palette[tier][(i+Math.floor((y+.4)*32))%4],roughness:1}));
   ob.position.set(x,yy,.0018+salt(idx+7)*.004);ob.rotation.z=.19*(salt(idx+21)-.5);wall.add(ob);
  }
 }
 const tag=new T.MeshBasicMaterial({color:'#f5d493'}), bright=new T.MeshBasicMaterial({color:'#ffe5ac'});
 const rect=(group,material,x,y,z,w,h,d)=>{const ob=new T.Mesh(new T.BoxGeometry(w,h,d),material);ob.position.set(x,y,z);group.add(ob);};
 rect(scale,tag,.491,0,.018,.006,PROFILE.length,.006);
 PROFILE.marks.forEach((value,i)=>{
  const y=.4-value;
  rect(scale,i===0||i===4?bright:tag,.493,y,.019,i%4===0?.077:.047,.006,.007);
 });

 // Temporary chalk marks used to align the instrument readings, not masonry.
 const chalk=new T.Group();chalk.name='Marcas provisionales de tiza';scene.add(chalk);
 const chalkMat=new T.MeshBasicMaterial({color:'#e4e0cf',side:T.DoubleSide});
 PROFILE.marks.forEach((value,i)=>{
  const y=.4-value,len=[.17,.23,.15,.19,.16][i],end=.325;
  // At the two edges of the cut keep the graphic inside the modeled patch;
  // its datum is still exact and separate from the stylized chalk.
  const y0=T.MathUtils.clamp(y,-.397,.397);
  const a=new T.Group();a.name='Marca a '+(value*100)+' cm';a.userData={distance:value,temporary:true};
  const pos=[];
  for(let k=0;k<8;k++){
   const x0=end-len*k/8,x1=end-len*(k+1)/8;
   const d0=.0014*Math.sin(k*2.8+i),d1=.0014*Math.sin((k+1)*2.8+i);
   const p=[x0,y0+d0-.0014,.020],q=[x1,y0+d1-.0014,.020],r=[x1,y0+d1+.0014,.020],t=[x0,y0+d0+.0014,.020];
   pos.push(...p,...q,...r,...p,...r,...t);
  }
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3));
  a.add(new T.Mesh(geo,chalkMat));chalk.add(a);
 });
 const arrowMat=new T.LineBasicMaterial({color:'#e4e0cf'});
 for(const y of [.394,-.394]){
  const dir=y>0?-1:1;
  const g=new T.BufferGeometry().setFromPoints([[.270,y+dir*.028,.020],[.324,y,.020],[.296,y+dir*.040,.020]].map(p=>new T.Vector3(...p)));
  const a=new T.Line(g,arrowMat);a.name='Extremo de la medición';chalk.add(a);
 }
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  marcas:{at:[0,0,3.8],focus:[.045,0,0],width:1.24,height:1.03,line:'Perfil 38: 0 cm arriba, 80 cm abajo. Las cinco marcas están separadas por 20 cm; los contactos se leen de forma aproximada.'},
  ensayo:{at:[0,0,3.8],focus:[.045,0,0],width:1.24,height:1.03,line:'Las marcas de tiza alineaban las lecturas cada 20 cm. Son señales temporales del ensayo: no forman parte del muro ni indicamos que se conserven.'},
  relieve:{at:[1.55,.6,3.5],focus:[0,0,0],width:1.11,height:.99,line:'Vista oblicua: hormigón arriba, piedra de restauración algo azulada en medio y fábrica romana abajo. Relieve y despiece ilustrativos.'}
 };
 let mode='marcas',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=v;if(!(w&&h))return;
  const m=content[mode],ratio=w/h,range=Math.max(m.height,m.width/ratio);
  scale.visible=mode!=='relieve';chalk.visible=mode==='ensayo';renderer.setSize(w,h,false);
  Object.assign(camera,{left:-range*ratio/2,right:range*ratio/2,top:range/2,bottom:-range/2});
  camera.position.set(...m.at);camera.lookAt(...m.focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  v.dataset.mode=mode;v.setAttribute('aria-label',m.line);reading.textContent=m.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 v.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 new ResizeObserver(render).observe(v);show(true);render();
}catch{show(false);}
