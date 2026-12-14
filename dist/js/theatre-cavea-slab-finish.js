// Procedural finish from the Atlas seating study, shared with the Simulator.
const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
export const CAVEA_SLAB_FINISH=Object.freeze({
 width:2.64,depth:.96,bump:.006,observed:'pale slabs with radially aligned joints; clean surfaces alternate with patches of clustered pores',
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
 // Several pale faces have distinct pockets of small, sometimes joined,
 // dark pores, while others are fairly quiet. This goes on the existing
 // stone only: no photographed pixels, new joints, geometry or damp pattern.
 const pores=ctx.getImageData(0,0,n,n),rgba=pores.data;
 function fleck(px,py,rx,ry,phi,alpha,a,b,tone){
  const c=Math.cos(phi),s=Math.sin(phi),margin=Math.max(rx,ry)+1;
  for(let y=Math.floor(py-margin);y<=Math.ceil(py+margin);y++)
   for(let x=Math.max(Math.ceil(a),Math.floor(px-margin));x<Math.min(Math.floor(b),Math.ceil(px+margin));x++){
    const dx=x+.5-px,dy=y+.5-py,u=(c*dx+s*dy)/rx,v=(c*dy-s*dx)/ry;
    const k=alpha*Math.max(0,1.12-.99*Math.sqrt(u*u+v*v));
    if(k<=0)continue;
    const at=4*(((y+n)%n)*n+x);
    for(let i=0;i<3;i++)rgba[at+i]=Math.round(rgba[at+i]+k*(tone[i]-rgba[at+i]));
   }
 }
 for(let slab=0;slab<3;slab++){
  const a=cuts[slab]+3.2,b=cuts[slab+1]-3.2,W=b-a;
  const clusters=[16,10,19][slab];
  for(let j=0;j<clusters;j++){
   const k=j+slab*83,cx=a+noise(k*37+835)*W,cy=noise(k*53+154)*n;
   const wx=8+22*noise(k*41+103),wy=13+27*noise(k*67+877);
   const count=21+Math.floor(37*noise(k*71+224));
   for(let i=0;i<count;i++){
    const seed=1+k*101+i,f=Math.sqrt(noise(seed*43+216)),o=noise(seed*73+54)*Math.PI*2;
    const px=cx+Math.cos(o)*wx*f,py=(n+cy+Math.sin(o)*wy*f)%n;
    const sz=noise(seed*89+329),phi=noise(seed*41+811)*Math.PI;
    const rx=.58+3.12*sz**2.5,ry=.42+1.50*noise(seed*93+553)**2.1;
    const alpha=(.12+.54*sz)*(1-.42*f);
    fleck(px,py,rx,ry,phi,alpha,a,b,[102,91,77]);
    if(sz>.78)fleck(px+rx*.49,py-ry*.25,rx*.74,ry*.76,phi+.34,alpha*.52,a,b,[88,77,64]);
   }
  }
 }
 ctx.putImageData(pores,0,0);
 const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
}
export const seatingUV=(radius,top,seed)=>({radius,top,phase:noise(seed)*.83});
export function caveaSlabUV(x,y,z,ny,{radius,top,phase}){
 const across=Math.abs(ny)>.9?Math.hypot(x,z)-radius:y-top;
 return [Math.atan2(z,x)*radius/CAVEA_SLAB_FINISH.width+phase,across/CAVEA_SLAB_FINISH.depth];
}

/** Unjointed finish for the existing pale radial treads, not the seat slabs.
 *  Close view: Joanbanjo, 8 Jan 2011. Generate pores rather than copying the
 *  photograph; no exact pore size, material boundary or plant placement. */
export const CAVEA_TREAD_FINISH=Object.freeze({repeatMetres:.94,bump:.003});
export function caveaTreadTexture(THREE){
 const n=256,half=n*.5,bytes=new Uint8Array(n*n*4),delta=new Float32Array(n*n);
 for(let i=0;i<2240;i++){
  const cx=noise(i*13+311)*n,cy=noise(i*27+29)*n,k=noise(i*37+83);
  const xRadius=.56+k*1.72,yRadius=.36+noise(i*47+881)*.95;
  for(let y=Math.floor(cy-yRadius);y<=Math.ceil(cy+yRadius);y++)for(let x=Math.floor(cx-xRadius);x<=Math.ceil(cx+xRadius);x++){
   const a=(x+.5-cx)/xRadius,b=(y+.5-cy)/yRadius,fall=Math.max(0,1-a*a-b*b);
   delta[((y+n)&(n-1))*n+((x+n)&(n-1))]-=(15+37*k)*fall;
  }
 }
 for(let p=0;p<n*n;p++){
  const x=p%n,y=Math.floor(p/n),v=236+7*(noise(p*17+2)-.5)
   +2.6*Math.sin(x/n*2*Math.PI)*Math.cos(y/n*4*Math.PI)
   +1.25*Math.cos((x-y+half)/n*6*Math.PI)+Math.max(-55,delta[p]);
  const q=p*4;bytes[q]=Math.round(v);bytes[q+1]=Math.round(v-3);bytes[q+2]=Math.round(v-7);bytes[q+3]=255;
 }
 const tex=new THREE.DataTexture(bytes,n,n,THREE.RGBAFormat);
 tex.name='Teatro · poros de la caliza de los peldaños radiales';
 tex.colorSpace=THREE.SRGBColorSpace;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}

// The photographs distinguish the pale top from a quieter, slightly
// shaded riser with an uneven transition. The surface/colour change is
// qualitative: we do not infer a different stone, new joints or step sizes.
export function caveaTreadRiserTint(localNormalZ,localY,tint){
 if(localNormalZ>-.9)return tint;
 const upper=Math.min(1,Math.max(0,localY+.5));
 return tint*(.80+.19*upper);
}
