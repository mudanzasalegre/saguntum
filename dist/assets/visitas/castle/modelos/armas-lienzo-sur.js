import * as T from '../../../vendor/three.module.js';

// Interpretive fragment from the 2019 photograph, not survey coordinates.
export function armasSouthFront(){
 const g=new T.Group();g.name='Frente sur de la plaza de Armas';g.userData={survey:false,physicalAccess:false};
 const fract=x=>x-Math.floor(x),rnd=(x,y,k)=>fract(Math.sin(x*127.1+y*311.7+k*89.1)*43758.5453);
 function field(u,v,k){
  const x=Math.floor(u),y=Math.floor(v),sx=u-x,sy=v-y;
  const a=sx*sx*(3-2*sx),b=sy*sy*(3-2*sy);
  const x0=T.MathUtils.lerp(rnd(x,y,k),rnd(x+1,y,k),a),x1=T.MathUtils.lerp(rnd(x,y+1,k),rnd(x+1,y+1,k),a);
  return T.MathUtils.lerp(x0,x1,b)-.5;
 }
 const mat=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.98,side:T.DoubleSide,...p});
 function surface(kind){
  const n=256,bytes=new Uint8Array(n*n*4);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=(y*n+x)*4,u=x/n,v=y/n;const courses=kind==='upper'?75:42;const row=Math.floor(v*courses);
   const mortar=rnd(row,0,20)*.090,pt=fract(v*courses+mortar+.19*field(u*8,v*43,48));
   const cell=Math.floor(u*43+row*.43+.61*field(u*11,v*39,24)),noise=rnd(x,y,3)-.5;
   const irregular=38*field(u*7,v*7,10)+23*field(u*29,v*22,14);
   const blocks=(rnd(cell,row,5)-.5)*(kind==='upper'?13:27);
   const i0=kind==='upper'?160:177,p=i0+irregular+blocks+noise*19+(kind==='rock'?0:pt<.13?9:0);
   bytes[k]=p+(kind==='upper'?17:6);bytes[k+1]=p-(kind==='upper'?7:9);bytes[k+2]=p-(kind==='upper'?31:25);bytes[k+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t;
 }

 const skin=surface('lower');
 const wallMat=mat('#d1bea5',{map:skin,bumpMap:skin,bumpScale:.013});
 const footingMat=mat('#eddfcb',{map:skin,bumpMap:skin,bumpScale:.018});
 const rockMat=mat('#ffffff',{vertexColors:true,map:surface('rock'),bumpScale:.01});
 const add=(name,geometry,material)=>{const m=new T.Mesh(geometry,material);m.name=name;g.add(m);return m;};
 // x, rock crest, top of light transition, masonry crown, relative depth.
 const sections=[
  [-4,.70,1.43,3.54,-.22],[-3.61,.78,1.57,3.48,-.17],[-3.22,.84,1.60,3.40,-.12],
  [-2.93,.84,1.49,2.88,-.08],[-2.54,.69,1.30,2.30,-.03],[-2.08,.64,1.15,1.95,0],
  [-1.60,.69,1.13,1.94,.04],[-.98,.70,1.16,1.97,.09],[-.32,.81,1.30,2.02,.16],
  [.38,.92,1.44,2.09,.20],[.98,1.02,1.38,2.15,.22],[1.40,1.03,1.48,2.36,.27],
  [1.50,1.02,1.48,2.69,.28],[1.66,1.01,1.43,2.67,.24],[1.75,1.02,1.43,2.30,.16],
  [2.26,1.15,1.58,2.45,.07],[2.86,1.30,1.71,2.52,-.02],[3.42,1.48,1.88,2.60,-.11],
  [3.91,1.65,1.97,2.63,-.17]
 ];
 function strip(label,lo,hi,material){
  const pos=[],uv=[];
  const point=(row,y)=>[row[0],row[y],row[4]+(y===1?.06:0)];
  for(let i=0;i<sections.length-1;i++){
   const a=point(sections[i],lo),b=point(sections[i+1],lo),c=point(sections[i+1],hi),d=point(sections[i],hi);
   for(const p of [a,b,c,a,c,d]){pos.push(...p);uv.push((p[0]+4)/2.7,p[1]/3.4);}
  }
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  add(label,geo,material);
 }
 strip('Fábrica del lienzo con la coronación desigual',2,3,wallMat);
 strip('Banda clara de transición irregular',1,2,footingMat);
 const pos=[],cols=[],tex=[],bands=13;
 function point(x,y){
  const i=Math.min(sections.length-2,Math.floor(x/3)),a=sections[i],b=sections[i+1],t=x/3-i,v=y/bands,w=Math.sin(v*Math.PI);
  const px=T.MathUtils.lerp(a[0],b[0],t),top=T.MathUtils.lerp(a[1],b[1],t),pz=T.MathUtils.lerp(a[4],b[4],t);
  return [px,v*top+.09*field(px*2,v*9,2)*w,pz+.06+(1-v)*.87+w*(.043*Math.sin(v*24+px*1.6)+.136*field(px*3,v*7,4))];
 }
 for(let x=0;x<(sections.length-1)*3;x++)for(let y=0;y<bands;y++){
  const a=point(x,y),b=point(x+1,y),c=point(x+1,y+1),d=point(x,y+1);
  const tone=new T.Color('#b0aca0').multiplyScalar(.86+.25*field(x/5,y/2,36)+.11*rnd(x,y,38));
  for(const p of [a,b,c,a,c,d]){pos.push(...p);cols.push(tone.r,tone.g,tone.b);tex.push(p[0]/2.3,p[1]/1.8);}
 }
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('color',new T.Float32BufferAttribute(cols,3)).setAttribute('uv',new T.Float32BufferAttribute(tex,2));geo.computeVertexNormals();
 add('Afloramiento de la ladera, no muro construido',geo,rockMat);
 return g;
}
function start(){
 const area=document.querySelector('#scene'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true}),s=new T.Scene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 s.background=new T.Color('#506875');s.add(armasSouthFront(),new T.HemisphereLight('#f0e2d0','#726250',2.4));
 const sun=new T.DirectionalLight('#fff0d6',2.2);sun.position.set(-2.2,3.8,4);s.add(sun);
 area.append(renderer.domElement);
 let view='front',valid=true,wasOpen=false;
 const show=active=>{area.hidden=!active;nav.hidden=!active;reading.hidden=!active;};
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const a=area.clientWidth/area.clientHeight,end=view==='end',f=Math.max(end?1.68:1.94,(end?2.54:4.20)/a);
  const c=new T.OrthographicCamera(-f*a,f*a,f,-f,.02,55);
  c.position.set(end?-3.8:0,end?1.95:1.95,end?5.3:8.0);c.lookAt(end?-.6:0,end?1.22:1.72,0);
  renderer.setSize(area.clientWidth,area.clientHeight,false);renderer.render(s,c);
  const text=end?'En la base, la roca aflora bajo una franja clara de espesor desigual. El contacto se distingue sin decidir la edad de las fábricas.':'El paño central tiene la coronación más baja que los extremos. La coronación irregular no se completa con almenas.';
  reading.textContent=text;area.dataset.view=view;area.setAttribute('aria-label',text);
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 }
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{view=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;wasOpen=fallback.open;show(false);fallback.open=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);fallback.open=wasOpen;draw();});
 show(true);fallback.open=false;draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){document.querySelector('#fallback').open=true;}
