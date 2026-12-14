// Recessed spectator-facing leaves visible in the 2011 and 2019 photographs.
export function appendScenicCentralLeaves(batch,keyFor){
 const z=-18.82,y0=2.16,y1=6.02,edge=1.61,s=.026;
 const rect=(arr,a,b,h0,h1,depth)=>arr.push(a,h0,depth,b,h0,depth,b,h1,depth,a,h0,depth,b,h1,depth,a,h1,depth);
 const fields=[],bars=[],joints=[];
 for(const [x0,x1] of [[-edge,-s],[s,edge]]){
  rect(fields,x0,x1,y0,y1,z);
  for(const x of [x0,x1-.074])rect(bars,x,x+.074,y0,y1,z+.021);
  const a=x0+.074,b=x1-.074;
  for(const y of [y0+.032,3.38,4.69,y1-.098])rect(bars,a,b,y,y+.074,z+.019);
 }
 // The gap is a joint; it does not expose a fictitious tunnel in daylight.
 rect(joints,-s,s,y0,y1,z-.012);
 rect(bars,-s,s,y0+.11,y1-.074,z+.029);
 batch.raw(keyFor('frons-scaenae','contemporary','scenicDoorLeaf'),fields,1);
 batch.raw(keyFor('frons-scaenae','contemporary','scenicDoorRail'),bars,.96);
 batch.raw(keyFor('frons-scaenae','contemporary','scenicDoorJoint'),joints,.86);
 // Above the leaves the 2019 front view reads as a darker recessed
 // surface, not daylight. No adjoining wall or aperture is rebuilt.
 const upper=[];rect(upper,-1.67,1.67,y1,7.85,-19.09);
 batch.raw(keyFor('frons-scaenae','contemporary','scenicDoorUpper'),upper,.83);
 return {leaves:2,rows:3,faceZ:z,upperFaceZ:-19.09,bottom:y0,top:y1,halfWidth:edge,
  evidence:['teatro-foto-frons-2011-joanbanjo','teatro-escena-puerta-piaatre-2019'],
  geometry:'photographic approximation of closed faces, no reverse, mechanism or physical access inferred'};
}
