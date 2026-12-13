import * as T from '../../../vendor/three.module.js';
import { AULAEUM_DIVIDER_X } from '../../../../js/theatre-aulaeum-layout.js';

// A dedicated excavation reading, not the current navigable site or a
// full Roman reconstruction. Preserve the world's indicative horizontal rhythm.
const rand=n=>{const x=Math.sin(n*21.798+5.23)*43758.5453;return x-Math.floor(x);};
const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.93,...p});
const span=1.42,divider=.65;
function masonryTexture(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const dc=canvas.getContext('2d');dc.fillStyle='#827566';dc.fillRect(0,0,1024,512);
 for(let row=0;row<17;row++){
  let x=-48,n=0;const y=9+row*32;
  while(x<1024){
   const h=row*31+n++,w=35+rand(h+4)*71,v=rand(h+25)*37-19,gap=2.3+rand(h+483)*3.2;
   dc.fillStyle='rgb('+[160+v,144+v,121+v*.78].join(',')+')';
   dc.beginPath();dc.moveTo(x+gap,y+4);dc.lineTo(x+w*.16,y);dc.lineTo(x+w*.74,y+rand(h+14)*4);
   dc.lineTo(x+w-gap,y+7);dc.lineTo(x+w-gap,y+22);dc.lineTo(x+w*.68,y+26);
   dc.lineTo(x+w*.12,y+25);dc.lineTo(x+gap,y+20);dc.fill();
   dc.fillStyle='rgba(238,213,181,.21)';dc.fillRect(x+5,y+5,w-11,1.3);
   x+=w;
  }
 }
 for(let i=0;i<16500;i++){
  const n=rand(i*3+13),x=rand(i*3+11)*1024,y=rand(i*3+12)*512;
  dc.fillStyle=n<.48?'rgba(75,58,43,.26)':'rgba(224,211,182,.24)';dc.fillRect(x,y,1+n*2.9,1+n*1.6);
 }
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
}
function masonryMesh(w,h,d,x,y,z,offset,material){
 const g=new T.BoxGeometry(w,h,d),pos=g.getAttribute('position'),normals=g.getAttribute('normal'),uv=g.getAttribute('uv');
 for(let i=0;i<pos.count;i++){
  const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i),nx=normals.getX(i),ny=normals.getY(i);
  if(ny===0)uv.setXY(i,(Math.abs(nx)>.5?c+z:a+x)*.82+offset,(b+y)*.87+offset*.38);
  else uv.setXY(i,(a+x)*.76+offset,(c+z)*.76+offset*.73);
 }
 const obj=new T.Mesh(g,material);obj.position.set(x,y,z);obj.castShadow=true;obj.receiveShadow=true;return obj;
}
export function buildAulaeumExcavation(){
 const root=new T.Group(),texture=masonryTexture();
 const stone=mat('#fff9ec',{map:texture,bumpMap:texture,bumpScale:.105});
 const cut=mat('#443d31'),earth=mat('#766453'),cutEdge=mat('#4b4237');
 const x0=-12,x1=16.5,cx=(x0+x1)/2;
 const masonry=(label,w,h,d,x,y,z,seed,material=stone)=>{
  const o=masonryMesh(w,h,d,x,y,z,seed,material);o.name=label;root.add(o);return o;
 };
 masonry('Plano expositivo: base, no cota arqueológica',x1-x0,.12,3.55,cx,-.10,.01,.3,cut);
 masonry('Suelo aproximado de los pozos',x1-x0,.04,span,cx,-.025,0,0,earth);
 masonry('Muro longitudinal: altura de exposición',x1-x0,.99,.65,cx,.49,-(span+.65)/2,.40);
 masonry('Muro longitudinal seccionado para leer el interior',x1-x0,.27,.54,cx,.103,(span+.54)/2,.85);
 masonry('Corte de primer plano, no cara original',x1-x0,.035,.54,cx,.257,(span+.54)/2,1.2,cutEdge);
 const tops=['#82725e','#988569','#a39273','#b4a080','#756552'].map(c=>mat(c));
 AULAEUM_DIVIDER_X.forEach((x,i)=>{
  const h=.70+rand(i+8)*.21;
  masonry('Tabique '+(i+1),divider,h,span,x,h/2,0,.3+i*.72);
  for(let n=0;n<12;n++){
   const k=i*91+n,m=new T.Mesh(new T.DodecahedronGeometry(.076+rand(k+5)*.045,0),tops[k%tops.length]);
   m.position.set(x+(rand(k+100)-.5)*.53,h+(rand(k+19)-.68)*.085,(rand(k+37)-.5)*1.3);
   m.rotation.set(rand(k+12)*2,rand(k+17)*5,rand(k+71)*2);
   m.scale.set(1+.25*rand(k),.30+.24*rand(k+6),1.27);
   m.castShadow=true;m.receiveShadow=true;root.add(m);
  }
 });
 const hemi=new T.HemisphereLight('#fff0d6','#86889a',1.73);root.add(hemi);
 const sun=new T.DirectionalLight('#fff4d5',2.45);sun.position.set(-5,9,6);sun.castShadow=true;
 sun.shadow.mapSize.set(2048,1024);Object.assign(sun.shadow.camera,{left:-17,right:17,top:7,bottom:-7,near:.1,far:38});sun.shadow.normalBias=.018;root.add(sun);
 const gauge=new T.Group(),gold=new T.MeshBasicMaterial({color:'#fff08b',depthTest:false});
 gauge.name='Cota transversal publicada: 1.42 m';gauge.position.set(1.38,1.04,0);
 const line=new T.Mesh(new T.CylinderGeometry(.021,.021,span,10),gold);line.rotation.x=Math.PI/2;gauge.add(line);
 for(const z of [-span/2,span/2]){const n=new T.Mesh(new T.BoxGeometry(.21,.036,.034),gold);n.position.z=z;gauge.add(n);}
 const c=document.createElement('canvas');c.width=512;c.height=154;const p=c.getContext('2d');
 p.fillStyle='#142a2a';p.beginPath();p.roundRect(0,0,512,154,22);p.fill();
 p.fillStyle='#fff0bb';p.font='bold 88px system-ui';p.textAlign='center';p.textBaseline='middle';p.fillText('1,42 m',256,78);
 const label=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false,transparent:true}));label.position.set(.56,.39,-.08);label.scale.set(1.14,.344,1);label.renderOrder=10;gauge.add(label);
 gauge.visible=false;root.add(gauge);
 root.userData={dividerCount:AULAEUM_DIVIDER_X.length,cellCount:AULAEUM_DIVIDER_X.length-1,span,dividerApproximate:divider,georeferenced:false,navigable:false};
 return {root,gauge};
}

const el=s=>document.querySelector(s),views={
 serie:{eye:[-2.0,20,23],to:[2.4,.11,0],extent:15.6,text:'Los tramos libres de los extremos tienen distinta longitud. El borde de primer plano se recorta para ver los pozos.'},
 fabrica:{eye:[-.68,3.1,4.0],to:[1.80,.43,0],extent:3.05,text:'La línea amarilla marca los 1,42 m de ancho publicados. Se ven huecos estrechos y anchos entre hiladas de piedra menuda.'}
};
function fallback(){
 document.documentElement.classList.add('missing');el('#fallback').open=true;el('#caption').textContent='Debajo están los dos encuadres del estudio, sin 3D.';
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen'){fallback();return;}
 const area=el('#scene'),renderer=new T.WebGLRenderer({antialias:true});
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback();});area.append(renderer.domElement);
 const sc=new T.Scene();sc.background=new T.Color('#253738');
 const {root,gauge}=buildAulaeumExcavation();sc.add(root);
 let mode='serie';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  const {eye,to,extent,text}=views[mode],a=w/h,r=(mode==='serie'&&a<1.38?13.5/a:Math.max(extent/a,extent*.53));
  const c=new T.OrthographicCamera(-r*a,r*a,r,-r,.1,65);
  if(mode==='serie'&&a<1.38){c.position.set(-8,23,17);c.lookAt(...to);c.rotateZ(-.65);}
  else{c.position.fromArray(eye);c.lookAt(...to);}
  gauge.visible=mode==='fabrica';
  renderer.setSize(w,h,false);renderer.render(sc,c);
  area.setAttribute('aria-label',text);
 }
 for(const b of document.querySelectorAll('[data-view]')){
  b.disabled=false;
  b.addEventListener('click',()=>{mode=b.dataset.view;for(const x of document.querySelectorAll('[data-view]'))x.setAttribute('aria-pressed',String(x===b));el('#caption').textContent=views[mode].text;draw();});
 }
 draw();new ResizeObserver(draw).observe(area);el('#fallback').open=false;
}
if(typeof document!=='undefined')try{start();}catch(e){fallback();}
