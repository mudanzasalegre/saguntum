import * as T from '../../../vendor/three.module.js';

// Aranegui, SAGVNTVM 18, pp. 195–197. Un corte exento, no un acceso.
// El perfil fino y los acabados conservan el carácter interpretativo de la lámina anterior.
export const STUDY=Object.freeze({length:6,width:2.90,depth:4,wall:1.20,outletWidth:.30,outletHeight:.34});
export const display=Object.freeze({outletSill:3.03,corner:.68,inset:.13});
function grain(){
 const n=128,pixels=new Uint8Array(n*n*4);
 const salt=(x,y,k)=>{const a=Math.sin(x*147.03+y*179.13+k*63.21)*43758.546;return a-Math.floor(a);};
 const field=(i,j,c,seed)=>{
  const x=i*c/n,y=j*c/n,a=Math.floor(x),b=Math.floor(y),t=x-a,u=y-b;
  const s=v=>v*v*(3-2*v),v=(a,b)=>salt(a%c,b%c,seed);
  return T.MathUtils.lerp(T.MathUtils.lerp(v(a,b),v(a+1,b),s(t)),T.MathUtils.lerp(v(a,b+1),v(a+1,b+1),s(t)),s(u));
 };
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=4*(y*n+x),v=Math.min(250,Math.floor(203+26*field(x,y,5,77)+15*field(x,y,23,21)+9*(salt(x,y,19)-.5)));
  pixels.set([v,v,v,255],i);
 }
 const t=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
 return t;
}
export function buildForumNorthCistern(){
 const d=STUDY, half=d.width/2, west=-d.length/2, east=d.length/2, t=display.corner;
 const group=new T.Group(),cutSide=new T.Group(),masonry=new T.Group(),grainTex=grain();
 group.add(cutSide,masonry);
 const material=(color,map=grainTex)=>new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:map?.014:0,roughness:.97,side:T.DoubleSide});
 const m={lining:material('#aa9375'),floor:material('#8b775b'),wall:material('#8c7d68'),cut:material('#95836e'),tunnel:material('#ae9b7e')};
 const surface=(name,pos,mat,parent,uvw)=>
 {
  const gm=new T.BufferGeometry(),uv=[];
  gm.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  gm.computeVertexNormals();
  for(let i=0;i<pos.length;i+=3)uv.push(...uvw(pos[i],pos[i+1],pos[i+2]));
  gm.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const o=new T.Mesh(gm,mat);o.name=name;parent.add(o);return o;
 };
 const quad=(p,a,b,c,d)=>p.push(...a,...b,...c,...a,...c,...d);
 const box=(name,w,h,z,x,y,c,m,parent=group)=>{
  const o=new T.Mesh(new T.BoxGeometry(w,h,z),m);o.name=name;o.position.set(x,y,c);parent.add(o);return o;
 };
 const at=(x,z,y)=>[x+display.inset*(1-y/d.depth)*(east-x)/d.length,y,z*(1-display.inset*(1-y/d.depth)/half)];
 // El este es recto en el croquis previo; los radios y la convergencia
 // usados para leer el vaso son una aproximación y no cotas de replanteo.
 const edge=[[east,half]];
 for(let i=0;i<=16;i++){const a=Math.PI/2+i*Math.PI/32;edge.push([west+t+t*Math.cos(a),half-t+t*Math.sin(a)]);}
 for(let i=0;i<=16;i++){const a=Math.PI+i*Math.PI/32;edge.push([west+t+t*Math.cos(a),-half+t+t*Math.sin(a)]);}
 edge.push([east,-half]);
 const [a,b]=[-d.outletWidth/2,d.outletWidth/2],sill=display.outletSill,lintel=sill+d.outletHeight,far=east+d.wall;
 const floor=[],lining=[],south=[],northRim=[],southRim=[];
 for(let j=0;j<edge.length;j++){
  const p=edge[j],q=edge[(j+1)%edge.length];
  const [p0,q0]=[at(...p,0),at(...q,0)];
  floor.push(0,0,0,...q0,...p0);
  if(j===edge.length-1)continue; // El rebosadero perfora este frente.
  const [p1,q1]=[at(...p,d.depth),at(...q,d.depth)];
  const toward=(p[1]+q[1])/2>0;
  if(toward){
   quad(south,p0,q0,q1,p1);
   quad(southRim,p0,q0,at(...q,.15),at(...p,.15));
  } else {
   quad(lining,p0,q0,q1,p1);
   quad(northRim,p1,q1,[q1[0],q1[1]+.045,q1[2]-.10],[p1[0],p1[1]+.045,p1[2]-.10]);
  }
 }
 surface('Fondo interpretado',floor,m.floor,group,(x,y,z)=>[x*.63,z*.63]);
 surface('Revoco norte y oeste',lining,m.lining,group,(x,y,z)=>[(x-z)*.61,y*.61]);
 surface('Revoco retirado solo en el corte',south,m.lining,cutSide,(x,y,z)=>[(x+z)*.61,y*.61]);
 surface('Línea de corte inferior',southRim,m.cut,group,(x,y,z)=>[(x+z)*.61,y*.61]);
 surface('Remate de corte del revoco',northRim,m.cut,group,(x,y,z)=>[x*.61,z*.61]);
 // Frente cortado del muro oriental de 1,20 m. Las cuatro piezas dejan una
 // luz real en la malla, no una textura, sin prolongarla al exterior.
 const height=d.depth,lower=half-display.inset;
 function end(x,mat,name){
  const p=[];
  quad(p,[x,0,-lower],[x,0,lower],[x,sill,half-display.inset*(1-sill/height)],[x,sill,-half+display.inset*(1-sill/height)]);
  quad(p,[x,lintel,-half+display.inset*(1-lintel/height)],[x,lintel,half-display.inset*(1-lintel/height)],[x,height,half],[x,height,-half]);
  for(const z of [-1,1])quad(p,[x,sill,z*(half-display.inset*(1-sill/height))],[x,sill,z*b],[x,lintel,z*b],[x,lintel,z*(half-display.inset*(1-lintel/height))]);
  return surface(name,p,mat,group,(x,y,z)=>[z*.62,y*.62]);
 }
 end(east,m.lining,'Cara revestida del testero');
 end(far,m.wall,'Cara exterior (alcance recortado)');
 for (const [name,y,z,w,h] of [
  ['Solera',sill-.025,0,d.outletWidth,.05],['Dintel',lintel+.025,0,d.outletWidth,.05],
  ['Jamba norte',(sill+lintel)/2,a-.023,.046,d.outletHeight],
  ['Jamba sur',(sill+lintel)/2,b+.023,.046,d.outletHeight]
 ])box(name+' del rebosadero',d.wall,h,w,(east+far)/2,y,z,m.tunnel);
 box('Plano cortado sobre el muro oriental',d.wall,.05,d.width,(east+far)/2,d.depth+.025,0,m.cut);
 for(const sign of [-1,1]){
  const p=[];
  quad(p,[east,0,sign*lower],[far,0,sign*lower],[far,height,sign*half],[east,height,sign*half]);
  surface('Lateral acotado del testero',p,m.cut,group,(x,y,z)=>[x*.59,y*.59]);
 }
 // Hiladas próximas al canal (medidas de sillarejos en el artículo).
 // El dibujo no asigna una medida a cada piedra; se evita representar una fachada completa.
 for(let row=0;row<5;row++){
  const y=2.69+row*.203;
  for(const sign of [-1,1])for(let i=0;i<2;i++){
   const w=i===0?.35:.60,start=b+.015+(i===0?0:.36)+(row%2)*.10;
   if(start+w>1.36)continue;
   box('Sillarejo interpretado del entorno del canal',.012,.194,w,far+.007,y,sign*(start+w/2),row%2?m.wall:m.tunnel,masonry);
  }
 }
 group.userData={cutSide,masonry,outlet:[sill,lintel,a,b],access:false,roof:false,water:false};
 return group;
}
const $=q=>document.querySelector(q);
function start(){
 const area=$('#scene'),renderer=new T.WebGLRenderer({antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8));area.append(renderer.domElement);
 const scene=new T.Scene();scene.background=new T.Color('#253737');
 const model=buildForumNorthCistern();scene.add(model);
 const fill=new T.HemisphereLight('#fff0d6','#695748',2.4);scene.add(fill);
 const key=new T.DirectionalLight('#fff4e5',1.8);key.position.set(1,8,5);scene.add(key);
 const local=new T.PointLight('#ffe3b0',3.3,9,1.4);local.position.set(-1.4,1.7,-.2);scene.add(local);
 const views={
  axon:{eye:[8.8,8.5,12],center:[.48,1.95,0],label:'Corte oblicuo: se retira parte del paramento en primer plano; el rebosadero atraviesa el muro de la derecha.'},
  inside:{eye:[-2.45,1.25,.04],center:[2.9,2.50,-.04],label:'Desde el fondo se aprecia la altura del vaso y su revoco de cal y arena. La luz es didáctica; no se ha reconstruido una cubierta.'},
  outlet:{eye:[8.6,4.7,3.55],center:[3.66,3.20,0],label:'Detalle del rebosadero de 30 × 34 cm. Atraviesa 1,20 m de fábrica; no era un paso para personas.'}
 };
 let mode='axon';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  renderer.setSize(w,h,false);const aspect=w/h,p=mode==='outlet'?Math.max(.92,1.19/aspect):Math.max(3.47,4.12/aspect);
  const c=mode==='inside'?new T.PerspectiveCamera(aspect<1?75:65,aspect,.04,40):new T.OrthographicCamera(-p*aspect,p*aspect,p,-p,.04,80);
  const v=views[mode];c.position.fromArray(v.eye);c.lookAt(...v.center);
  model.userData.cutSide.visible=mode==='inside';model.userData.masonry.visible=mode==='outlet';
  local.visible=mode==='inside';fill.intensity=mode==='inside'?1.35:2.4;
  renderer.render(scene,c);area.setAttribute('aria-label',v.label);
 }
 const buttons=[...document.querySelectorAll('[data-view]')];
 for(const button of buttons){
  button.disabled=false;button.addEventListener('click',()=>{
   mode=button.dataset.view;for(const b of buttons)b.setAttribute('aria-pressed',String(b===button));$('#caption').textContent=views[mode].label;draw();
  });
 }
 new ResizeObserver(draw).observe(area);draw();
}
if(typeof document!=='undefined')try{start();}catch(e){document.documentElement.classList.add('missing');$('#fallback').open=true;$('#caption').textContent='El visor no está disponible. Debajo están la planta y el corte.';}
