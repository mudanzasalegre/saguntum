import * as T from '../../../vendor/three.module.js';

// Manuel Civera, Arse 41, pp. 173, 174 y 177. El suelo es una base
// esquemática; no se conoce su cota georreferenciada ni se corta el terreno.
export const STUDY=Object.freeze({
 width:14.52,northLength:18.56,southLength:18.72,archRise:3.27,galleryHeight:4.45,
 axesX:Object.freeze([-4.48,0,4.45]),axesZ:Object.freeze([-4.08,.12,4.30]),pierWidth:.82
});
const $=q=>document.querySelector(q);
const block=(a,key)=>new T.Mesh(a,key);
// Procedural reading from Civera's monochrome photograph, not its pixels.
const seed=(a,b,k)=>{
 const x=Math.sin(a*126.7+b*311.1+k*74.93)*43758.5453;
 return x-Math.floor(x);
};
const smooth=t=>t*t*(3-2*t);
function field(x,y,k){
 const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);
 const a=seed(i,j,k),b=seed(i+1,j,k),c=seed(i,j+1,k),d=seed(i+1,j+1,k);
 return T.MathUtils.lerp(T.MathUtils.lerp(a,b,u),T.MathUtils.lerp(c,d,u),v)-.5;
}
function floorFissure(x,y){
 x=x*7.8+.43*field(x*23,y*16,9);y=y*5.7+.33*field(x*2,y*18,16);
 const ix=Math.floor(x),iy=Math.floor(y);let D=Infinity,E=Infinity;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
  const i=ix+a,j=iy+b,m=x-(i+.1+.8*seed(i,j,31)),n=y-(j+.1+.8*seed(i,j,48)),d=m*m+n*n;
  if(d<D){E=D;D=d;}else if(d<E)E=d;
 }
 return 1-T.MathUtils.smoothstep(Math.sqrt(E)-Math.sqrt(D),.010,.061);
}
export function nouPilarsSurface(kind){
 const n=kind==='floor'?256:128,bytes=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=(x+.5)/n,v=(y+.5)/n,k=(x+y*n)*4;
  const grain=15*field(u*49,v*43,7)+9*(seed(x,y,5)-.5);
  let t;
  if(kind==='floor'){
   const rough=24*field(u*14,v*10,3)+14*field(u*31,v*28,12);
   t=167+rough+grain-floorFissure(u,v)*(24+17*field(u*8,v*8,6));
  }else{
   const low=1-T.MathUtils.smoothstep(v,.14,.63);
   const patch=field(u*8,v*12,4),streak=field(u*19,v*4,11);
   t=194+low*(16*patch-6)+21*field(u*19,v*17,8)+17*streak+grain;
  }
  const tone=Math.round(T.MathUtils.clamp(t,0,255));
  bytes.set([tone,Math.max(0,tone-4),Math.max(0,tone-9),255],k);
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.magFilter=T.LinearFilter;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 return tex;
}

export function buildNouPilars(){
 const {width,northLength,southLength,archRise,axesX,axesZ,pierWidth}=STUDY;
 const group=new T.Group();
 const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.96});
 const masonry=mat('#e2d9cb'),joint=mat('#776e63'),floor=mat('#c8c0af');
 const floorMap=nouPilarsSurface('floor'),pierMap=nouPilarsSurface('pier');
 floor.map=floorMap;floor.bumpMap=floorMap;floor.bumpScale=.021;
 masonry.map=pierMap;masonry.bumpMap=pierMap;masonry.bumpScale=.011;
 floor.addEventListener('dispose',()=>floorMap.dispose());masonry.addEventListener('dispose',()=>pierMap.dispose());
 const bricks=['#b08c76','#b08f7e','#a4816c','#bb9e86','#977968'].map(mat);
 const box=(x,y,z,w,h,d,m)=>{const a=block(new T.BoxGeometry(w,h,d),m);a.position.set(x,y,z);group.add(a);return a;};
 const h=width/2,mesh=new T.BufferGeometry();
 mesh.setAttribute('position',new T.Float32BufferAttribute([-northLength/2,0,-h,-southLength/2,0,h,southLength/2,0,h,-northLength/2,0,-h,southLength/2,0,h,northLength/2,0,-h],3));
 mesh.computeVertexNormals();
 const uv=[];for(let i=0,p=mesh.attributes.position;i<p.count;i++)uv.push(.5+p.getX(i)/southLength,.5+p.getZ(i)/width);
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const bed=block(mesh,floor);bed.name='Superficie visible · interpretación';group.add(bed);
 const spans=[axesZ[1]-axesZ[0],axesZ[2]-axesZ[1]];
 const spring=archRise-(spans[0]-pierWidth)/2;
 for(const x of axesX)for(const z of axesZ){
  const pier=box(x,spring/2,z,pierWidth,spring,pierWidth,masonry);
  pier.name='Pilar';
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
// Published heights, deliberately drawn as datums, never as restored vaults.
export function nouPilarsDatums(){
 const g=new T.Group();g.name='Referencias de altura; no son superficies';
 const x=STUDY.axesX[0]-.7;
 const draw=(name,color,points,dashed)=>{
  const geometry=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));
  const material=dashed?new T.LineDashedMaterial({color,dashSize:.14,gapSize:.10,depthTest:false}):new T.LineBasicMaterial({color,depthTest:false});
  const l=new T.Line(geometry,material);l.name=name;l.renderOrder=3;l.computeLineDistances();g.add(l);
 };
 draw('Cota superior de las arcadas',0xffd07e,[[x,STUDY.archRise,-5.15],[x,STUDY.archRise,5.25]],false);
 draw('Altura publicada de las galerías',0x8fe6d6,[[x,STUDY.galleryHeight,-5.15],[x,STUDY.galleryHeight,5.25]],true);
 draw('Referencia inferior esquemática',0xadbfbc,[[x,0,-5.15],[x,0,5.25]],true);
 return g;
}
// Schematic plan symbols drawn at floor level; they do not add supports
// or set the unlabelled N-S width or the height of the wall projections.
export function nouPilarsFootprints(){
 const plan=new T.Group();plan.name='Planta de lectura del croquis, sin volúmenes';
 const {axesX,axesZ,pierWidth,width,northLength,southLength}=STUDY,h=width/2;
 const edge=(z)=>T.MathUtils.lerp(northLength,southLength,(z+h)/width)/2;
 const line=(name,pts,color,dashed=false)=>{
  const gm=new T.BufferGeometry().setFromPoints(pts.map(([x,z])=>new T.Vector3(x,.025,z)));
  const mat=dashed?new T.LineDashedMaterial({color,dashSize:.14,gapSize:.10}):new T.LineBasicMaterial({color});
  const l=new T.Line(gm,mat);l.name=name;l.computeLineDistances();plan.add(l);
 };
 const corner=[[-edge(-h),-h],[edge(-h),-h],[edge(h),h],[-edge(h),h]];
 line('Perímetro esquemático', [...corner,corner[0]],0xb7d2ca);
 const fill=new T.MeshBasicMaterial({color:0xbce9dd,side:T.DoubleSide});
 for(const x of axesX)for(const z of axesZ){
  const symbol=new T.Mesh(new T.PlaneGeometry(pierWidth,pierWidth),fill);
  symbol.rotation.x=-Math.PI/2;symbol.position.set(x,0,z);symbol.name='Huella de pilar exento';plan.add(symbol);
 }
 const z=axesZ[0],margin=.70;
 for(const side of [-1,1]){
  const zj=z-margin,zk=z+margin,wall=t=>side*edge(t),inner=t=>wall(t)-side*.86;
  const outline=[[wall(zj),zj],[inner(zj),zj],[inner(zk),zk],[wall(zk),zk]];
  line('Huella adosada · 0,86 m hacia dentro',[...outline,outline[0]],0xffd07e,true);
  for(let i=0;i<6;i++){
   const k=zj+i*(zk-zj)/6;
   line('Trama explicativa',[[wall(k),k],[inner(k+.14),k+.14]],0xffd07e);
  }
 }
 return plan;
}
function start(){
 if(new URLSearchParams(location.search).get('vista')==='imagen')throw Error('Vista fija solicitada');
 const area=$('#scene'),caption=$('#caption'),legend=$('#dimension-legend'),planLegend=$('#plan-legend'),fallback=$('#fallback');
 const buttons=[...document.querySelectorAll('[data-view]')];
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));
 area.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#253738');
 const heights=nouPilarsDatums(),plan=nouPilarsFootprints(),model=buildNouPilars();scene.add(model,heights,plan);
 scene.add(new T.HemisphereLight('#fff1dc','#7c736b',2.45));
 const key=new T.DirectionalLight('#f7e4c9',2.85);key.position.set(-5,7,9);scene.add(key);
 const a={axon:{eye:[16,17,17],target:[0,1.22,0],label:'Nueve pilares en tres filas. Se omite la cubierta para ver la planta y los apoyos.'},
 near:{eye:[-2.95,1.54,5.95],target:[.32,2.48,.65],label:'Encuadre bajo de una arcada. La fábrica de ladrillo se distingue en la unión con el pilar; el despiece no está medido.'},
 base:{eye:[-2.95,1.08,6.35],target:[-.55,.56,3.55],label:'Pie de los pilares y suelo irregular. Se interpreta el revestimiento y las fisuras visibles; no sus cotas ni el dibujo de cada grieta.'},
 heights:{eye:[-16,2.24,0],target:[-4.48,2.24,0],label:'Arcadas: 3,27 m. Galerías: 4,45 m. Las líneas comparan las cotas publicadas; la superior no representa una cubierta reconstruida.'},
 plan:{eye:[0,20,0],target:[0,0,0],label:'El croquis distingue nueve pilares exentos y dos salientes adosados, uno a cada lado de la fila norte. Sus 86 cm se refieren a cuánto entran, no a su altura.'}};
 let mode='axon',valid=true,restoreOpen=false;
 const show=active=>{
  document.documentElement.classList.toggle('missing',!active);
  for(const button of buttons)button.disabled=!active;
  legend.hidden=!active||mode!=='heights';planLegend.hidden=!active||mode!=='plan';
 };
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!valid||!w||!h)return;
  renderer.setSize(w,h,false);const aspect=w/h,s=aspect<1?13/aspect:10;
  const orth=(extent)=>new T.OrthographicCamera(-extent*aspect,extent*aspect,extent,-extent,.05,110);
  const camera=mode==='plan'?orth(Math.max(8.15,10.15/aspect)):mode==='heights'?orth(Math.max(2.8,5.8/aspect)):mode==='axon'?orth(s):new T.PerspectiveCamera(aspect<1?63:51,aspect,.045,110);
  heights.visible=mode==='heights';plan.visible=mode==='plan';model.visible=mode!=='plan';
  if(mode==='plan')camera.up.set(0,0,-1);
  camera.position.fromArray(a[mode].eye);camera.lookAt(...a[mode].target);renderer.render(scene,camera);
  area.setAttribute('aria-label',a[mode].label);area.dataset.view=mode;
 }
 function choose(next){
  mode=next;
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.view===mode));
  caption.textContent=a[mode].label;legend.hidden=mode!=='heights';planLegend.hidden=mode!=='plan';draw();
 }
 for(const button of buttons)button.addEventListener('click',()=>choose(button.dataset.view));
 renderer.domElement.addEventListener('webglcontextlost',e=>{
  e.preventDefault();valid=false;restoreOpen=fallback.open;show(false);fallback.open=true;
  caption.textContent='El 3D no está disponible ahora. Debajo tienes la comparación y la planta sin 3D.';
 });
 renderer.domElement.addEventListener('webglcontextrestored',()=>{
  valid=true;show(true);fallback.open=restoreOpen;choose(mode);
 });
 new ResizeObserver(draw).observe(area);show(true);choose(mode);
}
if(typeof document!=='undefined')try{start();}catch(e){document.documentElement.classList.add('missing');$('#fallback').open=true;$('#caption').textContent='El visor no está disponible en este dispositivo. Debajo tienes la comparación y la planta sin 3D.';}
