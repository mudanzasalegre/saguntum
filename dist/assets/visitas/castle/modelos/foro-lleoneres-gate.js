import * as T from '../../../vendor/three.module.js';

// Partial view of the iron grille photographed by Murbiter (2013).
// Local display proportions, not surveyed dimensions or a passable route.
export function buildLleoneresGate(){
 const g=new T.Group();g.name='Vista separada de la reja fotografiada';
 const sv=(x,y,z)=>new T.Vector3(x,y,z),R=.50,S=1.48;
 const stone=new T.MeshStandardMaterial({color:'#a09885',roughness:1});
 const rock=new T.MeshStandardMaterial({color:'#716555',roughness:1,flatShading:true});
 const shade=new T.MeshBasicMaterial({color:'#1e1a16'});
 const iron=new T.MeshStandardMaterial({color:'#5c4b38',metalness:.18,roughness:.89});
 function add(geom,material,name,x=0,y=0,z=0){
  const m=new T.Mesh(geom,material);m.name=name;m.position.set(x,y,z);g.add(m);return m;
 }
 const box=(n,x,y,z,w,h,d,m)=>add(new T.BoxGeometry(w,h,d),m,n,x,y,z);
 function slab(name,x0,x1,y0,y1,z){
  return box(name,(x0+x1)/2,(y0+y1)/2,z,x1-x0,y1-y0,.12,rock);
 }
 const top=x=>S+Math.sqrt(Math.max(0,R*R-x*x));
 const form=new T.Shape();
 form.moveTo(-1.51,-.08);form.lineTo(-R,-.08);form.lineTo(-R,S);
 for(let i=1;i<=38;i++){const a=i*Math.PI/38;form.lineTo(-R*Math.cos(a),S+R*Math.sin(a));}
 form.lineTo(R,-.08);form.lineTo(1.51,-.08);form.lineTo(1.51,2.38);form.lineTo(-1.51,2.38);form.closePath();
 const wall=add(new T.ExtrudeGeometry(form,{depth:.38,bevelEnabled:false,curveSegments:2}),stone,'Muro con hueco real en la vista local',0,0,-.38);
 const lower=box('Umbral de piedra visto desde fuera',0,.028,-.08,1.04,.105,.55,rock);
 box('Plano de sombra didáctico; no se modeló el fondo',0,1.01,-.63,1.06,2.10,.026,shade);
 slab('Jamba interior en sombra',.37,.54,.07,1.59,-.34);
 slab('Dintel interior visible tras el arco',-.49,.47,1.54,1.91,-.41);
 box('Piso del encuadre',0,-.108,-.14,3.02,.08,1.56,rock);
 const rnd=n=>{const f=Math.sin(882.71+n*57.17)*42297.23;return f-Math.floor(f);};
 // Self-generated render grain; no photo is projected on the wall.
 if(typeof document!=='undefined'){
  const tex=document.createElement('canvas'),n=256;
  tex.width=tex.height=n;
  const ctx=tex.getContext('2d'),im=ctx.createImageData(n,n);
  const smooth=u=>u*u*(3-2*u),lerp=(a,b,t)=>a+(b-a)*t;
  function grain(x,y,k){
   const u=x/k,v=y/k,i=u|0,j=v|0,p=n/k;
   const at=(a,b)=>rnd((a%p)*311+(b%p)*397+k*123);
   return lerp(lerp(at(i,j),at(i+1,j),smooth(u-i)),lerp(at(i,j+1),at(i+1,j+1),smooth(u-i)),smooth(v-j));
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const k=4*(y*n+x),v=(grain(x,y,64)-.5)*39+(grain(x,y,16)-.5)*23+(grain(x,y,4)-.5)*25+(rnd(481+x*13+y*199)-.5)*19;
   im.data[k]=224+v;im.data[k+1]=219+v;im.data[k+2]=208+v;im.data[k+3]=255;
  }
  ctx.putImageData(im,0,0);
  const t=new T.CanvasTexture(tex);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  stone.color.set('#b2a593');stone.map=t;stone.bumpMap=t;stone.bumpScale=.011;
 }
 // Rather than regular courses, bands of mixed small rubble interrupted by
 // coarse mortar around the mouth. The individual shapes are interpretive.
 const palette=['#88765c','#a68d6e','#aa9e86','#837c70','#bfb49d','#9c8b73','#8f7764','#a17e64'].map(color=>new T.MeshStandardMaterial({color,roughness:1}));
 for(let j=0;j<20;j++){
  const y=.025+j*.118;
  for(let i=0;i<17;i++){
   const k=i+29*j,x=-1.42+i*.172+(rnd(k+8)-.5)*.136;
   const Y=y+(rnd(k*71+40)-.5)*.086;
   const w=.083+rnd(k*7+19)*.132,h=.041+rnd(k*9)*.082;
   const margin=Y>1.63?.15:.033,yTop=top(x);
   if(x-w/2<-1.48||x+w/2>1.48||Y-h/2<-.071||Y+h/2>2.36||
      Math.abs(x)<.50+margin+w*.52&&Y-h/2<yTop+margin)continue;
   if(rnd(k*17+2)<(Y>1.87?.40:.12))continue;
   const shape=new T.Shape();
   const coords=[[-.48,-.10],[-.32,-.49],[.26,-.45],[.49,-.25],[.38,.34],[-.24,.47]];
   for(let z=0;z<coords.length;z++){
    const [u,v]=coords[z],X=u*w+(rnd(k+z*13)-.5)*.019,Y=v*h+(rnd(7*k+z*19)-.5)*.027;
    if(z===0)shape.moveTo(X,Y);else shape.lineTo(X,Y);
   }
   shape.closePath();
   const material=palette[Math.floor(rnd(k*23+3)*palette.length)];
   add(new T.ExtrudeGeometry(shape,{depth:.002+rnd(k+42)*.009,bevelEnabled:true,bevelSegments:1,bevelSize:.004,bevelThickness:.004}),material,'Piedra de la cara visible',x,Y,-.003);
  }
 }
 const bar=(n,a,b,size=.022,mat=iron)=>{
  const p=sv(...a),q=sv(...b),v=q.clone().sub(p);
  add(new T.BoxGeometry(size,v.length(),size),mat,n,...p.clone().lerp(q,.5).toArray())
   .quaternion.setFromUnitVectors(sv(0,1,0),v.normalize());
 };
 // Arched frame; five rods reach the top in the 2013 view. The sixth
 // is short above the crossbar. Do not complete it from symmetry.
 for(const x of [-R,R])bar('Montante de la reja',[x,.052,.044],[x,S,.044],.029);
 for(let i=0;i<32;i++){
  const [a,b]=[i,(i+1)].map(k=>k*Math.PI/32);
  bar('Marco curvo de la reja',[-R*Math.cos(a),S+R*Math.sin(a),.044],[-R*Math.cos(b),S+R*Math.sin(b),.044],.030);
 }
 bar('Travesaño único a media altura',[-R,.85,.046],[R,.85,.046],.035);
 bar('Travesaño inferior',[-R,.057,.044],[R,.057,.044],.026);
 for(const [i,x] of [-.35,-.21,-.062,.087,.234,.37].entries()){
  const lean=(i%2?.014:-.011),bend=.016*Math.cos(i*1.1);
  const a=[x+lean,.062,.047],b=[x,.86,.047],c=[x+bend,1.22,.047],d=[x+lean*.7,top(x+lean*.7)-.022,.047];
  bar('Barra inferior '+(i+1),a,b,.015);
  if(i===2)bar('Extremo corto conservado',[x,.85,.047],[x+.013,.91,.047],.015);
  else {bar('Barra alta '+(i+1),b,c,.015);bar('Barra alta '+(i+1),c,d,.015);}
 }
 for(const y of [.42,1.33])box('Herraje lateral visible',.521,y,.039,.049,.10,.040,iron);
 return {group:g,wall,lower};
}
