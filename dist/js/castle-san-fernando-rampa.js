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

// Model-only anchors visible at the low ascent; no support function inferred.
export function appendSanFernandoRampAnchor(batch,key,axis,placement,upper,u){
 const p=placement(axis,u,.10,upper),bottom=p[1]-.018,top=p[1]+.045,reach=.10,minAcross=.015,maxAcross=.185;
 const ring=y=>[[u-reach,minAcross],[u+reach,minAcross],[u+reach,maxAcross],[u-reach,maxAcross]].map(([along,across])=>placement(axis,along,across,y));
 const corners=[...ring(bottom),...ring(top)],vertices=[];
 for(const i of [4,5,6,4,6,7,0,3,2,0,2,1,0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7])vertices.push(...corners[i]);
 batch.raw(key,vertices,.88);
 return {u,x:p[0],z:p[2],bottom,top};
}
