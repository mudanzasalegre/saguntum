// A named OSM way can be split between adjoining visits. Keep its grading,
// obstacles and uncovered bends, trimming only the generic road *drawing*.
// Attach ownership to live groups so a phone without a given detailed scene
// still draws the original road through that part of the town.
const sources=new WeakMap();
const wayId=id=>String(id??'').replace(/^way\//,'').split(':')[0];
export function registerDrawnWays(group,data,project){
 const parts=[];
 for(const road of data.roads||[]){
  if(road.area==='yes'||!Array.isArray(road.coordinates)||!road.id)continue;
  if(!road.sourceId&&!String(road.id).includes('-fragment'))continue;
  const way=wayId(road.sourceId||String(road.id).split('-fragment')[0]);
  const points=road.coordinates.map(p=>project(...p));
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i];
   if(Math.hypot(a.x-b.x,a.z-b.z)>.02)parts.push({a,b,way});
  }
 }
 if(parts.length)sources.set(group,parts);
}
export function localDrawing(urban,...roots){
 const byId=new Map();
 for(const group of roots)group?.traverse(o=>{
  const list=sources.get(o);
  if(list)for(const part of list){
   if(!byId.has(part.way))byId.set(part.way,[]);
   byId.get(part.way).push(part);
  }
 });
 if(!byId.size)return urban;
 const segments=[];
 for(const segment of urban.segments){
  const {road,a,b}=segment;
  const parts=byId.get(wayId(road.osmId||road.id));
  if(!parts||road.kind==='steps'||road.bridge&&road.bridge!=='no'){segments.push(segment);continue;}
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
  const dist=p=>Math.abs((p.x-a.x)*uz-(p.z-a.z)*ux),along=p=>(p.x-a.x)*ux+(p.z-a.z)*uz;
  // Match a collinear subsegment only, including reversed fragments.
  const ranges=[];
  for(const p of parts){
   if(dist(p.a)>.062||dist(p.b)>.062)continue;
   const l=along(p.a),r=along(p.b),start=Math.max(0,Math.min(l,r)),end=Math.min(len,Math.max(l,r));
   if(end>start+.001)ranges.push([start,end]);
  }
  if(!ranges.length){segments.push(segment);continue;}
  ranges.sort((p,q)=>p[0]-q[0]);
  const point=s=>({x:a.x+ux*s,z:a.z+uz*s});
  const height=s=>segment.y0+(segment.y1-segment.y0)*(s/len);
  let u=0;
  const keep=v=>{
   if(v>u+.018)segments.push({...segment,a:point(u),b:point(v),y0:height(u),y1:height(v)});
  };
  for(const [start,end]of ranges){keep(start);u=Math.max(u,end);}
  keep(len);
 }
 return {...urban,segments};
}
