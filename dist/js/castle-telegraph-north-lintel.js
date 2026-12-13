// L2_32: vertically set bricks on the documented north upper lintel.
export function appendTelegraphNorthLintel({batch,brick,p,base,half,thick}){
 const count=11,span=.69,spacing=span/count;
 for(let i=0;i<count;i++){
  const x=p.x-span/2+spacing*(i+.5),shade=.82+.17*((i*7)%11)/10;
  batch.box(brick,x,base+4.496,p.z-half-.059,spacing-.006,.171,.010,0,shade);
  if(i>0&&i<count-1){
   batch.box(brick,x,base+4.396,p.z-half+thick/2,spacing-.006,.008,thick-.025,0,shade*.92);
  }
 }
}
