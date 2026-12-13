import * as T from '../../../vendor/three.module.js';

// Aranegui, SAGVNTVM 18, pp. 195–197. Un corte exento, no un acceso.
// El perfil fino y los acabados conservan el carácter interpretativo de la lámina anterior.
export const STUDY=Object.freeze({length:6,width:2.90,depth:4,wall:1.20,outletWidth:.30,outletHeight:.34,wallDatum:6.93});
export const display=Object.freeze({outletSill:3.84,corner:.68,axialInset:.13,sideInset:.45,wallCut:4.29});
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
 const group=new T.Group(),cutSide=new T.Group(),masonry=new T.Group(),upper=new T.Group(),grainTex=grain();
 group.add(cutSide,masonry,upper);upper.visible=false;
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
 const relativeDepth=y=>1-T.MathUtils.clamp(y/d.depth,0,1);
 const span=y=>half-display.sideInset*relativeDepth(y);
 const at=(x,z,y)=>[x+display.axialInset*relativeDepth(y)*(east-x)/d.length,y,z*span(y)/half];
 // La Fig. 2 muestra un fondo de cerca de siete décimas de la anchura
 // superior. Las cotas escritas prevalecen; los radios no se deducen
 // extrapolando el plano parcial ni se georreferencia este estudio.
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
 const liningMesh=surface('Revoco norte y oeste',lining,m.lining,group,(x,y,z)=>[(x-z)*.61,y*.61]);
 surface('Revoco retirado solo en el corte',south,m.lining,cutSide,(x,y,z)=>[(x+z)*.61,y*.61]);
 const lowerCut=surface('Línea de corte inferior',southRim,m.cut,group,(x,y,z)=>[(x+z)*.61,y*.61]);
 const upperCut=surface('Remate de corte del revoco',northRim,m.cut,group,(x,y,z)=>[x*.61,z*.61]);
 // Frente cortado del muro oriental de 1,20 m. Las cuatro piezas dejan una
 // luz real en la malla, no una textura, sin prolongarla al exterior.
 const height=display.wallCut,lower=span(0);
 function end(x,mat,name){
  const p=[];
  quad(p,[x,0,-lower],[x,0,lower],[x,sill,span(sill)],[x,sill,-span(sill)]);
  quad(p,[x,lintel,-span(lintel)],[x,lintel,span(lintel)],[x,height,half],[x,height,-half]);
  for(const z of [-1,1])quad(p,[x,sill,z*(span(sill))],[x,sill,z*b],[x,lintel,z*b],[x,lintel,z*(span(lintel))]);
  return surface(name,p,mat,group,(x,y,z)=>[z*.62,y*.62]);
 }
 end(east,m.lining,'Cara revestida del testero');
 end(far,m.wall,'Cara exterior (alcance recortado)');
 for (const [name,y,z,w,h] of [
  ['Solera',sill-.025,0,d.outletWidth,.05],['Dintel',lintel+.025,0,d.outletWidth,.05],
  ['Jamba norte',(sill+lintel)/2,a-.023,.046,d.outletHeight],
  ['Jamba sur',(sill+lintel)/2,b+.023,.046,d.outletHeight]
 ])box(name+' del rebosadero',d.wall,h,w,(east+far)/2,y,z,m.tunnel);
 box('Plano cortado sobre el muro oriental',d.wall,.05,d.width,(east+far)/2,height+.025,0,m.cut);
 for(const sign of [-1,1]){
  const p=[];
  for(const [lo,hi] of [[0,d.depth],[d.depth,height]])quad(p,[east,lo,sign*span(lo)],[far,lo,sign*span(lo)],[far,hi,sign*span(hi)],[east,hi,sign*span(hi)]);
  surface('Lateral acotado del testero',p,m.cut,group,(x,y,z)=>[x*.59,y*.59]);
 }
 // Hiladas próximas al canal (medidas de sillarejos en el artículo).
 // El dibujo no asigna una medida a cada piedra; se evita representar una fachada completa.
 for(let row=0;row<5;row++){
  const y=3.56+row*.203;
  if(y+.097>height)continue;
  for(const sign of [-1,1])for(let i=0;i<2;i++){
   const w=i===0?.35:.60,start=b+.015+(i===0?0:.36)+(row%2)*.10;
   if(start+w>1.36)continue;
   box('Sillarejo interpretado del entorno del canal',.012,.194,w,far+.007,y,sign*(start+w/2),row%2?m.wall:m.tunnel,masonry);
  }
 }
 // Sección pedagógica del alto muro B, no levantamiento de su fachada.
 const upperHeight=d.wallDatum-height-.05;
 box('Muro B hasta el datum publicado',d.wall,upperHeight,d.width,(east+far)/2,
  height+.05+upperHeight*.5,0,m.wall,upper);
 const variants=['#9d876f','#af997b','#8c7d67','#a18e78','#776d60'].map(c=>material(c));
 for(let row=0;row<8;row++){
  const y=height+.12+row*.302;
  const n=5+row%2,lane=d.width/n;
  let left=-half;
  for(let i=0;i<n;i++){
   const h=display.wallCut+.05+upperHeight-y;
   const right=i===n-1?half:-half+lane*(i+1)+.14*Math.sin(row*7+i*2.9);
   if(h>.025)box('Sillarejo esquemático del muro B',.023,Math.min(.248,h*1.7),right-left-.023,
    east-.011,y,(left+right)*.5,variants[(row*7+i*3)%variants.length],upper);
   left=right;
  }
 }
 group.userData={cutSide,masonry,upper,liningMesh,lowerCut,upperCut,outlet:[sill,lintel,a,b],basinDepth:d.depth,floorWidth:2*lower,access:false,roof:false,water:false};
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
  inside:{eye:[-2.45,1.25,.04],center:[2.9,2.62,-.04],label:'Desde el fondo se aprecia la altura del vaso y su revoco de cal y arena. La luz es didáctica; no se ha reconstruido una cubierta.'},
  outlet:{eye:[8.6,4.7,3.55],center:[3.74,4.01,0],label:'Rebosadero de 30 × 34 cm, junto al borde superior del vaso. Atraviesa 1,20 m de fábrica; no es un paso para personas.'},
  section:{eye:[-14,3.46,0],center:[2.92,3.46,0],label:'Sección del sondeo: el vaso mide 4 m de profundidad y se estrecha al fondo. La publicación sitúa la coronación del muro B a 6,93 m del fondo.'}
 };
 let mode='axon';
 function draw(){
  const {clientWidth:w,clientHeight:h}=area;if(!w||!h)return;
  renderer.setSize(w,h,false);const aspect=w/h,p=mode==='outlet'?Math.max(.92,1.19/aspect):mode==='section'?Math.max(3.85,1.95/aspect):Math.max(3.58,4.12/aspect);
  const c=mode==='inside'?new T.PerspectiveCamera(aspect<1?75:65,aspect,.04,40):new T.OrthographicCamera(-p*aspect,p*aspect,p,-p,.04,80);
  const v=views[mode];c.position.fromArray(v.eye);c.lookAt(...v.center);
  model.userData.cutSide.visible=mode==='inside';model.userData.masonry.visible=mode==='outlet';model.userData.upper.visible=mode==='section';model.userData.liningMesh.visible=model.userData.lowerCut.visible=model.userData.upperCut.visible=mode!=='section';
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
if(typeof document!=='undefined')try{start();}catch(e){document.documentElement.classList.add('missing');$('#fallback').open=true;$('#caption').textContent='El visor no está disponible. Debajo están la sección y el rebosadero.';}
