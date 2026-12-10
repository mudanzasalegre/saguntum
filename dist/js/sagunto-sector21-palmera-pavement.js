// Material study for the last visible stretch of the Atzucac de la Palmera.
// EPSG:25830 cross-sections, inset from both cadastral versions. The geometry
// below is clipped to the pavement already drawn by each visor. No new road,
// walkable surface, kerb height, or physical texture is inferred from the photo.
export const PALMERA_SECTIONS=Object.freeze([
 [4395761.30,733323.59,733326.79],
 [4395753.70,733322.45,733325.33],
 [4395749.90,733321.85,733324.56],
 [4395747.80,733321.55,733324.16]
].map(Object.freeze));
export const PALMERA_FINISH_NAME='Palmera · adoquín y fajas de ladrillo';
export const PALMERA_VISUAL_OFFSET=.008;
const brickWidth=.28;
const simPoints=[[3333.1,-783.6],[3328.4,-766.7],[3328.2,-766.2],[3325.5,-763],[3323.1,-749.5]];

export function isPalmeraAtlasRoad(road){
 return road?.id==='163609155'&&road.kind==='service'&&road.coordinates?.length===5
   &&road.coordinates[0][0]===-.2793208&&road.coordinates[0][1]===39.6800326
   &&road.coordinates[4][0]===-.2794482&&road.coordinates[4][1]===39.6797286;
}
export function isPalmeraSimRoad(road){
 return road?.id==='163609155:0'&&road.kind==='service'&&road.width===3.8&&!road.deck&&!road.offset&&!road.tunnel
   &&road.points?.length===simPoints.length&&road.points.every(([x,z],i)=>x===simPoints[i][0]&&z===simPoints[i][1]);
}
const cross=(a,b,p)=>(b.x-a.x)*(p.z-a.z)-(b.z-a.z)*(p.x-a.x);
const pointsArea=p=>p.reduce((s,a,i)=>s+a.x*p[(i+1)%p.length].z-p[(i+1)%p.length].x*a.z,0);
function clip(source,ring){
 const orientation=Math.sign(pointsArea(ring));
 let poly=source;
 for(let e=0;e<ring.length&&poly.length>=3;e++){
  const a=ring[e],b=ring[(e+1)%ring.length],out=[];
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],d=cross(a,b,p)*orientation,f=cross(a,b,q)*orientation;
   const ip=d>=-1e-10,iq=f>=-1e-10;
   if(ip)out.push(p);
   if(ip!==iq){const t=d/(d-f);out.push({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t,z:p.z+(q.z-p.z)*t});}
  }
  poly=out;
 }
 return poly;
}
function projectedBands(projectUtm){
 let rows=PALMERA_SECTIONS.map(([n,w,e])=>[w,w+brickWidth,e-brickWidth,e].map(x=>projectUtm(x-730000,4395000-n)));
 if(!rows.flat().every(p=>Number.isFinite(p?.x)&&Number.isFinite(p.z)))return [];
 return rows.slice(1).flatMap((b,i)=>[0,1,2].map(j=>({
  ring:[rows[i][j],rows[i][j+1],b[j+1],b[j]],band:j
 })));
}
export function palmeraPavementGeometry({T,projectUtm,triangles,inside=()=>true}){
 const bands=projectedBands(projectUtm);
 if(!bands.length||!triangles?.length||!bands.every(b=>b.ring.every(p=>inside(p.x,p.z))))return null;
 const anchor=bands[0].ring[0],along=bands.at(-3).ring[3];
 const l=Math.hypot(along.x-anchor.x,along.z-anchor.z);
 if(!Number.isFinite(l)||l<10)return null;
 const dx=(along.x-anchor.x)/l,dz=(along.z-anchor.z)/l;
 const stream=[[],[],[]];
 for(const tri of triangles){
  if(tri.length!==3||!tri.every(p=>p.length===3&&p.every(Number.isFinite)))continue;
  const source=tri.map(([x,y,z])=>({x,y,z}));
  if(Math.abs(cross(...source))<1e-8)continue;
  for(const {ring,band} of bands){
   const poly=clip(source,ring);
   for(let i=1;i+1<poly.length;i++){
    const a=poly[0],b=poly[i],c=poly[i+1],s=cross(a,b,c);
    if(Math.abs(s)<1e-8)continue;
    stream[band].push(a,...(s<0?[b,c]:[c,b]));
   }
  }
 }
 if(!stream.some(s=>s.length))return null;
 const position=[],uv=[],geometry=new T.BufferGeometry();
 for(const [band,vertices] of stream.entries()){
  const start=position.length/3,scale=band===1?.96:1.04;
  for(const {x,y,z} of vertices){
   position.push(x,y+PALMERA_VISUAL_OFFSET,z);
   uv.push(((x-anchor.x)*dz-(z-anchor.z)*dx)/scale,((x-anchor.x)*dx+(z-anchor.z)*dz)/scale);
  }
  if(vertices.length)geometry.addGroup(start,vertices.length,band===1?0:1);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 geometry.computeVertexNormals();geometry.computeBoundingSphere();
 return geometry;
}
function material(T,brick){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 const ctx=canvas.getContext('2d');const cols=brick?8:7,rows=brick?5:7;
 let seed=brick?40355:15551;
 const rand=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;};
 ctx.fillStyle=brick?'#766859':'#6a6862';ctx.fillRect(0,0,192,192);
 const w=192/cols,h=192/rows;
 for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
  const x=i*w+(j%2)*w*.47,y=j*h,noise=(rand()-.5)*23;
  const base=(brick?[143,107,88]:[115,115,111]).map(v=>Math.round(v+noise));
  const points=[[1.5+rand()*2,2],[w-3,1+rand()*2],[w-1.6,h-4],[w-5,h-2],[2,h-1],[1.2,5]];
  ctx.beginPath();
  points.forEach(([a,b],k)=>k?ctx.lineTo(x+a,y+b):ctx.moveTo(x+a,y+b));ctx.closePath();
  ctx.fillStyle='rgb('+base.join(',')+')';ctx.fill();
  for(let n=0;n<12;n++){
   ctx.fillStyle=rand()<.52?'rgba(246,239,220,.12)':'rgba(42,40,36,.12)';
   ctx.fillRect(x+4+rand()*(w-10),y+5+rand()*(h-10),1+rand()*1.5,1+rand()*1.5);
  }
 }
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4;
 const m=new T.MeshStandardMaterial({map,roughness:.98,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 m.addEventListener('dispose',()=>map.dispose());return m;
}
export function createPalmeraPavement(options){
 const geometry=palmeraPavementGeometry(options);
 if(!geometry)return null;
 const {T}=options,mesh=new T.Mesh(geometry,[material(T,false),material(T,true)]);
 mesh.name=PALMERA_FINISH_NAME;mesh.receiveShadow=true;return mesh;
}

