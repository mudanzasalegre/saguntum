import * as T from 'three';
import {axisFrame,crossingFor,crossings} from './palancia-grades.js';
import {buildCrossings} from './palancia-bridges.js';
import {project as projectUtm} from './territory-coordinates.js';

const assets=new URL('../assets/',import.meta.url);
const lonScale=111320*Math.cos(39.679*Math.PI/180);
export const atlasGeo=(x,z)=>[x/lonScale-.278,39.679-z/111320];
const regionCorners=b=>[[b.minX,b.minZ],[b.maxX,b.minZ],[b.minX,b.maxZ],[b.maxX,b.maxZ]];
export function atlasToUtm(x,z){return projectUtm(...atlasGeo(x,z));}

// Invert the existing forward UTM projector in the metre grid. One local
// Jacobian per checkout area; a second Newton step makes seam joins sub-cm.
export function utmToAtlas(x,z){
 let lon=-.278,lat=39.68;
 for(let i=0;i<4;i++){
  const p=projectUtm(lon,lat),e=projectUtm(lon+.0001,lat),n=projectUtm(lon,lat+.0001);
  const a=e.x-p.x,b=n.x-p.x,c=e.z-p.z,d=n.z-p.z,det=a*d-b*c;
  lon+=.0001*(d*(x-p.x)-b*(z-p.z))/det;
  lat+=.0001*(-c*(x-p.x)+a*(z-p.z))/det;
 }
 return [lon,lat];
}
const within=([x,z],b)=>x>=b.minX&&x<=b.maxX&&z>=b.minZ&&z<=b.maxZ;
const geographicIsWithin=(ll,b)=>within([(ll[0]+.278)*lonScale,(39.679-ll[1])*111320],b);
export function utmBoundsFor(bounds){
 const xs=[],zs=[];
 for(const point of regionCorners(bounds)){const p=atlasToUtm(...point);xs.push(p.x);zs.push(p.z);}
 return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];
}
export function overlaps([a,b,c,d],[x,z,r,s]){return a<r&&c>x&&b<s&&d>z;}
export async function boundedMap(items,limit,visit){
 const results=new Array(items.length);
 let next=0;
 await Promise.all(Array.from({length:Math.min(limit,items.length)},async()=>{
  while(next<items.length){
   const i=next++;
   results[i]=await visit(items[i]);
  }
 }));
 return results;
}
async function load(path){
 const r=await fetch(new URL(path,assets));
 if(!r.ok)throw Error(path+' · '+r.status);
 return r.json();
}
let network;
export function saguntoNetworkIndex(){
 return network??=load('network/index.json').catch(error=>{network=null;throw error;});
}
export async function extendSaguntoUrban(geo,next,sectors,focus=null){
 if(!sectors)return {geo,decks:[]};
 const selection=focus?{minX:Math.max(next.minX,focus.x-450),minZ:Math.max(next.minZ,focus.z-450),
  maxX:Math.min(next.maxX,focus.x+450),maxZ:Math.min(next.maxZ,focus.z+450)}:next;
 const query=utmBoundsFor(selection);
 const tiles=sectors.filter(t=>overlaps(t.geometryBounds||t.bounds,query));
 const net=await saguntoNetworkIndex();
 const ways=net.tiles.filter(t=>overlaps(t.bounds,query));
 // No extra deployment assets and no speculative requests for the Puerto.
 const files=[...tiles.map(t=>['buildings','territory/'+t.url]),...ways.map(t=>['network','network/'+t.url])];
 const result=await boundedMap(files,focus?4:9,async([kind,url])=>{
  try{return [kind,await load(url)];}
  catch(error){console.warn('Contexto urbano',error);return [kind,null];}
 });
 const buildingIds=new Set(geo.buildings.map(b=>b.id));
 const railSeen=new Set(),rail=[];
 const roadWays=new Set(geo.roads.map(r=>String(r.osmId??r.id).split(':')[0]));
 const roadsSeen=new Set(),buildings=[],roads=[],decks=[];
 const pointCache=new Map();
 const project=([x,z])=>{
  const key=x+'/'+z;
  if(!pointCache.has(key))pointCache.set(key,utmToAtlas(x,z));
  return pointCache.get(key);
 };
 for(const [kind,tile] of result){
  if(!tile)continue;
  if(kind==='buildings'){
   for(const b of tile.buildings){
    if(buildingIds.has(b.id))continue;
    const rings=b.rings.map(r=>r.map(project)),outline=rings[0];
    if(!outline.some(p=>geographicIsWithin(p,selection))||outline.every(p=>geographicIsWithin(p,geo.bounds)))continue;
    buildingIds.add(b.id);
    // Keep source distinctions: a floor-count estimate isn't a measured eave.
    buildings.push({id:b.id,coordinates:outline,holes:rings.slice(1),kind:b.usage,levels:b.levels,
     height:b.heightSource==='osm'?b.height:null,surfaceHeightEstimate:b.heightSource==='lidar'?b.height:null,
     roofColor:b.roofColor,source:'Atlas territorial · '+b.heightSource});
   }
   continue;
  }
  for(const r of tile.rail||[]){
   const key=r.id+':'+JSON.stringify(r.points);
   if(railSeen.has(key))continue;railSeen.add(key);
   const coordinates=r.points.map(project);
   if(coordinates.some(p=>geographicIsWithin(p,selection)))rail.push({...r,coordinates});
  }
  for(const road of tile.roads){
   if(roadsSeen.has(road.id))continue;
   const coordinates=road.points.map(project);
   if(!coordinates.some(p=>geographicIsWithin(p,selection)))continue;
   if(road.deck&&road.deck.length===coordinates.length&&road.deck.every(Number.isFinite)){
    const {id,width}=road;
    decks.push({id,width,grade:road.deck,coordinates});
   }
   if(roadWays.has(String(road.osm))||coordinates.every(p=>geographicIsWithin(p,geo.bounds)))continue;
   roadsSeen.add(road.id);
   roads.push({id:road.id,osmId:String(road.osm),kind:road.kind,coordinates,name:road.name,
     width:road.width,surface:road.surface,bridge:road.bridge?'yes':'no',lit:road.lit,sidewalk:road.sidewalk});
  }
 }
 return {geo:{...geo,bounds:next,buildings:[...geo.buildings,...buildings],roads:[...geo.roads,...roads]},
  decks,rail,counts:{buildingParts:buildings.length,roads:roads.length,decks:decks.length}};
}
export function normalizeDecks(decks,project,clip=()=>true){
 const result=[],seen=new Set();
 for(const d of decks){
  const half=Math.min(12,Math.max(1,d.width||4))*.5;
  for(let i=1;i<d.coordinates.length;i++){
   const a=project(...d.coordinates[i-1]),b=project(...d.coordinates[i]),ya=d.grade[i-1],yb=d.grade[i];
   const span=Math.hypot(b.x-a.x,b.z-a.z);
   if(span<.2||!clip(a.x,a.z)||!clip(b.x,b.z))continue;
   const key=[a,b].map(p=>p.x.toFixed(2)+'/'+p.z.toFixed(2)).sort().join(':');
   if(seen.has(key))continue;seen.add(key);
   result.push({id:d.id,a,b,ya,yb,span,half,normal:[-(b.z-a.z)/span,(b.x-a.x)/span]});
  }
 }
 return result;
}
export function deckHeightAt(x,z,segments){
 let height=-Infinity;
 for(const {a,b,ya,yb,span,half,normal} of segments){
  const s=((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(span*span);
  if(s<0||s>1||Math.abs((x-a.x)*normal[0]+(z-a.z)*normal[1])>half)continue;
  height=Math.max(height,ya+(yb-ya)*s);
 }
 return height;
}
export function atlasBridgeDecks(decks,project,clip,heightAt){
 const segments=normalizeDecks(decks,project,clip),group=new T.Group();
 group.name='Puentes de Sagunto · rasantes estimadas del Simulador';
 const included=new Set();
 if(heightAt)for(const d of segments){
  const spec=crossingFor(d.id);
  if(!spec)continue;
  const frame=axisFrame(spec,project);
  d.ya=frame.floor(frame.station(d.a.x,d.a.z));
  d.yb=frame.floor(frame.station(d.b.x,d.b.z));
  included.add(spec);
 }
 const bridges=included.size?buildCrossings({project,heightAt,selected:crossings.filter(s=>included.has(s)),ramps:true}):null;
 if(bridges)group.add(bridges.group);
 const strips=[],edges=[],truss=[];
 function quad(out,a,b,c,d){out.push(...a,...b,...c,...a,...c,...d);}
 for(const {id,a,b,ya,yb,half,normal:[nx,nz]} of segments){
  if(bridges&&included.has(crossingFor(id)))continue;
  const p=(u,y,v)=>[u.x+nx*v,y,u.z+nz*v];
  quad(strips,p(a,ya,-half),p(a,ya,half),p(b,yb,half),p(b,yb,-half));
  for(const side of [-1,1]){
   const w=half*side;
   quad(edges,p(a,ya-.3,w),p(b,yb-.3,w),p(b,yb+.14,w),p(a,ya+.14,w));
  }
 }
 // Single orthophoto-confirmed pedestrian lattice span at Sagunt station.
 // The decks already provide the route height; no change to walking access.
 for(const {id,a,b,ya,yb,half,span,normal:[nx,nz]} of segments){
  if(String(id).split(':')[0]!=='419848193')continue;
  const cells=Math.max(2,Math.round(span/3.2));
  for(const side of [-1,1]){
   const w=Math.min(half,1.35)*side;
   const p=(t,h)=>[a.x+(b.x-a.x)*t+nx*w,ya+(yb-ya)*t+h,a.z+(b.z-a.z)*t+nz*w];
   for(const h of [.20,1.85])quad(truss,p(0,h),p(1,h),p(1,h+.12),p(0,h+.12));
   for(let j=0;j<cells;j++){
    const u=j/cells,v=(j+1)/cells,h=j%2===0?.35:1.75,other=2.1-h;
    quad(truss,p(u,h),p(v,other),p(v,other+.105),p(u,h+.105));
   }
  }
 }
 for(const [points,color] of [[strips,0x64605a],[edges,0xc0ad93],[truss,0xd3dad4]]){
  if(!points.length)continue;
  const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3));
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide}));
  mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 const vegetationExclusions=(bridges?.frames||[]).map(({frame,spec})=>{
  const {length:L,location:p}=frame,low=spec.low-3.74,high=spec.high+3.74;
  return [p(-2,low),p(L+2,low),p(L+2,high),p(-2,high)].map(([x,z])=>({x,z}));
 });
 return {group,segments,vegetationExclusions,heightAt:(x,z)=>Math.max(bridges?.heightAt(x,z)??-Infinity,deckHeightAt(x,z,segments))};
}
