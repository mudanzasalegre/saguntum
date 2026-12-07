// Orthophoto 2025, backed by the 1391866Y tax-relief application.
// The footprint is approximate. No tilt, modules, rack height, or electrical data is inferred.
export const ESCOLA_SOLAR_PART='cat-3457910YJ3935E_part2-0';
const footprint=[[3347.95,-539.65],[3352.05,-539.05],[3351.38,-535.12],[3347.42,-535.73]];
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];

export function emitEscolaSolar({id,toLocal=(x,z)=>[x,z],deckAt,contains,emit}){
  if(id!==ESCOLA_SOLAR_PART)return false;
  const [a,b,c,d]=footprint.map(([x,z])=>toLocal(x,z));
  const xy=(u,v)=>lerp(lerp(a,b,u),lerp(d,c,u),v);
  const corners=[a,b,c,d,xy(.5,.5)];
  if(corners.some(p=>!contains(...p)))return false;
  const height=corners.map(p=>deckAt(...p));
  if(height.some(y=>!Number.isFinite(y))||Math.max(...height)-Math.min(...height)>.05)return false;
  const quad=(u0,v0,u1,v1,lift,tint)=>{
    const points=[xy(u0,v0),xy(u1,v0),xy(u1,v1),xy(u0,v1)];
    emit(points.map(([x,z])=>[x,deckAt(x,z)+lift,z]),tint);
  };
  // Only the perimeter and central split are reasonably visible. This visual
  // lift avoids depth fighting; it does not represent a measured height.
  quad(0,0,1,1,.045,'#535658');
  quad(.023,.026,.477,.974,.055,'#3b4651');
  quad(.509,.026,.977,.974,.055,'#414953');
  return true;
}

// In the Atlas only, these two recorded outlines cross for 0.0077 m² at the
// end of a shared edge. Ignore just this pair, not the adjacent heritage mask
// in general. Position checks make the exception expire if either outline is edited.
const escolaOutline=[[-.2792564,39.6778094],[-.2793109,39.6778113],[-.2792962,39.6778701],
 [-.2792489,39.6778642],[-.2792495,39.6778583],[-.2791709,39.6778505],[-.2791944,39.6777826],[-.2792582,39.677786]];
const adjacentOutline=[[-.2792166,39.677855],[-.2791985,39.67792],[-.2792086,39.6779218],
 [-.2792008,39.6779457],[-.2792269,39.6779505],[-.2792239,39.6779608],
 [-.2791657,39.6779517],[-.2791555,39.6779825],[-.2791257,39.677979],[-.2791709,39.6778505]];
export function isEscolaSharedEdge(id,outline,mask,project){
 if(id!==ESCOLA_SOLAR_PART)return false;
 const matches=(points,geo)=>points.length===geo.length&&geo.every(ll=>{
  const a=project(...ll);
  return points.some(b=>Math.hypot(a.x-b.x,a.z-b.z)<.001);
 });
 return matches(outline,escolaOutline)&&matches(mask,adjacentOutline);
}
