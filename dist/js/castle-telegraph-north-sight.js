// North exterior, IPCE L2_32 and Emilio Borque (COIT). The mouth is east
// of the upper window (left when looking at the façade). The photo shows
// the returns, but not the full thickness or the exact dimensions.
export const TELEGRAPH_NORTH_SIGHT=Object.freeze({
  x:.612, y:3.88, width:.132, height:.166, depth:.112,
});
export function appendTelegraphNorthSight({batch,stone,brick,p,base,half,thick,opening,height}){
  const n=TELEGRAPH_NORTH_SIGHT,face=-half;
  const xl=n.x-n.width/2,xr=n.x+n.width/2,yl=n.y-n.height/2,yr=n.y+n.height/2;
  const rect=(key,x0,x1,y0,y1,z0,z1,tint=.97)=>batch.box(
    key,p.x+(x0+x1)/2,base+(y0+y1)/2,p.z+(z0+z1)/2,x1-x0,y1-y0,z1-z0,0,tint,
  );
  for(const [x0,x1]of[[opening/2,xl],[xr,half]])rect(stone,x0,x1,0,height,face,face+thick);
  for(const [y0,y1]of[[0,yl],[yr,height]])rect(stone,xl,xr,y0,y1,face,face+thick);
  // A shallow reading, closed behind the recess rather than a new view through
  // the tower. Dark tone models the shadow, not a blocking stone with a date.
  rect(stone,xl,xr,yl,yr,face+n.depth,face+thick,.60);
  // Thin brick edges are close to flush with the surrounding courses.
  for(const [x0,x1]of[[xl-.016,xl],[xr,xr+.019]])rect(brick,x0,x1,yl,yr,face-.008,face+.015,.92);
  rect(brick,xl-.016,xr+.019,yr,yr+.016,face-.008,face+.019,.97);
  rect(brick,xl-.016,xr+.019,yl-.023,yl,face-.010,face+.016,.90);
}
