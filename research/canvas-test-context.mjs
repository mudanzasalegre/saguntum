// Geometry-only Node checks do not rasterise the materials. Retain image
// dimensions and typed RGBA buffers so the production texture code can run.
export function canvasTestContext(){
 const image=(width,height)=>({width,height,data:new Uint8ClampedArray(width*height*4)});
 const gradient=()=>({addColorStop(){}});
 return new Proxy({
   createImageData:image,getImageData:(_x,_y,width,height)=>image(width,height),
   createLinearGradient:gradient,createRadialGradient:gradient,
   measureText:text=>({width:String(text).length*8})
 },{get:(obj,key)=>obj[key]??(()=>{})});
}
