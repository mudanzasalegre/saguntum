// Procedural finish from the Atlas seating study, shared with the Simulator.
const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
export const CAVEA_SLAB_FINISH=Object.freeze({
 width:2.64,depth:.96,bump:.006,observed:'pale slabs with radially aligned joints; local weathering',
 modelled:'procedural slab module; seating profile and conservation fabric unaltered'
});
export function caveaSlabTexture(THREE){
 if(typeof document==='undefined')return null;
 const n=512,canvas=document.createElement('canvas');canvas.width=canvas.height=n;
 const ctx=canvas.getContext('2d'),cuts=[0,147,322,n],tones=[236,229,233];
 ctx.fillStyle='#ada99a';ctx.fillRect(0,0,n,n);
 const wrap=(x,y,w,h)=>{
  ctx.fillRect(x,y,w,h);
  if(x+w>n)ctx.fillRect(x-n,y,w,h);
  if(y+h>n){ctx.fillRect(x,y-n,w,h);if(x+w>n)ctx.fillRect(x-n,y-n,w,h);}
 };
 for(let i=0;i<3;i++){
  const x=cuts[i],w=cuts[i+1]-x,v=tones[i];
  ctx.fillStyle='rgb('+[v,v-3,v-10].join(',')+')';
  ctx.fillRect(x+1.25,0,w-2.5,n);
  ctx.fillStyle='rgba(254,248,229,.48)';ctx.fillRect(x+1.25,0,1.15,n);
  ctx.fillStyle='rgba(121,113,99,.25)';ctx.fillRect(x+w-2.25,0,1,n);
 }
 for(let i=0;i<7100;i++){
  const k=noise(i*13+2),x=noise(i*17+27)*n,y=noise(i*31+77)*n;
  ctx.fillStyle=k<.70?'rgba(130,123,110,.14)':'rgba(255,253,239,.29)';
  wrap(x,y,.6+k*2.7,.45+noise(i*3+74)*1.25);
 }
 for(let i=0;i<30;i++){
  const x=noise(i*111+4)*n,y=noise(i*73+570)*n;
  ctx.fillStyle='rgba(111,102,91,.08)';
  wrap(x,y,1+noise(i+90)*6,2+noise(i+229)*4);
 }
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
export const seatingUV=(radius,top,seed)=>({radius,top,phase:noise(seed)*.83});
export function caveaSlabUV(x,y,z,ny,{radius,top,phase}){
 const across=Math.abs(ny)>.9?Math.hypot(x,z)-radius:y-top;
 return [Math.atan2(z,x)*radius/CAVEA_SLAB_FINISH.width+phase,across/CAVEA_SLAB_FINISH.depth];
}
