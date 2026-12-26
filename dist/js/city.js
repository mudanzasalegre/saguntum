import {ciudadRoof,ciudadFoot} from './ciudad-cubiertas.js';
import {indexedNormals} from './atlas-indexed-normals.js';
import {atlasOutlines} from './atlas-overlaps.js';
import {gomez1910Classic} from './puerto-8341910-classic.js';
import {gomez1908Classic} from './puerto-gomez1908-classic.js';
import {libertad22Classic,libertad22Upper} from './puerto-libertad22-hip.js';
import {gomez36P5Classic} from './puerto-gomez36-p5-roof.js';
import {llorente111P3Classic} from './puerto-llorente111-rear.js';
import {cendoya49Classic} from './puerto-cendoya49-tower.js';
import {FURS_PART,fursPlan} from './sagunto-sector21-furs-front-roof.js';
import {libertad28WallTint} from './puerto-libertad28-finish.js';
import {libertad28Classic} from './puerto-libertad28-gable.js';
import {BON_SUCCES_ERMITA_PART,bonSuccesErmitaPlan} from './sagunto-sector21-ermita-bon-succes.js';
import {LIBERTAD68_PART,libertad68Bands} from './puerto-libertad-68.js';
import {ramsRoofClassic} from './sagunto-sector21-rams-deck.js';
import {naMarcena13LowerClassic,naMarcena13LowerPlan} from './sagunto-sector21-na-marcena13-lower.js';
import {isSantJordiRimPath,santJordiRimPathMasks,santJordiNearMasks,clipSantJordiRimPath,nearSantJordiRim} from './castle-sant-jordi-brocles.js';
import {CASTELL_PAVING,castellPavingAxes,isCastellPavingRoad,coversCastellPavingCell,castellPavingUV,castellMountSampler,castellPavingMaterial,setCastellPavingEra} from './theatre-castell-paving.js';
import {ESCOLA28_UPPER_PART,escola28Roof} from './sagunto-sector21-escola28-roof.js';
import {isRomaAtlasParentRoof,remainingRomaAtlasRoof} from './sagunto-sector21-roma-parent-roof.js';
import {hasRomaRoofPart,romaRoof} from './sagunto-sector21-roma-roof.js';
import {PALOS24_PART,palos24Roof} from './sagunto-sector21-palos24-roof.js';
import {sangNovaRoof} from './sagunto-sector21-sang-nova-roof.js';
import {andreu14Front,emitAndreu14Front,andreu14StreetGeometry} from './sagunto-sector21-andreu14-front.js';
import {palmeraRoof} from './sagunto-sector21-palmera-roof.js';
import {isSector21MeasuredContact} from './sagunto-sector21-mask-contacts.js';
import {ESCOLA_SOLAR_PART,emitEscolaSolar,isEscolaSharedEdge} from './sagunto-escola-solar.js';
import {createHospitalPaving} from './sagunto-hospital-paving.js';
import {createDoctorPalosCrossing} from './sagunto-doctor-palos-crossing.js';
import {createBenifairoCrossing} from './sagunto-benifairo-crossing.js';
import {createRomaCrossings,romaAtlasCrossings} from './sagunto-sector21-roma-crossings.js';
import {createDistricteSurface} from './sagunto-districte-surface.js';
import {createSantFrancescSidewalk} from './sagunto-sant-francesc-sidewalk.js';
import {createPalmeraPavement,isPalmeraAtlasRoad} from './sagunto-sector21-palmera-pavement.js';
import {createBonSuccesAtlasSidewalk} from './sagunto-bon-succes-sidewalk.js';
import {createGiletSidewalk} from './sagunto-gilet-sidewalk.js';
import {PALANCIA_RAMP_CONTACT,palanciaRampWeight,drapePalanciaRamp} from './sagunto-palancia-ramp.js';
import {SANTS_RING,createSantsRing,replacesSantsRing,santsApproachAsphalt} from './sagunto-sants-ring.js';
import {streetInfill} from './street-infill.js';
import {gardenWater} from './courtyard-margins.js';
import {atlasToUtm,utmToAtlas} from './sagunto-urban-extension.js';
import {classicCrossingPlan,classicCrossing,majorLevelWays} from './sagunto-crossing-survey.js';
import {SANT_RAMON_REAR_PART,santRamonRearRoof} from './sagunto-sector21-sant-ramon-roof.js';
import {sector20VisualBuilding,createGiletFrontage} from './sagunto-sector20-continuidad.js';
import {dianaPatioTop,isDianaPatioPart} from './sagunto-sector21-diana-patios.js';
import {petresRoofHeight} from './sagunto-petres-roof-recess.js';
import {createCristReiLinks,createPedresBlavesLower} from './sagunto-pedres-blaves.js';
import {piVisualFootprint,creuPavement} from './sagunto-casas-del-pi.js';
import {giletFront,emitGiletFront} from './sagunto-gilet-fronts.js';
import {sector21Front,emitSector21Front} from './sagunto-sector21-fronts.js';
import {churchFront,emitChurchFront} from './sagunto-bon-succes-church.js';
import {escolaFront,emitEscolaFront} from './sagunto-darrere-escola-fronts.js';
import {cristReiFront,emitCristReiFront} from './sagunto-crist-rei-fronts.js';
import {createPiSquare} from './sagunto-pi-square.js';
import {avenueLayer} from './avenue-binding.js';
import {createSectorStreets} from './puerto-dormida-ground.js';
import {streetParking} from './atlas-street-parking.js';
import {santaAnnaFront,santaAnnaAisle,emitSantaAnnaFront} from './sagunto-santa-anna.js';
import {CRIST_REI_CONTACTS,cristReiContactWeight,drapeCristReiContact} from './sagunto-crist-rei-contact.js';
import {GILET_CONTACT_ANCHOR,giletContactWeight,drapeGiletContact,giletJunctionWeight,drapeGiletJunction} from './sagunto-gilet-contact.js';
import {applyContextFinish} from './heritage-context-finish.js';
import * as THREE from 'three';
import {fraresReserveHeight} from './territory-marjal-ceacv-claim.js';
import {panoramaClearing} from './marjal-edges.js';
import {deltaPaths} from './ciudad-sendas.js';
import {marshPaths} from './marjal-paths.js';
import {pavingTexture} from './street-materials.js';
import {shelterFor,shelterFrame} from './marjal-shelters.js';
import {plantAtlas} from './planted-grove.js';
import {roofCourse} from './roof-finish.js';
import {saguntoPart,drawSaguntoRoof,detailsOnEdge,saguntoJoineryMaterial} from './sagunto-fachadas.js';
import {majorFront,emitMajorFront} from './sagunto-major-elevations.js';
import {cavallersFront,emitCavallers} from './sagunto-cavallers.js';
import { roadWidth,metricCell } from './urban-surface.js';
import {asphaltTexture} from './sagunto-doctor-palos-crossing.js';
import {THEATRE_REAR_ROAD,theatreRearRoadCoverage} from './theatre-rear-road.js';
import {createTheatreRigola,theatreRigolaMesh} from './theatre-road-rigola.js';
import {EAST_CONTEXT_PATH_ANCHOR,eastContextPathWeight,drapeEastContextTriangle} from './castle-east-paths.js';

// Context uses OSM / transformed Catastro plan geometry. Unobserved heights,
// roofs, windows and planting are deterministic visual interpretations.
const TAU = Math.PI * 2;
function random(seed = 1807) {
  let state = seed >>> 0;
  return () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 4294967296; };
}
function hash(text) { let s = 2166136261; for (const c of String(text)) s = Math.imul(s ^ c.charCodeAt(0), 16777619); return s >>> 0; }
function area(poly) { let a = 0; for(let i=0,j=poly.length-1;i<poly.length;j=i++) a += poly[j].x*poly[i].z-poly[i].x*poly[j].z; return a/2; }
function inPoly(x,z,p) { let inside=false; for(let i=0,j=p.length-1;i<p.length;j=i++) if(((p[i].z>z)!==(p[j].z>z))&&(x<(p[j].x-p[i].x)*(z-p[i].z)/(p[j].z-p[i].z)+p[i].x)) inside=!inside; return inside; }
function distanceSegment(x,z,a,b) { const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz; const t=l ? Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.z)*dz)/l)) : 0; return Math.hypot(x-a.x-t*dx,z-a.z-t*dz); }
function nearPoly(x,z,p,margin) { if(inPoly(x,z,p)) return true; if(margin<=0)return false; for(let i=0;i<p.length;i++) if(distanceSegment(x,z,p[i],p[(i+1)%p.length])<margin) return true; return false; }
function polygonsOverlap(a,b,tolerance=.15){
  const deep=(p,ring)=>inPoly(p.x,p.z,ring)&&ring.every((v,i)=>distanceSegment(p.x,p.z,v,ring[(i+1)%ring.length])>tolerance);
  if(a.some(p=>deep(p,b))||b.some(p=>deep(p,a)))return true;
  const cross=(p,q,r)=>(q.x-p.x)*(r.z-p.z)-(q.z-p.z)*(r.x-p.x);
  for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
    const p=a[i],q=a[(i+1)%a.length],r=b[j],t=b[(j+1)%b.length],u=cross(p,q,r),v=cross(p,q,t),w=cross(r,t,p),x=cross(r,t,q);
    if(u*v< -1e-6&&w*x< -1e-6)return true;
  }
  return false;
}
function cleanPolygon(coords,project) {
  const p=(coords||[]).map(c=>project(c[0],c[1])).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z));
  if(p.length>1&&Math.hypot(p[0].x-p.at(-1).x,p[0].z-p.at(-1).z)<0.02)p.pop();
  return p;
}
function bounds(p) { return {minX:Math.min(...p.map(a=>a.x)),maxX:Math.max(...p.map(a=>a.x)),minZ:Math.min(...p.map(a=>a.z)),maxZ:Math.max(...p.map(a=>a.z))}; }
class SpatialGrid {
  constructor(size=28) { this.size=size;this.cells=new Map(); }
  key(x,z) { return metricCell(Math.floor(x/this.size),Math.floor(z/this.size)); }
  add(b,item,margin=0) { for(let ix=Math.floor((b.minX-margin)/this.size);ix<=Math.floor((b.maxX+margin)/this.size);ix++) for(let iz=Math.floor((b.minZ-margin)/this.size);iz<=Math.floor((b.maxZ+margin)/this.size);iz++){const key=metricCell(ix,iz);if(!this.cells.has(key))this.cells.set(key,[]);this.cells.get(key).push(item);} }
  some(b,check) {
    for(let i=Math.floor(b.minX/this.size);i<=Math.floor(b.maxX/this.size);i++)
     for(let j=Math.floor(b.minZ/this.size);j<=Math.floor(b.maxZ/this.size);j++)
      if(this.cells.get(metricCell(i,j))?.some(check))return true;
    return false;
  }
  get(x,z) { return this.cells.get(this.key(x,z))||[]; }
}
class FloatStream {
  constructor(chunkSize=65536){this.chunkSize=chunkSize;this.clear();}
  reserve(count){
    if(this.used+count>this.data.length){
      if(this.used)this.chunks.push(this.data.subarray(0,this.used));
      this.data=new Float32Array(Math.max(count,this.chunkSize));
      this.used=0;
    }
    const offset=this.used;
    this.used+=count;
    this.length+=count;
    return offset;
  }
  array(){
    const out=new Float32Array(this.length);let offset=0;
    for(const chunk of this.chunks){out.set(chunk,offset);offset+=chunk.length;}
    out.set(this.data.subarray(0,this.used),offset);
    return out;
  }
  clear(){this.chunks=[];this.data=new Float32Array(0);this.length=this.used=0;}
}
function buffers(size) { return {p:new FloatStream(size),c:new FloatStream(size),uv:new FloatStream(size),faces:[],indexCount:0}; }
// Reserve an entire face at once. The second half of a split quad uses UV
// corners 0,2,3. Write those directly without allocating a temporary UV array.
function face(b,a,c,d,e,color,uvs,second){
  const count=e?4:3;
  let p=b.p.reserve(3*count),k=b.c.reserve(3*count),t=b.uv.reserve(2*count);
  const position=b.p.data,rgb=b.c.data,uv=b.uv.data;
  for(let i=0;i<count;i++){
    const v=i===0?a:i===1?c:i===2?d:e;
    position[p++]=v[0];position[p++]=v[1];position[p++]=v[2];
    rgb[k++]=color.r;rgb[k++]=color.g;rgb[k++]=color.b;
    const j=second&&i?2*i+2:2*i;
    uv[t++]=uvs?uvs[j]:v[0]*.3;
    uv[t++]=uvs?uvs[j+1]:v[2]*.3;
  }
  b.faces.push(count);b.indexCount+=e?6:3;
}
function tri(b,a,c,d,color,uvs,second=false) {
  // Geographic coordinates can collapse a tiny roof face at GPU precision.
  const x=Math.fround(a[0]),y=Math.fround(a[1]),z=Math.fround(a[2]);
  const ux=Math.fround(c[0])-x,uy=Math.fround(c[1])-y,uz=Math.fround(c[2])-z;
  const vx=Math.fround(d[0])-x,vy=Math.fround(d[1])-y,vz=Math.fround(d[2])-z;
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  if(nx*nx+ny*ny+nz*nz<1e-12)return;
  face(b,a,c,d,null,color,uvs,second);
}
function quad(b,a,c,d,e,col,uvs) {
  const ux=c[0]-a[0],uy=c[1]-a[1],uz=c[2]-a[2];
  const vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];
  const wx=e[0]-a[0],wy=e[1]-a[1],wz=e[2]-a[2];
  const nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;
  const normalLength=Math.hypot(nx,ny,nz);
  const sx=vy*wz-vz*wy,sy=vz*wx-vx*wz,sz=vx*wy-vy*wx;
  const secondLength=Math.hypot(sx,sy,sz);
  // Share vertices only within a planar face. Terrain-draped quads keep
  // separate triangle vertices so their original flat normals are preserved.
  if(normalLength<1e-10||secondLength<1e-10||Math.abs(nx*wx+ny*wy+nz*wz)>normalLength*1e-6||nx*sx+ny*sy+nz*sz<normalLength*secondLength*.999999999){
    tri(b,a,c,d,col,uvs);
    tri(b,a,d,e,col,uvs,true);
    return;
  }
  face(b,a,c,d,e,col,uvs,false);
}
// The input perimeter is in X/Z. A positive exterior ring has the street
// on its right. Reorder the texture corners along with the physical face.
function outwardQuad(buffer,a,b,c,d,tint,uv){
  quad(buffer,a,d,c,b,tint,uv&&[uv[0],uv[1],uv[6],uv[7],uv[4],uv[5],uv[2],uv[3]]);
}
function meshFrom(b,material,name) {
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.BufferAttribute(b.p.array(),3));
  g.setAttribute('color',new THREE.BufferAttribute(b.c.array(),3));
  g.setAttribute('uv',new THREE.BufferAttribute(b.uv.array(),2));
  // A face-size record uses one small integer per quad rather than six JS
  // indices. Allocate the final GPU index buffer once, without a large copy.
  const indices=g.attributes.position.count>65535?new Uint32Array(b.indexCount):new Uint16Array(b.indexCount);
  let cursor=0,vertex=0;
  for(const size of b.faces){
    indices[cursor++]=vertex;indices[cursor++]=vertex+1;indices[cursor++]=vertex+2;
    if(size===4){indices[cursor++]=vertex;indices[cursor++]=vertex+2;indices[cursor++]=vertex+3;}
    vertex+=size;
  }
  g.setIndex(new THREE.BufferAttribute(indices,1));
  b.p.clear();b.c.clear();b.uv.clear();b.faces.length=0;
  indexedNormals(g);g.computeBoundingSphere();
  const m=new THREE.Mesh(g,material);m.name=name;m.castShadow=true;m.receiveShadow=true;return m;
}
// Only the documented carriageway in Glorieta's existing context, not its plaza.
function capitaPallaresPlan(data,project){
  if(data.title!=='Entorno de la Glorieta')return null;
  const coordinates=[[-.27949503,39.68040627],[-.2793763,39.6803911],[-.27902326,39.68034952]];
  const road=data.roads?.find(r=>r.id==='78286156'&&r.kind==='residential'&&r.surface==null&&
    r.coordinates?.length===3&&r.coordinates.every((p,i)=>p[0]===coordinates[i][0]&&p[1]===coordinates[i][1]));
  if(!road)return null;
  const a=project(...coordinates[1]),b=project(...coordinates[2]);
  const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz);
  if(!Number.isFinite(length)||Math.ceil(length/2.5)!==13)return null;
  const sample=t=>[a.x+dx*t,a.z+dz*t];
  return {road,start:sample(2/13),end:sample(12/13),runs:[],
    accepts(segment){
      if(segment.road!==road||segment.width!==4.5)return false;
      const t=p=>((p.x-a.x)*dx+(p.z-a.z)*dz)/(length*length);
      return t(segment.a)>=2/13-1e-8&&t(segment.b)<=12/13+1e-8;
    }};
}

function finishCapitaPallares(mesh,plan){
  if(plan?.runs.length!==10||plan.runs.some(([base,count],i,list)=>count!==6||(i&&base!==list[i-1][0]+6)))return;
  const g=mesh.geometry,old=mesh.material;
  const first=plan.runs[0][0],count=60,last=first+count,n=g.index.count,p=g.attributes.position;
  if(first<=0||last>=n||old.map)return;
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(let i=first;i<last;i++){
    const j=g.index.getX(i),x=p.getX(j),z=p.getZ(j);
    minX=Math.min(minX,x);maxX=Math.max(maxX,x);minZ=Math.min(minZ,z);maxZ=Math.max(maxZ,z);
  }
  const spanX=maxX-minX,spanZ=maxZ-minZ,[ax,az]=plan.start,[bx,bz]=plan.end;
  const length=Math.hypot(bx-ax,bz-az),ex=(bx-ax)/length,ez=(bz-az)/length;
  if(spanX<20||spanX>26||spanZ<4||spanZ>10||length<22||length>25)return;
  // Fine, zero-mean aggregates within each four-texel cell. No repeated
  // broad streaks. Keep the existing light at the terminal seams and use a
  // slightly warm albedo so the scene's shade stays near neutral gray.
  const W=256,H=64,pixels=new Uint8Array(W*H*4),base=[236,205,206];
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=minX+spanX*(i+.5)/W,z=minZ+spanZ*(j+.5)/H;
    const along=(x-ax)*ex+(z-az)*ez;
    const w=THREE.MathUtils.smoothstep(Math.min(along,length-along),.65,3.8);
    let cell=Math.imul((i>>1)+1,0x1f123bb5)^Math.imul((j>>1)+1,0x5f356495);
    cell=Math.imul(cell^(cell>>>15),0x6d2b79f5);
    cell=(cell^(cell>>>16))>>>0;
    const shift=2*((j^(cell>>>20))&1);
    const amplitude=((cell>>>shift)&3)*2;
    const noise=((i^(cell>>>7)^(j*(cell>>>19)))&1)?amplitude:-amplitude;
    const v=4*(i+W*j);
    for(let b=0;b<3;b++)pixels[v+b]=Math.round(255+(base[b]+noise-255)*w);
    pixels[v+3]=255;
  }
  const map=new THREE.DataTexture(pixels,W,H,THREE.RGBAFormat);
  map.name='Capità Pallarés · grano de calzada';map.colorSpace=THREE.SRGBColorSpace;
  map.generateMipmaps=true;map.minFilter=THREE.LinearMipmapLinearFilter;map.magFilter=THREE.LinearFilter;map.anisotropy=4;
  map.repeat.set(1/(.3*spanX),1/(.3*spanZ));map.offset.set(-minX/spanX,-minZ/spanZ);map.needsUpdate=true;
  const asphalt=old.clone();asphalt.map=map;asphalt.addEventListener('dispose',()=>map.dispose());
  mesh.material=[old,asphalt];
  g.addGroup(0,first,0);g.addGroup(first,count,1);g.addGroup(last,n-last,0);
}

function tileTexture() {
  const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d');
  ctx.fillStyle='#e6d1bb';ctx.fillRect(0,0,256,256);const rand=random(8409);
  for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=16){
    const s=182+Math.floor(rand()*40);ctx.fillStyle=`rgb(${s+18},${s+9},${s})`;ctx.fillRect(x,y,16,32);
    ctx.fillStyle='rgba(255,255,255,.27)';ctx.fillRect(x+3,y+1,4,30);
    ctx.fillStyle='rgba(67,36,16,.19)';ctx.fillRect(x+13,y+1,3,31);ctx.fillRect(x,y+30,16,2);
  }
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;
}
function color(hex) { return new THREE.Color(hex); }
// Small repeated facade bays give the wider city a readable human scale without
// allocating one mesh per window. Their layout is interpretive, never a survey.
function contextFacadeTexture(){
 const c=document.createElement('canvas');c.width=c.height=512;const ctx=c.getContext('2d');ctx.fillStyle='#f1efdf';ctx.fillRect(0,0,512,512);
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const x=col*128+43,y=row*128+31;ctx.fillStyle='#faf5e5';ctx.fillRect(x-5,y-5,52,67);ctx.fillStyle=['#637574','#536a70','#687a79','#5e6e70'][(row*3+col)%4];ctx.fillRect(x,y,42,54);ctx.fillStyle='#b3c0b8';ctx.fillRect(x+20,y,2,54);ctx.fillRect(x,y+25,42,2);ctx.fillStyle='#d7d5c2';ctx.fillRect(x-7,y+56,56,5);ctx.fillStyle='#d5d2c0';ctx.fillRect(col*128,row*128+119,128,2);
 }
 const texture=new THREE.CanvasTexture(c);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}

// Wall bottoms, neighbouring lots and road seams repeatedly sample the same
// corners. Hashing only selects a slot. Always compare both exact coordinates.
// Drop these slots before a later terrain edit or a live facade update.
function sampleDuringBuild(sample){
  const size=8192;
  let points=new Float64Array(3*size).fill(NaN);
  function at(x,z){
    if(!points)return sample(x,z);
    const i=3*((Math.imul(Math.floor(x*16),73856093)^Math.imul(Math.floor(z*16),19349663))&(size-1));
    if(points[i]===x&&points[i+1]===z)return points[i+2];
    const y=sample(x,z);
    points[i]=x;points[i+1]=z;points[i+2]=y;
    return y;
  }
  at.release=()=>{points=null;};
  return at;
}

// The synchronous API and the idle builder consume the same geometry
// generator. Yield points do not change iteration order or the seeded RNG.
export function createCity(options){
  return cityGeometry(options,false).next().value;
}

export async function prepareCity(options,checkpoint){
  const steps=cityGeometry(options,true);
  for(;;){
    await checkpoint();
    const step=steps.next();
    if(step.done)return step.value;
  }
}

function* cityGeometry(options,cooperate){
  const heightAt=sampleDuringBuild(options.heightAt);
  const terrainHeightAt=options.terrainHeightAt&&sampleDuringBuild(options.terrainHeightAt);
  try{return yield* buildCity({...options,heightAt,terrainHeightAt},cooperate);}
  finally{heightAt.release();terrainHeightAt?.release();}
}

function* buildCity({data,project,heightAt,urban,saguntoFabric=null,saguntoRelief=null,regionalBuildings=null,terrainHeightAt=null,castlePhoneSlope=false,excludeBuildingIds=new Set(),reserveReplacedBuildings=false,exclusions=[],vegetationExclusions=[],streetMasks,inBounds=(x,z)=>Math.hypot(x,z)<1100,detailBounds={minX:-330,maxX:570,minZ:-160,maxZ:330},treeLimit=580,marjalEraReserve=false},cooperate) {
  const group=new THREE.Group();group.name=data.title||'Sagunto · cartografía urbana';
  const crop=data.bounds||{minX:-950,maxX:1100,minZ:-850,maxZ:1100};
  const detailAreas=Array.isArray(detailBounds)?detailBounds:[detailBounds];
  const detailed=(x,z)=>detailAreas.some(b=>x>b.minX&&x<b.maxX&&z>b.minZ&&z<b.maxZ);
  const buildings=new THREE.Group(),roads=new THREE.Group(),vegetation=new THREE.Group();
  buildings.name='Edificios · plantas cartográficas y alturas estimadas';roads.name='Calles · trazado OSM';vegetation.name='Vegetación mediterránea interpretativa';
  group.add(buildings,roads,vegetation);
  if(!data.title){
    const grade=terrainHeightAt||heightAt;
    roads.add(createPedresBlavesLower({T:THREE,project,heightAt:grade}));
    roads.add(createCristReiLinks({T:THREE,project,heightAt:grade}));
    roads.add(createHospitalPaving({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:grade,inside:inBounds}));
    if(data.roads?.some(r=>r.id==='78286154'&&r.surface==='asphalt')){
      const palosCrossing=createDoctorPalosCrossing({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),
        physicalGrade:(x,z)=>Math.max(grade(x,z)+.055,heightAt(x,z)+.144),inside:inBounds});
      if(palosCrossing)roads.add(palosCrossing);
    }
    if(data.roads?.some(r=>r.id==='162952062'&&r.kind==='residential'&&r.coordinates?.[0]?.[0]===-.2805385&&r.coordinates[0][1]===39.6817573)){
      const benifairo=createBenifairoCrossing({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),
        physicalGrade:(x,z)=>Math.max(grade(x,z)+.055,heightAt(x,z)+.144),inside:inBounds});
      if(benifairo)roads.add(benifairo);
    }
    const romaSections=romaAtlasCrossings(data);
    if(romaSections.length){
      const roma=createRomaCrossings({T:THREE,sections:romaSections,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),
        physicalGrade:(x,z)=>Math.max(grade(x,z)+.055,heightAt(x,z)+.144),inside:inBounds});
      if(roma)roads.add(roma);
    }
    const districte=createDistricteSurface({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:grade,inside:inBounds});
    if(districte)roads.add(districte);
    const francesc=createSantFrancescSidewalk({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:grade,inside:inBounds});
    if(francesc)roads.add(francesc);
    // No cartography, road widths or navigation changes. This photo-checked
    // patch only belongs to the city base, not the separately cropped visits.
    if(data.roads?.some(r=>r.id==='163061721'&&r.kind==='living_street'&&r.coordinates?.some(([lon,lat])=>lon===-.2813266&&lat===39.6800094))){
      const bonSucces=createBonSuccesAtlasSidewalk({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:grade,inside:inBounds});
      if(bonSucces)roads.add(bonSucces);
    }
    roads.add(createGiletSidewalk({T:THREE,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:grade,inside:inBounds}));
    const gilet=project(-.285834065,39.680161433);
    if(inBounds(gilet.x,gilet.z))roads.add(createGiletFrontage({T:THREE,project,heightAt:grade}));
  }
  const ringProject=(x,z)=>project(...utmToAtlas(x,z));
  const ringCenter=ringProject(SANTS_RING.x,SANTS_RING.z);
  const drawSants=!data.title&&typeof terrainHeightAt==='function'
    &&[[-16,0],[16,0],[0,-16],[0,16]].every(([dx,dz])=>inBounds(ringCenter.x+dx,ringCenter.z+dz));
  const santsRing=drawSants?createSantsRing({T:THREE,projectUtm:ringProject,heightAt:terrainHeightAt,gradeAt:heightAt}):null;
  const replaceRing=Boolean(santsRing?.children.length);
  if(replaceRing)roads.add(santsRing);
  const castle=cleanPolygon(data.castlePolygon,project),theatre=cleanPolygon(data.theatrePolygon,project);
  const indexPolygons=(polygons,padding)=>{
    const grid=new SpatialGrid(60);
    for(const p of polygons)if(p.length)grid.add(bounds(p),p,padding);
    return grid;
  };
  const monumentIndex=indexPolygons([castle,theatre],15),heritageIndex=indexPolygons(exclusions,5);
  // A local road surface replaces only the street. An adjacent cadastral
  // building may share an edge with this mask and must keep its façade.
  const streetIndex=streetMasks?.length?indexPolygons(streetMasks,0):null;
  const monument=(x,z,margin=10)=>monumentIndex.get(x,z).some(p=>nearPoly(x,z,p,margin));
  const heritage=(x,z,margin=.2)=>heritageIndex.get(x,z).some(p=>nearPoly(x,z,p,margin));
  if(cooperate)yield;
  const heritagePolygons=new SpatialGrid(32);
  for(const p of exclusions)if(p.length>=3){const box=bounds(p);heritagePolygons.add(box,{p,box});}
  const overlapsHeritage=(p,b,id)=>heritagePolygons.some(b,h=>b.minX<h.box.maxX&&b.maxX>h.box.minX&&b.minZ<h.box.maxZ&&b.maxZ>h.box.minZ&&polygonsOverlap(p,h.p)&&!isEscolaSharedEdge(id,p,h.p,project)&&!isSector21MeasuredContact(id,p,h.p,project));
  const plantedIndex=indexPolygons(vegetationExclusions,0);
  const plantedLandscape=(x,z)=>plantedIndex.get(x,z).some(p=>inPoly(x,z,p));
  const buildingGrid=new SpatialGrid(),roadGrid=new SpatialGrid();
  const wallBuffer=buffers(),contextWallBuffer=buffers(),roofBuffer=buffers(),flatRoofBuffer=buffers(),windowBuffer=buffers(),trimBuffer=buffers();
  roofBuffer.repeat=2.6;flatRoofBuffer.repeat=2;
  const shelters=marjalEraReserve&&data.title==='Marjal dels Moros'?new Map():null;
  const brickWalls=buffers(),joinery=buffers(),cavallersWalls=buffers(),surveyedFronts=buffers(),santaAnnaFronts=buffers(),cristReiFronts=buffers(),giletFronts=buffers(),sector21Fronts=buffers(),escolaSolar=buffers();
  const ermitaBonSucces=buffers(1024);
  const balconyLimit=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches?420:2400;
  const fabricStats={parts:0,years:0,streetEdges:0,sharedEdges:0,courtEdges:0,openings:0,portals:0,balconies:0,lidarRoofProfiles:0,interpretedPitches:0};
  const facadeColors=['#ddc7a3','#f0dfc4','#d5b789','#ede0c9','#cdb894','#e0c6a6','#e8d2b0','#d0c4b2'];
  const roofColors=['#a65c43','#ad654a','#b77455','#bc7050','#95604b','#c37c58','#af5b40'];
  let buildingCount=0,petresHistoricalHeightCount=0,measuredHeights=0,levelHeights=0,cadastralLevelHeights=0,surfaceHeights=0,sampledRoofs=0,contextFacades=0,terrainRoofCorrections=0,maximumRoofCorrectionM=0;
  let emitRomaParent=null;const drawnRomaRoofs=new Set();
  const additions=streetInfill({inside:inBounds,projectUtm:ringProject,compact:balconyLimit===420,
    heightAt:(x,z)=>Math.max(heightAt(x,z),terrainHeightAt?.(x,z)??-Infinity)});
  if(additions.group.children.length)buildings.add(additions.group);
  for(const p of additions.reserved)buildingGrid.add(bounds(p),{p},7);
  const outlines=atlasOutlines(data.buildings||[]);
  let batch=0;
  for(const source of outlines.ordered()) {
    if(cooperate&&++batch%64===0)yield;
    if(additions.replace.has(source.id))continue;
    const trimmed=sector20VisualBuilding(source);if(!trimmed)continue;
    const b=data.title?trimmed:piVisualFootprint(trimmed);
    const p=cleanPolygon(b.coordinates,project);if(p.length<3)continue;
    const holes=(b.holes||[]).map(c=>cleanPolygon(c,project)).filter(p=>p.length>=3),rings=[p,...holes];
    const box=bounds(p),cx=p.reduce((s,v)=>s+v.x,0)/p.length,cz=p.reduce((s,v)=>s+v.z,0)/p.length;
    // Only the forward, visibly roofed body is recovered here. Keep normal
    // exclusion checks on the smaller footprint and leave the conflicting
    // western arm under the original building mask.
    const andreu14=!data.title?andreu14StreetGeometry(b,project):null;
    if(andreu14&&overlapsHeritage(p,box,b.id)){
      const pp=andreu14.p,rb=bounds(pp),eave=andreu14.roofAt,groundAt=terrainHeightAt||heightAt;
      if(pp.every(v=>inBounds(v.x,v.z)&&!monument(v.x,v.z,4))&&!overlapsHeritage(pp,rb,b.id)&&
       !excludeBuildingIds.has(b.id)){
        const sign=Math.sign(area(pp));
        const count=emitAndreu14Front({front:andreu14Front(b.id,1,'atlas-street-body'),a:pp[1],b:pp[2],
          sign,roofAt:eave,groundAt,emit:(points,tint)=>{
            const col=color(tint);
            for(let j=1;j<points.length-1;j++)tri(sector21Fronts,points[0],points[j+1],points[j],col);
          }});
        if(count){
          const plaster=color('#cbb58a'),rear=color('#b7a17e'),tile=color(b.roofColor||'#b4aa9b');
          for(let i=0;i<pp.length;i++){
            const a=pp[i],c=pp[(i+1)%pp.length];
            const f=sign>0?outwardQuad:quad;
            f(wallBuffer,[a.x,groundAt(a.x,a.z)-.42,a.z],[c.x,groundAt(c.x,c.z)-.42,c.z],
              [c.x,eave(c.x,c.z),c.z],[a.x,eave(a.x,a.z),a.z],i===3?rear:plaster);
          }
          const q=pp.map(v=>[v.x,eave(v.x,v.z)+.004,v.z]);
          if(sign>0)outwardQuad(roofBuffer,...q,tile);else quad(roofBuffer,...q,tile);
          buildingCount++;outlines.add(b.id);
          continue;
        }
      }
    }
    if(!inBounds(cx,cz)||p.some(v=>!inBounds(v.x,v.z))||monument(cx,cz,13)||p.some(v=>monument(v.x,v.z,4))||excludeBuildingIds.has(String(b.id))||heritage(cx,cz,0)||overlapsHeritage(p,box,b.id))continue;
    const surface=Math.abs(area(p))-holes.reduce((sum,h)=>sum+Math.abs(area(h)),0);if(surface<4||surface>(data.title?100000:22000))continue;
    const ground=p.map(v=>heightAt(v.x,v.z)).sort((a,b)=>a-b);
    const parentId=String(b.id).startsWith('cat-')?String(b.id).split('_part')[0]:b.id;
    const rand=random(hash(parentId)),base=ground[Math.floor(ground.length*.6)],sign=area(p)>0?1:-1;
    const documentedRoof=petresRoofHeight(b.id);
    let h=documentedRoof??parseFloat(b.height);
    let hasRoofHeight=Number.isFinite(h)&&h>0;
    if(!Number.isFinite(h)||h<=0){const surfaceHeight=parseFloat(b.surfaceHeightEstimate),levels=parseFloat(b.levels);if(Number.isFinite(surfaceHeight)&&surfaceHeight>=2.5){h=surfaceHeight;surfaceHeights++;hasRoofHeight=true;}else{h=Number.isFinite(levels)&&levels>0?levels*3:5+rand()*6;if(Number.isFinite(levels)&&levels>0){if(String(b.id).startsWith('cat-'))cadastralLevelHeights++;else levelHeights++;}}}
    else if(documentedRoof!==undefined)petresHistoricalHeightCount++;
    else measuredHeights++;
    h=Math.min(data.title?75:42,Math.max(2.5,h));
    if(b.kind==='ruins')h=2.5;
    const alqueria=shelters&&fraresReserveHeight(b.id);
    if(alqueria){
      const shape=buffers(256),top=base+alqueria;
      const roof=p.map(v=>[v.x,top,v.z]);
      const low=p.map(v=>[v.x,(terrainHeightAt||heightAt)(v.x,v.z)-.48,v.z]);
      for(const [a,c,d] of THREE.ShapeUtils.triangulateShape(p.map(v=>new THREE.Vector2(v.x,-v.z)),[])){
        tri(shape,roof[a],roof[c],roof[d],color('#b78e66'));
      }
      for(let j=0;j<p.length;j++){
        const k=(j+1)%p.length;
        quad(shape,low[j],low[k],roof[k],roof[j],color('#dac6a4'));
      }
      shelters.set(b.id,{shape,name:'Alqueria dels Frares · '+b.id});
      buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
      continue;
    }
    // Resolve these mapped canopies before the regional height estimator.
    const hut=shelters&&!holes.length&&shelterFor(b,p,surface);
    if(hut){
      const shape=buffers(256);
      shelterFrame(p,hut,terrainHeightAt||heightAt,
        (a,b,c,tint)=>tri(shape,a,b,c,color(tint)),(a,b,c,d,tint)=>quad(shape,a,b,c,d,color(tint)));
      shelters.set(hut.key,{shape,name:hut.name});
      buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
      continue;
    }
    if(regionalBuildings){
      const high=terrainHeightAt?Math.max(...p.map(v=>terrainHeightAt(v.x,v.z))):ground.at(-1);
      if(regionalBuildings.add(b,rings,base,high,h,box)){
        buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
        if(b.roofColor)sampledRoofs++;
        const correction=high+.6-base-h;
        if(correction>.001){terrainRoofCorrections++;maximumRoofCorrectionM=Math.max(maximumRoofCorrectionM,correction);}
        continue;
      }
    }
    const part=saguntoPart(saguntoFabric,b,h);
    const facade=color(part?.style.finish||facadeColors[Math.floor(rand()*facadeColors.length)]),roof=color(b.roofColor||roofColors[Math.floor(rand()*roofColors.length)]);if(b.roofColor)sampledRoofs++;
    const roofRed=b.roofColor&&parseInt(b.roofColor.slice(1,3),16)>parseInt(b.roofColor.slice(3,5),16)*1.16;
    const gabled=documentedRoof===undefined&&!part&&!holes.length&&p.length===4&&surface<650&&surface>22&&b.roofShape!=='flat'&&(b.roofShape==='gabled'||(b.roofColor?roofRed:rand()>.24));
    let textureFacade=!part&&!detailed(cx,cz)&&surface<3000&&h>=5&&!['industrial','warehouse','shed','garage','garages','ruins'].includes(b.kind);if(textureFacade)contextFacades++;
    const roofRise=gabled?Math.min(2.8,Math.min(Math.hypot(p[1].x-p[0].x,p[1].z-p[0].z),Math.hypot(p[2].x-p[1].x,p[2].z-p[1].z))*.2):0;
    const estimatedRoofY=base+Math.max(2.5,h-(hasRoofHeight?roofRise:0)),visibleGround=terrainHeightAt?p.map(v=>terrainHeightAt(v.x,v.z)):ground;
    const groundHigh=Math.max(...visibleGround),stockRoofY=Math.max(estimatedRoofY,groundHigh+.45);
    const palmera=part&&!data.title?palmeraRoof(b.id,(box.minX+box.maxX)*.5,(box.minZ+box.maxZ)*.5,groundHigh,ringProject):null;
    const dianaRoof=!data.title&&isDianaPatioPart(b.id)&&!gabled&&b.parentId==='3562208YJ3936B'?
      dianaPatioTop(b.id,'geo',[b.coordinates,...(b.holes||[])],h,b.levels,groundHigh,stockRoofY,
        part?{id:b.id,mask:part.edges.join('/'),portal:part.portal,profile:part.profile,year:part.year}:null,part?.profile):null;
    if(dianaRoof!==null&&textureFacade){textureFacade=false;contextFacades--;}
    // The existing flat-cap emitter adds .08m; the measured value is the deck.
    const localRoof=dianaRoof===null?(!data.title?sangNovaRoof(b.id,(box.minX+box.maxX)*.5,(box.minZ+box.maxZ)*.5,groundHigh,ringProject):null):dianaRoof-.08;
    const plane=data.title?null:b.id===SANT_RAMON_REAR_PART
      ?santRamonRearRoof(b.id,rings.map(r=>r.map(v=>[v.x,v.z])),groundHigh,atlasToUtm)
      :b.id===ESCOLA28_UPPER_PART?escola28Roof(b.id,rings.map(r=>r.map(v=>[v.x,v.z])),groundHigh,project):null;
    const ciudad=part&&!data.title&&!plane&&localRoof===null&&!palmera&&!part.profile&&documentedRoof===undefined?
      ciudadRoof(b.id,rings,(box.minX+box.maxX)*.5,(box.minZ+box.maxZ)*.5,groundHigh,stockRoofY,true):null;
    const roofY=plane?.peak??localRoof??palmera?.peak??ciudad?.peak??stockRoofY;
    const palosSection=!data.title&&part&&b.id===PALOS24_PART?palos24Roof(b.id,rings.map(r=>r.map(v=>[v.x,v.z])),groundHigh,stockRoofY,atlasToUtm,stockRoofY+.08):null;
    const measuredSection=palosSection||(!data.title&&part&&hasRomaRoofPart(b.id)?romaRoof(b.id,rings.map(r=>r.map(v=>[v.x,v.z])),groundHigh,stockRoofY,atlasToUtm):null);
    if(stockRoofY>estimatedRoofY+.001){terrainRoofCorrections++;maximumRoofCorrectionM=Math.max(maximumRoofCorrectionM,stockRoofY-estimatedRoofY);}
    if(!data.title&&b.id===FURS_PART){
      const worldRings=rings.map(r=>r.map(v=>{const q=atlasToUtm(v.x,v.z);return [q.x,q.z];}));
      const furs=fursPlan({id:b.id,mode:'classic',raw:b,rings:worldRings,fabric:part,stockTop:stockRoofY,
        groundAt:(x,z)=>{const a=ringProject(x,z);return (terrainHeightAt||heightAt)(a.x,a.z);},
        sideTint:'#'+facade.getHexString(),roofTint:'#'+roof.getHexString()});
      if(furs){
        for(const piece of furs.faces){
          const ps=piece.points.map(([x,y,z])=>{const q=ringProject(x,z);return [q.x,y,q.z];});
          tri(piece.kind==='roof'?roofBuffer:sector21Fronts,ps[0],ps[1],ps[2],color(piece.tint));
        }
        buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
        continue;
      }
    }
    if(!data.title&&b.id===BON_SUCCES_ERMITA_PART){
      const ermita=bonSuccesErmitaPlan({id:b.id,rings:rings.map(r=>r.map(v=>[v.x,v.z])),
        mode:'classic',levels:b.levels,height:h,stockTop:stockRoofY,
        toWorld:(x,z)=>{const a=atlasToUtm(x,z);return [a.x,a.z];},
        heightAt:(x,z)=>{const a=ringProject(x,z);return (terrainHeightAt||heightAt)(a.x,a.z);}
      });
      if(ermita){
        for(const face of ermita.faces){
          const p=face.points.map(([x,y,z])=>{const a=ringProject(x,z);return [a.x,y,a.z];});
          const c=color(face.tint);
          for(let j=1;j<p.length-1;j++)tri(ermitaBonSucces,p[0],p[j],p[j+1],c);
        }
        buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
        continue;
      }
    }
    let shapedRoof=(plane||measuredSection)&&drawSaguntoRoof({part,p,holes,area:surface,roofY,groundHigh,h,tile:roofRed,roof,tri,
      buffer:roofRed||measuredSection?.finish==='tile'?roofBuffer:flatRoofBuffer,absolutePlane:plane?.at,section:measuredSection});
    if(shapedRoof&&measuredSection?.finish==='tile')drawnRomaRoofs.add(b.id);
    const wall=part?.style.family===2?brickWalls:wallBuffer;
    if(part){
      fabricStats.parts++;if(part.year)fabricStats.years++;
      if(!plane&&!measuredSection)shapedRoof=localRoof===null&&documentedRoof===undefined&&drawSaguntoRoof({part:ciudad||palmera?{...part,profile:(ciudad||palmera).profile}:part,p,holes,area:surface,roofY,groundHigh,h,tile:roofRed,roof,tri,buffer:roofRed?roofBuffer:flatRoofBuffer});
      if(shapedRoof){if(plane||ciudad||part.profile)fabricStats.lidarRoofProfiles++;else fabricStats.interpretedPitches++;}
    }
    const ramsWall=!data.title&&part&&!roofRed&&!gabled&&!shapedRoof&&!plane&&!measuredSection&&!palmera&&localRoof===null&&documentedRoof===undefined?ramsRoofClassic(b,part,h,roofY,groundHigh):null;
    buildingGrid.add(box,{p},7);buildingCount++;outlines.add(b.id);
    const relief=part&&saguntoRelief?.record(part,rings,box,base,roofY,shapedRoof?.at,heightAt,b.id);
    const libertad28World=([x,z])=>{const q=atlasToUtm(x,z);return [q.x,q.z];};
    const libertad28=!part&&!gabled&&localRoof===null&&documentedRoof===undefined?libertad28Classic(b,rings.map(r=>r.map(v=>[v.x,v.z])),base,roofY,libertad28World):null;
    const c49world=([x,z])=>{const q=atlasToUtm(x,z);return [q.x,q.z];};
    const c49classic=!part&&!gabled&&!shapedRoof&&!plane&&!measuredSection&&!ramsWall&&localRoof===null&&documentedRoof===undefined?cendoya49Classic(b,rings.map(r=>r.map(v=>c49world([v.x,v.z]))),base,groundHigh,stockRoofY):null;
    const libertad22World=([x,z])=>{const q=atlasToUtm(x,z);return [q.x,q.z];};
    const libertad22=!libertad28&&!c49classic&&!part&&!gabled&&!shapedRoof&&!plane&&!measuredSection&&!palmera&&localRoof===null&&documentedRoof===undefined?libertad22Classic(b,rings.map(r=>r.map(v=>[v.x,v.z])),base,roofY,libertad22World):null;
    const g1908=!part&&!gabled&&!shapedRoof&&!plane&&!measuredSection&&!ramsWall&&!libertad22&&!libertad28&&!c49classic&&localRoof===null&&documentedRoof===undefined?(gomez1908Classic(b,rings.map(r=>r.map(v=>[v.x,v.z])),base,roofY,groundHigh,libertad22World)??gomez1910Classic(b,rings.map(r=>r.map(v=>[v.x,v.z])),base,roofY,groundHigh,libertad22World)):null;
    for(const ring of rings){
     const ringSign=ring===p?sign:-Math.sign(area(ring));
     const faceQuad=saguntoFabric&&ringSign>0?outwardQuad:quad;
     for(let i=0;i<ring.length;i++) {
      const a=ring[i],c=ring[(i+1)%ring.length],l=Math.hypot(c.x-a.x,c.z-a.z);if(l<.05)continue;
      const bottomA=heightAt(a.x,a.z)-1.3,bottomC=heightAt(c.x,c.z)-1.3;
      const wallColor=facade.clone().multiplyScalar(.94+rand()*.10);
      const depth=ciudadFoot(b.id,a.x,a.z,bottomA,c.x,c.z,bottomC,terrainHeightAt||heightAt);
      if(depth)faceQuad(wall,[a.x,bottomA-depth,a.z],[c.x,bottomC-depth,c.z],
        [c.x,bottomC,c.z],[a.x,bottomA,a.z],wallColor);
      const libertad28Tint=libertad28&&ring===p?libertad28WallTint(libertad28World([a.x,a.z]),libertad28World([c.x,c.z])):null;
      if(libertad28Tint)wallColor.set(libertad28Tint);
      if(c49classic&&ring===p&&i===c49classic.index){
        for(const piece of c49classic.front){const pts=piece.points.map(([X,Y,Z])=>{const q=ringProject(X,Z);return [q.x,Y,q.z];}),tone=color(piece.tint);
          for(let j=1;j+1<pts.length;j++)tri(wallBuffer,pts[0],pts[j],pts[j+1],tone);}
        continue;
      }
      // Main lower slit and caged middle only; the true upper terrace does
      // not fit the existing Classic cap, so do not enlarge or compress it.
      const lower13=!data.title&&ring===p&&!shapedRoof&&naMarcena13LowerClassic(b,part,i,roofY,h)?naMarcena13LowerPlan({viewer:'classic',a,b:c,sign:ringSign,groundAt:terrainHeightAt||heightAt,roofAt:()=>roofY,bottomOffset:1.3}):null;
      if(lower13){
        for(const f of lower13.faces){const col=color(f.col); for(let j=1;j+1<f.points.length;j++)tri(sector21Fronts,f.points[0],f.points[j+1],f.points[j],col);}
        faceQuad(wall,[a.x,lower13.cut,a.z],[c.x,lower13.cut,c.z],[c.x,roofY,c.z],[a.x,roofY,a.z],wallColor);
        continue;
      }
      const documented=ring===p&&!data.title?(santaAnnaFront(b.id,i)||santaAnnaAisle(b.id,i)):null;
      if(documented){
        const emitted=emitSantaAnnaFront({kind:documented,a,b:c,sign,roofY,groundAt:terrainHeightAt||heightAt,emit:(points,tint)=>{
          const col=color(tint);
          if(points.length===4)quad(santaAnnaFronts,...points,col);
          else for(let j=1;j<points.length-1;j++)tri(santaAnnaFronts,points[0],points[j],points[j+1],col);
        }});
        if(emitted){
          faceQuad(wall,[a.x,bottomA,a.z],[c.x,bottomC,c.z],[c.x,roofY,c.z],[a.x,roofY,a.z],wallColor);
          continue;
        }
      }
      const crist=ring===p&&!data.title?cristReiFront(b.id,i):null;
      const drawnCrist=crist&&emitCristReiFront({front:crist,a,b:c,sign,roofAt:(x,z)=>shapedRoof?shapedRoof.at([x,z]):roofY,groundAt:terrainHeightAt||heightAt,emit:(points,tint)=>{
        const col=color(tint);
        for(let j=1;j<points.length-1;j++)tri(cristReiFronts,points[0],points[j+1],points[j],col);
      }});
      const church=ring===p&&!data.title?churchFront(b.id,i):null;
      const escola=ring===p&&!data.title?escolaFront(b.id,i):null;
      const casa=ring===p&&!data.title?sector21Front(b.id,i):null;
      const drawFront=escola?emitEscolaFront:church?emitChurchFront:emitSector21Front;
      const surveyed=escola||church||casa;
      const drawnCasa=surveyed&&drawFront({front:surveyed,a,b:c,sign,roofAt:(x,z)=>shapedRoof?shapedRoof.at([x,z]):roofY,groundAt:terrainHeightAt||heightAt,emit:(points,tint)=>{
        const col=color(tint);
        for(let j=1;j<points.length-1;j++)tri(sector21Fronts,points[0],points[j+1],points[j],col);
      }});
      const gilet=ring===p&&!data.title?giletFront(b.id,i):null;
      const drawnGilet=gilet&&emitGiletFront({front:gilet,a,b:c,sign,roofAt:(x,z)=>shapedRoof?shapedRoof.at([x,z]):roofY,groundAt:terrainHeightAt||heightAt,emit:(points,tint)=>{
        const col=color(tint);
        for(let j=1;j<points.length-1;j++)tri(giletFronts,points[0],points[j],points[j+1],col);
      }});
      if(part){
        const edgeMask=ring===p?part.edges[i]:'c';
        if(edgeMask?.includes('f'))fabricStats.streetEdges++;
        if(edgeMask?.includes('s'))fabricStats.sharedEdges++;
        if(edgeMask?.includes('c'))fabricStats.courtEdges++;
        const roofAt=t=>shapedRoof?shapedRoof.at([a.x+(c.x-a.x)*t,a.z+(c.z-a.z)*t]):roofY;
        const wallSpan=(lo,hi)=>{
          const sectionAt=(measuredSection??(ciudad?.warehouse?shapedRoof:null))?.wallAt([a.x+(c.x-a.x)*(lo+hi)/2,a.z+(c.z-a.z)*(lo+hi)/2]);
          const wallTop=sectionAt?u=>sectionAt([a.x+(c.x-a.x)*u,a.z+(c.z-a.z)*u]):roofAt;
          const left=[a.x+(c.x-a.x)*lo,bottomA+(bottomC-bottomA)*lo,a.z+(c.z-a.z)*lo];
          const right=[a.x+(c.x-a.x)*hi,bottomA+(bottomC-bottomA)*hi,a.z+(c.z-a.z)*hi];
          faceQuad(wall,left,right,[right[0],wallTop(hi),right[2]],[left[0],wallTop(lo),left[2]],wallColor);
          // Retain every existing lower-wall bay and all old joinery heights.
          if(ramsWall!==null)faceQuad(wall,[left[0],wallTop(lo),left[2]],[right[0],wallTop(hi),right[2]],[right[0],ramsWall,right[2]],[left[0],ramsWall,left[2]],wallColor);
          if(palosSection&&!palosSection.inside([(left[0]+right[0])*.5,(left[2]+right[2])*.5]))
            quad(trimBuffer,[left[0],roofY,left[2]],[right[0],roofY,right[2]],
              [right[0],roofY+.4,right[2]],[left[0],roofY+.4,left[2]],facade.clone().multiplyScalar(1.03));
        };
        const da=shapedRoof?.crest?.([a.x,a.z]),db=shapedRoof?.crest?.([c.x,c.z]);
        if(measuredSection||ciudad?.warehouse){
          const cuts=[0,...(measuredSection??shapedRoof).cuts([a.x,a.z],[c.x,c.z]),1];
          for(let j=1;j<cuts.length;j++)wallSpan(cuts[j-1],cuts[j]);
        }else if(da*db<0){const split=da/(da-db);wallSpan(0,split);wallSpan(split,1);}else wallSpan(0,1);
        if(drawnCrist||drawnGilet||drawnCasa)continue;
        const cavallers=ring===p&&cavallersFront(b.id,i);
        if(cavallers){
          emitCavallers(cavallers,p,heightAt,(x,z)=>shapedRoof?shapedRoof.at([x,z]):roofY,
            (vertices,tint)=>quad(cavallersWalls,...vertices,color(tint)));
          continue;
        }
        const front=ring===p&&majorFront(b.id,i);
        if(front){
          emitMajorFront(front,b.id,p,ringSign,heightAt,(x,z)=>shapedRoof?shapedRoof.at([x,z]):roofY,
            (vertices,tint)=>quad(surveyedFronts,...vertices,color(tint)));
          continue;
        }
        detailsOnEdge({part,edge:i,a,b:c,sign:ringSign,heightAt,base,roofAt:palmera?()=>stockRoofY:roofAt,detailed:detailed(cx,cz),court:ring!==p,h,relief,balconyLimit:relief?0:balconyLimit,quad:faceQuad,joinery,trim:trimBuffer,stats:fabricStats});
        continue;
      }
      const [topA,topC]=libertad22?[Math.min(roofY,libertad22.at([a.x,a.z])),Math.min(roofY,libertad22.at([c.x,c.z]))]:plane?[plane.at([a.x,a.z]),plane.at([c.x,c.z])]:[roofY,roofY];
      let libertad=false;
      if(b.id===LIBERTAD68_PART&&ring===p&&i===0&&rings.length===1&&p.length===6&&
         detailed(cx,cz)&&!textureFacade&&!plane&&!gabled&&h===8&&b.levels===2){
        const u=project(-.2230692,39.6602742),v=project(-.2231278,39.6603052);
        if(a.x===u.x&&a.z===u.z&&c.x===v.x&&c.z===v.z){
          libertad=libertad68Bands([[a.x,bottomA,a.z,0,0],[c.x,bottomC,c.z,l/3,0],
            [c.x,topC,c.z,l/3,h/3],[a.x,topA,a.z,0,h/3]],base+h/2,(points,tint)=>
            faceQuad(wallBuffer,...points.map(p=>p.slice(0,3)),color(tint),points.flatMap(p=>p.slice(3))));
        }
      }
      if(g1908){
        const A=[a.x,a.z],B=[c.x,c.z],ts=[0,...g1908.cuts(A,B),1],at=t=>[a.x+(c.x-a.x)*t,a.z+(c.z-a.z)*t],bottom=t=>bottomA+(bottomC-bottomA)*t;
        const uv=(t,y)=>[l*t/(textureFacade?12:3),textureFacade?(y-base)/12:(y-bottom(t))/(roofY-bottom(t))*h/3];
        for(let j=1;j<ts.length;j++){const u=ts[j-1],v=ts[j],p=at(u),q=at(v),y=g1908.at(p),z=g1908.at(q),lo=bottom(u),hi=bottom(v);faceQuad(textureFacade?contextWallBuffer:wallBuffer,[p[0],lo,p[1]],[q[0],hi,q[1]],[q[0],z,q[1]],[p[0],y,p[1]],wallColor,[...uv(u,lo),...uv(v,hi),...uv(v,z),...uv(u,y)]);}
      }else if(!libertad)faceQuad(textureFacade?contextWallBuffer:wallBuffer,[a.x,bottomA,a.z],[c.x,bottomC,c.z],[c.x,topC,c.z],[a.x,topA,a.z],wallColor,textureFacade?[0,(bottomA-base)/12,l/12,(bottomC-base)/12,l/12,(topC-base)/12,0,(topA-base)/12]:[0,0,l/3,0,l/3,h/3,0,h/3]);
      if(c49classic)faceQuad(wallBuffer,[a.x,roofY,a.z],[c.x,roofY,c.z],[c.x,c49classic.at(c49world([c.x,c.z])),c.z],[a.x,c49classic.at(c49world([a.x,a.z])),a.z],wallColor);
      if(drawnCrist||drawnGilet||drawnCasa)continue;
      // Small, deep window openings add scale without separate meshes.
      if(dianaRoof===null&&detailed(cx,cz)&&surface<3000&&l>4&&l<90&&h>=5) {
        const count=Math.min(12,Math.floor(l/3.9)),floors=Math.min(5,Math.max(1,Math.floor(h/3)));
        const ringSign=(area(ring)>0?1:-1)*(ring===p?1:-1),dx=(c.x-a.x)/l,dz=(c.z-a.z)/l,nx=dz*ringSign,nz=-dx*ringSign;
        for(let n=0;n<count;n++)for(let f=0;f<floors;f++) {
          const t=(n+1)/(count+1),wx=a.x+(c.x-a.x)*t+nx*.045,wz=a.z+(c.z-a.z)*t+nz*.045;
          const y=roofY-1.25-f*3.05;if(y-1.3<heightAt(wx,wz)+.5)continue;
          const half=.43,wh=1.25;
          const opening=color(rand()>.88?'#87765c':'#455250');
          faceQuad(windowBuffer,[wx-dx*half,y-wh,wz-dz*half],[wx+dx*half,y-wh,wz+dz*half],[wx+dx*half,y,wz+dz*half],[wx-dx*half,y,wz-dz*half],opening);
          const tc=facade.clone().multiplyScalar(1.09);
          faceQuad(trimBuffer,[wx-dx*.55+nx*.07,y-wh-.14,wz-dz*.55+nz*.07],[wx+dx*.55+nx*.07,y-wh-.14,wz+dz*.55+nz*.07],[wx+dx*.55+nx*.07,y-wh-.02,wz+dz*.55+nz*.07],[wx-dx*.55+nx*.07,y-wh-.02,wz-dz*.55+nz*.07],tc);
          // Recess frames and shutters are concentrated around the old town.
          if(detailed(cx,cz)){
            for(const side of [-1,1]){const xx=wx+dx*side*.51,zz=wz+dz*side*.51;faceQuad(trimBuffer,[xx-dx*.065,y-wh,zz-dz*.065],[xx+dx*.065,y-wh,zz+dz*.065],[xx+dx*.065,y+.07,zz+dz*.065],[xx-dx*.065,y+.07,zz-dz*.065],tc);}
            if(rand()>.66){const sc=color(rand()>.5?'#637769':'#84674b');for(const side of [-1,1]){const xx=wx+dx*side*.72,zz=wz+dz*side*.72;faceQuad(windowBuffer,[xx-dx*.17,y-wh,zz-dz*.17],[xx+dx*.17,y-wh,zz+dz*.17],[xx+dx*.17,y,zz+dz*.17],[xx-dx*.17,y,zz-dz*.17],sc);}}
          }
        }
        if(detailed(cx,cz)){
          const t=.5,wx=a.x+(c.x-a.x)*t+nx*.07,wz=a.z+(c.z-a.z)*t+nz*.07,gy=heightAt(wx,wz)+.15,door=color('#4b4940');
          faceQuad(windowBuffer,[wx-dx*.65,gy,wz-dz*.65],[wx+dx*.65,gy,wz+dz*.65],[wx+dx*.65,gy+2.35,wz+dz*.65],[wx-dx*.65,gy+2.35,wz-dz*.65],door);
          faceQuad(trimBuffer,[wx-dx*.76,gy+2.35,wz-dz*.76],[wx+dx*.76,gy+2.35,wz+dz*.76],[wx+dx*.76,gy+2.5,wz+dz*.76],[wx-dx*.76,gy+2.5,wz-dz*.76],facade.clone().multiplyScalar(1.12));
        }
      }
    }
    }
    if(!data.title&&b.id===ESCOLA_SOLAR_PART&&!gabled&&!shapedRoof?.crest){
      emitEscolaSolar({id:b.id,toLocal:(x,z)=>{
        const local=project(...utmToAtlas(x,z));return [local.x,local.z];
      },deckAt:()=>shapedRoof?.deck??roofY+.08,
      contains:(x,z)=>inPoly(x,z,p)&&!holes.some(r=>inPoly(x,z,r)),
      emit:(points,tint)=>quad(escolaSolar,...points,color(tint))});
    }
    if(shapedRoof)continue;
    if(g1908){
      const outline=rings[0],voids=rings.slice(1),ts=THREE.ShapeUtils.triangulateShape(outline.map(v=>new THREE.Vector2(v.x,-v.z)),voids.map(r=>r.map(v=>new THREE.Vector2(v.x,-v.z)))),all=rings.flat();
      g1908.emit(ts.map(t=>t.map(i=>[all[i].x,all[i].z])),(ps,ys)=>{const p=ps.map(([x,z],i)=>[x,ys[i],z]);for(let j=1;j+1<p.length;j++)tri(flatRoofBuffer,p[0],p[j],p[j+1],roof);});
      continue;
    }
    if(libertad22){
      for(const ring of rings)for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],A=[a.x,a.z],B=[b.x,b.z];
        libertad22Upper(libertad22,A,B,Math.min(roofY,libertad22.at(A)),Math.min(roofY,libertad22.at(B)),ps=>{
          const vs=ps.map(([P,Y])=>[P[0],Y,P[1]]);for(let j=1;j+1<vs.length;j++)tri(wallBuffer,vs[0],vs[j],vs[j+1],facade);
        });
      }
      const outline=rings[0],voids=rings.slice(1),ts=THREE.ShapeUtils.triangulateShape(outline.map(v=>new THREE.Vector2(v.x,-v.z)),voids.map(r=>r.map(v=>new THREE.Vector2(v.x,-v.z)))),all=rings.flat();
      libertad22.emit(ts.map(t=>t.map(i=>[all[i].x,all[i].z])),(ps,ys)=>{const vs=ps.map(([x,z],i)=>[x,ys[i],z]);for(let j=1;j+1<vs.length;j++)tri(roofBuffer,vs[0],vs[j],vs[j+1],roof);});
      continue;
    }
    if(libertad28){
      for(const ring of rings)for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],A=[a.x,a.z],B=[b.x,b.z],ts=[0,...libertad28.cuts(A,B),1];
        const tone=libertad28WallTint(libertad28World(A),libertad28World(B)),upperColour=tone?color(tone):facade;
        for(let j=1;j<ts.length;j++){
          const u=ts[j-1],v=ts[j],p=[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u],q=[A[0]+(B[0]-A[0])*v,A[1]+(B[1]-A[1])*v];
          quad(wallBuffer,[p[0],roofY,p[1]],[q[0],roofY,q[1]],[q[0],libertad28.at(q),q[1]],[p[0],libertad28.at(p),p[1]],upperColour);
        }
      }
      const outline=rings[0],voids=rings.slice(1),ts=THREE.ShapeUtils.triangulateShape(outline.map(v=>new THREE.Vector2(v.x,-v.z)),voids.map(r=>r.map(v=>new THREE.Vector2(v.x,-v.z)))),all=rings.flat();
      libertad28.emit(ts.map(t=>t.map(i=>[all[i].x,all[i].z])),(ps,ys)=>{const vs=ps.map(([x,z],i)=>[x,ys[i],z]);for(let j=1;j+1<vs.length;j++)tri(roofBuffer,vs[0],vs[j],vs[j+1],roof);});
      continue;
    }
    const llorente111P3=!part&&!gabled&&!ramsWall&&localRoof===null&&documentedRoof===undefined?llorente111P3Classic(b,base,roofY):null;
    if(llorente111P3)for(const ring of rings)for(let i=0;i<ring.length;i++){
      const a=ring[i],q=ring[(i+1)%ring.length];quad(wallBuffer,[a.x,roofY,a.z],[q.x,roofY,q.z],[q.x,llorente111P3.base,q.z],[a.x,llorente111P3.base,a.z],facade);
    }
    if(c49classic){
      const outline=rings[0],voids=rings.slice(1),ts=THREE.ShapeUtils.triangulateShape(outline.map(v=>new THREE.Vector2(v.x,-v.z)),voids.map(r=>r.map(v=>new THREE.Vector2(v.x,-v.z)))),all=rings.flat();
      for(const t of ts)tri(flatRoofBuffer,...t.map(i=>{const p=all[i];return [p.x,c49classic.at(c49world([p.x,p.z])),p.z];}),roof);
      continue;
    }
    const gomez36P5=!part&&!gabled&&!shapedRoof&&!plane&&!measuredSection&&!ramsWall&&!llorente111P3&&localRoof===null&&documentedRoof===undefined?gomez36P5Classic(b,base,roofY,groundHigh):null;
    if(gomez36P5)for(const ring of rings)for(let i=0;i<ring.length;i++){
      const a=ring[i],q=ring[(i+1)%ring.length];quad(wallBuffer,[a.x,roofY,a.z],[q.x,roofY,q.z],[q.x,gomez36P5.base,q.z],[a.x,gomez36P5.base,a.z],facade);
    }
    if(gabled) {
      // The ridge follows the footprint's longer edge; original OSM corners stay unchanged.
      let q=p;
      if(Math.hypot(p[1].x-p[0].x,p[1].z-p[0].z)<Math.hypot(p[2].x-p[1].x,p[2].z-p[1].z))q=[p[1],p[2],p[3],p[0]];
      const a=q[0],b=q[1],c=q[2],d=q[3];
      const rise=roofRise;
      const ra=[(a.x+d.x)/2,roofY+rise,(a.z+d.z)/2],rb=[(b.x+c.x)/2,roofY+rise,(b.z+c.z)/2];
      const frame=roofCourse(q,roofBuffer.repeat);
      const sideA=[[a.x,roofY,a.z],[b.x,roofY,b.z],rb,ra],sideB=[ra,rb,[c.x,roofY,c.z],[d.x,roofY,d.z]];
      quad(roofBuffer,...sideA,roof,sideA.flatMap(frame));
      quad(roofBuffer,...sideB,roof.clone().multiplyScalar(.92),sideB.flatMap(frame));
      tri(wallBuffer,[a.x,roofY,a.z],ra,[d.x,roofY,d.z],facade);
      tri(wallBuffer,[b.x,roofY,b.z],[c.x,roofY,c.z],rb,facade);
    } else {

      const isTile=surface<900&&(b.roofColor?roofRed:rand()>.55), buffer=isTile?roofBuffer:flatRoofBuffer;
      const rc=b.roofColor?roof:isTile?roof:facade.clone().multiplyScalar(.84+rand()*.10);
      const emitCover=([outline,...voids])=>{
        const triangles=THREE.ShapeUtils.triangulateShape(outline.map(v=>new THREE.Vector2(v.x,-v.z)),voids.map(r=>r.map(v=>new THREE.Vector2(v.x,-v.z)))),allPoints=[outline,...voids].flat();
        const frame=roofCourse(outline,buffer.repeat||2);
        for(const t of triangles){
          const verts=t.map(i=>[allPoints[i].x,llorente111P3?.deck??gomez36P5?.deck??((ramsWall??roofY)+.08),allPoints[i].z]);
          tri(buffer,...verts,rc,verts.flatMap(frame));
        }
      };
      if(!data.title&&isRomaAtlasParentRoof(b))emitRomaParent=()=>{
        const clipped=remainingRomaAtlasRoof(b,drawnRomaRoofs);
        if(!clipped)emitCover(rings);
        else for(const shapes of clipped)emitCover(shapes.map(r=>cleanPolygon(r,project)));
      };
      else emitCover(rings);
      // A low stone parapet turns flat footprints into Mediterranean roof terraces.
      if(localRoof===null&&documentedRoof===undefined&&!isTile&&surface<1800)for(const ring of rings)for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],rim=llorente111P3?.base??gomez36P5?.base??ramsWall??roofY;quad(trimBuffer,[a.x,rim,a.z],[b.x,rim,b.z],[b.x,rim+.4,b.z],[a.x,rim+.4,a.z],facade.clone().multiplyScalar(1.03));
      }
    }
  }
  emitRomaParent?.();
  const wallMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,side:THREE.DoubleSide});
  const contextWallMat=new THREE.MeshStandardMaterial({vertexColors:true,map:contextFacadeTexture(),roughness:.92,side:THREE.DoubleSide});
  const tileMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98,side:THREE.DoubleSide});
  const windowMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,side:THREE.DoubleSide});
  if(cooperate)yield;
  const contextFinish=new Map();
  for(const [b,m,n] of [[wallBuffer,wallMat,'Fachadas'],[contextWallBuffer,contextWallMat,'Fachadas de contexto · vanos interpretativos'],[roofBuffer,tileMat,'Tejados de terracota'],[flatRoofBuffer,wallMat,'Azoteas'],[windowBuffer,windowMat,'Ventanas'],[trimBuffer,wallMat,'Cornisas']])if(b.p.length){
    if(cooperate)yield;
    const mesh=meshFrom(b,m,n);if(b===roofBuffer||b===flatRoofBuffer){mesh.userData.saguntoRoof=true;mesh.userData.roofCourse=b.repeat;}
    applyContextFinish(mesh,contextFinish,undefined,true);buildings.add(mesh);
  }
  if(cooperate)yield;
  function fallbackReserve(key){
    const shed=shelters?.get(key);
    if(!shed)return null;
    const mesh=meshFrom(shed.shape,wallMat,shed.name+' · reserva urbana');
    buildings.add(mesh);return mesh;
  }
  const fraresFallback=shelters?[...shelters.keys()].filter(fraresReserveHeight).map(key=>[key,fallbackReserve(key)]):null;
  const eraFallback=fallbackReserve('era'),senillarFallback=fallbackReserve('senillar'),fotgesFallback=fallbackReserve('fotges');
  if(brickWalls.p.length){
    const mesh=meshFrom(brickWalls,wallMat,'Caserío · fábrica · brick');
    applyContextFinish(mesh,contextFinish,undefined,true);buildings.add(mesh);
  }
  if(santaAnnaFronts.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide});
    const front=meshFrom(santaAnnaFronts,material,'Santa Anna · iglesia y ala de Plaça del Pi');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(cristReiFronts.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
    const front=meshFrom(cristReiFronts,material,'Crist Rei · 39–47');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(giletFronts.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
    const front=meshFrom(giletFronts,material,'Gilet · fachadas documentadas');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(escolaSolar.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.65,side:THREE.DoubleSide});
    buildings.add(meshFrom(escolaSolar,material,'Sector 21 · cubierta solar de Darrere l’Escola'));
  }
  if(sector21Fronts.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
    const front=meshFrom(sector21Fronts,material,'Sector 21 · fachadas documentadas');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(cavallersWalls.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.813,side:THREE.DoubleSide});
    const front=meshFrom(cavallersWalls,material,'Cavallers · Capellà Pallarés y fachadas vecinas');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(ermitaBonSucces.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.89,side:THREE.DoubleSide});
    buildings.add(meshFrom(ermitaBonSucces,material,'Sector 21 · ermita urbana del Bon Succés'));
  }
  if(surveyedFronts.p.length){
    const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.84,side:THREE.DoubleSide});
    const front=meshFrom(surveyedFronts,material,'Carrer Major · fachadas documentadas');
    applyContextFinish(front,contextFinish,undefined,false,false,'context_plaster');buildings.add(front);
  }
  if(joinery.p.length){
    const material=saguntoJoineryMaterial();
    const mesh=meshFrom(joinery,material,'Caserío · carpinterías según frente y planta');
    // Joinery takes its colour from one shared image. Normalised texture
    // coordinates retain sub-texel accuracy in the 2048-pixel master sheet.
    mesh.geometry.deleteAttribute('color');
    const uv=mesh.geometry.getAttribute('uv');
    mesh.geometry.setAttribute('uv',new THREE.Uint16BufferAttribute(Uint16Array.from(uv.array,x=>Math.round(x*65535)),2,true));
    mesh.castShadow=false;buildings.add(mesh);
  }
  buildings.userData={overlap:outlines.stats,...(saguntoFabric?{saguntoFabric:fabricStats}:{}),footprintCount:buildingCount,petresHistoricalHeightCount,empiricalHeightCount:measuredHeights,ignSurfaceHeightCount:surfaceHeights,osmLevelCount:levelHeights,cadastralLevelCount:cadastralLevelHeights,estimatedHeightCount:buildingCount-petresHistoricalHeightCount-measuredHeights-surfaceHeights-levelHeights-cadastralLevelHeights,sampledRoofColorCount:sampledRoofs,contextFacadeCount:contextFacades,terrainRoofCorrections,maximumRoofCorrectionM,terrainRoofNote:"Display roof raised only where source terrain would intersect it; original height estimates are retained in data.",otherHeights:'OSM height > IGN normalized surface estimate > attributed OSM / DGC storeys × 3 m > deterministic visual estimate.',facades:regionalBuildings?'Frentes registrados por parcela, uso y época. Puertas, ventanas y acabados interpretativos.':saguntoFabric?'Street-facing bays derived from Catastro/OSM frontage samples and cadastral use/year. Opening positions and finishes are interpretive.':'Generic repeated facade bays outside detailed areas; not surveyed window positions. Roof colours sampled from PNOA where available.'};

  if(cooperate)yield;
  const adapter=regionalBuildings||saguntoRelief;
  const updateFacades=cooperate&&adapter?.finishBlocks
    ?yield* adapter.finishBlocks(buildings,crop,heightAt)
    :adapter?.finish(buildings,crop,heightAt);
  if(cooperate)yield;
  const region=!data.title&&saguntoFabric?'sagunto':buildings.userData.regionalFabric?.region;
  let avenues;
  if(region){
    const streetOptions={region,projectUtm:(x,z)=>project(...utmToAtlas(x,z)),inside:inBounds,
      compact:balconyLimit===420,heightAt:(x,z)=>Math.max(heightAt(x,z),terrainHeightAt?.(x,z)??-Infinity)};
    roads.add(createSectorStreets(streetOptions));
    if(cooperate)yield;
    if(region!=='marjal'&&region!=='coast')avenues=avenueLayer({...streetOptions,atlas:true,parent:roads,toUtm:atlasToUtm});
    if(cooperate)yield;
    const parking=streetParking(streetOptions);
    if(parking)roads.add(parking);
    if(region==='sagunto')roads.add(createPiSquare(streetOptions));
    if(buildings.userData.regionalFabric?.ciudadDormida?.doors){
      const surface=regionalBuildings.createDormidaGround(streetOptions);
      if(surface.children.length)roads.add(surface);
    }
  }
  const paved=buffers(),palanciaRamp=buffers(),santsAsphalt=buffers(),creuAsphalt=buffers(),theatreAsphalt=buffers(),castellModern=buffers(),castellLegacy=buffers(),giletContact=buffers(),cristReiContact=buffers(),paths=buffers(),easternPaths=buffers(),curbs=buffers(),stepsBuffer=buffers(),supports=buffers();
  const easternPathAnchor=project(...EAST_CONTEXT_PATH_ANCHOR),easternPathIds=new Set();let easternPathTriangles=0;
  const giletAnchor=project(...GILET_CONTACT_ANCHOR);let giletTriangles=0,cristReiTriangles=0;
  const cristReiAnchors=CRIST_REI_CONTACTS.map(({anchor,...spec})=>({...spec,...project(...anchor)}));
  const palanciaAnchor=ringProject(PALANCIA_RAMP_CONTACT.x,PALANCIA_RAMP_CONTACT.z);
  if(cooperate)yield;
  const visibleWays=new Set();let stairTreads=0,supportCount=0;
  const theatreRear=!data.title?theatreRearRoadCoverage(project):null;
  const castell=!data.title?castellPavingAxes(project):null;
  let theatreRoadLength=0,theatreRoadSegments=0;
  const theatreRigolaTriangles=[],rigola=theatreRear?createTheatreRigola(project):null;
  const supportColor=color('#96968a');
  // Foundation accommodation can lower the rendered mesh outside a model's floor.
  // Close exposed pavement sides and segment ends without moving a road or its top.
  function supportEdge(a,b,exclude=null){
    const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])));
    let x=a[0],y=a[1],z=a[2],ground0=terrainHeightAt(x,z);
    const dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
    for(let j=1;j<=count;j++){
      const t=j/count,nx=a[0]+dx*t,ny=a[1]+dy*t,nz=a[2]+dz*t;
      const mx=(x+nx)/2,mz=(z+nz)/2;
      const ground1=terrainHeightAt(nx,nz),groundMid=terrainHeightAt(mx,mz);
      if(Math.max(y-ground0,ny-ground1,(y+ny)/2-groundMid)>.3&&
         Number.isFinite(ground0)&&Number.isFinite(ground1)&&Number.isFinite(groundMid)&&
         !(exclude&&(exclude(x,z)||exclude(nx,nz)||exclude(mx,mz)))){
        const bottom=Math.min(ground0,ground1,groundMid,y,ny)-.15;
        quad(supports,[x,y,z],[nx,ny,nz],[nx,bottom,nz],[x,bottom,z],supportColor);supportCount++;
      }
      x=nx;y=ny;z=nz;ground0=ground1;
    }
  }
  const segments=urban?.segments||[],castellMountTriangles=[],palmeraTriangles=[],santJordiMasks=!data.title?santJordiRimPathMasks(project):[];
  const trails=data.title==='Marjal dels Moros'?marshPaths({T:THREE,roads:data.roads,project,
    heightAt:terrainHeightAt||heightAt,inside:inBounds,pavingTexture}):
   region==='palancia'||region==='puerto'?deltaPaths({T:THREE,roads:data.roads,project,
    heightAt:terrainHeightAt||heightAt,inside:inBounds,pavingTexture}):null;
  if(trails){
    if(region==='palancia'||region==='puerto')avenues?.maskRoad(trails.mesh.material);
    roads.add(trails.mesh);
    const apron=data.roads.find(r=>r.id==='164648414'&&r.tags?.area==='yes'&&r.kind==='pedestrian'&&r.coordinates?.length===11);
    if(apron){
      roads.add(panoramaClearing(apron,project,terrainHeightAt||heightAt));
      trails.used.add(apron.id);
    }
  }
  const capita=capitaPallaresPlan(data,project);
  const terolPaint=classicCrossingPlan(data),levelWays=majorLevelWays(data);
  for(const seg of segments){
    if(cooperate&&++batch%80===0)yield;
    const {a,b,road,width:w}=seg,len=Math.hypot(b.x-a.x,b.z-a.z),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;
    if(!inBounds(a.x,a.z)||!inBounds(b.x,b.z)||monument(mx,mz,2)||heritage(mx,mz,0))continue;
    if(streetIndex?.get(mx,mz).some(p=>inPoly(mx,mz,p)))continue;
    // The promenade is a single 1 km polygon in OSM. Its perimeter crosses
    // the raised viewing deck. Keep the rest of the mapped path intact.
    if(String(road.osmId??road.id)==='169218488'&&data.title?.startsWith('Almardà')){
      const {x,z}=atlasToUtm(mx,mz),dx=x-12068.5,dz=z+8131.9;
      const u=.59*dx-.807403*dz,v=.807403*dx+.59*dz;
      if(Math.abs(u)<64&&v> -16.3&&v<9||Math.abs(u)<6.65&&v> -48.6&&v<=-16.3)continue;
    }
    const nx=-(b.z-a.z)/len,nz=(b.x-a.x)/len,oldTown=!data.title&&mx>-340&&mx<600&&mz>-180&&mz<380;
    const natural=['path','track'].includes(road.kind)||(!oldTown&&['footway'].includes(road.kind));
    // Existing lower trail at San Fernando. With the phone's corrected
    // terrain, keep this short loose-surface strip on the visible ground.
    const castleSlopeWeight=(x,z)=>{
      if(!castlePhoneSlope||!terrainHeightAt||!natural||
        String(road.osmId??road.id).replace(/^way\//,'').split(':')[0]!=='523551304')return 0;
      const t=Math.max(0,Math.min(1,(20-Math.hypot(x+292,z-385.5))/7));
      return t*t*(3-2*t);
    };
    if(trails?.used.has(road.id)||replaceRing&&replacesSantsRing(road)){
      visibleWays.add(road.id);
      roadGrid.add({minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z)},{a,b,margin:w/2+3.2},w/2+4);
      continue;
    }
    const sants=replaceRing&&santsApproachAsphalt(road);
    const creu=!data.title&&creuPavement(road,39.679-mz/111320);
    const theatreRoad=!!theatreRear?.(road,mx,mz);
    const col=color(theatreRoad?'#fcfcfc':creu||sants?'#827f76':natural?'#baa986':oldTown?'#c4b7a2':'#a3a5a0');
    const weight=(x,z)=>terrainHeightAt&&!data.title?giletContactWeight(road,x,z,giletAnchor):0;
    const cristWeight=(x,z)=>terrainHeightAt&&!data.title?cristReiContactWeight(road,x,z,cristReiAnchors):0;
    const top=(x,z)=>heightAt(x,z)+.12;
    const joinWeight=(x,z)=>terrainHeightAt&&!data.title?giletJunctionWeight(road,x,z,giletAnchor):0;
    const edgeTop=(x,z)=>{
      const y=top(x,z),w=Math.max(weight(x,z),cristWeight(x,z)),j=joinWeight(x,z);
      if(!w&&!j)return y;
      const d=terrainHeightAt(x,z)+.07-y;
      return y+d*w+Math.max(0,d)*j;
    };
    const q=[[a.x+nx*w/2,a.z+nz*w/2],[a.x-nx*w/2,a.z-nz*w/2],[b.x-nx*w/2,b.z-nz*w/2],[b.x+nx*w/2,b.z+nz*w/2]];
    if(road.kind==='steps'){
      const h0=top(a.x,a.z),h1=top(b.x,b.z),n=Math.max(1,Math.ceil(Math.abs(h1-h0)/.18));
      for(let j=0;j<n;j++){
        const t0=j/n,t1=(j+1)/n,x0=a.x+(b.x-a.x)*t0,z0=a.z+(b.z-a.z)*t0,x1=a.x+(b.x-a.x)*t1,z1=a.z+(b.z-a.z)*t1,y=h0+(h1-h0)*(h1>h0?t1:t0),yLow=y-Math.abs(h1-h0)/n-.035;
        const A=[x0+nx*w/2,y,z0+nz*w/2],B=[x0-nx*w/2,y,z0-nz*w/2],C=[x1-nx*w/2,y,z1-nz*w/2],D=[x1+nx*w/2,y,z1+nz*w/2];
        quad(stepsBuffer,A,B,C,D,color('#d0c3ac'));
        const L=h1>h0?[A,B]:[C,D];quad(stepsBuffer,L[0],L[1],[L[1][0],yLow,L[1][2]],[L[0][0],yLow,L[0][2]],color('#a89a80'));stairTreads++;
      }
    }else{
      const pavement=q.map(([x,z])=>[x,top(x,z),z]);
      const rampWeight=(x,z)=>terrainHeightAt&&!data.title?palanciaRampWeight(road,x,z,palanciaAnchor):0;
      const repair=terrainHeightAt&&natural&&q.some(([x,z])=>eastContextPathWeight(road,x,z,easternPathAnchor)>0);
      const rimMasks=isSantJordiRimPath(road)?santJordiNearMasks(pavement,santJordiMasks):[];
      if(rimMasks.length){
        const emit=(a,b,c)=>tri(paths,a,b,c,col);
        clipSantJordiRimPath([pavement[0],pavement[1],pavement[2]],rimMasks,emit);
        clipSantJordiRimPath([pavement[0],pavement[2],pavement[3]],rimMasks,emit);
        if(terrainHeightAt)for(let i=0;i<4;i++)supportEdge(pavement[i],pavement[(i+1)%4],(x,z)=>nearSantJordiRim([x,z],rimMasks));
      }else if(q.some(([x,z])=>castleSlopeWeight(x,z)>0)||castleSlopeWeight(mx,mz)>0){
        const emit=(a,b,c)=>tri(paths,a,b,c,col);
        drapeEastContextTriangle([pavement[0],pavement[1],pavement[2]],terrainHeightAt,castleSlopeWeight,emit);
        drapeEastContextTriangle([pavement[0],pavement[2],pavement[3]],terrainHeightAt,castleSlopeWeight,emit);
        for(let i=0;i<4;i++)supportEdge(pavement[i],pavement[(i+1)%4],castleSlopeWeight);
      }else if(q.some(([x,z])=>weight(x,z)>0)){
        const emit=(a,b,c)=>{tri(giletContact,a,b,c,col);giletTriangles++;};
        drapeGiletContact([pavement[0],pavement[1],pavement[2]],terrainHeightAt,weight,emit);
        drapeGiletContact([pavement[0],pavement[2],pavement[3]],terrainHeightAt,weight,emit);
      }else if(q.some(([x,z])=>joinWeight(x,z)>0)||joinWeight(mx,mz)>0){
        const emit=(a,b,c)=>{tri(giletContact,a,b,c,col);giletTriangles++;};
        drapeGiletJunction([pavement[0],pavement[1],pavement[2]],terrainHeightAt,joinWeight,emit);
        drapeGiletJunction([pavement[0],pavement[2],pavement[3]],terrainHeightAt,joinWeight,emit);
      }else if(q.some(([x,z])=>cristWeight(x,z)>0)||cristWeight(mx,mz)>0){
        const emit=(a,b,c)=>{tri(cristReiContact,a,b,c,col);cristReiTriangles++;};
        drapeCristReiContact([pavement[0],pavement[1],pavement[2]],terrainHeightAt,cristWeight,emit);
        drapeCristReiContact([pavement[0],pavement[2],pavement[3]],terrainHeightAt,cristWeight,emit);
        for(let i=0;i<4;i++)supportEdge(pavement[i],pavement[(i+1)%4],cristWeight);
      }else if(q.some(([x,z])=>rampWeight(x,z)>0)||rampWeight(mx,mz)>0){
        const emit=(a,b,c)=>tri(palanciaRamp,a,b,c,col);
        drapePalanciaRamp([pavement[0],pavement[1],pavement[2]],terrainHeightAt,rampWeight,emit);
        drapePalanciaRamp([pavement[0],pavement[2],pavement[3]],terrainHeightAt,rampWeight,emit);
        for(let i=0;i<4;i++)supportEdge(pavement[i],pavement[(i+1)%4],rampWeight);
      }else if(repair){
        const weight=(x,z)=>eastContextPathWeight(road,x,z,easternPathAnchor),emit=(a,b,c)=>{tri(easternPaths,a,b,c,col);easternPathTriangles++;};
        drapeEastContextTriangle([pavement[0],pavement[1],pavement[2]],terrainHeightAt,weight,emit);
        drapeEastContextTriangle([pavement[0],pavement[2],pavement[3]],terrainHeightAt,weight,emit);
        easternPathIds.add(String(road.osmId||road.id));
      }else{
        const castellRoad=!theatreRoad&&!sants&&!creu&&!natural&&castell&&isCastellPavingRoad(road);
        if(castellRoad){const [a,b,c,d]=pavement;castellMountTriangles.push([a,b,c],[a,c,d]);}
        if(castellRoad&&coversCastellPavingCell(pavement,castell)){
          const uv=pavement.flatMap((p,i)=>castellPavingUV(p,(i===0||i===3)?w/2:-w/2,w,castell));
          quad(castellModern,...pavement,col,uv);
          quad(castellLegacy,...pavement,col);
        }else{
          const target=theatreRoad?theatreAsphalt:sants?santsAsphalt:creu?creuAsphalt:natural?paths:paved;
          const before=target.indexCount;
          quad(target,...pavement,col);
          if(target===paved&&capita?.accepts(seg))capita.runs.push([before,paved.indexCount-before]);
          if(target===paved&&terolPaint?.roads.has(road))terolPaint.runs.push([before,paved.indexCount-before]);
        }
        if(theatreRoad){
          theatreRoadLength+=len;theatreRoadSegments++;
          const [p,q,r,t]=pavement;
          rigola?.(theatreRigolaTriangles,road,pavement,[[p,q,r],[p,r,t]]);
        }
        if(!data.title&&isPalmeraAtlasRoad(road)){const [a,b,c,d]=pavement;palmeraTriangles.push([a,b,c],[a,c,d]);}
        if(terrainHeightAt)for(let i=0;i<4;i++)supportEdge(pavement[i],pavement[(i+1)%4]);
      }
    }
    if((oldTown||data.title)&&!natural&&!theatreRoad&&road.kind!=='steps'&&w>2&&!levelWays?.has(road)){
      for(const side of [-1,1]){
        const oa={x:a.x+nx*w*.5*side,z:a.z+nz*w*.5*side},ob={x:b.x+nx*w*.5*side,z:b.z+nz*w*.5*side},ia={x:oa.x-nx*.14*side,z:oa.z-nz*.14*side},ib={x:ob.x-nx*.14*side,z:ob.z-nz*.14*side};
        quad(curbs,[oa.x,edgeTop(oa.x,oa.z)+.08,oa.z],[ob.x,edgeTop(ob.x,ob.z)+.08,ob.z],[ib.x,edgeTop(ib.x,ib.z)+.08,ib.z],[ia.x,edgeTop(ia.x,ia.z)+.08,ia.z],color('#d7cdbb'));
      }
    }
    visibleWays.add(road.id);roadGrid.add({minX:Math.min(a.x,b.x),maxX:Math.max(a.x,b.x),minZ:Math.min(a.z,b.z),maxZ:Math.max(a.z,b.z)},{a,b,margin:w/2+3.2},w/2+4);
  }
  const stoneCanvas=document.createElement('canvas');stoneCanvas.width=stoneCanvas.height=256;const pctx=stoneCanvas.getContext('2d'),stoneRand=random(2302);pctx.fillStyle='#a69e91';pctx.fillRect(0,0,256,256);
  for(let row=0;row<16;row++)for(let col=-1;col<9;col++){const c=205+Math.floor(stoneRand()*30);pctx.fillStyle=`rgb(${c},${c-3},${c-9})`;pctx.fillRect(col*32+(row%2)*16+1,row*16+1,30,14);}
  const stoneTexture=new THREE.CanvasTexture(stoneCanvas);stoneTexture.colorSpace=THREE.SRGBColorSpace;stoneTexture.wrapS=stoneTexture.wrapT=THREE.RepeatWrapping;stoneTexture.anisotropy=4;
  const roadMat=new THREE.MeshStandardMaterial({vertexColors:true,map:data.title?null:stoneTexture,roughness:1,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const simpleMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide});
  avenues?.maskRoad(roadMat);avenues?.maskRoad(simpleMat);
  if(cooperate)yield;
  for(const [buffer,mat,name] of [[paved,roadMat,'Pavimentos sobre trazado OSM'],[creuAsphalt,simpleMat,'Creu de Santa Anna · calzada'],[santsAsphalt,simpleMat,'Sants de la Pedra · accesos existentes'],[palanciaRamp,simpleMat,'Palancia · rampa este sobre el relieve'],[giletContact,roadMat,'Gilet · contacto con el relieve'],[cristReiContact,roadMat,'Crist Rei y Mestre · contacto con el relieve'],[paths,simpleMat,'Sendas sobre el relieve'],[easternPaths,simpleMat,'Sendas orientales ajustadas al terreno'],[stepsBuffer,roadMat,'Escalinatas con huellas y contrahuellas'],[curbs,simpleMat,'Bordes de piedra'],[supports,simpleMat,'Faldones bajo los pavimentos']])if(buffer.p.length){const mesh=meshFrom(buffer,mat,name);mesh.castShadow=false;if(buffer===easternPaths)mesh.userData={component:'east-context-paths',sourceIds:[...easternPathIds]};if(buffer===paved){
    finishCapitaPallares(mesh,capita);
    const paint=classicCrossing(mesh.geometry,terolPaint,ringProject,inBounds,avenues);
    if(paint)roads.add(paint);
  }
  roads.add(mesh);}
  if(theatreAsphalt.p.length){
    const map=asphaltTexture(THREE);
    const material=new THREE.MeshStandardMaterial({vertexColors:true,map,roughness:.98,side:THREE.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    material.addEventListener('dispose',()=>map.dispose());
    const mesh=meshFrom(theatreAsphalt,material,'Teatro Romano · calzada de asfalto documentada');
    mesh.castShadow=false;mesh.userData={component:'theatre-rear-asphalt',sourceWay:THEATRE_REAR_ROAD,
      lengthM:Math.round(theatreRoadLength*10)/10,segments:theatreRoadSegments};
    roads.add(mesh);
  }
  if(castellModern.p.length){
    const modern=meshFrom(castellModern,castellPavingMaterial(THREE),'Castell · adoquinado de la subida baja (2017)');
    const legacy=meshFrom(castellLegacy,roadMat,'Castell · pavimento base para la comparación histórica');
    modern.userData={component:CASTELL_PAVING,sourceWay:'82322788'};legacy.userData={component:CASTELL_PAVING+'-legacy'};
    modern.castShadow=legacy.castShadow=false;setCastellPavingEra({modern,legacy},false);roads.add(modern,legacy);
  }
  const rearRigola=theatreRigolaMesh(THREE,theatreRigolaTriangles);
  if(rearRigola)roads.add(rearRigola);
  const palmeraFinish=palmeraTriangles.length?createPalmeraPavement({T:THREE,projectUtm:ringProject,triangles:palmeraTriangles,inside:inBounds}):null;
  if(palmeraFinish)roads.add(palmeraFinish);
  roads.userData={giletContactTriangles:giletTriangles,cristReiContactTriangles:cristReiTriangles,wayCount:visibleWays.size,stairTreads,supportCount,taggedWidths:urban?.stats.taggedWidths||0,easternGroundContact:{sourceIds:[...easternPathIds],triangles:easternPathTriangles,radiusM:60,liftM:.025},profile:'Longitudinal DEM samples; pavement widths, treads and transverse grading are interpreted.'};

  // A phone can replace the original block with an authored exterior. Keep
  // its cadastral outline in the planting grid, including the canopy margin.
  if(reserveReplacedBuildings)for(const b of data.buildings){
    if(!excludeBuildingIds.has(String(b.id)))continue;
    const p=cleanPolygon(b.coordinates,project);
    if(p.length>2)buildingGrid.add(bounds(p),{p},7);
  }
  // Protect the pools from procedural vegetation, even when the street tile
  // is still out of view. The water and coping are built only on approach.
  const centre=atlasToUtm((crop.minX+crop.maxX)*.5,(crop.minZ+crop.maxZ)*.5);
  const reach=24+Math.hypot(crop.maxX-crop.minX,crop.maxZ-crop.minZ)*.508;
  for(const rows of Object.values(gardenWater))for(const [x,z,u,v] of rows){
    if(u<centre.x-reach||x>centre.x+reach||v<centre.z-reach||z>centre.z+reach)continue;
    const p=[ringProject(x,z),ringProject(u,z),ringProject(u,v),ringProject(x,v)],box=bounds(p);
    if(box.minX<=crop.maxX&&box.maxX>=crop.minX&&box.minZ<=crop.maxZ&&box.maxZ>=crop.minZ)
      buildingGrid.add(box,{p},7);
  }
  const naturalPolys=(data.landcover||[]).filter(l=>['wood','forest','scrub','park','garden','orchard','grass'].includes(l.kind)).map(l=>({kind:l.kind,p:cleanPolygon(l.coordinates,project)})).filter(l=>l.p.length>2);
  if(cooperate)yield;
  const natureGrid=new SpatialGrid(80);
  for(const p of naturalPolys){const b=bounds(p.p);if(b.maxX<crop.minX||b.minX>crop.maxX||b.maxZ<crop.minZ||b.minZ>crop.maxZ)continue;natureGrid.add({minX:Math.max(crop.minX,b.minX),maxX:Math.min(crop.maxX,b.maxX),minZ:Math.max(crop.minZ,b.minZ),maxZ:Math.min(crop.maxZ,b.maxZ)},p);}
  if(cooperate)yield;
  const planted=new SpatialGrid(14),trees=[],rocks=[],rand=random(482019);
  for(const item of data.trees||[]){const {x,z}=project(...item.coordinate);if(!inBounds(x,z)||heritage(x,z,5)||plantedLandscape(x,z)||buildingGrid.get(x,z).some(b=>nearPoly(x,z,b.p,2)))continue;const h=heightAt(x,z);if(!Number.isFinite(h))continue;const t={x,z,y:h,type:0,s:Math.max(.5,Math.min(1.5,(item.height||9)/10)),rot:rand()*TAU,tint:.9+rand()*.16,mapped:true};trees.push(t);planted.add({minX:x,maxX:x,minZ:z,maxZ:z},t,10);}
  const mappedTreeCount=trees.length;
  for(let n=0;n<40000&&trees.length<treeLimit;n++) {
    if(cooperate&&n%512===0)yield;
    const x=crop.minX+rand()*(crop.maxX-crop.minX),z=crop.minZ+rand()*(crop.maxZ-crop.minZ);if(!inBounds(x,z)||monument(x,z,15)||heritage(x,z,5)||plantedLandscape(x,z))continue;
    const h=heightAt(x,z);if(!Number.isFinite(h)||h<(data.title ? .5 : 4))continue;
    let habitat=null;for(const q of natureGrid.get(x,z))if(inPoly(x,z,q.p)){habitat=q.kind;break;}
    // Sparse fallback planting only on the higher nonurban southern slope.
    if(!habitat&&(data.title||!(z>230&&h>66)))continue;
    const density={wood:.94,forest:.94,orchard:.65,park:.5,garden:.4,scrub:.22,grass:.15}[habitat]??.10;
    if(rand()>density)continue;
    if(buildingGrid.get(x,z).some(b=>nearPoly(x,z,b.p,7)))continue;
    if(roadGrid.get(x,z).some(r=>distanceSegment(x,z,r.a,r.b)<r.margin))continue;
    if(planted.get(x,z).some(p=>Math.hypot(x-p.x,z-p.z)<9))continue;
    const slope=Math.max(Math.abs(heightAt(x+5,z)-heightAt(x-5,z)),Math.abs(heightAt(x,z+5)-heightAt(x,z-5)))/10;
    if(slope>1.5)continue;
    const type=habitat==='orchard'?1:rand()<.18?2:rand()<.26?1:0;
    const t={x,z,y:h,type,s:.75+rand()*.55,rot:rand()*TAU,tint:.88+rand()*.22};trees.push(t);
    planted.add({minX:x,maxX:x,minZ:z,maxZ:z},t,10);
  }
  plantAtlas(vegetation,trees);
  vegetation.userData={treeCount:trees.length,mappedPositions:mappedTreeCount,interpretive:true};
  const updateCanopy=(regionalBuildings||saguntoRelief)?.canopy(vegetation,(x,z,r)=>
    inBounds(x,z)&&!heritage(x,z,3)&&!monument(x,z,6)&&!plantedLandscape(x,z)&&
    !planted.get(x,z).some(p=>Math.hypot(x-p.x,z-p.z)<r+2.35)&&
    !buildingGrid.get(x,z).some(b=>nearPoly(x,z,b.p,Math.max(1.05,r*.81)))&&
    !roadGrid.get(x,z).some(s=>distanceSegment(x,z,s.a,s.b)<Math.max(.7,s.margin-1.6)),
    terrainHeightAt||heightAt);
  group.userData={source:data.buildingFootprintProvenance?'Edificación derivada de Dirección General del Catastro · calles © OpenStreetMap contributors':'© OpenStreetMap contributors · ODbL',description:'Plantas y trazados cartográficos; cubiertas, alturas no registradas y vegetación interpretativas.'};
  return {group,buildings,roads,vegetation,avenues,eraFallback,senillarFallback,fotgesFallback,fraresFallback,updateFacades,updateCanopy,castellMountHeight:castellMountTriangles.length?castellMountSampler(castellMountTriangles):null};
}
