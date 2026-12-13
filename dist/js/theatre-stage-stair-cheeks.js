// Grassi–Portaceli, sección A–A, and opposite views by Chen Hao (DSC6403/6410).
// The brick cheek sits beneath this model's existing treads, outside the aditus.
// This is a conservative reading of visible surfaces, not a reconstruction of
// the hidden fill or a new climbable surface.
export const STAGE_SIDE_STAIR=Object.freeze({
  count:17, firstX:23.4, firstY:.22, run:.49, rise:.31,
  z:-5.65, treadWidth:.51, treadHeight:.32, treadDepth:1.55,
  skinDepth:1.53, floor:.006
});

export function appendStageStairCheek(batch,key,sign){
  if(sign!==-1&&sign!==1)throw new RangeError('Stage side must be −1 or 1');
  const s=STAGE_SIDE_STAIR, points=[];
  const front=s.z+s.skinDepth/2,back=s.z-s.skinDepth/2;
  const x0=s.firstX-s.treadWidth/2,x1=s.firstX+s.run*(s.count-1)+s.treadWidth/2;
  const point=(x,y,z)=>[sign*x,y,z];
  const quad=(a,b,c,d)=>sign>0?points.push(...a,...b,...c,...a,...c,...d):points.push(...a,...c,...b,...a,...d,...c);
  let prev=s.floor;
  for(let n=0;n<s.count;n++){
    const x=s.firstX+n*s.run,a=n?x-s.run/2:x0,b=n<s.count-1?x+s.run/2:x1;
    const h=s.firstY+n*s.rise-s.treadHeight/2+.011;
    quad(point(a,s.floor,front),point(b,s.floor,front),point(b,h,front),point(a,h,front));
    quad(point(b,s.floor,back),point(a,s.floor,back),point(a,h,back),point(b,h,back));
    quad(point(a,h,front),point(b,h,front),point(b,h,back),point(a,h,back));
    quad(point(a,prev,back),point(a,prev,front),point(a,h,front),point(a,h,back));
    prev=h;
  }
  quad(point(x1,s.floor,front),point(x1,s.floor,back),point(x1,prev,back),point(x1,prev,front));
  quad(point(x0,s.floor,back),point(x1,s.floor,back),point(x1,s.floor,front),point(x0,s.floor,front));
  batch.raw(key,points,.94);
  return {side:sign===1?'east':'west',treadsPreserved:s.count,body:'interpretive visible brick cheeks',opensNoNewRoute:true};
}
