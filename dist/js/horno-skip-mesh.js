// The municipal photographs of June 2015 show four faces of open galvanized
// fencing above the blue shell, not glazing. The pitch is interpretative.
export const HORNO_SKIP_MESH=Object.freeze({color:'#adb6ae',pitch:.078,halfBand:.006,height:1.34,bottomOffset:.63,faces:4});

// Clip a diagonal ribbon in panel coordinates, so it leaves no loose ends
// outside the existing cabin. A single batch is shared by both render paths.
function clip(poly,slope,direction,limit){
 const value=([u,y])=>direction*(y-u*slope-limit);
 const result=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],A=value(a),B=value(b);
  if(A<=0)result.push(a);
  if((A<=0)!==(B<=0)){const t=A/(A-B);result.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
 }
 return result;
}
export function emitHornoSkipMesh(centerX,cabinY,emit){
 const {pitch,halfBand,height,bottomOffset}=HORNO_SKIP_MESH,bottom=cabinY+bottomOffset;
 for(const [half,point]of [
  [.86,(u,y)=>[centerX+u,bottom+y,-1.4]], [.86,(u,y)=>[centerX-u,bottom+y,1.4]],
  [1.355,(u,y)=>[centerX-.9,bottom+y,-u]], [1.355,(u,y)=>[centerX+.9,bottom+y,u]]
 ]){
  const panel=[[-half,0],[half,0],[half,height],[-half,height]],p=[];
  for(const slope of [-1,1]){
   for(let j=Math.floor(-half/pitch);j<=Math.ceil((height+half)/pitch);j++){
    const offset=(j+.26)*pitch;
    const plus=clip(panel,slope,1,offset+halfBand),ribbon=clip(plus,slope,-1,offset-halfBand);
    for(let i=1;i+1<ribbon.length;i++)p.push(...point(...ribbon[0]),...point(...ribbon[i]),...point(...ribbon[i+1]));
   }
  }
  emit(p);
 }
}
