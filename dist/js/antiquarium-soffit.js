// Visible wood field above the existing rafters in the Antiquarium. The
// photographed enclosure informs appearance, not an inventory of panel joints.
export const ANTIQUARIUM_SOFFIT=Object.freeze({
 key:'gallery-soffit-wood',color:'#b88d61',bump:.012,repeat:Object.freeze([1,1])
});

export function appendAntiquariumSoffit({THREE,batch,insideKey,upperKey,point,corners}){
 const order=[0,1,2,0,2,3],reverse=[0,2,1,0,3,2],uv=[[0,0],[1,0],[1,1],[0,1]];
 batch.raw(upperKey,reverse.flatMap(i=>point(corners[i])),.87);
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(order.flatMap(i=>point(corners[i])),3));
 g.setAttribute('castleSurfaceUv',new THREE.Float32BufferAttribute(order.flatMap(i=>uv[i]),2));
 g.computeVertexNormals();
 batch.geometry(insideKey,g,new THREE.Matrix4(),.87);
 g.dispose();
}

export function makeAntiquariumSoffit(T){
 const w=1024,h=256,d=new Uint8Array(w*h*4);
 const tone=n=>Math.min(255,Math.max(0,Math.round(n)));
 const fract=n=>n-Math.floor(n),noise=n=>fract(Math.sin(n*127.13+43.7)*43758.5453);
 const mix=(a,b,t)=>a+(b-a)*t,s=t=>t*t*(3-2*t);
 function field(x,y,sx,sy,q){
  const u=x/sx,v=y/sy,i=Math.floor(u),j=Math.floor(v),n=(a,b)=>noise(q+a*1171+b*6929);
  return mix(mix(n(i,j),n(i+1,j),s(u-i)),mix(n(i,j+1),n(i+1,j+1),s(u-i)),s(v-j));
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const drift=x+4.4*Math.sin(y*.048+x*.021)+2.6*Math.sin(y*.097-x*.035);
  const a=field(x,y,31,53,471),b=field(drift,y,6,46,3741),c=field(drift,y,2.4,23,255),d1=field(x,y,15,12,861);
  const lane=Math.floor((x+7)/73),seam=53+Math.floor(noise(lane+89)*90);
  const join=Math.max(0,1-Math.abs(y-seam)/1.35)*(0.42+0.58*a);
  const wave=Math.sin((drift*.36+1.6*a)*Math.PI*2);
  const v=207+(a-.5)*38+(b-.5)*34+(c-.5)*27+(d1-.5)*16+wave*3.1-join*28+(noise(x+1361*y)-.5)*12;
  const i=4*(y*w+x);d[i]=tone(v+4);d[i+1]=tone(v);d[i+2]=tone(v-6);d[i+3]=255;
 }
 const tex=new T.DataTexture(d,w,h,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.ClampToEdgeWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
 tex.anisotropy=4;tex.needsUpdate=true;
 return tex;
}
