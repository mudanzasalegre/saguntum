// Neutral-warm aggregate seen in photographs of the backstage passages.
// Procedural, with no pixels from the photographs and no joint relocations.
export function makeTheatrePassageFloorTexture(T) {
  const size=256,pixels=new Uint8Array(size*size*4),smooth=t=>t*t*(3-2*t);
  const hash=(x,y,k)=>{const a=Math.sin(x*63.841+y*117.431+k*13.631)*43687.75;return a-Math.floor(a);};
  function value(x,y,n,k){
    const u=x*n/size,v=y*n/size,i=Math.floor(u),j=Math.floor(v),a=smooth(u-i),b=smooth(v-j);
    const f=(i,j)=>hash(i%n,j%n,k);
    return (f(i,j)*(1-a)+f(i+1,j)*a)*(1-b)+(f(i,j+1)*(1-a)+f(i+1,j+1)*a)*b-.5;
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(y*size+x);
    const g=hash(x,y,37),speck=(g>.95?11:g<.044?-15:0);
    const v=Math.round(204+17*value(x,y,7,9)+24*value(x,y,43,17)+23*(g-.5)+speck);
    pixels[i]=v;pixels[i+1]=v-5;pixels[i+2]=v-13;pixels[i+3]=255;
  }
  const map=new T.DataTexture(pixels,size,size,T.RGBAFormat);
  map.name='Teatro · firme continuo de los pasos';
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return map;
}
