// Two thin horizontal profiles are visible through each large opening on
// the stage side. No glazing is implied and the high clerestory is separate.
export function appendTheatreScenicWindowBars(batch,key,windows,z){
 for(const {x,width,bottom,height} of windows){
  for(const fraction of [.31,.65]){
   batch.box(key,x,bottom+height*fraction,z,width+.016,.044,.075,0,.91);
  }
 }
}
