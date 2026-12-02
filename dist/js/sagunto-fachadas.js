// Sagunto's Atlas and territorial scene use different metre grids. The small
// index registers the same cadastral part, street fronts and roof measurements
// on the Atlas ring. Window layout and finishes remain typological.
import * as T from 'three';
import {buildingStyle,baysOn,balconyBay,edgeSeed,joineryTone} from './territory-building-style.js';
import {project as projectTerritory} from './territory-coordinates.js';
import {roofFabric} from './territory-building-roof.js';

let loader;
export function loadSaguntoFacades(){
 if(!loader)loader=(async()=>{
  const response=await fetch(new URL('../assets/data/sagunto-fachadas.bin',import.meta.url));
  if(!response.ok)throw Error('HTTP '+response.status);
  const bytes=new Uint8Array(await response.arrayBuffer());
  const text=bytes[0]===31&&bytes[1]===139 ? await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text() : new TextDecoder().decode(bytes);
  const data=JSON.parse(text);
  if(data.schema!==1||!data.parts||!Array.isArray(data.usage))throw Error('Índice de fachadas desconocido');
  return data;
 })().catch(error=>{loader=null;console.warn('Caserío de Sagunto · se conserva la cartografía local',error);return null;});
 return loader;
}

export function saguntoPart(fabric,b,h){
 const row=fabric?.parts[b.id];
 if(!row)return null;
 const [year,usage,edges,portal,profile]=row;
 const ring=b.coordinates,vertices=ring.length-(ring[0][0]===ring.at(-1)[0]&&ring[0][1]===ring.at(-1)[1]?1:0);
 let lon=0,lat=0;
 for(let i=0;i<vertices;i++){lon+=ring[i][0];lat+=ring[i][1];}
 const {x,z}=projectTerritory(lon/vertices,lat/vertices);
 const style=buildingStyle({id:b.id,usage:fabric.usage[usage],levels:b.levels},x,z,h,year);
 return {style,year,edges:edges.split('/'),portal,profile};
}

export function drawSaguntoRoof({part,p,holes,area,roofY,groundHigh,h,tile,roof,tri,buffer}){
 let profile=part.profile;
 const x=(Math.min(...p.map(v=>v.x))+Math.max(...p.map(v=>v.x)))*.5;
 const z=(Math.min(...p.map(v=>v.z))+Math.max(...p.map(v=>v.z)))*.5;
 if(!profile){
  // A warm tile cover plus a narrow, nearly rectangular pre-1950 footprint
  // supports a representative two-slope form. All non-qualifying parts keep
  // the solar terrace or documented footprint, including every courtyard.
  if(!tile||holes.length||part.year<1||part.year>=1950||part.style.family!==0||area<26||area>460||h<5)return null;
  let length=0,nx,nz;
  for(let i=0;i<p.length;i++){
   const a=p[i],b=p[(i+1)%p.length],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
   if(l>length){length=l;nx=-dz/l;nz=dx/l;}
  }
  if(!length)return null;
  const u=p.map(v=>(v.x-x)*nx+(v.z-z)*nz),v=p.map(q=>(q.x-x)*nz-(q.z-z)*nx);
  const lo=Math.min(...u),hi=Math.max(...u),width=hi-lo,span=Math.max(...v)-Math.min(...v);
  if(width<3.1||width>12||area<.88*span*width||span<width*.94)return null;
  profile=[nx,nz,(lo+hi)*.5,Math.min(.36,4.2/width)];
 }
 const rings=[p,...holes].map(ring=>ring.map(v=>[v.x,v.z]));
 const result=roofFabric({rings,profile,style:part.style,lid:roof,rect:null,x,z,roof:roofY,height:h,groundHigh,
  face(points,elevations){
   for(let i=1;i<points.length-1;i++){
    const verts=[0,i,i+1].map(k=>[points[k][0],elevations[k],points[k][1]]);
    const [a,b,c]=verts;
    if((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])<0)verts.reverse();
    tri(buffer,...verts,roof);
   }
  }});
 return result;
}

// A transparent opening sheet works with the standard material on both
// backends. Provide a small locally drawn sheet while the full image decodes.
export function saguntoJoineryTexture(){
 const canvas=document.createElement('canvas'),s=32;
 canvas.width=6*s;canvas.height=8*s;const ctx=canvas.getContext('2d');
 for(let family=0;family<6;family++)for(let row=0;row<8;row++){
  const x=family*s,y=(7-row)*s,variant=row%4;
  const w=variant===3&&family!==0?21:13,h=variant===1?17:24;
  const l=x+(32-w)/2,t=y+5;ctx.fillStyle='#cec3ac';ctx.fillRect(l-1,t-1,w+2,h+2);
  ctx.fillStyle=variant===2?'#655343':'#596c6d';ctx.fillRect(l,t,w,h);
  ctx.fillStyle='#b9b7a5';ctx.fillRect(l+w*.5,t,1,h);ctx.fillRect(l,t+h*.47,w,1);
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const compact=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches;
 if(typeof Image!=='undefined'){
  const img=new Image();let disposed=false;tex.addEventListener('dispose',()=>{disposed=true;});
  img.onload=()=>{if(!disposed){tex.image=img;tex.needsUpdate=true;}};
  img.src=new URL('../assets/materials/architecture/joinery'+(compact?'-compact':'')+'.webp',import.meta.url).href;
 }
 return tex;
}

const white=new T.Color('#ffffff'),stone=new T.Color('#c6bcaa'),iron=new T.Color('#4b5150'),railGlint=new T.Color('#767a73');
export function detailsOnEdge({part,edge,a,b,sign,heightAt,base,roofAt,detailed,court,h,balconyLimit,quad,joinery,trim,stats}){
 const {style,portal}=part,dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
 const mask=court?'c':part.edges[edge];
 if(!mask||mask==='s'||mask==='?'||length<1.6||h<2.6)return;
 const count=Math.min(36,baysOn(length,style.spacing)),bay=length/count,seed=edgeSeed(style.seed,edge);
 const nx=dz/length*sign,nz=-dx/length*sign,ux=dx/length,uz=dz/length;
 const vertex=(t,y,depth)=>[a.x+ux*t+nx*depth,y,a.z+uz*t+nz*depth];
 const plate=(buffer,left,right,bottom,top,depth,tint,uv)=>quad(buffer,vertex(left,bottom,depth),vertex(right,bottom,depth),vertex(right,top,depth),vertex(left,top,depth),tint,uv);
 const ledge=(left,right,y,depth,tint)=>{
  quad(trim,vertex(left,y,0),vertex(left,y,depth),vertex(right,y,depth),vertex(right,y,0),tint);
  plate(trim,left,right,y-.13,y,depth,tint);
 };
 for(let i=0;i<count;i++){
  const centre=(i+.5)*bay,t=centre/length,state=mask[Math.min(mask.length-1,Math.floor(t*mask.length))];
  if(state==='s'||state==='?'||state==='c'&&(length<3.3||!detailed))continue;
  const street=state==='f',full=street&&detailed;
  const ground=heightAt(a.x+dx*t,a.z+dz*t),top=roofAt(t);
  const floors=Math.min(14,Math.max(1,Math.round((top-base)/style.storey)));
  const highFloor=style.family===3?Math.min(top-base,6):Math.max(2.4,Math.min(4.5,(top-base)/floors));
  const isDoor=street&&portal&&portal[0]===edge&&Math.min(count-1,Math.floor(portal[1]*count))===i;
  for(let f=0;f<floors;f++){
   const y=f?base+f*highFloor:ground+.06,upper=Math.min(y+highFloor-.04,top-.12);
   if(upper<ground+1.5||upper-y<1.5||!street&&f===0)continue;
   const balcony=street&&f>0&&style.family!==3&&balconyBay(i,f,seed);
   const variant=(f===0?(isDoor?2:3):balcony?0:1)+(joineryTone(i,f,seed)>.64?4:0);
   const u=(style.family+.008)/6,U=(style.family+.992)/6,v=(variant+.008)/8,V=(variant+.992)/8;
   const half=bay*(street?.487:.32);
   plate(joinery,centre-half,centre+half,y,upper,.026,white,[u,v,U,v,U,V,u,V]);
   stats.openings++;
   if(f===0&&isDoor)stats.portals++;
   if(!full||!balcony||bay<1.9||stats.balconies>=balconyLimit)continue;
   const old=style.family===0||style.family===4,depth=old?.51:.83;
   const bottom=y+.12*highFloor,left=centre-bay*(old?.28:.39),right=centre+bay*(old?.28:.39);
   ledge(left,right,bottom,depth,stone);
   const end=bottom+.89;
   if(old){
    plate(trim,left,right,end-.055,end,depth,iron);
    const bars=Math.min(12,Math.ceil((right-left)/.24));
    for(let n=0;n<=bars;n++){const pos=left+(right-left)*n/bars;plate(trim,pos-.022,pos+.022,bottom,end,depth,iron);}
   }else{
    plate(trim,left,right,bottom,bottom+.54,depth,stone);
    plate(trim,left,right,end-.06,end,depth,railGlint);
    for(const pos of [left,centre,right])plate(trim,pos-.026,pos+.026,bottom+.52,end,depth,iron);
   }
   for(const pos of [left,right])quad(trim,vertex(pos,end-.05,0),vertex(pos,end-.05,depth),vertex(pos,end,depth),vertex(pos,end,0),iron);
   stats.balconies++;
  }
 }
}
