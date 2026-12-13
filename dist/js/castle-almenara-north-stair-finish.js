// North adarve flight, Almenara. From Ricsol 24 and Mike1979 Russia
// (2014): lower horizontal treads shade darker than the faces below.
// The palette interprets diffuse contrast, not the shadows from a photo.
const WALK_TONE=[.64,.72,.68,.75,.70,.78,.74,.79];
export function addAlmenaraNorthStep(batch,key,geometry,finishIndex){
 const start=batch.parts.get(key)?.c.length??0,faces=.91+(finishIndex%3)*.016;
 batch.box(key,...geometry,faces);
 const p=batch.parts.get(key);if(!p)return;
 const tread=WALK_TONE[finishIndex%WALK_TONE.length];
 for(let i=start;i<p.c.length;i+=3){
  if(p.n[i+1]<.99)continue;
  p.c[i]=tread;p.c[i+1]=tread;p.c[i+2]=tread*.982;
 }
}
