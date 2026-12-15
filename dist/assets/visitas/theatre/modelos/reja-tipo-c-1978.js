import * as T from '../../../vendor/three.module.js';

// A normalized reading of the motif: not the dimensions of a built gate.
export function grilleC(){
 const group=new T.Group();group.name='Reja C · esquema del motivo';
 group.userData={survey:false,physicalAccess:false};
 const body=new T.Group(),fan=new T.Group();body.name='Aspas inferiores';fan.name='Radios superiores';group.add(body,fan);
 const W=2,H=1.48,R=W/2,cols=6,rows=6;
 const tube=new T.CylinderGeometry(1,1,1,7,1),yAxis=new T.Vector3(0,1,0);
 const gray=new T.MeshStandardMaterial({color:'#adb8ae',roughness:.72}),edge=new T.MeshStandardMaterial({color:'#d7c6a4',roughness:.68});
 const line=(parent,n,a,b,r,m=gray)=>{
  const p=new T.Vector3(...a),q=new T.Vector3(...b),delta=q.clone().sub(p);
  const x=new T.Mesh(tube,m);x.name=n;x.position.copy(p).lerp(q,.5);x.scale.set(r,delta.length(),r);
  x.quaternion.setFromUnitVectors(yAxis,delta.normalize());parent.add(x);
 };
 for(let i=0;i<=cols;i++){
  const x=-R+i*W/cols;line(body,'Montante', [x,0,0],[x,H,0],i%3===0?.016:.009, i%3===0?edge:gray);
 }
 for(let j=0;j<=rows;j++){
  const y=j*H/rows;line(body,'Travesaño',[-R,y,0],[R,y,0],j===0||j===rows?.015:.009,j===0||j===rows?edge:gray);
 }
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  const x=-R+i*W/cols,z=x+W/cols,y=j*H/rows,t=y+H/rows;
  line(body,'Aspa',[x,y,0],[z,t,0],.0075);
  line(body,'Aspa',[z,y,0],[x,t,0],.0075);
 }
 const ring=(r,k)=>[r*Math.cos(k),H+r*Math.sin(k),0];
 for(const r of [R,.50,.129]){
  for(let i=0;i<38;i++)line(fan,'Aro superior',ring(r,i*Math.PI/38),ring(r,(i+1)*Math.PI/38),r===R?.016:.009,r===R?edge:gray);
 }
 for(let i=1;i<16;i++){
  const a=i*Math.PI/16;line(fan,'Radio esquemático',ring(.129,a),ring(R,a),.0085);
 }
 return group;
}
function start(){
 const area=document.querySelector('#scene'),fallback=document.querySelector('#fallback'),nav=document.querySelector('#views'),reading=document.querySelector('#reading');
 if(new URLSearchParams(location.search).get('vista')==='imagen')return;
 const renderer=new T.WebGLRenderer({antialias:true}),s=new T.Scene();renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.65));
 s.background=new T.Color('#253d41');s.add(grilleC(),new T.HemisphereLight('#eee0c7','#526664',2.2));
 const side=new T.DirectionalLight('#fff0d6',2.1);side.position.set(-2.2,3.8,4);s.add(side);
 area.append(renderer.domElement);
 let view='front',valid=true,wasOpen=false;
 const show=active=>{area.hidden=!active;nav.hidden=!active;reading.hidden=!active;};
 function draw(){
  if(!valid||!area.clientWidth||!area.clientHeight)return;
  const a=area.clientWidth/area.clientHeight,f=Math.max(1.40,1.16/a);
  const c=new T.OrthographicCamera(-f*a,f*a,f,-f,.02,55),lean=view==='lean';
  c.position.set(lean?1.82:0,lean?2.12:1.24,4.1);c.lookAt(0,1.24,0);
  renderer.setSize(area.clientWidth,area.clientHeight,false);renderer.render(s,c);
  const text=lean?'Las aspas forman el paño inferior; el abanico es el remate curvo. El espesor de las barras es ilustrativo.':'Se distinguen seis calles por seis filas de aspas, y encima dos aros interiores y el marco curvo. No es un levantamiento de la reja instalada.';
  reading.textContent=text;area.dataset.view=view;area.setAttribute('aria-label',text);
  for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===view));
 }
 for(const b of nav.querySelectorAll('button'))b.addEventListener('click',()=>{view=b.dataset.view;draw();});
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();valid=false;wasOpen=fallback.open;show(false);fallback.open=true;});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{valid=true;show(true);fallback.open=wasOpen;draw();});
 show(true);fallback.open=false;draw();new ResizeObserver(draw).observe(area);
}
if(typeof document!=='undefined')try{start();}catch(e){document.querySelector('#fallback').open=true;}
