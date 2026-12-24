// General Prim / América, crossing OSM 13375956773, tile 8_1 only.
// Stock PNOA orthophoto (0.25 m, flight unspecified) contains four bars;
// Aug 2022 panorama corroborates the crossing's location, not current metric edges.
// Conservative visible paint; no change to route, road, curb, island or collision.
const O=Object.freeze({"id":13375956773,"kind":"crossing","x":8013.24,"z":1442.19,"heading":0.456,"width":5.5});
const ROAD=Object.freeze({"id":"157369640:9","osm":157369640,"a":"157369640/1695882823/1695882809/8000.00/1428.60","b":"1686955125","points":[[8000,1428.6],[8003.9,1431.8],[8010.6,1437.5],[8013.2,1442.2],[8014,1444.4],[8016.5,1455.8]],"kind":"residential","width":5.5,"car":true,"foot":false,"oneway":1,"bridge":false,"name":"Carrer del General Prim","maxspeed":"30"});
// Exact nearby polygons selected without mutating the source street-fronts.
// Permits independent nonlocal sector work; fail closed if local ownership drifts.
const FRONT=[[[[59,4273,79,4300,133,4334,181,4364,206,4368,213,4373,221,4375,139,4321,107,4300,32,4238,54,4270]]],[],[]];
// s transverse across the road; lo/hi along the road. Conservative inner
// intervals at approximate .25 m precision; paint orientation and .45 m width.
// The raster does not certify paint edges/occluded ends to centimetres.
export const GENERAL_PRIM_BANDS=Object.freeze([[-1.2,-2,1.75,8,8],[-0.2,-2,2,8,10],[0.8,-2,2,8,8],[1.8,-2,2,8,8]].map(Object.freeze));
const same=(a,b)=>a===b||Array.isArray(a)&&Array.isArray(b)&&a.length===b.length&&a.every((v,i)=>same(v,b[i]));
const exact=(a,b)=>a&&Object.keys(a).length===Object.keys(b).length&&Object.entries(b).every(([k,v])=>same(a[k],v));
// Paint alignment at conservative 0.326 radians; preserve OSM road and object heading.
const h=.326,C=Math.cos(h),S=Math.sin(h),offset=.006;
const point=(s,t)=>[O.x+s*C+t*S,O.z-s*S+t*C];
export function isReplacedGeneralPrimCrossing(o){return exact(o,O);}
export function generalPrimSource(data,sectorId,fronts){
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
export function generalPrimPaintData(data,sectorId,fronts,geometry){
 if(!generalPrimSource(data,sectorId,fronts))return null;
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
 for(const [s,lo,hi,wantMode,wantTriangles] of GENERAL_PRIM_BANDS){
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
export function createGeneralPrimCrossing({T,data,sectorId,fronts,geometry,heritage,avenues}){
 const rows=generalPrimPaintData(data,sectorId,fronts,geometry);
 if(!rows)return null;
 let material;
 const group=new T.Group(),parts=[];
 try{
  material=new T.MeshStandardMaterial({color:'#dcdcd2',roughness:.96,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  group.name="General Prim · cuatro bandas contrastadas";
  group.userData={replaces:[O.id],sourceWay:ROAD.id,bands:rows.length,triangles:rows.reduce((n,r)=>n+r.triangles,0)};
  for(const r of rows){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.BufferAttribute(r.positions,3));g.computeVertexNormals();g.computeBoundingSphere();
   const mesh=new T.Mesh(g,material);mesh.name="General Prim · banda contrastada "+(parts.length+1);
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
