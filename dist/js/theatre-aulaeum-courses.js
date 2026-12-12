// Small coursed stone in the archaeological cut; Hernández et al.,
// Cuadernos de Arquitectura Romana 2 (1993), pp. 26, 31, plate 11.
// Colour, individual stones and joints are procedural, not surveyed or copied.
export const AULAEUM_COURSES=Object.freeze({
  color:'#c5b69b',roughness:1,map:'aulaeumCourses'
});
const wave=seed=>{const x=Math.sin(seed*127.13+43.7)*43758.5453;return x-Math.floor(x);};
export function makeTheatreAulaeumCourses(THREE){
  const n=256,rows=24,cols=15,dy=n/rows,dx=n/cols;
  const rgba=new Uint8Array(n*n*4);
  // UV span is 3.8 m in both assemblers: mean row pitch about 0.16 m.
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const r=Math.floor(y/dy),v=y-r*dy,u=x+((r%2)*.5)*dx;
    const c=Math.floor(u/dx),s=r*71+(c%cols)*29,a=u-c*dx;
    const fn=wave(s+1),stoneH=wave(s+7),fracture=.22+.22*wave(s+9);
    const edgeV=Math.min(v-.44,dy-v-.62);
    const edgeH=Math.min(a-.55+fracture*Math.sin(v*.9+s),dx-a-.65);
    const chip=(dy-v<2.1&&a<2.65&&stoneH>.76)||(v<1.6&&dx-a<2.2&&fn<.18);
    const pebble=(wave(x*19+y*41)-.5)*8;
    const body=edgeV>0&&edgeH>0&&!chip;
    const contrast=body?(edgeV<.9?(v<dy*.5?12:-8):0)+(edgeH<.9?-7:0):0;
    const tone=body?159+(fn-.5)*47+(stoneH-.5)*12+contrast:129+wave(r*31+(c%cols)*13)*13;
    const i=4*(y*n+x),t=tone+pebble;
    rgba[i]=t+5;rgba[i+1]=t+2;rgba[i+2]=t-6;rgba[i+3]=255;
  }
  const texture=new THREE.DataTexture(rgba,n,n,THREE.RGBAFormat,THREE.UnsignedByteType);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.magFilter=THREE.LinearFilter;
  texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.generateMipmaps=true;
  texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}
