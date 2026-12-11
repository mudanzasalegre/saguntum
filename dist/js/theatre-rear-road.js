// Plan EP.01 (exp. 8/25-C), with surface observed in D01, PDF 33–35.
// Keep the observed, theatre-side leg only. The other leg of the same
// OSM way is spatially close; a bounding box or a global tag is not enough.
export const THEATRE_REAR_ROAD='163560117';
export const theatreRearRoadControl=Object.freeze([
  [-.2783982,39.6765736],[-.2782434,39.676527],[-.2781663,39.6765038],
  [-.2778958,39.6764474],[-.2777995,39.6764302],[-.2776311,39.6764095],
  [-.2775645,39.6764103]
].map(Object.freeze));

export function theatreRearRoadCoverage(project){
 const line=theatreRearRoadControl.map(c=>project(...c));
 const pieces=line.slice(1).map((b,i)=>{
  const a=line[i],dx=b.x-a.x,dz=b.z-a.z;
  return {a,dx,dz,s:dx*dx+dz*dz};
 }).filter(x=>x.s>1e-8);
 return (road,x,z)=>{
  if(String(road?.osmId??road?.id)!==THEATRE_REAR_ROAD||road.kind!=='service'||road.bridge==='yes'||road.tunnel==='yes')return false;
  return pieces.some(({a,dx,dz,s},i)=>{
   const u=x-a.x,v=z-a.z,t=(u*dx+v*dz)/s;
   if((i===0&&t<0)||(i===pieces.length-1&&t>1))return false;
   const c=Math.max(0,Math.min(1,t));
   return (u-c*dx)**2+(v-c*dz)**2<.40**2;
  });
 };
}
