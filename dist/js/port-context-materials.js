import * as T from 'three';
import {pavingTexture} from './street-materials.js';
import {leafPrint} from './context-trees.js';
import {windowSheet} from './context-joinery.js';

// Half-lap courses, 250 x 62.5 mm including mortar. The texture covers
// 2 metres in either direction, in the local coordinates of each facade.
let masonry;
function brick(){
 if(!masonry){
  const n=384,pixels=new Uint8ClampedArray(n*n*4);
  let seed=127;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  const courses=Array.from({length:256},()=>noise()*48);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const row=Math.floor(y/12),u=(x+row%2*24)%n,v=y%12;
   const bed=Math.min(v,11-v,u%48,47-u%48),i=(y*n+x)*4;
   const c=courses[row*8+Math.floor(u/48)],shade=bed<1?199:bed===1?184:218;
   const l=shade+(bed<1?noise()*17:c+noise()*24);
   pixels[i]=l;pixels[i+1]=l+(bed<1?37:-c*.12);
   pixels[i+2]=l+(bed<1?63:-c*.22);pixels[i+3]=255;
  }
  masonry=new T.DataTexture(new Uint8Array(pixels.buffer),n,n);
  masonry.name='Aparejo · ladrillo visto a soga';
  masonry.wrapS=masonry.wrapT=T.RepeatWrapping;masonry.anisotropy=4;
  masonry.magFilter=T.LinearFilter;masonry.minFilter=T.LinearMipmapLinearFilter;
  masonry.generateMipmaps=true;masonry.needsUpdate=true;
 }
 return masonry.clone();
}

export function portMaterials(gardens=true){
 const maps={
  asphalt:pavingTexture('asphalt'),paving:pavingTexture('paving'),
  gravel:pavingTexture('path'),concrete:pavingTexture('render'),roof:pavingTexture('paving'),
  'residential-brick':brick(),'residential-plinth':pavingTexture('limestone'),
  'residential-window':windowSheet(),'leaf-crown':leafPrint()
 };
 // The contours already have UVs constructed with a 2 m period.
 maps.paving.repeat.set(.625,.625);
 maps.roof.repeat.set(.78,.78);
 if(gardens){maps.garden=pavingTexture('grass');maps.earth=pavingTexture('path');}
 return maps;
}
