// Visual reading of the exterior pier above the dry ditch. Only vertex
// colour changes: existing stone texture, coping and fixed geometry stay put.
export function ciudadelaNoseFace(tones,key,start,positions,floorA,floorB,topA,topB,tA,tB){
  const weight=t=>Math.max(0,Math.min(1,t-2,8-t));
  const a=weight(tA),b=weight(tB);
  if(!a&&!b)return;
  const mixed=new Map([[floorA,1-.23*a],[floorB,1-.23*b],[topA,1+.03*a],[topB,1+.03*b]].map(([p,t])=>[p.join(','),t]));
  let runs=tones.get(key);
  if(!runs)tones.set(key,runs=[]);
  const values=[];
  for(let i=0;i<positions.length;i+=3)values.push(mixed.get(positions.slice(i,i+3).join(','))??1);
  runs.push([start,values]);
}
export function ciudadelaNoseRaw(batch,key,positions,runs){
  const offset=batch.parts.get(key)?.c.length??0;
  batch.raw(key,positions,1);
  if(!runs?.length)return;
  const colors=batch.parts.get(key).c;
  for(const [start,values] of runs){
    values.forEach((value,i)=>colors.fill(value,offset+start+i*3,offset+start+i*3+3));
  }
}
