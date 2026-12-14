// Southern curtain inside the Antiquarium. Observed in the 2017 overview
// and 2023 panorama. Patches and aggregate are procedural, not sampled
// from images, and do not assign a construction phase or a mortar recipe.
export const ANTIQUARIUM_REAR_FABRIC=Object.freeze({
 key:'gallery-rear-fabric',color:'#c7c3bb',bump:.016,height:6,repeat:Object.freeze([1,1])
});

export function appendAntiquariumRearFaces({THREE,batch,insideKey,outsideKey,point,length,depth,roofY}){
 const y0=roofY(depth(0)),y1=roofY(depth(length));
 const corners=[[0,0,depth(0)-.21],[length,0,depth(length)-.21],
  [length,y1,depth(length)-.21],[0,y0,depth(0)-.21]];
 const outside=[0,1,2,0,2,3],inside=[0,2,1,0,3,2];
 batch.raw(outsideKey,outside.flatMap(i=>point(corners[i])),.87);
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute('position',new THREE.Float32BufferAttribute(inside.flatMap(i=>point(corners[i])),3));
 geometry.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(inside.flatMap(i=>{
  const [u,y]=corners[i];return [u/length,y/ANTIQUARIUM_REAR_FABRIC.height];
 }),2));
 geometry.computeVertexNormals();
 batch.geometry(insideKey,geometry,new THREE.Matrix4(),.87);
 geometry.dispose();
}

export function makeAntiquariumRearFabric(T){
 const w=1024,h=256,d=new Uint8Array(w*h*4);
 const fract=n=>n-Math.floor(n);
 const noise=n=>fract(Math.sin(n*127.13+43.7)*43758.5453);
 const smooth=t=>t*t*(3-2*t),clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t;
 function f(x,y,sx,sy,q){
  const u=x/sx,v=y/sy,i=u|0,j=v|0;
  const n=(i,j)=>noise(q+i*1489+j*6947);
  return mix(mix(n(i,j),n(i+1,j),smooth(u-i)),mix(n(i,j+1),n(i+1,j+1),smooth(u-i)),smooth(v-j));
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=f(x,y,66,33,1197),b=f(x,y,22,12,2439),c=f(x,y,6,5,881);
  const scatter=noise(5507+x*3+y*449),aggregate=noise(8701+(x>>1)*23+(y>>1)*787);
  const v=6*y/h,edge=3.63+.055*Math.sin(x*.044)+.029*Math.sin(x*.151);
  const cap=clamp((v-edge)/.12,0,1);
  let brokenBand=0;
  for(const z of [.99,2.02,3.15]){
   const wave=.065*Math.sin(x*.022+z*2.7)+.035*Math.sin(x*.105+z*4.3);
   brokenBand+=Math.max(0,1-Math.abs(v-z-wave)/.15)*Math.max(0,.27+b*.96-.27*a);
  }
  const stones=Math.max(0,b-.61)*Math.max(0,c-.28)*84;
  const pores=aggregate>.943&&c>.48?5+scatter*33:0;
  const q=186+36*cap+16*brokenBand+(a-.5)*43+(b-.5)*30+(c-.5)*29+(scatter-.5)*43-stones-pores;
  const k=4*(y*w+x);d[k]=clamp(Math.round(q+3),0,255);d[k+1]=clamp(Math.round(q+1),0,255);d[k+2]=clamp(Math.round(q-4),0,255);d[k+3]=255;
 }
 const tex=new T.DataTexture(d,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.anisotropy=4;tex.needsUpdate=true;return tex;
}
