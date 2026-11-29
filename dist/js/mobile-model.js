// Orthographic projection of baked Atlas geometry. A frame is drawn only when
// the visit, viewpoint or size changes. This viewer never allocates a GPU context.
import {bindAtlasMouseLook} from './atlas-mouse-look.js';
import {lookRate,bankRate,uprightLimit} from './atlas-look.js';
import {atlasKeyboard} from './atlas-keyboard.js';
export async function drawMobileModel(canvas,photo,url,anchor,signal,menu){
 const response=await fetch(url,{signal});
 if(!response.ok)throw Error('Maqueta no disponible');
 const view=new DataView(await response.arrayBuffer());
 const radius=view.getFloat32(0,true),nv=view.getUint16(4,true),nf=view.getUint16(6,true);
 if(!radius||nf>1050||view.byteLength!==8+6*nv+9*nf+578)throw Error('Maqueta incompleta');
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw Error('Lienzo no disponible');
 const vertices=[],faces=[];
 let offset=8;
 for(let i=0;i<nv;i++,offset+=6)vertices.push([0,2,4].map(k=>view.getInt16(offset+k,true)/8192));
 const tone=(r,g,b,f)=>'rgb('+[r,g,b].map(n=>Math.min(255,Math.round(n*f))).join(',')+')';
 for(let i=0;i<nf;i++,offset+=9){
  const indices=[0,2,4].map(k=>view.getUint16(offset+k,true));
  const [a,b,c]=indices.map(k=>vertices[k]);
  const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const light=.69+.29*Math.abs((-.45*nx+.8*ny-.36*nz)/(Math.hypot(nx,ny,nz)||1));
  faces.push({indices,color:tone(view.getUint8(offset+6),view.getUint8(offset+7),view.getUint8(offset+8),light)});
 }
 const sample=document.createElement('canvas');sample.width=sample.height=16;
 const pixels=sample.getContext('2d',{willReadFrequently:true});
 let colors;
 try{await photo.decode();pixels.drawImage(photo,0,0,16,16);colors=pixels.getImageData(0,0,16,16).data;}catch{}
 if(signal.aborted)return;
 for(let j=0;j<17;j++)for(let i=0;i<17;i++){
  const h=view.getInt16(offset+2*(17*j+i),true)/10/radius;
  vertices.push([i/8-1,h-.002,j/8-1]);
 }
 for(let j=0;j<16;j++)for(let i=0;i<16;i++){
  const a=nv+17*j+i,n=4*(16*j+i);
  const color=colors?tone(colors[n],colors[n+1],colors[n+2],1):'#798171';
  faces.push({indices:[a,a+1,a+18,a+17],color,tile:colors?[i,j]:null});
 }
 const initialPitch=Math.atan2(.62,.78);
 let yaw=-.38,pitch=initialPitch,bank=0,zoom=1,focusX=0,focusZ=0,lift=0,drag=null,frame=0,marker=null;
 const projected=vertices.map(()=>[0,0,0]);
 const height=(x,z)=>vertices[nv+17*Math.max(0,Math.min(16,Math.round((z+1)*8)))+Math.max(0,Math.min(16,Math.round((x+1)*8)))][1];
 function draw(){
  frame=0;
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(1.5,devicePixelRatio||1,Math.sqrt(460000/(w*h)));
  const width=Math.max(1,Math.round(dpr*w)),heightPx=Math.max(1,Math.round(dpr*h));
  if(canvas.width!==width||canvas.height!==heightPx){canvas.width=width;canvas.height=heightPx;}
  ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  ctx.fillStyle='#203d3d';ctx.fillRect(0,0,w,h);
  const scale=Math.min(w*.44,h*.62)*zoom,cs=Math.cos(yaw),sn=Math.sin(yaw);
  const cp=Math.cos(pitch),sp=Math.sin(pitch),cb=Math.cos(bank),sb=Math.sin(bank);
  function projectPoint(x,y,z,p){
   const dx=x-focusX,dz=z-focusZ,depth=dx*sn+dz*cs;
   const sx=dx*cs-dz*sn, sy=depth*sp-(y-height(focusX,focusZ)-lift)*cp;
   p[0]=w/2+scale*(sx*cb+sy*sb);p[1]=h*.53+scale*(sy*cb-sx*sb);
   p[2]=depth*cp+y*sp;return p;
  }
  vertices.forEach((v,i)=>projectPoint(...v,projected[i]));
  for(const face of faces)face.depth=face.indices.reduce((sum,k)=>sum+projected[k][2],0)/face.indices.length;
  faces.sort((a,b)=>a.depth-b.depth);
  for(const {indices,color,tile} of faces){
   ctx.beginPath();const first=projected[indices[0]];ctx.moveTo(first[0],first[1]);
   for(let i=1;i<indices.length;i++){const p=projected[indices[i]];ctx.lineTo(p[0],p[1]);}
   ctx.closePath();ctx.fillStyle=color;ctx.fill();
   if(tile){
    // Project each small orthophoto patch onto its actual terrain cell.
    const right=projected[indices[1]],down=projected[indices[3]];
    ctx.save();ctx.clip();
    ctx.transform(right[0]-first[0],right[1]-first[1],down[0]-first[0],down[1]-first[1],first[0],first[1]);
    const tw=photo.naturalWidth/16,th=photo.naturalHeight/16;
    ctx.drawImage(photo,tile[0]*tw,tile[1]*th,tw,th,-.01,-.01,1.02,1.02);ctx.restore();
   }
  }
  if(marker){
   const p=projectPoint(marker[0],height(...marker)+.02,marker[1],[]);
   ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.fillStyle='#ffda8b';ctx.fill();ctx.strokeStyle='#183739';ctx.lineWidth=2;ctx.stroke();
  }
 }
 function schedule(){if(!frame&&!signal.aborted)frame=requestAnimationFrame(draw);}
 function action(name){
  if(name==='left')yaw-=.25;if(name==='right')yaw+=.25;
  if(name==='in')zoom=Math.min(6,zoom*1.4);if(name==='out')zoom=Math.max(.65,zoom/1.4);
  schedule();
 }
 // A turn can place the focus outside the mesh. Translation can return from
 // there without jumping to the edge on the first keypress.
 function boundedStep(current,delta,low,high) {
  return Math.max(Math.min(low,current),Math.min(Math.max(high,current),current+delta));
 }
 function rotate(yawDelta,pitchDelta){
   // Keep the eye of the orthographic view fixed while its direction changes.
   const range=1.5/zoom, horizontal=range*Math.cos(pitch);
   const eyeX=focusX+horizontal*Math.sin(yaw),eyeZ=focusZ+horizontal*Math.cos(yaw);
   const eyeY=height(focusX,focusZ)+lift+range*Math.sin(pitch);
   yaw-=yawDelta; pitch=Math.max(-uprightLimit,Math.min(uprightLimit,pitch-pitchDelta));
   focusX=eyeX-range*Math.cos(pitch)*Math.sin(yaw);
   focusZ=eyeZ-range*Math.cos(pitch)*Math.cos(yaw);
   lift=eyeY-range*Math.sin(pitch)-height(focusX,focusZ);schedule();
 }
 const enabled=()=>!canvas.hidden&&canvas.isConnected&&!signal.aborted;
 const cancelMouseLook=bindAtlasMouseLook(canvas,{menu,enabled,rotate,signal});
 atlasKeyboard({signal,enabled,
  level:()=>{bank=0;schedule();},
  look:(right,up,leftBank,dt)=>{
   bank=(bank+leftBank*bankRate*dt)%(2*Math.PI);
   rotate(right*lookRate*dt,up*lookRate*dt);
  },
  move:(right,forward,vertical,dt)=>{
   const step=.82*dt/zoom,cs=Math.cos(yaw),sn=Math.sin(yaw);
   focusX=boundedStep(focusX,(right*cs-forward*sn)*step,-1,1);
   focusZ=boundedStep(focusZ,(-right*sn-forward*cs)*step,-1,1);
   lift=boundedStep(lift,vertical*step,-.5,1.2);schedule();
  }});
 canvas.addEventListener('pointerdown',e=>{drag={id:e.pointerId,x:e.clientX};canvas.setPointerCapture(e.pointerId);},{signal});
 canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){yaw+=(e.clientX-drag.x)*.012;drag.x=e.clientX;schedule();}},{signal});
 canvas.addEventListener('lostpointercapture',()=>{drag=null;},{signal});
 const observer=new ResizeObserver(schedule);observer.observe(canvas);
 signal.addEventListener('abort',()=>{observer.disconnect();cancelAnimationFrame(frame);},{once:true});
 schedule();
 return {triangles:nf+512,action,select(point,framed=false){
  cancelMouseLook();
  marker=point?[(point.x-anchor.x)/radius,(point.z-anchor.z)/radius]:null;
  bank=0;pitch=initialPitch;lift=0;
  focusX=marker&&!framed?marker[0]*.9:0;focusZ=marker&&!framed?marker[1]*.9:0;
  zoom=marker&&!framed?1.8:1;schedule();
 }};
}
