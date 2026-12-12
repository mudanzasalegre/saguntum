// Exposed, darker masonry under the path (Ricsol view 74). Reuse the two
// existing downhill triangles, without moving the path, rail or wall footprint.
// Ricsol view 74 distinguishes the pale upper contact from the darker
// exposed toe. The original top surface is kept; no curb or stones are added.
const rim=[4,5,6,4,6,7];
const body=[0,3,2,0,2,1,0,1,5,0,5,4,1,2,6,1,6,5,3,0,4,3,4,7];
const outer=[2,3,7,2,7,6];
export function splitSanFernandoRamp({batch,axis,start,end,placement,foundation,upper,stone,foot,crest=stone}){
  if(end-start<.001)return false;
  const lower=[[start,-.31],[end,-.31],[end,.40],[start,.40]].map(([u,v])=>placement(axis,u,v,foundation));
  const top=[[start,-.15],[end,-.15],[end,.36],[start,.36]].map(([u,v])=>placement(axis,u,v,upper));
  const points=lower.concat(top);
  batch.raw(crest,rim.flatMap(i=>points[i]),crest===stone?.82:.94);
  batch.raw(stone,body.flatMap(i=>points[i]),.82);
  batch.raw(foot,outer.flatMap(i=>points[i]),.59);
  return true;
}
