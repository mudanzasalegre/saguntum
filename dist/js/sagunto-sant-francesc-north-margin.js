// Sant Francesc, western-central arc 87555750:7. The north parcelary
// margin already exists, but its generic asphalt conflicts with the pale
// walkway in the 2022 ground views and cached PNOA. Change only the
// existing south-facing side of this exact polygon, not the western return.
const ring=[1025,600,1017,763,1006,1022,1347,963,1346,988,998,1054,1002,1006,1027,541];
const C=[3100.6,-897.8],F=[3099.8,-894.6],D=[3134.7,-903.7];
const d=[F[0]-C[0],F[1]-C[1]],signed=(x,z)=>d[0]*(z-C[1])-d[1]*(x-C[0]);
const sign=Math.sign(signed(...D)),len=Math.hypot(D[0]-C[0],D[1]-C[1]),ux=(D[0]-C[0])/len,uz=(D[1]-C[1])/len;

export function isSantFrancescNorthMargin(origin,polygon,sidewalk){
 return !sidewalk&&origin?.length===2&&origin[0]===3000&&origin[1]===-1000&&
  polygon?.length===1&&polygon[0]?.length===ring.length&&polygon[0].every((v,i)=>v===ring[i]);
}

// Clip the already emitted triangles, interpolate their actual heights and
// original UVs at the cut. Neither border nor kerb height is invented.
export function finishSantFrancescNorthMargin(start,pos,uv,profiles,indices){
 const source=indices.slice(start);
 if(!source.length||source.length%3||
   source.some(i=>profiles[i*4]!==0||profiles[i*4+1]!==4.04||profiles[i*4+2]!==0||profiles[i*4+3]!==6))return false;
 const point=i=>({i,x:pos[i*3],y:pos[i*3+1],z:pos[i*3+2],u:uv[i*2],v:uv[i*2+1]});
 const sd=p=>sign*signed(p.x,p.z);
 const clip=(poly,inside)=>{
  const out=[],k=inside?1:-1;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],b=poly[(i+1)%poly.length],sa=sd(a),sb=sd(b);
   if(k*sa>=0)out.push(a);
   if(sa*sb<0){const t=sa/(sa-sb),p={};for(const n of ['x','y','z','u','v'])p[n]=a[n]+(b[n]-a[n])*t;out.push(p);}
  }
  return out;
 };
 const area=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z);
 const emitted=[],newPos=[],newUv=[],newProfiles=[],reuse=new Map();
 function vertex(p,inside){
  if(!inside&&p.i!==undefined)return p.i;
  const key=p.i===undefined?null:p.i+':'+inside;
  if(key!==null&&reuse.has(key))return reuse.get(key);
  const i=pos.length/3+newPos.length/3;newPos.push(p.x,p.y,p.z);
  newUv.push(inside?p.x*ux+p.z*uz:p.u,inside?p.z*ux-p.x*uz:p.v);
  newProfiles.push(inside?1:0,inside?2.24:4.04,0,inside?5:6);
  if(key!==null)reuse.set(key,i);return i;
 }
 for(let i=0;i<source.length;i+=3){
  const tri=source.slice(i,i+3).map(point),ds=tri.map(sd);
  if(ds.every(v=>v<=0)){emitted.push(...source.slice(i,i+3));continue;}
  for(const inside of [false,true]){
   const poly=clip(tri,inside);
   for(let j=1;j+1<poly.length;j++)if(Math.abs(area(poly[0],poly[j],poly[j+1]))>1e-8)
    emitted.push(vertex(poly[0],inside),vertex(poly[j],inside),vertex(poly[j+1],inside));
  }
 }
 if(!newProfiles.length||!emitted.length)return false;
 pos.push(...newPos);uv.push(...newUv);profiles.push(...newProfiles);indices.splice(start,source.length,...emitted);
 return true;
}
