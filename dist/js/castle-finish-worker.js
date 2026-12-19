// Generate the original finishes with the same floating-point calculations
// as the synchronous path. Only the pixel buffers cross threads.
import {CASTLE_TEXTURE_METRES,createCastleTexture} from './castle-materials.js';

const finishes=new Map(),buffers=[],batch={};
for(const kind of Object.keys(CASTLE_TEXTURE_METRES)){
 const texture=createCastleTexture(kind,batch);
 const {name,wrapS,wrapT,magFilter,minFilter,colorSpace,anisotropy,flipY,
  generateMipmaps,userData,format,type,premultiplyAlpha}=texture;
 const {data,width,height}=texture.image;
 finishes.set(kind,{data,width,height,settings:{name,wrapS,wrapT,magFilter,minFilter,
  colorSpace,anisotropy,flipY,generateMipmaps,userData,format,type,premultiplyAlpha}});
 buffers.push(data.buffer);
}
self.postMessage(finishes,buffers);
self.close();
