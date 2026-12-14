// Re-orient the reused brick map on the two existing segmental arch faces.
// Only arch UVs change. The twelve drawn segments are not an inventory count.
export function registerCiudadelaArchUV(runs,key,start,positions,corners,index){
 const slot=.06,base=index/7;
 const uv=[[base+slot/7,.022],[base+(1+slot)/7,.022],
           [base+(1+slot)/7,.047],[base+slot/7,.047]];
 const byPoint=new Map(corners.map((p,i)=>[p.join(','),uv[i]]));
 const values=[];
 for(let i=0;i<positions.length;i+=3){
  const pair=byPoint.get(positions.slice(i,i+3).join(','));
  if(!pair)throw Error('Arch UV requires the original radial face');
  values.push(...pair);
 }
 if(!runs.has(key))runs.set(key,[]);
 runs.get(key).push([start/3*2,values]);
}
export function applyCiudadelaArchUV(batch,key,offset,runs){
 if(!runs?.length)return;
 const dst=batch.parts.get(key).uv;
 for(const [start,values] of runs)
  for(let i=0;i<values.length;i++)dst[offset+start+i]=values[i];
}
