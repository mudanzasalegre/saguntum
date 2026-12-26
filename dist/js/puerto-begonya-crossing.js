// Virgen de Begoña / Nou d'Octubre, crossing OSM 13375955294, tile 8_1 only.
// Stock PNOA orthophoto (0.25 m, flight unspecified) contains four bars;
// R1661 ICV 2025 coverage reaches the junction edge; A54 Aug 2022 confirms street context only. Four bars on stock raster, not an as-built 2026 survey.
// Conservative visible paint; no change to route, road, curb, island or collision.
const O=Object.freeze({"id":13375955294,"kind":"crossing","x":8108.5,"z":1241.51,"heading":2.5824,"width":5.5});
const ROAD=Object.freeze({"id":"157369669:3","osm":157369669,"a":"1675079271","b":"1695882817","points":[[8051,1333.4],[8108.5,1241.5],[8112.7,1234.9]],"kind":"residential","width":5.5,"car":true,"foot":false,"oneway":1,"bridge":false,"name":"Carrer de la Mare de Déu de Begonya","maxspeed":"30"});
// Exact nearby polygons selected without mutating the source street-fronts.
// Permits independent nonlocal sector work; fail closed if local ownership drifts.
const FRONT=[[[[2036,2173,2018,2162,1956,2256,1906,2334,1880,2374,1804,2324,1698,2253,1675,2238,1632,2209,1582,2176,1567,2166,1498,2122,1450,2092,1445,2088,1395,2055,1387,2050,1363,2036,1229,1954,1209,1941,1178,1920,1077,1854,1022,1818,973,1785,926,1753,978,1674,991,1653,1062,1546,1060,1545,912,1770,1010,1836,1065,1872,1166,1938,1197,1959,1217,1972,1352,2054,1376,2069,1383,2073,1433,2106,1438,2110,1486,2140,1556,2184,1570,2194,1620,2227,1663,2256,1686,2271,1792,2342,1886,2404,1924,2345,1974,2268]],[[758,2024,818,2063,885,2106,1208,2316,1230,2330,1289,2370,1352,2413,1450,2479,1470,2492,1471,2493,1503,2514,1568,2558,1631,2600,1707,2651,1717,2647,1762,2590,1762,2589,1780,2561,1806,2522,1818,2503,1851,2452,1833,2440,1820,2461,1800,2492,1788,2510,1762,2550,1744,2577,1731,2596,1710,2628,1643,2582,1580,2540,1515,2496,1483,2475,1482,2474,1462,2461,1364,2395,1301,2352,1242,2312,1220,2298,896,2088,829,2045,769,2006]],[[934,2586,975,2523,1038,2420,860,2298,868,2286,883,2261,738,2168,697,2142,673,2180,590,2310,581,2304,118,3026,149,3046,246,3110,304,3148,333,3166,382,3198,498,3274,522,3236,597,3118,629,3068,682,2984,808,2786,827,2756,828,2754,849,2722,837,2704,835,2703,809,2744,808,2745,790,2775,664,2973,611,3056,579,3106,504,3224,491,3244,394,3180,316,3130,258,3092,161,3028,132,3009,148,2986,184,2931,204,2901,207,2896,252,2828,255,2823,282,2782,304,2748,509,2437,516,2427,581,2330,596,2340,691,2191,704,2172,726,2186,832,2254,854,2268,849,2275,831,2304,844,2313,963,2388,960,2393,1009,2426,957,2511,912,2582,912,2583]]],[[[758,2024,818,2063,885,2106,1208,2316,1230,2330,1289,2370,1352,2413,1450,2479,1470,2492,1471,2493,1503,2514,1568,2558,1631,2600,1707,2651,1682,2661,1671,2664,1661,2642,1629,2610,1589,2591,1557,2587,1394,2484,1144,2323,822,2120,732,2066]],[[934,2586,975,2523,1038,2420,860,2298,868,2286,883,2261,738,2168,697,2142,673,2180,590,2310,581,2304,674,2159,700,2118,790,2172,934,2264,933,2272,1057,2356,1074,2381,1062,2400,944,2588]]],[[1114,1904,1217,1972,1383,2073,1570,2194,1886,2404,2036,2173,2018,2162],[769,2006,758,2024,1208,2316,1450,2479],[934,2586,1038,2420,860,2298,883,2261,697,2142,590,2310,581,2304,118,3026,498,3274,849,2721]]];
// s transverse across the road; lo/hi along the road. Conservative inner
// intervals at approximate .25 m precision; paint orientation and .45 m width.
// The raster does not certify paint edges/occluded ends to centimetres.
export const BEGONYA_BANDS=Object.freeze([[-1.55,-1.75,2.25,8,6],[-0.5,-1.75,2.25,8,6],[0.45,-1.75,2.25,8,6],[1.45,-1.75,2.25,8,8]].map(Object.freeze));
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const exact=(a,b)=>a&&Object.keys(a).length===Object.keys(b).length&&Object.entries(b).every(([k,v])=>same(a[k],v));
// Use existing measured-compatible orientation, 2.5824 radians; preserve OSM road and object heading.
const h=2.5824,C=Math.cos(h),S=Math.sin(h),offset=.006;
const point=(s,t)=>[O.x+s*C+t*S,O.z-s*S+t*C];
export function isReplacedBegonyaCrossing(o){return exact(o,O);}
export function begonyaSource(data,sectorId,fronts){
 if(sectorId!=='8_1'||!Array.isArray(data?.roads)||!Array.isArray(data?.objects)||!same(fronts?.origin,[8000,1000])||fronts?.bands?.length!==3)return false;
 const roads=data.roads.filter(r=>r.id===ROAD.id),objects=data.objects.filter(o=>o.id===O.id);
 if(roads.length!==1||!exact(roads[0],ROAD)||objects.length!==1||!exact(objects[0],O))return false;
 const near=fronts.bands.map(polys=>polys.filter(poly=>{
  const v=Array.isArray(poly[0])?poly.flat():poly;
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;
  for(let i=0;i<v.length;i+=2){const x=8000+.1*v[i],z=1000+.1*v[i+1];x0=Math.min(x0,x);z0=Math.min(z0,z);x1=Math.max(x1,x);z1=Math.max(z1,z);}
  return x1>=O.x-10&&x0<=O.x+10&&z1>=O.z-10&&z0<=O.z+10;
 }));
 return same(near,FRONT);
}
function clip(poly,axis,val,increasing){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],u=(a[axis]-val)*(increasing?1:-1),v=(b[axis]-val)*(increasing?1:-1);
  if(u>=-1e-8)out.push(a);
  if((u>1e-8&&v<-1e-8)||(u<-1e-8&&v>1e-8)){const t=u/(u-v);out.push(a.map((x,j)=>x+(b[j]-x)*t));}
 }
 return out;
}
const signedY=([a,b,c])=>(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
// The actual rendered asphalt triangles own height; not terrain tangent,
// estimated kerb height, or a separately raised slab. Clip the paint only.
export function begonyaPaintData(data,sectorId,fronts,geometry){
 if(!begonyaSource(data,sectorId,fronts))return null;
 const p=geometry?.attributes?.position?.array,profile=geometry?.attributes?.streetProfile?.array,idx=geometry?.index?.array;
 if(!p||!profile||!idx||p.length%3||profile.length!==p.length/3*4||idx.length%3)return null;
 const support=[];
 for(let j=0;j<idx.length;j+=3){
  const ii=[idx[j],idx[j+1],idx[j+2]];
  if(!ii.every(i=>i>=0&&i<p.length/3&&profile[i*4]===0&&profile[i*4+3]===8))continue;
  const mode=profile[ii[0]*4+3];
  if(!ii.every(i=>profile[i*4+3]===mode))continue;
  // Broad bbox culls the complete network tile once before small clipping.
  const xs=ii.map(i=>p[i*3]),zs=ii.map(i=>p[i*3+2]);
  if(Math.max(...xs)<O.x-10||Math.min(...xs)>O.x+10||Math.max(...zs)<O.z-10||Math.min(...zs)>O.z+10)continue;
  const q=ii.map(i=>{const [x,y,z]=Array.from(p.subarray(i*3,i*3+3)),dx=x-O.x,dz=z-O.z;return [dx*C-dz*S,dx*S+dz*C,x,y,z];});
  if(!q.every(a=>a.every(Number.isFinite)))return null;
  support.push({mode,q});
 }
 if(!support.length)return null;
 const result=[];
 for(const [s,lo,hi,wantMode,wantTriangles] of BEGONYA_BANDS){
  let positions=[],projected=0,n=0;
  for(const triangle of support){
   let q=triangle.q;
   for(const [axis,val,inc] of [[0,s-.225,true],[0,s+.225,false],[1,lo,true],[1,hi,false]])q=clip(q,axis,val,inc);
   if(q.length<3)continue;
   for(let i=1;i+1<q.length;i++){
    const [a,b,c]=[q[0],q[i],q[i+1]],area=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    if(Math.abs(area)<1e-9)continue;
    if(triangle.mode!==wantMode)return null;
    const v=[a,b,c].map(q=>[q[2],q[3]+offset,q[4]]);
    if(signedY(v)<0)[v[1],v[2]]=[v[2],v[1]];
    positions.push(...v.flat());projected+=Math.abs(area)/2;n++;
   }
  }
  const expected=.45*(hi-lo);
  if(n!==wantTriangles||Math.abs(projected-expected)>1e-7)return null;
  // Test exactly the format the two renderers consume. No degenerate or
  // backwards face from metre-scale Float32 rounding.
  const packed=new Float32Array(positions);let packedArea=0;
  for(let i=0;i<packed.length;i+=9){
   const a=[...packed.subarray(i,i+3)],b=[...packed.subarray(i+3,i+6)],c=[...packed.subarray(i+6,i+9)],ny=signedY([a,b,c]);
   if(!Number.isFinite(ny)||ny<=1e-10)return null;
   packedArea+=ny*.5;
  }
  if(Math.abs(packedArea-expected)>.001)return null;
  // Furniture ownership is checked at more than only the centre, because
  // some measured bars are longer than the old stock prop.
  const samples=[];
  const intervals=Math.ceil((hi-lo)/.75);
  for(let j=0;j<=intervals;j++)for(const u of [-.225,0,.225])samples.push(point(s+u,lo+(hi-lo)*j/intervals));
  result.push({s,lo,hi,positions:packed,area:packedArea,triangles:n,mode:wantMode,samples});
 }
 return result;
}
export function createBegonyaCrossing({T,data,sectorId,fronts,geometry,heritage,avenues}){
 const rows=begonyaPaintData(data,sectorId,fronts,geometry);
 if(!rows)return null;
 let material;
 const group=new T.Group(),parts=[];
 try{
  material=new T.MeshStandardMaterial({color:'#dcdcd2',roughness:.96,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  group.name="Mare de Déu de Begonya · cuatro bandas contrastadas";
  group.userData={replaces:[O.id],sourceWay:ROAD.id,bands:rows.length,triangles:rows.reduce((n,r)=>n+r.triangles,0)};
  for(const r of rows){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(r.positions,3));g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name="Mare de Déu de Begonya · banda contrastada "+(parts.length+1);
   mesh.receiveShadow=true;mesh.castShadow=false;mesh.userData={s:r.s,lo:r.lo,hi:r.hi,surfaceMode:r.mode};
   group.add(mesh);parts.push({mesh,samples:r.samples});
  }
 }catch(error){
  group.traverse(o=>o.geometry?.dispose());material?.dispose();return null;
 }
 let last;
 const refresh=key=>{
  const revision=(key??'')+'/'+(avenues?.stats?.revision??0);
  if(revision===last)return;
  last=revision;
  const covered=!!avenues?.covers?.(O.x,O.z);
  for(const {mesh,samples} of parts)mesh.visible=!covered&&!samples.some(([x,z])=>heritage?.isReplaced?.('',x,z)||heritage?.ownsFurniture?.(x,z)||avenues?.covers?.(x,z));
 };
 refresh();
 return {group,refresh,disposeMaterial:()=>material.dispose()};
}
