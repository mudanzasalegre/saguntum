import * as T from '../../../vendor/three.module.js';

// An interpretive sample, not the terrain scene or a measured wall. The close
// photo supports exposed blue threads; their exact lengths and the cut are illustrative.
const rand=n=>{const x=Math.sin(n*39.471+9.121)*43758.5453;return x-Math.floor(x);};
const mat=(color,rest={})=>new T.MeshStandardMaterial({color,roughness:.96,...rest});
const cast=(g,m)=>{const a=new T.Mesh(g,m);return a;};
const stoneTones=['#b6a387','#a48d72','#bdb3a3','#998675','#c4b397','#8a7563','#ad9b86'];
const threadTones=['#4b91bd','#2c688f','#347da9'];
function grain(){
 const n=256,bytes=new Uint8Array(n*n*4),smooth=t=>t*t*(3-2*t);
 function tile(x,y,m,seed){
  const u=x*m/n,v=y*m/n,i=Math.floor(u),j=Math.floor(v),a=smooth(u-i),b=smooth(v-j);
  const r=(i,j)=>rand(i%m*149+j%m*271+seed);
  return (r(i,j)*(1-a)+r(i+1,j)*a)*(1-b)+(r(i,j+1)*(1-a)+r(i+1,j+1)*a)*b;
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const h=tile(x,y,5,111),m=tile(x,y,17,6),fine=tile(x,y,61,24),vein=tile(x,y+n+5*Math.sin(x/n*6.28),19,85);
  const v=Math.max(102,Math.min(255,221+27*(h-.52)+42*(m-.46)+17*(fine-.52)-26*Math.max(0,1-Math.abs(vein-.50)*28)*(1-h)+18*(rand(y*n+x)-.5)));
  const c=4*(y*n+x);bytes[c]=v;bytes[c+1]=v-5*(1-h);bytes[c+2]=v-8*(1-h);bytes[c+3]=255;
 }
 const tex=new T.DataTexture(bytes,n,n,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
const grainMap=grain();
const stones=stoneTones.map(c=>mat(c,{vertexColors:true,map:grainMap,bumpMap:grainMap,bumpScale:.043}));
const threads=threadTones.map(c=>mat(c));
function stone(id,x,y,z,w,h,d){
 const g=new T.IcosahedronGeometry(1,5),p=g.getAttribute('position'),colour=[];
 for(let i=0;i<p.count;i++){
  const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=Math.abs(a*129.1+b*211.21+c*311.67)+id*191.3;
  const broad=1+Math.sin(k*1.7)*.014+Math.sin(a*7+b*11)*.063+Math.cos(b*8-c*9)*.053;
  const shape=v=>Math.sign(v)*Math.pow(Math.abs(v),.63);
  p.setXYZ(i,shape(a)*w*.5*broad,shape(b)*h*.5*broad,shape(c)*d*.5*broad);
  const c0=.75+.21*rand(k)+.09*(b+.7)+.035*Math.sin((a+b)*19);
  colour.push(c0,c0,c0);
 }
 g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.computeVertexNormals();
 const normal=g.getAttribute('normal'),pooled=new Map(),tmp=new T.Vector3(),v=new T.Vector3();
 const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(x=>Math.round(x*1e4)).join(':');
 for(let i=0;i<p.count;i++){
  const k=key(i),sum=pooled.get(k)||new T.Vector3();sum.add(tmp.fromBufferAttribute(normal,i));pooled.set(k,sum);
 }
 for(let i=0;i<p.count;i++){
  tmp.copy(pooled.get(key(i))).normalize();v.fromBufferAttribute(normal,i).lerp(tmp,.92).normalize();
  normal.setXYZ(i,v.x,v.y,v.z);
 }
 const m=cast(g,stones[id%stones.length]);m.position.set(x,y,z);
 m.rotation.set((rand(id+57)-.5)*.24,(rand(id+4)-.5)*.34,(rand(id+19)-.5)*.18);
 return m;
}
function wire(n,positions,r=.008){
 const line=positions.map(p=>new T.Vector3(...p));
 return cast(new T.TubeGeometry(new T.CatmullRomCurve3(line),10,r,4,false),threads[n%threads.length]);
}
function build(){
 const front=new T.Group(),slice=new T.Group();
 front.name='Encuentro visible sin emplazamiento';slice.name='Sección explicativa, no medida';
 for(const [id,x,y,z,w,h,d] of [
  [1,-1.34,.38,-.04,1.08,.67,.64],[2,-.37,.38,.01,.95,.66,.76],[3,.57,.37,-.08,1.02,.65,.68],[4,1.48,.42,-.08,.86,.75,.66],
  [5,-1.24,1.05,.05,1.14,.72,.69],[6,-.08,1.06,0,1.2,.83,.76],[7,1.22,1.05,.02,1.31,.69,.83],
  [8,-1.46,1.68,-.08,.91,.72,.69],[9,-.51,1.73,.02,1.05,.79,.78],[10,.39,1.71,-.05,.88,.66,.78],[11,1.44,1.76,-.10,.99,.73,.60],
  [12,-.72,.66,.11,.41,.27,.54],[13,.84,.71,.12,.43,.29,.45],[14,1.41,1.40,.13,.38,.21,.38]
 ])front.add(stone(id,x,y,z,w,h,d));
 const backing=cast(new T.BoxGeometry(3.43,1.72,.33),mat('#6a5a4b'));
 backing.position.set(-.05,1,-.28);front.add(backing);
 const pieces=[[-1.28,-.85],[-.74,-.31],[.46,.75],[1.14,1.43]];
 for(let i=0;i<pieces.length;i++){
  const [a,b]=pieces[i];
  for(let j=0;j<3;j++){
   const h=i*8+j,k=rand(h+51),y=1.36+rand(h+37)*.135,z=.34+.031*k;
   front.add(wire(h,[[a,y-.025,z-.05],[(a+b)/2,y+.04*k,z+.03],[b,y+.026*Math.sin(h),z-.025]],.007+.003*k));
   if(j===0||j===2)front.add(wire(h+1,[[a+.10,y+.05,z-.008],[a+.08,y+.01,z+.055],[a+.14,y-.08,z+.023]],.009));
  }
 }
 // The extent and spacing of this lifted fragment are intentionally diagrammatic.
 for(let i=0;i<8;i++){
  const x=-1.38+(i%4)*.93,z=i<4?.36:-.37;
  slice.add(stone(i+25,x,.42,z,.99,.69,.76));
 }
 const slab=cast(new T.BoxGeometry(3.54,.48,1.52),mat('#bfb199'));
 slab.position.set(0,1.50,0);slice.add(slab);
 for(let i=0;i<11;i++){
  const x=-.93+i*.185;
  slice.add(wire(i,[[x,.96,-.48],[x+.026,.98,.12],[x,.97,.56]],.011));
 }
 for(let i=0;i<8;i++){
  const z=-.45+i*.143;
  slice.add(wire(i,[[-.94,.974,z],[0,.958,z+.023],[.94,.981,z]],.011));
 }
 return {front,slice};
}
const descriptions={
 front:'De frente: sólo asoman unas hebras entre la piedra. La forma de las piezas y la escala son ilustrativas.',
 cut:'Corte de lectura: arriba, la obra moderna; abajo, la base de piedra. Se abre un espacio para ver un trozo de malla. La separación y las dimensiones no se han medido.'
};
const viewport=document.querySelector('#viewport'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
function mount(){
 const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(1.7,window.devicePixelRatio||1));renderer.setClearColor(0x1a3033);
 renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,40);
 const {front,slice}=build();scene.add(front,slice);
 scene.add(new T.HemisphereLight('#fff1da','#81899b',2.03));
 const top=new T.DirectionalLight('#fff0d9',2.3);top.position.set(-3,6,6);scene.add(top);
 const bounce=new T.DirectionalLight('#c3ddef',.75);bounce.position.set(4,4,-3);scene.add(bounce);
 let frame='front';
 const paint=()=>{const {width,height}=viewport.getBoundingClientRect();if(!(width&&height))return;
  renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera);
 };
 function setFrame(value){
  if(!(value in descriptions))return;
  frame=value;front.visible=value==='front';slice.visible=value==='cut';
  if(value==='front'){camera.position.set(-.78,1.65,5.25);camera.lookAt(-.07,1.03,0);}
  else{camera.position.set(3.70,2.86,4.22);camera.lookAt(0,.92,0);}
  nav.querySelectorAll('button[data-view]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.view===value)));
  reading.textContent=descriptions[value];paint();
 }
 renderer.domElement.setAttribute('aria-hidden','true');
 viewport.append(renderer.domElement);
 setFrame(frame);fallback.hidden=true;nav.hidden=false;
 const observer=new ResizeObserver(paint);observer.observe(viewport);
 nav.addEventListener('click',e=>{const b=e.target.closest('button[data-view]');if(b)setFrame(b.dataset.view);});
 renderer.domElement.addEventListener('webglcontextlost',e=>{
  e.preventDefault();observer.disconnect();renderer.domElement.remove();fallback.hidden=false;nav.hidden=true;
  reading.textContent=descriptions.front;
 },{once:true});
}
if(new URLSearchParams(location.search).get('renderer')!=='imagen'){
 try{mount();}catch{viewport.querySelector('canvas')?.remove();fallback.hidden=false;nav.hidden=true;}
}
