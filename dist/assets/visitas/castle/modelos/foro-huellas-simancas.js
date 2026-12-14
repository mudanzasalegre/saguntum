import * as T from '../../../vendor/three.module.js';
export const MARKS=Object.freeze({"D":{"x":0,"z":0,"outer":4.9,"inner":4.13},"O":{"x":24.7,"z":-11.34,"width":4.65,"depth":3.7},"canal":[[22.5,-19.8],[24.05,-19.83],[25.23,-19.52],[25.48,-18.68],[25.48,-14.5]],"scaleM":5});
const panel=document.querySelector('#visor'),nav=document.querySelector('#views'),note=document.querySelector('#reading'),fallback=document.querySelector('#fallback');
const show=ok=>{panel.hidden=!ok;nav.hidden=!ok;note.hidden=!ok;fallback.hidden=ok;};
try {
 const renderer=new T.WebGLRenderer({antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
 const scene=new T.Scene();scene.background=new T.Color('#253d41');
 const mat=c=>new T.MeshBasicMaterial({color:c});
 const board=mat('#33484a'),rim=mat('#64817c'),ochre=mat('#ecc389'),cyan=mat('#acd9d1'),scale=mat('#e6d9ba'),dFill=mat('#866846'),oFill=mat('#385c5b');
 const box=(m,x,y,z,w,h,d)=>{const a=new T.Mesh(new T.BoxGeometry(w,h,d),m);scene.add(a);a.position.set(x,y,z);return a;};
 box(board,12.5,-.34,-7.12,45,.60,33);box(rim,12.5,-.65,-7.12,45.04,.05,33.04);
 const line=(m,a,b,w=.095,y=.063)=>{
  const dx=b[0]-a[0],dz=b[1]-a[1];
  box(m,(a[0]+b[0])/2,y,(a[1]+b[1])/2,Math.hypot(dx,dz)+w*.28,.032,w).rotation.y=-Math.atan2(dz,dx);
 };
 const d=MARKS.D,o=MARKS.O;
 const disc=new T.Mesh(new T.CircleGeometry(d.inner,96),dFill);disc.rotateX(-Math.PI/2);disc.position.set(d.x,.012,d.z);scene.add(disc);
 for(const [r,m] of [[d.inner,ochre],[d.outer,ochre]]){
  const n=48;
  for(let i=0;i<n;i++){
   if(r===d.outer&&i%8>=5)continue;
   const at=a=>[d.x+r*Math.cos(a),d.z+r*Math.sin(a)];
   line(m,at(i/n*2*Math.PI),at((i+1)/n*2*Math.PI),r===d.inner?.13:.10);
  }
 }
 box(oFill,o.x,-.008,o.z,o.width,.044,o.depth);
 const ex=o.width/2,ez=o.depth/2,edge=[[o.x-ex,o.z-ez],[o.x+ex,o.z-ez],[o.x+ex,o.z+ez],[o.x-ex,o.z+ez]];
 for(let i=0;i<4;i++){
  const [a,b]=[edge[i],edge[(i+1)%4]];
  for(let j=0;j<8;j+=2){
   const lerp=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
   line(cyan,lerp(j/8),lerp((j+1.25)/8),.085);
  }
 }
 for(let i=1;i<MARKS.canal.length;i++)line(cyan,MARKS.canal[i-1],MARKS.canal[i],.16,.08);
 function label(name,x,z,colour){
  const a=document.createElement('canvas');a.width=a.height=128;
  const g=a.getContext('2d');g.fillStyle='#192e33';g.beginPath();g.arc(64,64,52,0,Math.PI*2);g.fill();
  g.lineWidth=4;g.strokeStyle=colour;g.stroke();g.font='bold 62px system-ui';g.fillStyle=colour;g.textAlign='center';g.textBaseline='middle';g.fillText(name,64,63);
  const texture=new T.CanvasTexture(a);texture.colorSpace=T.SRGBColorSpace;
  const sprite=new T.Sprite(new T.SpriteMaterial({map:texture,depthTest:false}));sprite.position.set(x,.54,z);sprite.scale.set(2.12,2.12,1);scene.add(sprite);
 }
 label('D',d.x,d.z,'#ecc389');label('O',o.x,o.z,'#acd9d1');
 const bar=(x,z)=>{
  const holder=new T.Group();scene.add(holder);
  const mark=(a,b,w,y)=>{line(scale,a,b,w,y);holder.add(scene.children.at(-1));};
  mark([x,z],[x+MARKS.scaleM,z],.085,.10);
  for(const q of [x,x+MARKS.scaleM])mark([q,z-.27],[q,z+.27],.085,.11);
  return holder;
 };
 const bars={overview:bar(10,4.7),d:bar(-2.5,5.75),o:bar(o.x-2.5,o.z+3.3)};
 const views={
  planta:{focus:[12,-.1,-7],delta:[0,50,.001],width:46,height:34,line:'D y O son dos zonas distintas. Las líneas claras de escala representan 5 m aproximados. No se dibuja un conducto entre ambas.'},
  relieve:{focus:[12,-.1,-7],delta:[14,30,34],width:49,height:33,line:'Vista oblicua del dibujo. El espesor de las líneas y el soporte no representan cotas de los restos.'},
  d:{focus:[d.x,-.1,.4],delta:[0,25,.001],width:14,height:13,line:'D: superficie circular registrada. «Molino de aceite o lagar» es una interpretación, no una máquina reconstruida.'},
  o:{focus:[o.x,-.1,-15],delta:[0,28,.001],width:13,height:16,line:'O: sector citado por el Plan Director. El halo no es el contorno cierto del depósito. El trazo turquesa muestra el canal visible en el plano.'}
 };
 const camera=new T.OrthographicCamera(-1,1,1,-1,.1,125);
 let key='planta',valid=true;
 function render(){
  if(!valid)return;
  const {clientWidth:w,clientHeight:h}=panel;if(!(w&&h))return;
  const v=views[key],ratio=w/h,r=Math.max(v.height,v.width/ratio);
  renderer.setSize(w,h,false);Object.assign(camera,{left:-r*ratio/2,right:r*ratio/2,top:r/2,bottom:-r/2});
  for(const [id,g] of Object.entries(bars))g.visible=id===(key==='d'||key==='o'?key:'overview');
  const focus=new T.Vector3(...v.focus);camera.position.set(...v.delta).add(focus);camera.lookAt(focus);camera.updateProjectionMatrix();renderer.render(scene,camera);
  panel.dataset.mode=key;panel.setAttribute('aria-label',v.line);note.textContent=v.line;
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===key));
 }
 panel.append(renderer.domElement);
 renderer.domElement.addEventListener('webglcontextlost',event=>{event.preventDefault();valid=false;show(false);});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);render();});
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{key=b.dataset.view;render();});
 new ResizeObserver(render).observe(panel);show(true);render();
}catch {show(false);}
