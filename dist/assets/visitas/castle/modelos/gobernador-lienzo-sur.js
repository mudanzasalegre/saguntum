import * as T from '../../../vendor/three.module.js';

// Educational fragment: it records relative form, not a survey or a route.
export function governorSouthCourtyard(){
 const g=new T.Group();g.name='Palacio del Gobernador visto desde el sur';g.userData={survey:false,physicalAccess:false};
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
  const t=new T.DataTexture(bytes,n,n,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t;
 }


 const skin=surface('lower');
 const wall=mat('#d2bca4',{map:skin,bumpMap:skin,bumpScale:.016});
 const crest=mat('#c5b79e'),rock=mat('#c5b9ab',{vertexColors:true,flatShading:false});
 const terrace=mat('#bdb5a8'),ground=mat('#9c937d',{vertexColors:true}),fragment=mat('#a99e87');
 function mesh(n,geo,m){const a=new T.Mesh(geo,m);a.name=n;g.add(a);return a;}
 function batch(n,quads,m){
  const pos=[],uv=[];
  for(const [a,b,c,d,top=false] of quads)for(const p of [a,b,c,a,c,d]){pos.push(...p);uv.push((p[0]+p[2])/.92,(top?p[2]:p[1])/1.67);}
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
  return mesh(n,geo,m);
 }
 const front=[
  [-4.06,.56,1.48,.06],[-3.29,.62,1.58,.15],[-2.92,.68,2.38,.25],[-2.56,.72,2.38,.31],
  [-2.05,.80,2.15,.42],[-1.42,.83,2.13,.53],[-.83,.87,2.23,.59],[-.35,.90,2.07,.59],
  [.25,.89,2.01,.57],[.94,.86,2.18,.53],[1.53,.81,2.20,.47],[2.12,.73,1.98,.40],
  [2.45,.62,1.82,.33],[2.94,.60,1.53,.25],[3.58,.54,1.48,.07],[4.07,.50,1.64,-.05]
 ];
 const frontWall=[],cap=[],back=[],feet=[];
 for(let i=1;i<front.length;i++){
  const [x0,l0,h0,z0]=front[i-1],[x1,l1,h1,z1]=front[i],d=.26;
  frontWall.push([[x0,l0,z0],[x1,l1,z1],[x1,h1,z1],[x0,h0,z0]]);
  cap.push([[x0,h0,z0],[x1,h1,z1],[x1,h1,z1-d],[x0,h0,z0-d],true]);
  back.push([[x1,l1,z1-d],[x0,l0,z0-d],[x0,h0,z0-d],[x1,h1,z1-d]]);
  feet.push([[x0,l0,z0],[x1,l1,z1],[x1,l1,z1-d],[x0,l0,z0-d],true]);
 }
 batch('Fábrica del lienzo sur y su contorno desigual',frontWall,wall);
 batch('Canto superior de anchura orientativa',cap,crest);batch('Remate interior visible desde arriba',back,wall);batch('Asiento del muro, sin calzar la roca',feet,crest);
 function rim(n,poly){
  const f=[],t=[];const width=.19;
  for(let i=1;i<poly.length;i++){
   const [x0,z0,h0]=poly[i-1],[x1,z1,h1]=poly[i];const len=Math.hypot(x1-x0,z1-z0),dx=width*(z1-z0)/len,dz=-width*(x1-x0)/len;
   f.push([[x0,1.41,z0],[x1,1.41,z1],[x1,h1,z1],[x0,h0,z0]],[[x0+dx,1.41,z0+dz],[x1+dx,1.41,z1+dz],[x1+dx,h1,z1+dz],[x0+dx,h0,z0+dz]]);
   t.push([[x0,h0,z0],[x1,h1,z1],[x1+dx,h1,z1+dz],[x0+dx,h0,z0+dz],true]);
  }
  batch(n,f,wall);batch('Borde superior',t,crest);
 }
 rim('Retornos visibles del recinto, sin cerrar estancias',[[-2.59,.01,2.40],[-2.52,-2.62,2.51],[-1.40,-4.00,2.60],[1.22,-4.18,2.54],[2.52,-3.74,2.49]]);
 const deck=[[-2.59,.01],[-2.52,-2.62],[-1.40,-4.00],[1.22,-4.18],[2.52,-3.74],[2.35,.17],[1.54,.21],[.25,.31],[-.83,.33],[-2.05,.17]];
 const shape=new T.Shape(deck.map(([x,z])=>new T.Vector2(x,z)));
 const saucer=new T.ShapeGeometry(shape),a=saucer.attributes.position;
 const colors=[];
 for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getY(i);a.setXYZ(i,x,1.46,z);
   const v=new T.Color('#b6a990').multiplyScalar(.79+.18*field(x*2,z*2,93)+.14*rnd(i,17,26));colors.push(v.r,v.g,v.b);}
 saucer.setAttribute('color',new T.Float32BufferAttribute(colors,3));saucer.computeVertexNormals();
 mesh('Suelo abierto, no reconstrucción de interiores',saucer,ground);
 batch('Banda clara a la derecha de la vista original',[[[1.32,1.87,.11],[2.28,1.87,.04],[2.25,1.87,-3.47],[1.26,1.87,-3.78],true],[[1.32,1.46,.11],[1.26,1.46,-3.78],[1.26,1.87,-3.78],[1.32,1.87,.11]]],terrace);
 const pos=[],col=[],N=45,B=14;
 function pt(i,j){
  const idx=Math.min(front.length-2,Math.floor(i/3)),a=front[idx],b=front[idx+1],f=i/3-idx,v=j/B,w=Math.sin(v*Math.PI);
  const x=T.MathUtils.lerp(a[0],b[0],f),top=T.MathUtils.lerp(a[1],b[1],f),z=T.MathUtils.lerp(a[3],b[3],f);
  return [x,top*v+.11*field(x*2,v*7,8)*w,z+.65*(1-v)+.20*field(x*3,v*8,9)*w];
 }
 for(let i=0;i<N;i++)for(let j=0;j<B;j++){
  const a=pt(i,j),b=pt(i+1,j),c=pt(i+1,j+1),d=pt(i,j+1),c0=new T.Color('#b6aea2').multiplyScalar(.78+.27*field(i/5,j/2,80)+.15*rnd(i,j,7));
  for(const p of [a,b,c,a,c,d]){pos.push(...p);col.push(c0.r,c0.g,c0.b);}
 }
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();mesh('Roca de la ladera, distinta de la fábrica',geo,rock);
 const rubble=new T.InstancedMesh(new T.IcosahedronGeometry(.058,0),fragment,36);rubble.name='Relieve aproximado del suelo abierto';
 const w=new T.Object3D();
 for(let i=0;i<36;i++){const k=.32+rnd(i,7,9)*1.24;w.scale.set(k,k*.45,k);w.position.set(-2.10+rnd(i,5,9)*3.1,1.48,-.35-rnd(i,6,9)*2.97);w.rotation.y=rnd(i,9,13)*6.29;w.updateMatrix();rubble.setMatrixAt(i,w.matrix);}
 g.add(rubble);return g;
}
function start(){
 const area=document.querySelector('#scene'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true}),s=new T.Scene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 s.background=new T.Color('#506875');s.add(governorSouthCourtyard(),new T.HemisphereLight('#f0e2d0','#726250',2.4));
 const sun=new T.DirectionalLight('#fff0d6',2.2);sun.position.set(-2.2,3.8,4);s.add(sun);
 area.append(renderer.domElement);
 let view='front',valid=true,wasOpen=false;
 const show=active=>{area.hidden=!active;nav.hidden=!active;reading.hidden=!active;};
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const a=area.clientWidth/area.clientHeight,upper=view==='end',f=Math.max(upper?3.12:2.32,(upper?4.6:4.14)/a);
  const c=new T.OrthographicCamera(-f*a,f*a,f,-f,.02,55);
  c.position.set(upper?3.4:1.55,upper?10.8:2.33,upper?7.2:9.9);c.lookAt(0,upper?1.13:1.64,upper?-1.40:-.35);
  renderer.setSize(area.clientWidth,area.clientHeight,false);renderer.render(s,c);
  const text=upper?'Desde arriba se ve que detrás del muro queda un recinto abierto. La franja clara está a la derecha del encuadre de referencia.':'El muro y la roca tienen perfiles distintos. Desde abajo no se ve el suelo del recinto.';
  reading.textContent=text;area.dataset.view=view;area.setAttribute('aria-label',text);
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 }
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{view=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;wasOpen=fallback.open;show(false);fallback.open=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);fallback.open=wasOpen;draw();});
 show(true);fallback.open=false;draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){document.querySelector('#fallback').open=true;}
