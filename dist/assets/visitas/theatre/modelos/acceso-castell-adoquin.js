import * as T from '../../../vendor/three.module.js';

// A reusable material specimen, not the registered road. This specimen uses
// metres for legible joints, but none of its lengths is a site measurement.
const W=4.15,L=7.65,fanEnd=2.78,stripEnd=3.80;
const PALETTES=[[0x8f9b9d,0x899597,0x9ca4a3,0x9c9b95,0x879497,0xa0a6a4],[0xa3adae,0x9daaad,0xaeb6b4,0xa2adae],[0xc1bcb0,0xb5b3a8,0xc3bfb3]];
const hash=(n,s)=>{const a=Math.sin(n*72.782+s*117.82)*43758.5453;return a-Math.floor(a);};
const projected=(x,z)=>[x-W/2,z-L/2];
function geometry(){
 const pos=[],col=[],uv=[];
 let seed=1;
 const c=new T.Color(),up=0.009;
 const pt=(o,s=0)=>{const [x,z]=projected(o[0],o[1]);return [x,o[2]+s,z];};
 function tri(a,b,d,t,r){
  for(const p of [a,b,d]){
   pos.push(...p);col.push(t.r*r,t.g*r,t.b*r);uv.push(p[0]*2.05,p[2]*2.05);
  }
 }
 function block(q,kind){
  const n=seed++,g=PALETTES[kind],h=up+(hash(n,3)-.45)*.006,roll=.90+hash(n,2)*.15;
  c.setHex(g[Math.floor(hash(n,5)*g.length)]);
  const base=q.map(o=>pt([o[0],o[1],0])),cap=q.map(o=>pt([o[0],o[1],h]));
  const mean=[q.reduce((t,p)=>t+p[0],0)/4,q.reduce((t,p)=>t+p[1],0)/4,h+.0018*hash(n,7)];
  const v=pt(mean);
  for(let i=0;i<4;i++){const j=(i+1)%4;tri(cap[i],v,cap[j],c,roll);tri(base[i],cap[i],cap[j],c,roll*.8);tri(base[i],cap[j],base[j],c,roll*.8);}
 }
 const center=fanEnd/2;
 function bow(x){
  const dx=(x-center)/center;
  return .49*(1-dx*dx)+.23*(x/fanEnd-.5);
 }
 const stepZ=.134,gap=.008,num=Math.ceil(L/stepZ)+4;
 for(let j=-4;j<num;j++){
  const z=j*stepZ,d=.142+(j%8===0?.025:0),offset=(j%2+2)%2*d*.5;
  for(let i=-1;i<=Math.ceil(fanEnd/d);i++){
   const a=Math.max(.012,i*d+offset+gap/2),b=Math.min(fanEnd-.012,(i+1)*d+offset-gap/2);
   if(b-a<.025)continue;
   const wave=(x,k)=>z+bow(x+.01*hash(k,3))+(hash(j+128,k)-.5)*.003;
   const za=wave(a,i+32),zb=wave(b,i+32),h=stepZ-gap;
   const clamp=t=>Math.max(.009,Math.min(L-.009,t));
   if(Math.min(za,zb)>L-.021||Math.max(za+h,zb+h)<.021)continue;
   block([[a,clamp(za+gap)],[b,clamp(zb+gap)],[b,clamp(zb+h)],[a,clamp(za+h)]],j%12===0?2:0);
  }
 }
 for(const [a,b,px,py,kind] of [[fanEnd+.006,fanEnd+.17,.164,.25,2],[fanEnd+.177,stripEnd-.005,.222,.134,1],[stripEnd+.004,W,.345,.33,2]]){
  for(let j=0;j<Math.ceil(L/py);j++){
   const za=.005+j*py,zb=Math.min(L-.006,(j+1)*py-.005); if(zb-za<.018)continue;
   const shift=kind===1&&j%2?px/2:0;
   for(let i=-1;i<=Math.ceil((b-a)/px);i++){
    const x0=Math.max(a,a+i*px+shift+.004),x1=Math.min(b,a+(i+1)*px+shift-.004);
    if(x1-x0<.022)continue;
    block([[x0,za],[x1,za],[x1,zb],[x0,zb]],kind);
   }
  }
 }
 const geo=new T.BufferGeometry();
 for(const [name,v,n] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new T.Float32BufferAttribute(v,n));
 geo.computeVertexNormals();geo.computeBoundingBox();
 return {geo,count:seed-1};
}
function grain(){
 const n=128,pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=y*n+x,b=Math.round(191+60*hash(i,8)-48*hash(i,14));
  pixels.set([b,b,b,255],i*4);
 }
 const t=new T.DataTexture(pixels,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;return t;
}
const names={oblicua:'Vista oblicua. Abanicos a la izquierda; banda recta y bordillo a la derecha.',cenital:'Vista desde arriba. Ambas formas de colocar la piedra se leen a la vez.',detalle:'Juntas en detalle. El color y desgaste de cada pieza son interpretativos.'};
function show(){
 const qs=new URLSearchParams(location.search);
 if(qs.get('vista')==='plana')return;
 const canvas=document.getElementById('adoquines'),fallback=document.getElementById('lamina'),nav=document.getElementById('vistas'),status=document.getElementById('estado');
 const context=canvas.getContext('webgl2',{antialias:true,alpha:false});
 if(!context)return;
 const R=new T.WebGLRenderer({canvas,context,antialias:true});R.setPixelRatio(Math.min(1.65,devicePixelRatio));R.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color('#293840');
 const ground=new T.Mesh(new T.BoxGeometry(W,.11,L),new T.MeshStandardMaterial({color:'#706b5e',roughness:1}));ground.position.y=-.054;scene.add(ground);
 const {geo,count}=geometry();const noise=grain();
 const stones=new T.Mesh(geo,new T.MeshStandardMaterial({map:noise,bumpMap:noise,bumpScale:.0019,roughness:.91,color:'#f9f8f2',vertexColors:true,side:T.DoubleSide}));
 scene.add(stones);scene.add(new T.HemisphereLight('#f4f2e5','#8d8874',2.24));
 const light=new T.DirectionalLight('#fff1db',2.15);light.position.set(-5,5,3);scene.add(light);
 let view=Object.hasOwn(names,qs.get('vista'))?qs.get('vista'):'oblicua';
 function render(){
  const w=Math.min(1280,Math.max(210,canvas.parentElement.clientWidth)),h=Math.max(300,Math.round(w*.52)),ratio=w/h;
  R.setSize(w,h,false); canvas.style.height=h+'px';
  let cam;
  if(view==='cenital'){const H=Math.max(L+.24,(W+.35)/ratio);cam=new T.OrthographicCamera(-H*ratio/2,H*ratio/2,H/2,-H/2,.01,35);cam.up.set(0,0,-1);cam.position.set(0,14,0);cam.lookAt(0,0,0);}
  else if(view==='detalle'){cam=new T.PerspectiveCamera(42,ratio,.01,35);cam.position.set(1.30,1.30,2.45);cam.lookAt(.45,0,1.08);}
  else{const H=Math.max(6.7,6.6/ratio);cam=new T.OrthographicCamera(-H*ratio/2,H*ratio/2,H/2,-H/2,.01,35);cam.position.set(4.0,6.9,8.85);cam.lookAt(0,0,0);}
  R.render(scene,cam);
  status.textContent=names[view];
  for(const button of nav.querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.view===view));
 }
 canvas.addEventListener('webglcontextlost',ev=>{ev.preventDefault();canvas.hidden=true;fallback.hidden=false;nav.hidden=true;status.textContent='Lámina de lectura. La vista 3D no está disponible.';},{once:true});
 nav.addEventListener('click',ev=>{const b=ev.target.closest('button[data-view]');if(b&&Object.hasOwn(names,b.dataset.view)){view=b.dataset.view;render();}});
 render();canvas.hidden=false;nav.hidden=false;fallback.hidden=true;
 window.addEventListener('resize',render);
 document.documentElement.dataset.studyReady=String(count);
}
try{show();}catch(e){console.warn('Estudio 3D no disponible.',e);}
