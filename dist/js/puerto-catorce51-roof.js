// RC8541310YJ3984B part3, rear body of Catorce de Abril 51.
// CNIG 2023 inner 0.5 m cells fit two opposed roof planes, with ridge
// verified in separated holdouts. Stock ortho corroborates this independent
// roof body. Do not infer solar hardware, roof finish, facade or new floors.
const target={"id":"cat-8541310YJ3984B_part3-0","height":12,"heightSource":"lidar","usage":"residential","levels":4,"roofColor":"#998d80","rings":[[[8428.3,1025.2],[8421.4,1021.1],[8419,1025.1],[8417.9,1026.9],[8424.7,1031]]]},
 profile=["cat-8541310YJ3984B_part3-0","s/s/s/s/s",null,null,2000,"mcb25"],
 aerial=["8541310YJ3984B_part3-0",120,10063232,0,[[857,50,843,42,836,54,849,62]]];
const sector='16_2',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const center=[8423.1,1026.05],coefficients=[[20.35401530146393,-0.17401410850235188,0.274351908058177],[20.109104054396852,0.16735458239318934,-0.25356346975358485]];
const height=(p,co)=>co[0]+co[1]*(p[0]-center[0])+co[2]*(p[1]-center[1]);
const crest=p=>height(p,coefficients[0])-height(p,coefficients[1]);
const at=p=>Math.min(...coefficients.map(co=>height(p,co)));
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function cuts(a,b){const u=crest(a),v=crest(b);return u*v<0&&u/(u-v)>.00001&&u/(u-v)<.99999?[u/(u-v)]:[]}
function peak(ring){return Math.max(...ring.flatMap((a,i,r)=>[at(a),...cuts(a,r[(i+1)%r.length]).map(t=>at(mix(a,r[(i+1)%r.length],t)))]))}
function clipped(poly,sign){
 const out=[];for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],d=sign*crest(a),e=sign*crest(b);
  if(d>=-1e-8)out.push(a);if((d<-1e-8&&e>1e-8)||(d>1e-8&&e<-1e-8))out.push(mix(a,b,d/(d-e)));
 }
 return out.filter((p,i,r)=>Math.hypot(p[0]-r[(i+r.length-1)%r.length][0],p[1]-r[(i+r.length-1)%r.length][1])>1e-7);
}
function plan(ring){
 const top=peak(ring);
 return {top,at,cuts,section:{finish:'neutral',at,wallAt:()=>at,inside:()=>true,rear:()=>top,cuts,emit(triangles,face){for(const tri of triangles)for(const sign of [-1,1]){
  const polygon=clipped(tri,sign);if(polygon.length>=3)face(polygon,polygon.map(at),'rear');
 }}}};
}
const datumOK=(floor,high)=>Number.isFinite(floor)&&Number.isFinite(high)&&floor>=6.99&&floor<=7.01&&high>=floor&&high<=7.01;
export function catorce51Local(b,rings,fabric,floor,high,overview=false){
 if(b.id!==target.id||b.height!==target.height||b.levels!==target.levels||b.usage!==target.usage||b.heightSource!==target.heightSource||b.roofColor!==target.roofColor||
 !same(b.rings,target.rings)||!same(rings,target.rings)||(!same(fabric,profile)&&!(overview===true&&fabric==null))||!datumOK(floor,high))return null;
 return plan(rings[0]);
}
// Retained exact P3 row only. Adjacent P2 old far row has small positive
// overlaps with neighbours: do not restore P1/P2 or alter any other parcel.
export function withCatorce51Aerial(parcels,key,heightAt){
 if(key!=='aerial-puerto')return null;
 const matches=[];for(const[k,rs]of Object.entries(parcels))for(const r of rs)if(r[0]===aerial[0]||r[0]===':'+target.id)matches.push([k,r]);
 if(matches.length!==1||matches[0][0]!==sector||!same(matches[0][1],aerial))return null;
 const ring=aerial[4][0].flatMap((v,i)=>i%2===0?[[8000+v/2,1000+aerial[4][0][i+1]/2]]:[]);
 const g=ring.map(p=>heightAt(...p)).sort((a,b)=>a-b);
 if(!g.every(Number.isFinite)||!datumOK(g[g.length>>1],g.at(-1)))return null;
 return new Map([[matches[0][1],plan(ring)]]);
}
