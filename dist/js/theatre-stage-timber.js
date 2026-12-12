// Procedural stage finish shared by the Atlas and the simulator worker.
// Matches the Atlas's former canvas recipe; no pixels sampled from photographs.
export function makeTheatreStageTimber(THREE){
 const size=512,canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(size,size):typeof document==='object'?document.createElement('canvas'):null;
 if(!canvas)return null;
 const noise=n=>{const f=Math.sin(n*127.13+43.7)*43758.5453;return f-Math.floor(f);};
 canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d',{willReadFrequently:true}),rows=23,dy=size/rows;
 if(!ctx)return null;
 const seamless=(x,y,w,h)=>{ctx.fillRect(x,y,w,h);if(x+w>size)ctx.fillRect(x-size,y,w,h);};
 ctx.fillStyle='#3e2926';ctx.fillRect(0,0,size,size);
 for(let i=0;i<rows;i++){
  const y=i*dy,seed=602+i*311,joints=3;
  const start=noise(seed+13)*size,w1=114+70*noise(seed+76),w2=119+72*noise(seed+11);
  const cuts=[0,w1,w1+w2,size];
  for(let n=0;n<joints;n++){
   const k=seed+29*n,c=noise(k+62),width=cuts[n+1]-cuts[n],x=(start+cuts[n])%size;
   ctx.fillStyle='hsl('+(11+c*8)+', '+(28+c*8)+'%, '+(24+c*7)+'%)';
   seamless(x,y+.9,width-.75,dy-1.6);
   ctx.fillStyle='rgba(194,130,97,.13)';
   seamless(x+.4,y+1,width-1.6,.68);
  }
  for(let j=0;j<68;j++){
   const k=seed+17*j,x=noise(k+80)*size;
   ctx.fillStyle=j%3?'rgba(246,192,146,.07)':'rgba(36,21,21,.14)';
   seamless(x,y+2+noise(k+8)*(dy-4),9+noise(k+45)*103,.28+noise(k+89)*.54);
  }
 }
 const raster=ctx.getImageData(0,0,size,size).data,rowBytes=size*4,pixels=new Uint8Array(raster.length);
 // The old CanvasTexture used top-left rows and flipY; worker output carries raw bytes.
 for(let y=0;y<size;y++)pixels.set(raster.subarray(y*rowBytes,(y+1)*rowBytes),(size-1-y)*rowBytes);
 const tex=new THREE.DataTexture(pixels,size,size,THREE.RGBAFormat);
 tex.name='Teatro · tarima de madera';tex.colorSpace=THREE.SRGBColorSpace;
 tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.magFilter=THREE.LinearFilter;
 tex.minFilter=THREE.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.anisotropy=4;
 tex.needsUpdate=true;return tex;
}
