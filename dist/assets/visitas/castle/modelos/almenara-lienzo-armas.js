import * as T from '../../../vendor/three.module.js';

// Photographic comparison only. Normalized positions, no surveyed depth.
export function almenaraArmasFace(){
 const g=new T.Group();g.name='Tramo de Almenara visto desde Armas';g.userData={survey:false,physicalAccess:false};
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
   const k=(y*n+x)*4,u=x/n,v=y/n;const row=Math.floor(v*(kind==='upper'?42:17));
   const mortar=rnd(row,0,20)*.090,pt=fract(v*(kind==='upper'?42:17)+mortar+.04*Math.sin(u*19+v*1.6));
   const cell=Math.floor(u*17+row*.43),noise=rnd(x,y,3)-.5;
   const irregular=38*field(u*7,v*7,10)+23*field(u*29,v*22,14);
   const blocks=(rnd(cell,row,5)-.5)*(kind==='upper'?13:27);
   const i0=kind==='upper'?160:177,p=i0+irregular+blocks+noise*19+(pt<.11?13:0);
   bytes[k]=p+(kind==='upper'?17:6);bytes[k+1]=p-(kind==='upper'?7:9);bytes[k+2]=p-(kind==='upper'?31:25);bytes[k+3]=255;
  }
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=T.RepeatWrapping;t.needsUpdate=true;return t;
 }
 const warmTex=surface('upper'),clearTex=surface('lower');
 const warm=mat('#ccb69e',{map:warmTex,bumpMap:warmTex,bumpScale:.013}),clear=mat('#dfd0ba',{map:clearTex,bumpMap:clearTex,bumpScale:.018});
 const stone=mat('#ffffff',{vertexColors:true});
 const add=(name,g0,m)=>{const a=new T.Mesh(g0,m);a.name=name;g.add(a);return a;};
 const rock=[[-3.55,.29],[-2.9,.35],[-2.45,.52],[-1.85,.56],[-1.4,.74],[-.82,.81],[-.15,1.00],[.45,1.08],[1.00,1.25],[1.67,1.36],[2.23,1.50],[3.58,1.46]];
 const boundary=[[-3.55,.76],[-2.9,.77],[-2.45,.94],[-1.85,1.01],[-1.4,1.18],[-.82,1.25],[-.15,1.40],[.45,1.51],[1.00,1.60],[1.67,1.71],[2.23,1.79]];
 const cap=[[-3.55,2.90],[2.23,2.90]];
 function ribbon(name,a,b,m){
  const shape=new T.Shape();shape.moveTo(...a[0]);for(const p of a.slice(1))shape.lineTo(...p);for(const q of [...b].reverse())shape.lineTo(...q);shape.closePath();
  const geo=new T.ShapeGeometry(shape),p=geo.attributes.position,uv=geo.attributes.uv;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/2.38,p.getY(i)/3.18);
  return add(name,geo,m);
 }
 ribbon('Paño alto de fábrica',boundary,cap,warm);
 ribbon('Banda baja de fábrica, no roca',rock.slice(0,-1),boundary,clear);
 const tower=new T.Shape();tower.moveTo(2.23,2.16);tower.lineTo(3.58,2.16);tower.lineTo(3.58,3.10);tower.lineTo(2.23,3.10);tower.closePath();
 const hole=new T.Path();hole.moveTo(2.77,2.43);hole.lineTo(2.77,2.67);hole.lineTo(3.08,2.67);hole.lineTo(3.08,2.43);hole.closePath();tower.holes.push(hole);
 const gg=new T.ExtrudeGeometry(tower,{depth:.085,bevelEnabled:false});
 const tp=gg.attributes.position,uv=gg.attributes.uv;for(let i=0;i<tp.count;i++)uv.setXY(i,(tp.getX(i)-2.23)/2, tp.getY(i)/3.18);
 add('Remate con vano cuadrado; grosor esquemático',gg,warm).position.z=.10;
 ribbon('Faja clara del remate',[[2.23,1.50],[3.58,1.46]],[[2.23,2.16],[3.58,2.16]],clear).position.z=.10;
 // The small spots are only depth cues, not continuous openings.
 const mark=mat('#685141');
 for(let row=0;row<3;row++)for(let i=0;i<19;i++){
  const x=-3.37+i*.293+(rnd(i,row,4)-.5)*.11,y=2.19+row*.275+(rnd(i,row,9)-.5)*.115;
  if(rnd(i,row,7)<.23)continue;
  const a=add('Pequeña marca superficial',new T.PlaneGeometry(.035+rnd(i,row,8)*.055,.029+rnd(i,row,11)*.043),mark);
  a.position.set(x,y,.004);a.rotation.z=(rnd(i,row,13)-.5)*.64;
 }
 const points=[],colors=[],rUv=[];
 const xCount=(rock.length-1)*3,bands=14;
 function P(i,y){
  const ix=Math.min(rock.length-2,Math.floor(i/3)),t=i/3-ix,v=y/bands;
  const x=T.MathUtils.lerp(rock[ix][0],rock[ix+1][0],t),top=T.MathUtils.lerp(rock[ix][1],rock[ix+1][1],t);
  const w=Math.sin(v*Math.PI),beds=Math.sin((v+.028*Math.sin(x*3))*Math.PI*10);
  return [x,top*v+.09*field(x*2,v*7,45)*w,.86*(1-v)+((.03+.048*(.5+field(x*2,v*3,34)))*beds+.28*field(x*3,v*5,94))*w];
 }
 for(let i=0;i<xCount;i++)for(let j=0;j<bands;j++){
  const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);
  for(const [k,v] of [[0,[a,b,c]],[1,[a,c,d]]]){
   const shade=new T.Color('#b7ab93').multiplyScalar(.82+.21*field(i/5,j/2,44)+.09*rnd(i,j,k+90));
   for(const p of v){points.push(...p);colors.push(shade.r,shade.g,shade.b);rUv.push(p[0]/1.3,p[1]/1.65);}
  }
 }
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('uv',new T.Float32BufferAttribute(rUv,2));geo.computeVertexNormals();

 add('Roca de lectura, separada del muro',geo,stone);
 return g;
}
function start(){
 const area=document.querySelector('#scene'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true}),s=new T.Scene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 s.background=new T.Color('#506875');s.add(almenaraArmasFace(),new T.HemisphereLight('#f0e2d0','#726250',2.4));
 const sun=new T.DirectionalLight('#fff0d6',2.2);sun.position.set(-2.2,3.8,4);s.add(sun);
 area.append(renderer.domElement);
 let view='front',valid=true,wasOpen=false;
 const show=active=>{area.hidden=!active;nav.hidden=!active;reading.hidden=!active;};
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const a=area.clientWidth/area.clientHeight,end=view==='end',f=Math.max(end?1.26:1.75,(end?1.48:3.85)/a);
  const c=new T.OrthographicCamera(-f*a,f*a,f,-f,.02,55);
  c.position.set(end?4.1:0,end?2.45:1.57,end?6.0:7.8);c.lookAt(end?2.53:0,end?2.08:1.57,0);
  renderer.setSize(area.clientWidth,area.clientHeight,false);renderer.render(s,c);
  const text=end?'En el remate se separan la franja clara y el cuerpo alto. El vano cuadrado queda abierto al fondo; los huecos pequeños son marcas superficiales.':'La roca irregular de la base se distingue de la fábrica más clara y del paño alto de tono cálido. No se afirma una fecha para cada material.';
  reading.textContent=text;area.dataset.view=view;area.setAttribute('aria-label',text);
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 }
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{view=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;wasOpen=fallback.open;show(false);fallback.open=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);fallback.open=wasOpen;draw();});
 show(true);fallback.open=false;draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){document.querySelector('#fallback').open=true;}
