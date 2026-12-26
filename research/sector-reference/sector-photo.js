import {sectorSheets} from './sector-sheets.js';

export const sheetUrl=view=>'./assets/territory/edificios/'+view.id+'.jpg';
export const photoCredit='ICV · Ortofoto 2025 · CC BY 4.0';

// Coordinates are fractions of the unscaled original, always north-up.
export function sheetFocus(view){
 const [left,north,width,height]=sectorSheets[view.id], [x,z]=view.near;
 return {x:(x-left)/width,y:(z-north)/height,width,height};
}

export function sectorPhoto(view){
 const frame=document.createElement('figure'),image=new Image(),marker=document.createElement('span');
 frame.className='sector-ortho';
 image.alt='Ortofoto de '+view.name;image.src=sheetUrl(view);
 const pos=sheetFocus(view);
 frame.style.aspectRatio=pos.width+'/'+pos.height;
 marker.className='sector-point';marker.style.left=pos.x*100+'%';marker.style.top=pos.y*100+'%';
 marker.setAttribute('aria-hidden','true');
 frame.append(image,marker);
 return frame;
}

// Plan mode has no 3D context. Let both camera controls reframe the
// orthophoto without a network request on each resize or hash transition.
let active;
export function drawSectorPlan(canvas,view){
 if(!view||view.grid)return;
 const ctx=canvas.getContext('2d'),src=sheetUrl(view);
 if(active?.path!==src){
   const image=new Image();active={path:src,image};
   image.src=src;
 }
 const current=active;
 const paint=()=>{
   if(active!==current||!current.image.naturalWidth||document.body.classList.contains('sector-mode')===false)return;
   const {x,y,width,height}=sheetFocus(view),w=canvas.width,h=canvas.height;
   const scale=view.aerial?Math.min(w/width,h/height):Math.max(w/width,h/height)*1.62;
   const sw=scale*width,sh=scale*height;
   const left=sw<=w?(w-sw)*.5:Math.min(0,Math.max(w-sw,w*.5-x*sw));
   const top=sh<=h?(h-sh)*.5:Math.min(0,Math.max(h-sh,h*.5-y*sh));
   ctx.fillStyle='#192e2a';ctx.fillRect(0,0,w,h);
   ctx.drawImage(current.image,left,top,sw,sh);
   ctx.beginPath();ctx.arc(left+x*sw,top+y*sh,11,0,Math.PI*2);
   ctx.strokeStyle='#132e32';ctx.lineWidth=7;ctx.stroke();
   ctx.strokeStyle='#ffdc98';ctx.lineWidth=4;ctx.stroke();
   canvas.setAttribute('aria-label','Ortofoto de '+view.name+'. Norte arriba. '+photoCredit);
 };
 current.image.onload=paint;
 if(current.image.complete)paint();
}

export function releaseSectorPlan(){
 if(active)active.image.onload=null;
 active=null;
}
