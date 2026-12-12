// Original finish study for the present-day orchestra only. The tone and
// grain are observational; the photograph is not sampled or baked.
export function makeTheatreOrchestraSurface(THREE){
 const size=256,n=17,data=new Uint8Array(size*size*4),TAU=2*Math.PI;
 const wrap=(v,m)=>(v%m+m)%m;
 const noise=i=>{const v=Math.sin(i*12.9898+7.13)*43758.5453;return v-Math.floor(v);};
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const u=i/size,v=j/size;
  const yy=v*n+.12*Math.sin(TAU*(u*5+v*2))+.055*Math.sin(TAU*(u*11-v*5)),row=Math.floor(yy);
  const xx=u*n+wrap(row,n)*.471+.10*Math.sin(TAU*(v*7+u*3)),col=Math.floor(xx);
  const dx=wrap(xx,1),dy=wrap(yy,1),edge=Math.min(dx,1-dx,dy,1-dy);
  const stone=noise(wrap(col,n)+n*wrap(row,n)+9),grain=noise(i+j*size+11);
  const joint=Math.max(0,1-edge/.10),tone=(.78+stone*.19)*(1-joint*.26)+(.68+grain*.14)*joint*.26+(grain-.5)*.11;
  const p=(j*size+i)*4;
  data[p]=Math.round(255*Math.min(1,tone));
  data[p+1]=Math.round(255*Math.min(1,tone*.989));
  data[p+2]=Math.round(255*Math.min(1,tone*.970));
  data[p+3]=255;
 }
 const tex=new THREE.DataTexture(data,size,size,THREE.RGBAFormat);
 tex.name='Teatro · firme gris de la orchestra';
 tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
 tex.magFilter=THREE.LinearFilter;tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.needsUpdate=true;
 return tex;
}
