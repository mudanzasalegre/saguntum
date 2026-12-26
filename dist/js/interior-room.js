import * as T from 'three';

const {clamp,degToRad}=T.MathUtils;
const twoPi=2*Math.PI;
const horizontal=new T.Vector3(),up=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);

// Test only the documented floor and the original solid furniture of this
// room. A person cannot climb the altar or leave through a closed door.
export function roomWalker(group,settings){
 const ray=new T.Raycaster(),base=new T.Vector3(),to=new T.Vector3();
 const height=settings.eye[1]-settings.floor;
 const floor=group.children.filter(o=>/Pavimento de la nave|losa y peldaño|Pavimento alto/.test(o.name));
 const hits=[];
 function distance(origin,direction,limit,objects=group.children){
  ray.set(origin,direction);
  ray.near=.0001;ray.far=limit;
  hits.length=0;ray.intersectObjects(objects,false,hits);
  return hits[0]?.distance??Infinity;
 }
 function step(eye,x,z){
  const length=Math.hypot(x,z);
  if(!length||!floor.length||length>.101)return false;
  to.copy(eye);to.x+=x;to.z+=z;
  base.copy(to);base.y+=.21-height;
  const drop=distance(base,down,.405,floor);
  if(!Number.isFinite(drop)||drop<.022)return false;
  to.y+=.21-drop;
  base.copy(to);base.y=.055+to.y-height;
  if(distance(base,up,height+.125)<Infinity)return false;
  for(let i=0;i<8;i++){
   horizontal.set(Math.cos(i*twoPi/8),0,Math.sin(i*twoPi/8));
   for(const level of [.27,.85,height+.06]){
    base.y=to.y-height+level;
    if(distance(base,horizontal,.168)<Infinity)return false;
   }
  }
  eye.copy(to);
  return true;
 }
 return {step};
}

const icon=(d)=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const directions=[
 ['forward','Avanzar','M6 14l6-6 6 6'],['back','Retroceder','M6 10l6 6 6-6']
];

function panel(doc){
 const dialog=document.createElement('dialog');
 dialog.id='visit-room';
 dialog.setAttribute('aria-labelledby','room-heading');
 dialog.setAttribute('aria-describedby','room-description');
 const key=(name,label,d)=>'<button type="button" data-room="'+name+'" title="'+label+'" aria-label="'+label+'">'+icon(d)+'</button>';
 dialog.innerHTML='<header><button type="button" data-room="leave" autofocus aria-label="Volver a la visita">'+
  icon('M14 5l-7 7 7 7')+'<span>Volver a la visita</span></button>'+
  '<div><h2 id="room-heading"></h2><p id="room-description"></p></div></header>'+
  '<div class="room-step">'+directions.map(row=>key(...row)).join('')+'</div>'+
  '<div class="room-lens">'+key('wide','Alejar','M5 12h14')+key('reset','Volver al punto de entrada','M3 11a9 9 0 1 1 2.4 7M3 5v6h6')+
  key('zoom','Acercar','M5 12h14M12 5v14')+'</div>'+
  '<p class="room-help">Arrastra para mirar · Flechas o WASD para caminar</p>';
 dialog.querySelector('h2').textContent=doc.name;
 dialog.querySelector('#room-description').textContent=doc.note;
 return dialog;
}

export function openRoom({group,doc,settings,state,button,close}){
 const scene=new T.Scene();
 scene.name=doc.name;
 scene.background=new T.Color('#a8a095');
 scene.add(group);
 // Soft bounced light complements the direction and occlusion maps from
 // Blender. The daylight axis keeps the ribs legible during progressive load.
 const ambient=new T.HemisphereLight(0xfff9f0,0xdecbbc,2.1);
 const daylight=new T.DirectionalLight(0xfff0d7,.54);
 daylight.position.set(-4,7,-2);
 scene.add(ambient,daylight);
 const camera=new T.PerspectiveCamera(settings.fov,1,settings.near,50);
 const walker=roomWalker(group,settings);
 const dialog=panel(doc);
 const pointers=new Map(),keys=new Set();
 const controls=new AbortController(),{signal}=controls;
 const total=group.children.reduce((sum,o)=>sum+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0);
 const status=state.interior={name:doc.name,stop:settings.stop,active:true,total};
 let yaw,pitch,lens=1,dirty=true,last=0,painted=-1,lastPaint=0;
 function reset(){
  camera.position.fromArray(settings.eye);
  const target=new T.Vector3().fromArray(settings.target).sub(camera.position).normalize();
  yaw=Math.atan2(target.x,-target.z);pitch=Math.asin(target.y);
  lens=1;dirty=true;
 }
 function zoom(multiplier){
  lens=clamp(lens*multiplier,.8,4);
  dirty=true;
 }
 function look(dx,dy){
  yaw=(yaw-dx)%twoPi;
  pitch=clamp(pitch+dy,-1.47,1.47);
  dirty=true;
 }
 reset();
 const control=name=>dialog.querySelector('[data-room="'+name+'"]');
 control('leave').onclick=close;
 control('wide').onclick=()=>zoom(.8);
 control('zoom').onclick=()=>zoom(1.25);
 control('reset').onclick=reset;
 function clearKeys(){keys.clear();pointers.clear();}
 function handleKey(e){
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  const key=e.key.toLowerCase();
  if(['tab','enter',' '].includes(key))return;
  e.stopImmediatePropagation();
  if(e.type==='keyup'){keys.delete(key);return;}
  if(key==='escape'){e.preventDefault();close();return;}
  if(key==='home'||key==='0'){e.preventDefault();reset();}
  if(key==='+'||key==='='){e.preventDefault();zoom(1.12);}
  if(key==='-'){e.preventDefault();zoom(1/1.12);}
  if(['arrowup','arrowdown','arrowright','arrowleft','w','s','a','d','q','e','i','k'].includes(key)){
   e.preventDefault();keys.add(key);
  }
 }
 for(const type of ['keydown','keyup'])window.addEventListener(type,handleKey,{capture:true,signal});
 window.addEventListener('blur',clearKeys,{signal});
 window.addEventListener('hashchange',close,{signal});
 window.addEventListener('resize',()=>{dirty=true;},{signal});
 dialog.oncancel=e=>{e.preventDefault();close();};
 dialog.onclose=()=>{if(!signal.aborted)close();};
 dialog.addEventListener('wheel',e=>{
  e.preventDefault();
  e.stopPropagation();
  zoom(Math.exp(-clamp(e.deltaY,-150,150)*.0026));
 },{passive:false,signal});
 for(const [name] of directions){
  const btn=control(name);
  btn.onpointerdown=e=>{
   if(e.button!==0)return;
   btn.setPointerCapture(e.pointerId);
   // A quick tap can end between frames, especially on a slower phone.
   walk(name==='forward'?1:-1,0,.075);
   keys.add(name);e.preventDefault();
  };
  btn.onlostpointercapture=btn.onpointerup=btn.onpointercancel=()=>keys.delete(name);
  btn.onclick=e=>{
   if(e.detail!==0)return;
   // Keyboard and assistive activation without an associated pointer.
   walk(name==='forward'?1:-1,0,.1);
  };
 }
 function pinch(){
  const [a,b]=pointers.values();
  return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
 }
 dialog.onpointerdown=e=>{
  if(e.target.closest('button')||e.button!==0)return;
  dialog.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 };
 dialog.onpointermove=e=>{
  const p=pointers.get(e.pointerId);
  if(!p)return;
  const prev=pointers.size===2?pinch():0,dx=e.clientX-p.x,dy=e.clientY-p.y;
  p.x=e.clientX;p.y=e.clientY;
  if(prev)zoom(pinch()/prev);
  else{
   const k=degToRad(camera.fov)/Math.max(1,dialog.clientHeight);
   look(dx*k,dy*k);
  }
 };
 dialog.onlostpointercapture=dialog.onpointercancel=dialog.onpointerup=e=>pointers.delete(e.pointerId);
 function walk(f,r,step){
  if(!f&&!r)return;
  const d=step/Math.hypot(f,r),sin=Math.sin(yaw),cos=Math.cos(yaw);
  if(walker.step(camera.position,d*(f*sin+r*cos),d*(-f*cos+r*sin)))dirty=true;
 }
 function draw(renderer,now){
  const dt=last?clamp((now-last)*.001,0,.06):0;
  last=now;
  const held=(...names)=>Number(names.some(k=>keys.has(k)));
  const f=held('w','forward','arrowup')-held('s','back','arrowdown');
  const r=held('d')-held('a');
  const turn=held('arrowleft','q')-held('arrowright','e');
  const tilt=held('i')-held('k');
  if(turn||tilt)look(turn*dt*1.35,tilt*dt);
  walk(f,r,dt*1.25);
  const viewport=renderer.domElement,aspect=viewport.clientWidth/Math.max(1,viewport.clientHeight);
  if(!dirty&&aspect===camera.aspect&&state.textures===painted&&now-lastPaint<900)return;
  camera.aspect=aspect;
  camera.fov=clamp(settings.fov/lens+clamp(1.3-aspect,0,.9)*11,25,117);
  camera.rotation.set(pitch,-yaw,0,'YXZ');
  camera.updateProjectionMatrix();
  const exposure=renderer.toneMappingExposure;
  try{
   renderer.toneMappingExposure=1.04;
   renderer.info.reset();
   renderer.render(scene,camera);
  }finally{renderer.toneMappingExposure=exposure;}
  painted=state.textures;
  lastPaint=now;
  dirty=false;
  Object.assign(status,{eye:camera.position.toArray(),yaw,pitch,fov:camera.fov,triangles:renderer.info.render.triangles,
   calls:renderer.info.render.calls??renderer.info.render.drawCalls});
 }
 document.body.append(dialog);
 dialog.showModal();
 document.body.classList.add('in-visit-room');
 return {draw,dispose(){
  controls.abort();
  dialog.close();dialog.remove();
  document.body.classList.remove('in-visit-room');
  scene.clear();group.clear();
  delete state.interior;
  if(button.isConnected)button.focus({preventScroll:true});
 }};
}
