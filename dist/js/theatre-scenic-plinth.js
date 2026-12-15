// Low plinth fascia has fine horizontal courses; the overlying slab is smooth.
// Procedural finish only, without deriving a measured course count from photos.
export const SCENIC_PLINTH_FINISH = Object.freeze({color:'#d2c7af',roughness:.98,map:'scenicPlinth'});
export const SCENIC_PLINTH_LIP_FINISH = Object.freeze({color:'#ddd5c5',roughness:.94});
export function scenicPlinthUV(x,y,z,origin){
 const dx=x-origin[0],dz=z-origin[1],t=Math.atan2(dz,dx),r=Math.hypot(dx,dz);
 return [((t>0?t-2*Math.PI:t)+2*Math.PI)*r/3.3,(y-1.2)/.90];
}
export function scenicPlinthCourses(T){
 const w=384,h=256,p=new Uint8Array(w*h*4);
 const fract=x=>x-Math.floor(x);
 const n=(x,y,k)=>fract(Math.sin(x*109.71+y*281.7+k*33.21)*43758.5453);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const C=16,R=16,v=y/h*R,row=Math.floor(v),adj=(row%2)*.49+(n(0,row,11)-.5)*.24;
  const u=x/w*C+adj,c=Math.floor(u)%C,xx=fract(u),yy=fract(v);
  const end=Math.min(xx,1-xx)<.025,joint=Math.min(yy,1-yy)<.070+.015*Math.sin(x*.087+row*1.77);
  const tone=211+(n(c,row,9)-.5)*19+(n(x>>2,y>>2,12)-.5)*10+(n(x,y,6)-.5)*13;
  const light=joint? Math.max(tone,213)+9 : end?tone+4:tone;
  const k=(y*w+x)*4;p[k]=light+6;p[k+1]=light+1;p[k+2]=light-7;p[k+3]=255;
 }
 const tex=new T.DataTexture(p,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=T.RepeatWrapping;tex.wrapT=T.ClampToEdgeWrapping;
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
