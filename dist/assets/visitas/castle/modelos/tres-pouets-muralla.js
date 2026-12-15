import * as T from '../../../vendor/three.module.js';

// R349: two visible faces only. No georeferenced placement, historical roof,
// reconstructed room, metric survey or route interpretation.
export const COURSES=Object.freeze({
 front:[[.43,.57,.53,.76,.53,.54,.79,.54,.54],[.46,.75,.66,.58,.54,1.02,.57,.68],[.49,.62,.51,.75,.56,.58,.73,.60,.40],[.71,.71,.58,.67,.40,.49,.59,.56],[.74,.64,.59,.63,.54,.39],[.57,.58,.74,.62,.36],[.66,.59,.55]],
 return:[[.49,.65,.56,.66,.56,.66,.58],[.72,.57,.74,.63,.57,.55],[.66,.64,.62,.69,.66],[.63,.66,.71,.69],[.64,.57,.71,.49],[.64,.57,.63],[.55,.61]]
});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 const scene=new T.Scene();scene.background=new T.Color('#25383b');
 const shadow=new T.DirectionalLight('#fff0d9',2.30);shadow.position.set(-5.4,10,5.6);
 shadow.castShadow=true;shadow.shadow.mapSize.set(1024,1024);
 Object.assign(shadow.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:25});shadow.shadow.normalBias=.026;
 scene.add(shadow,new T.HemisphereLight('#fff4e3','#78877a',2.07));
 const material=c=>new T.MeshStandardMaterial({color:c,roughness:.99});
 const stone=['#a39c90','#918d80','#b4a490','#9b8772','#96958b','#bab3a1','#9d8d80','#b09c85','#9c9587'].map(material);
 const sandy=material('#91856f'),base=material('#706856'),binding=material('#645d51');
 let seed=38359;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const speck=document.createElement('canvas');speck.width=speck.height=256;
 const ctx=speck.getContext('2d');ctx.fillStyle='#dddad2';ctx.fillRect(0,0,256,256);
 for(let i=0;i<9500;i++){const f=Math.round(87+162*rnd());ctx.fillStyle='rgba('+f+','+f+','+(f-3)+',.31)';ctx.fillRect(rnd()*256,rnd()*256,.5+rnd()*3.2,.35+rnd()*2.2);}
 const grit=new T.CanvasTexture(speck);grit.colorSpace=T.SRGBColorSpace;sandy.map=grit;
 const tex=grit.clone();tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2.1,2.1);
 for(const a of stone)a.map=tex;
 // The lower-middle zone reads ochre on both photo sets. Only selected
 // blocks are tinted; the interrupted transition does not imply a new course.
 const ochre=new T.Color('#ad805d'),chalk=new T.Color('#9c9787');
 const blends=stone.map(m=>[m.clone(),m.clone()]);
 for(let k=0;k<stone.length;k++){
  blends[k][0].color.lerp(ochre,.54+(k%4)*.078);
  blends[k][1].color.lerp(chalk,.41+(k%3)*.10);
 }
 const reading={
  front:{1:{2:1,5:1},2:{0:1,1:1,2:1,4:1,5:1},3:{0:1,2:1,3:1,6:2},4:{0:2,2:2,3:2,5:2},5:{0:2,1:2,3:2},6:{1:2}},
  return:{1:{1:1},2:{0:1,1:1,2:1},3:{0:1,2:2},4:{0:2,1:2,3:2},5:{0:2,2:2}}
 };
 const group=new T.Group();scene.add(group);
 const make=(g,m,x,y,z)=>{const a=new T.Mesh(g,m);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;group.add(a);return a;};
 const box=(m,x,y,z,w,h,d)=>make(new T.BoxGeometry(w,h,d),m,x,y,z);
 const soil=(x,z)=>-.09+x*.024-z*.048+.033*Math.sin(x*3.1+z*.91)+.025*Math.cos(z*4.2-x*.77);
 const slope=new T.PlaneGeometry(10.3,7.8,46,38);slope.rotateX(-Math.PI/2);
 const p=slope.attributes.position;
 const colors=[];
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i),y=soil(x,z);p.setY(i,y);
  const a=.83+.11*Math.sin(x*.65+z*1.72)+.11*rnd();colors.push(a,a*.99,a*.94);
 }
 slope.setAttribute('color',new T.Float32BufferAttribute(colors,3));sandy.vertexColors=true;slope.computeVertexNormals();
 box(base,0,-.52,0,10.3,.24,7.8);make(slope,sandy,0,0,0);
 const corner=-2.65,front=.64;
 function rock(x,y,z,w,h,d,a,k,tilt,finish=0){
  const u=rnd(),v=rnd(),q=new T.Shape();
  q.moveTo(-w*.5,-h*(.15+.18*u));q.lineTo(-w*(.30+.1*v),-h*.49);q.lineTo(w*.37,-h*(.39+.08*u));
  q.lineTo(w*.5,-h*(.24+.07*v));q.lineTo(w*(.43+.03*u),h*(.28+.07*v));q.lineTo(w*.23,h*.47);
  q.lineTo(-w*(.28+.13*u),h*.49);q.lineTo(-w*(.44+.05*v),h*.15);q.closePath();
  const bevel=Math.min(.024,w*.045,h*.065),g=new T.ExtrudeGeometry(q,{depth:Math.max(.05,d-2*bevel),bevelSize:bevel,bevelThickness:bevel,bevelEnabled:true,bevelSegments:1,steps:1});
  g.translate(0,0,-(d-2*bevel)*.5);
  const mat=k%stone.length,aMesh=make(g,finish?blends[mat][finish-1]:stone[mat],x,y,z);
  aMesh.rotation.set(.05*(rnd()-.5),a+.047*(rnd()-.5),tilt);
 }
 const h=[.36,.40,.32,.39,.33,.32,.29];
 // Local illustration: lengths and depths are illustrative units, not survey.
 for(const side of ['front','return']){
  let y=0;
  COURSES[side].forEach((list,j)=>{
   // Alternate which visible face carries the junction. The corner is
   // jointed, not two freestanding walls separated by a vertical slit.
   const step=h[j],long=j%2===0,frontStart=corner+(long?-.235:.205),returnStart=front+(long?-.18:.235);
   let u=0;
   list.forEach((nominal,i)=>{
    const m=u+nominal/2,w=nominal-.023,d=.41+rnd()*.16;
    const x=side==='front'?frontStart+m:corner;
    const z=side==='front'?front:returnStart-m;
    const lift=y+step/2+.065*Math.sin(m*1.24+j*.68)+.055*(rnd()-.5);
    rock(x,lift,z,w,step*(.78+rnd()*.17),d,side==='front'?0:Math.PI/2,36+j*7+i*19,.11*(rnd()-.5),reading[side][j]?.[i]??0);
    u+=nominal;
   });
   if(list.length>1){
    const span=list.reduce((a,b)=>a+b,0)-.16;
    box(binding,side==='front'?frontStart+span/2:corner+.055,y+step*.44,side==='front'?front-.16:returnStart-span/2,side==='front'?span:.15,step*.93,side==='front'?.17:span);
   }
   y+=step;
  });
 }
 for(let i=0;i<52;i++){
  const x=(rnd()-.48)*9.4,z=(rnd()-.52)*7.5,w=.055+rnd()*.16;
  rock(x,soil(x,z)+.022,z,w,.049+rnd()*.042,w*.77,rnd()*6.28,i,0);
 }
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80);
 const content={
  frente:{at:[.42,3.8,11],focus:[-.37,.82,.04],width:8.45,height:4.60,line:'El frente alterna piedra ocre junto a la base y bloques más grises arriba. Son tonos de referencia, no una identificación de la roca.'},
  esquina:{at:[-8.7,4.35,7.0],focus:[-1.54,.87,-.57],width:8.1,height:4.95,line:'En el giro de la esquina continúa parte del tono ocre. Se conserva el corte del tramo que se pierde en la ladera, sin reconstruir lo oculto.'}
 };
 let mode='frente',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const c=content[mode],ratio=w/h,range=Math.max(c.height,c.width/ratio);
  renderer.setSize(w,h,false);
  Object.assign(camera,{left:-range*ratio/2,right:range*ratio/2,top:range/2,bottom:-range/2});
  camera.position.set(...c.at);camera.lookAt(...c.focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  panel.dataset.mode=mode;panel.setAttribute('aria-label',c.line);note.textContent=c.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===mode));
 }
 panel.append(renderer.domElement);
 panel.dataset.blocks=String(COURSES.front.flat().length+COURSES.return.flat().length);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{mode=b.dataset.view;render();});
 new ResizeObserver(render).observe(panel);show(true);render();
}catch{show(false);}

