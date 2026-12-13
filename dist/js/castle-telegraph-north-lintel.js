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

// Brick corners are visibly interrupted by pale irregular blocks. Preserve
// the previous corner envelope and do not assume the hidden SW bond.
const surveyReadings={
 '-1:-1':[3,6,9,13,16,19],
 '1:-1':[2,6,9,13,17,20],
 '1:1':[2,3,6,13,16,20]
};
export function appendTelegraphMixedQuoins({batch,brick,stone,p,base,half}){
 const send=(kind,x,y,z,w,h,d,tint=.97)=>batch.box(kind,p.x+x,base+y,p.z+z,w,h,d,0,tint);
 for(const x of [-1,1])for(const z of [-1,1])for(let row=0;row<22;row++){
  const y=.13+row*.255,w=row%2?.42:.62,zf=z*(half+.008),xf=x*(half+.008);
  const x0=x*(half-.20),z0=z*(half-.20);
  if(!surveyReadings[x+':'+z]?.includes(row)){
   send(brick,x0,y,zf,w,.225,.055);send(brick,xf,y,z0,.055,.225,w);continue;
  }
  // One pale block turns the corner, then gives way to brick. The vertical
  // facets vary but stay below the original quoin row height at both ends.
  const length=w*(.59+(row%4)*.068),local=(w-length)/2,h=.205+(row%3)*.008;
  const shade=1.09+(row%5)*.046;
  send(stone,x0+x*local,y,zf,length,h,.055,shade);
  send(stone,xf,y,z0+z*local,.055,h,length,shade*.97);
  const remain=w-length;
  send(brick,x0-x*length/2,y,zf,remain,.225,.055,.94);
  send(brick,xf,y,z0-z*length/2,.055,.225,remain,.94);
 }
}

// The inter-floor cordon shows two narrow shadow lines in the opposite
// COIT/Ricsol views. The profile is interpreted inside the old band envelope.
export const TELEGRAPH_CORDON=Object.freeze([
  Object.freeze({y:2.642,height:.053,out:.043,tint:.86}),
  Object.freeze({y:2.700,height:.064,out:.105,tint:.98}),
  Object.freeze({y:2.757,height:.056,out:.061,tint:1.04}),
]);
export function appendTelegraphCordon({batch,brick,p,base,half}){
  const inner=half-.020;
  for(const {y,height,out,tint} of TELEGRAPH_CORDON){
    const outside=half+out,center=(inner+outside)/2,depth=outside-inner;
    for(const sign of [-1,1]){
      batch.box(brick,p.x,base+y,p.z+sign*center,outside*2,height,depth,0,tint);
      batch.box(brick,p.x+sign*center,base+y,p.z,depth,height,inner*2,0,tint);
    }
  }
}
