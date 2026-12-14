import {refineAntiquariumInsideWall} from './antiquarium-plaza-fabric.js';
// Subdivide the existing façade boxes without changing their envelope.
// Only the face towards the plaza changes finish below the eaves.
export function antiquariumWallFront({batch,box,key,world,floor,tx,tz,frontEave}){
 const topOfBand=frontEave-.16,bottomOfBand=topOfBand-.26;
 return (u,w,lo)=>refineAntiquariumInsideWall({batch,key,tx,tz,build:()=>{
  if(w<=0||lo>=frontEave)return;
  const y0=Math.max(lo,bottomOfBand);
  if(y0>lo)box('east-masonry',u,(lo+y0)/2,.19,w,y0-lo,.38,.96);
  if(topOfBand<frontEave)box('east-masonry',u,(topOfBand+frontEave)/2,.19,w,frontEave-topOfBand,.38,.96);
  const c=world(u,.19);
  const p=(a,y,v)=>[c.x+tx*a-tz*v,floor+y,c.z+tz*a+tx*v];
  const ring=y=>[p(-w/2,y,-.19),p(w/2,y,-.19),p(w/2,y,.19),p(-w/2,y,.19)];
  const verts=[...ring(y0),...ring(topOfBand)];
  const quad=([a,b,c,d])=>[...verts[a],...verts[b],...verts[c],...verts[a],...verts[c],...verts[d]];
  batch.raw(key('shelter-grey'),quad([0,4,5,1]),1.10);
  batch.raw(key('east-masonry'),[[1,5,6,2],[2,6,7,3],[3,7,4,0],[4,7,6,5],[0,1,2,3]].flatMap(quad),.96);
 }});
}
