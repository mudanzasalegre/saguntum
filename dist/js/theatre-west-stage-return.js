// Inner western return photographed by Chen Hao (DSC6356, 6403, 6406).
// The width hierarchy and two grilles are clear, but no as-built survey is
// available for individual bars or the rectangular patch near the canopy.
const openings=[
  {x:0,width:2,bottom:1.2,height:3.5},
  {x:0,width:.93,bottom:8.73,height:2.02,bars:5},
  {x:0,width:1.58,bottom:14.12,height:1.76,bars:10},
  {x:0,width:.84,bottom:17.75,height:1.14},
];
export function westStageOpenings(){return openings.map(o=>({...o}));}

export function appendWestStageReturn(batch,{metal,concrete},wallX,z){
  const grillX=wallX+.105;
  for(const {width:w,bottom:y,height:h,bars} of openings.slice(1,3)){
    const outer=w/2-.022,mid=y+h/2;
    for(const sign of [-1,1]){
      batch.box(metal,grillX,y+(sign>0?h-.024:.024),z,.035,.034,w-.024,0,.76);
      batch.box(metal,grillX,mid,z+sign*outer,.036,h-.049,.029,0,.79);
    }
    for(let i=1;i<=bars;i++)batch.box(metal,grillX,mid,z-outer+2*outer*i/(bars+1),.027,h-.057,.019,0,.82);
    // DSC6406 shows the cross member of the wider grille. Do not copy it
    // to the narrow slit where its profile is not clear.
    if(bars>5)batch.box(metal,grillX+.012,mid+.045,z,.032,.022,w-.034,0,.84);
  }
  const {width:w,bottom:y,height:h}=openings[3];
  // The pale panel/reveal near the canopy is not a verified open window.
  // Its backing closes the recess; no through view or access is created.
  batch.box(concrete,wallX+.006,y+h/2,z,.24,h+.018,w+.018,0,.87);
  for(const sign of [-1,1]){
    batch.box(metal,wallX+.136,y+h/2,z+sign*(w*.5-.013),.024,h-.024,.018,0,.93);
    batch.box(metal,wallX+.136,y+(sign>0?h-.014:.014),z,.024,.018,w-.016,0,.93);
  }
  return {side:'west-inner-return',recessedGrilles:2,upperRecessThrough:false,lowerPassageUnchanged:true};
}
